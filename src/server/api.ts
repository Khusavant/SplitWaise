import { Router } from 'express';
import { db } from './db';
import { simplifyDebts, UserBalance, SimplifiedDebt } from '../engine/debtSimplifier';
import { calculateSplits, SplitMode, ParticipantInput } from '../engine/splitCalculator';

export const apiRouter = Router();

const CURRENT_USER_ID = 1; // Default logged-in user: Khush Patel

// 1. Current User Profile
apiRouter.get('/get_current_user', (req, res) => {
  const user = db.prepare('SELECT id, email, first_name, last_name, default_currency, avatar_url FROM users WHERE id = ?').get(CURRENT_USER_ID);
  res.json({ user });
});

// 2. All Users
apiRouter.get('/get_users', (req, res) => {
  const users = db.prepare('SELECT id, email, first_name, last_name, default_currency, avatar_url FROM users').all();
  res.json({ users });
});

// 3. User Overall Financial Summary
apiRouter.get('/get_summary', (req, res) => {
  // Aggregate net balance across all non-deleted expenses for CURRENT_USER_ID
  const netRow = db.prepare(`
    SELECT COALESCE(SUM(eu.net_balance), 0) as total_net
    FROM expense_users eu
    JOIN expenses e ON eu.expense_id = e.id
    WHERE eu.user_id = ? AND e.deleted_at IS NULL
  `).get(CURRENT_USER_ID) as { total_net: number };

  // Calculate total owed to user (credits) vs total user owes (debts)
  // By analyzing group-by-group net balance and friend-by-friend net balance
  const groups = db.prepare(`
    SELECT g.id, g.name
    FROM groups g
    JOIN group_members gm ON g.id = gm.group_id
    WHERE gm.user_id = ?
  `).all(CURRENT_USER_ID) as { id: number; name: string }[];

  let youOwe = 0;
  let youAreOwed = 0;

  for (const g of groups) {
    const gNet = db.prepare(`
      SELECT COALESCE(SUM(eu.net_balance), 0) as net
      FROM expense_users eu
      JOIN expenses e ON eu.expense_id = e.id
      WHERE e.group_id = ? AND eu.user_id = ? AND e.deleted_at IS NULL
    `).get(g.id, CURRENT_USER_ID) as { net: number };

    if (gNet.net > 0) {
      youAreOwed += gNet.net;
    } else if (gNet.net < 0) {
      youOwe += Math.abs(gNet.net);
    }
  }

  res.json({
    total_balance: Math.round(netRow.total_net * 100) / 100,
    you_owe: Math.round(youOwe * 100) / 100,
    you_are_owed: Math.round(youAreOwed * 100) / 100,
    currency_code: 'USD',
  });
});

// 4. Groups List with calculated balances
apiRouter.get('/get_groups', (req, res) => {
  const groups = db.prepare(`
    SELECT g.*
    FROM groups g
    JOIN group_members gm ON g.id = gm.group_id
    WHERE gm.user_id = ?
    ORDER BY g.updated_at DESC
  `).all(CURRENT_USER_ID) as any[];

  for (const g of groups) {
    // Current user's net balance in this group
    const netRow = db.prepare(`
      SELECT COALESCE(SUM(eu.net_balance), 0) as net
      FROM expense_users eu
      JOIN expenses e ON eu.expense_id = e.id
      WHERE e.group_id = ? AND eu.user_id = ? AND e.deleted_at IS NULL
    `).get(g.id, CURRENT_USER_ID) as { net: number };

    g.currentUserBalance = Math.round(netRow.net * 100) / 100;

    // Fetch members with net balances and simplified debts
    const members = db.prepare(`
      SELECT DISTINCT u.id, u.first_name, u.last_name, u.avatar_url, COALESCE(gm.role, 'member') as role
      FROM users u
      LEFT JOIN group_members gm ON u.id = gm.user_id AND gm.group_id = ?
      WHERE gm.group_id = ?
         OR EXISTS (
           SELECT 1 FROM expense_users eu
           JOIN expenses e ON eu.expense_id = e.id
           WHERE e.group_id = ? AND eu.user_id = u.id AND e.deleted_at IS NULL
         )
    `).all(g.id, g.id, g.id) as any[];

    const memberBalances: UserBalance[] = [];
    for (const m of members) {
      const mNetRow = db.prepare(`
        SELECT COALESCE(SUM(eu.net_balance), 0) as net
        FROM expense_users eu
        JOIN expenses e ON eu.expense_id = e.id
        WHERE e.group_id = ? AND eu.user_id = ? AND e.deleted_at IS NULL
      `).get(g.id, m.id) as { net: number };

      const mNet = Math.round(mNetRow.net * 100) / 100;
      m.netBalance = mNet;
      memberBalances.push({
        userId: m.id,
        userName: `${m.first_name} ${m.last_name || ''}`.trim(),
        netBalance: mNet,
      });
    }

    g.members = members;
    g.simplified_debts = simplifyDebts(memberBalances, 'USD');
  }

  res.json({ groups });
});

// 5. Single Group Details with Debts (Original & Simplified)
apiRouter.get('/get_group/:id', (req, res) => {
  const groupId = parseInt(req.params.id, 10);
  const group = db.prepare('SELECT * FROM groups WHERE id = ?').get(groupId) as any;
  if (!group) {
    return res.status(404).json({ error: 'Group not found' });
  }

  const members = db.prepare(`
    SELECT DISTINCT u.id, u.first_name, u.last_name, u.email, u.avatar_url, COALESCE(gm.role, 'member') as role
    FROM users u
    LEFT JOIN group_members gm ON u.id = gm.user_id AND gm.group_id = ?
    WHERE gm.group_id = ?
       OR EXISTS (
         SELECT 1 FROM expense_users eu
         JOIN expenses e ON eu.expense_id = e.id
         WHERE e.group_id = ? AND eu.user_id = u.id AND e.deleted_at IS NULL
       )
  `).all(groupId, groupId, groupId) as any[];

  // Compute net balance for each member in this group
  const memberBalances: UserBalance[] = [];
  for (const m of members) {
    const netRow = db.prepare(`
      SELECT COALESCE(SUM(eu.net_balance), 0) as net
      FROM expense_users eu
      JOIN expenses e ON eu.expense_id = e.id
      WHERE e.group_id = ? AND eu.user_id = ? AND e.deleted_at IS NULL
    `).get(groupId, m.id) as { net: number };

    const net = Math.round(netRow.net * 100) / 100;
    m.netBalance = net;
    memberBalances.push({
      userId: m.id,
      userName: `${m.first_name} ${m.last_name || ''}`.trim(),
      netBalance: net,
    });
  }

  group.members = members;
  group.simplified_debts = simplifyDebts(memberBalances, 'USD');

  res.json({ group });
});

// 6. Create Group
apiRouter.post('/create_group', (req, res) => {
  const { name, group_type = 'home', simplify_debts = 1, member_ids = [] } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Group name is required' });
  }

  const insertGroup = db.prepare(`
    INSERT INTO groups (name, group_type, simplify_debts, invite_code)
    VALUES (?, ?, ?, ?)
  `);
  const inviteCode = 'INV-' + Math.random().toString(36).substring(2, 9).toUpperCase();
  const info = insertGroup.run(name.trim(), group_type, simplify_debts ? 1 : 0, inviteCode);
  const groupId = info.lastInsertRowid;

  // Add creator and other members
  const insertMember = db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id, role) VALUES (?, ?, ?)');
  insertMember.run(groupId, CURRENT_USER_ID, 'admin');

  for (const mId of member_ids) {
    if (mId !== CURRENT_USER_ID) {
      insertMember.run(groupId, mId, 'member');
    }
  }

  res.json({ success: true, group_id: groupId });
});

// 7. Update Group (e.g. toggle simplify_debts)
apiRouter.post('/update_group/:id', (req, res) => {
  const groupId = parseInt(req.params.id, 10);
  const { name, group_type, simplify_debts } = req.body;

  const updates: string[] = [];
  const params: any[] = [];

  if (name !== undefined) {
    updates.push('name = ?');
    params.push(name);
  }
  if (group_type !== undefined) {
    updates.push('group_type = ?');
    params.push(group_type);
  }
  if (simplify_debts !== undefined) {
    updates.push('simplify_debts = ?');
    params.push(simplify_debts ? 1 : 0);
  }
  updates.push("updated_at = datetime('now')");

  params.push(groupId);
  db.prepare(`UPDATE groups SET ${updates.join(', ')} WHERE id = ?`).run(...params);

  res.json({ success: true });
});

// 8. Friends List
apiRouter.get('/get_friends', (req, res) => {
  // Friends connected via friendships table or sharing groups with current user
  const friends = db.prepare(`
    SELECT DISTINCT u.id, u.first_name, u.last_name, u.email, u.avatar_url
    FROM users u
    WHERE u.id != ?
  `).all(CURRENT_USER_ID) as any[];

  for (const f of friends) {
    // 1-on-1 overall net balance
    // Computed by finding expenses involving both CURRENT_USER_ID and friend f
    const netRow = db.prepare(`
      SELECT COALESCE(SUM(eu.net_balance), 0) as net
      FROM expense_users eu
      JOIN expenses e ON eu.expense_id = e.id
      WHERE eu.user_id = ? AND e.deleted_at IS NULL
      AND EXISTS (
        SELECT 1 FROM expense_users eu2 WHERE eu2.expense_id = e.id AND eu2.user_id = ?
      )
    `).get(CURRENT_USER_ID, f.id) as { net: number };

    f.netBalance = Math.round(netRow.net * 100) / 100;
  }

  res.json({ friends });
});

// 9. Add Friend
apiRouter.post('/create_friend', (req, res) => {
  const { first_name, last_name, email } = req.body;
  if (!first_name || !first_name.trim()) {
    return res.status(400).json({ error: 'First name is required' });
  }

  // Create user if email not exists
  let friendId: number;
  const existing = email ? db.prepare('SELECT id FROM users WHERE email = ?').get(email) as any : null;
  if (existing) {
    friendId = existing.id;
  } else {
    const insert = db.prepare(`
      INSERT INTO users (first_name, last_name, email, is_registered, avatar_url)
      VALUES (?, ?, ?, 0, 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150')
    `);
    const info = insert.run(first_name.trim(), last_name ? last_name.trim() : '', email || null);
    friendId = Number(info.lastInsertRowid);
  }

  const u1 = Math.min(CURRENT_USER_ID, friendId);
  const u2 = Math.max(CURRENT_USER_ID, friendId);
  db.prepare('INSERT OR IGNORE INTO friendships (user_id_1, user_id_2, status) VALUES (?, ?, "active")').run(u1, u2);

  res.json({ success: true, friend_id: friendId });
});

// 10. Expenses List
apiRouter.get('/get_expenses', (req, res) => {
  const { group_id, friend_id } = req.query;

  let query = `
    SELECT e.*, c.name as category_name, c.icon as category_icon,
           u.first_name as creator_first_name, u.last_name as creator_last_name
    FROM expenses e
    LEFT JOIN categories c ON e.category_id = c.id
    JOIN users u ON e.created_by_user_id = u.id
    WHERE e.deleted_at IS NULL
  `;
  const params: any[] = [];

  if (group_id) {
    query += ' AND e.group_id = ?';
    params.push(parseInt(group_id as string, 10));
  } else if (friend_id) {
    const fId = parseInt(friend_id as string, 10);
    query += `
      AND (
        EXISTS (SELECT 1 FROM expense_users eu WHERE eu.expense_id = e.id AND eu.user_id = ?)
        AND EXISTS (SELECT 1 FROM expense_users eu WHERE eu.expense_id = e.id AND eu.user_id = ?)
      )
    `;
    params.push(CURRENT_USER_ID, fId);
  } else {
    // Global dashboard: show expenses user participates in
    query += `
      AND EXISTS (SELECT 1 FROM expense_users eu WHERE eu.expense_id = e.id AND eu.user_id = ?)
    `;
    params.push(CURRENT_USER_ID);
  }

  query += ' ORDER BY e.expense_date DESC, e.id DESC LIMIT 50';

  const expenses = db.prepare(query).all(...params) as any[];

  for (const exp of expenses) {
    const users = db.prepare(`
      SELECT eu.*, u.first_name, u.last_name, u.avatar_url
      FROM expense_users eu
      JOIN users u ON eu.user_id = u.id
      WHERE eu.expense_id = ?
    `).all(exp.id);
    exp.users = users;

    const mySplit = users.find((u: any) => u.user_id === CURRENT_USER_ID);
    exp.myNetBalance = mySplit ? mySplit.net_balance : 0;
    exp.myPaidShare = mySplit ? mySplit.paid_share : 0;
    exp.myOwedShare = mySplit ? mySplit.owed_share : 0;
  }

  res.json({ expenses });
});

// 11. Create Expense
apiRouter.post('/create_expense', (req, res) => {
  const {
    description,
    cost,
    currency_code = 'USD',
    group_id,
    category_id = 1,
    expense_date = new Date().toISOString().split('T')[0],
    split_mode = 'EQUAL',
    participants = [],
    single_payer_id,
    details = '',
  } = req.body;

  const numCost = parseFloat(cost);
  if (!description || !description.trim()) {
    return res.status(400).json({ error: 'Description is required' });
  }
  if (isNaN(numCost) || numCost <= 0) {
    return res.status(400).json({ error: 'Valid cost greater than 0 is required' });
  }
  if (!participants || participants.length === 0) {
    return res.status(400).json({ error: 'At least one participant is required' });
  }

  // Calculate splits
  const splitResult = calculateSplits(numCost, participants, split_mode as SplitMode, single_payer_id);
  if (!splitResult.isValid) {
    return res.status(400).json({ error: splitResult.errorMessage });
  }

  const transaction = db.transaction(() => {
    const insertExp = db.prepare(`
      INSERT INTO expenses (group_id, created_by_user_id, description, details, cost, currency_code, expense_date, category_id, is_payment)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)
    `);
    const expInfo = insertExp.run(
      group_id || null,
      CURRENT_USER_ID,
      description.trim(),
      details || null,
      numCost,
      currency_code,
      expense_date,
      category_id
    );
    const expenseId = expInfo.lastInsertRowid;

    const insertExpUser = db.prepare(`
      INSERT INTO expense_users (expense_id, user_id, paid_share, owed_share, net_balance)
      VALUES (?, ?, ?, ?, ?)
    `);

    for (const s of splitResult.splits) {
      insertExpUser.run(expenseId, s.userId, s.paidShare, s.owedShare, s.netBalance);
    }

    // Ensure all participants are enrolled in group_members if this is a group expense
    if (group_id) {
      const insertMember = db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id, role) VALUES (?, ?, "member")');
      for (const s of splitResult.splits) {
        insertMember.run(group_id, s.userId);
      }
    }

    // Log Activity
    db.prepare(`
      INSERT INTO activity_logs (group_id, user_id, action_type, entity_type, entity_id, metadata_json)
      VALUES (?, ?, 'CREATE_EXPENSE', 'expense', ?, ?)
    `).run(
      group_id || null,
      CURRENT_USER_ID,
      expenseId,
      JSON.stringify({ description: description.trim(), cost: numCost })
    );

    return expenseId;
  });

  const expenseId = transaction();
  res.json({ success: true, expense_id: expenseId });
});

// 12. Settle Up (Record Payment)
apiRouter.post('/settle_up', (req, res) => {
  const { payer_id, receiver_id, amount, group_id, payment_method = 'Cash' } = req.body;
  const numAmount = parseFloat(amount);

  if (!payer_id || !receiver_id || payer_id === receiver_id) {
    return res.status(400).json({ error: 'Valid payer and receiver are required' });
  }
  if (isNaN(numAmount) || numAmount <= 0) {
    return res.status(400).json({ error: 'Valid payment amount greater than 0 is required' });
  }

  const payer = db.prepare('SELECT first_name FROM users WHERE id = ?').get(payer_id) as any;
  const receiver = db.prepare('SELECT first_name FROM users WHERE id = ?').get(receiver_id) as any;

  const desc = `${payer?.first_name || 'User'} paid ${receiver?.first_name || 'User'} ($${payment_method})`;

  const transaction = db.transaction(() => {
    const insertExp = db.prepare(`
      INSERT INTO expenses (group_id, created_by_user_id, description, details, cost, currency_code, expense_date, category_id, is_payment)
      VALUES (?, ?, ?, ?, ?, 'USD', date('now'), 99, 1)
    `);
    const expInfo = insertExp.run(
      group_id || null,
      payer_id,
      desc,
      `Settlement recorded via ${payment_method}`,
      numAmount
    );
    const expenseId = expInfo.lastInsertRowid;

    const insertExpUser = db.prepare(`
      INSERT INTO expense_users (expense_id, user_id, paid_share, owed_share, net_balance)
      VALUES (?, ?, ?, ?, ?)
    `);

    // Payer paid 'amount', owes 0 -> net balance delta +amount (clears debt)
    insertExpUser.run(expenseId, payer_id, numAmount, 0, numAmount);

    // Receiver paid 0, owes 'amount' -> net balance delta -amount (clears credit)
    insertExpUser.run(expenseId, receiver_id, 0, numAmount, -numAmount);

    // Ensure payer and receiver are enrolled in group_members if recorded in a group
    if (group_id) {
      const insertMember = db.prepare("INSERT OR IGNORE INTO group_members (group_id, user_id, role) VALUES (?, ?, 'member')");
      insertMember.run(group_id, payer_id);
      insertMember.run(group_id, receiver_id);
    }

    // Activity Log
    db.prepare(`
      INSERT INTO activity_logs (group_id, user_id, action_type, entity_type, entity_id, metadata_json)
      VALUES (?, ?, 'SETTLE_UP', 'payment', ?, ?)
    `).run(
      group_id || null,
      payer_id,
      expenseId,
      JSON.stringify({ payer_name: payer?.first_name, receiver_name: receiver?.first_name, amount: numAmount, method: payment_method })
    );

    return expenseId;
  });

  const expenseId = transaction();
  res.json({ success: true, expense_id: expenseId });
});

// 13. Delete Expense (Soft Delete)
apiRouter.post('/delete_expense/:id', (req, res) => {
  const expenseId = parseInt(req.params.id, 10);
  db.prepare("UPDATE expenses SET deleted_at = datetime('now') WHERE id = ?").run(expenseId);
  res.json({ success: true });
});

// 14. Activity Notifications
apiRouter.get('/get_notifications', (req, res) => {
  const logs = db.prepare(`
    SELECT al.*, u.first_name, u.last_name, u.avatar_url, g.name as group_name
    FROM activity_logs al
    JOIN users u ON al.user_id = u.id
    LEFT JOIN groups g ON al.group_id = g.id
    ORDER BY al.created_at DESC
    LIMIT 30
  `).all();
  res.json({ notifications: logs });
});

// 15. Categories
apiRouter.get('/get_categories', (req, res) => {
  const categories = db.prepare('SELECT * FROM categories ORDER BY id ASC').all();
  res.json({ categories });
});

// 16. Comments on an Expense
apiRouter.get('/get_comments', (req, res) => {
  const expenseId = parseInt(req.query.expense_id as string, 10);
  const comments = db.prepare(`
    SELECT c.*, u.first_name, u.last_name, u.avatar_url
    FROM comments c
    JOIN users u ON c.user_id = u.id
    WHERE c.expense_id = ?
    ORDER BY c.created_at ASC
  `).all(expenseId);
  res.json({ comments });
});

apiRouter.post('/create_comment', (req, res) => {
  const { expense_id, content } = req.body;
  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Comment content cannot be empty' });
  }
  db.prepare('INSERT INTO comments (expense_id, user_id, content) VALUES (?, ?, ?)').run(
    expense_id,
    CURRENT_USER_ID,
    content.trim()
  );
  res.json({ success: true });
});
