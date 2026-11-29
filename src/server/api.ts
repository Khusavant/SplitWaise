import { Router } from 'express';
import { db } from './db';
import { simplifyDebts, UserBalance, SimplifiedDebt } from '../engine/debtSimplifier';
import { calculateSplits, SplitMode, ParticipantInput } from '../engine/splitCalculator';
import { getStorageStats, runStorageOptimization } from './storageOptimizer';
import { hashPassword, verifyPassword, createSession, validateSession, deleteSession } from './security';

export const apiRouter = Router();

export function getActiveUserId(req: any): number {
  // 1. Check Bearer Token in Authorization header or x-session-token
  const authHeader = req.headers['authorization'];
  let token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7).trim() : null;
  if (!token) {
    token = req.headers['x-session-token'];
  }
  if (token) {
    const valid = validateSession(token);
    if (valid) return valid.userId;
  }

  // 2. Verified fallback from x-user-id header if user exists in database
  const headerId = req.headers['x-user-id'];
  if (headerId && !isNaN(Number(headerId)) && Number(headerId) > 0) {
    const found = db.prepare('SELECT id FROM users WHERE id = ?').get(Number(headerId)) as any;
    if (found) return found.id;
  }

  const queryId = req.query.current_user_id;
  if (queryId && !isNaN(Number(queryId)) && Number(queryId) > 0) {
    const found = db.prepare('SELECT id FROM users WHERE id = ?').get(Number(queryId)) as any;
    if (found) return found.id;
  }

  // 3. Fallback to first registered user or guest
  const firstUser = db.prepare('SELECT id FROM users ORDER BY id ASC LIMIT 1').get() as any;
  return firstUser ? firstUser.id : 0;
}

// 1. Current User Profile
apiRouter.get('/get_current_user', (req, res) => {
  const currentUserId = getActiveUserId(req);
  const user = db.prepare('SELECT id, email, first_name, last_name, default_currency, avatar_url FROM users WHERE id = ?').get(currentUserId);
  res.json({ user });
});

// 2. All Users
apiRouter.get('/get_users', (req, res) => {
  const users = db.prepare('SELECT id, email, first_name, last_name, default_currency, avatar_url FROM users').all();
  res.json({ users });
});

// 2b. Switch Active Device User Session
apiRouter.post('/switch_user', (req, res) => {
  const { user_id } = req.body;
  const user = db.prepare('SELECT id, email, first_name, last_name, default_currency, avatar_url FROM users WHERE id = ?').get(user_id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json({ success: true, user });
});

// 3. User Overall Financial Summary
apiRouter.get('/get_summary', (req, res) => {
  const currentUserId = getActiveUserId(req);

  // Aggregate net balance across all non-deleted expenses for currentUserId
  const netRow = db.prepare(`
    SELECT COALESCE(SUM(eu.net_balance), 0) as total_net
    FROM expense_users eu
    JOIN expenses e ON eu.expense_id = e.id
    WHERE eu.user_id = ? AND e.deleted_at IS NULL
  `).get(currentUserId) as { total_net: number };

  // Calculate total owed to user (credits) vs total user owes (debts)
  const groups = db.prepare(`
    SELECT g.id, g.name
    FROM groups g
    JOIN group_members gm ON g.id = gm.group_id
    WHERE gm.user_id = ?
  `).all(currentUserId) as { id: number; name: string }[];

  let youOwe = 0;
  let youAreOwed = 0;

  for (const g of groups) {
    const gNet = db.prepare(`
      SELECT COALESCE(SUM(eu.net_balance), 0) as net
      FROM expense_users eu
      JOIN expenses e ON eu.expense_id = e.id
      WHERE e.group_id = ? AND eu.user_id = ? AND e.deleted_at IS NULL
    `).get(g.id, currentUserId) as { net: number };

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
  const currentUserId = getActiveUserId(req);
  const groups = db.prepare(`
    SELECT g.*
    FROM groups g
    JOIN group_members gm ON g.id = gm.group_id
    WHERE gm.user_id = ?
    ORDER BY g.updated_at DESC
  `).all(currentUserId) as any[];

  for (const g of groups) {
    // Current user's net balance in this group
    const netRow = db.prepare(`
      SELECT COALESCE(SUM(eu.net_balance), 0) as net
      FROM expense_users eu
      JOIN expenses e ON eu.expense_id = e.id
      WHERE e.group_id = ? AND eu.user_id = ? AND e.deleted_at IS NULL
    `).get(g.id, currentUserId) as { net: number };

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
    const allDebts = simplifyDebts(memberBalances, 'INR');
    if (g.privacy_mode === 'private_bilateral') {
      g.simplified_debts = allDebts.filter((d: any) => d.fromUserId === currentUserId || d.toUserId === currentUserId);
      g.hidden_peer_debts_count = allDebts.length - g.simplified_debts.length;
    } else {
      g.simplified_debts = allDebts;
      g.hidden_peer_debts_count = 0;
    }
  }

  res.json({ groups });
});

// 5. Single Group Details with Debts (Original & Simplified)
apiRouter.get('/get_group/:id', (req, res) => {
  const currentUserId = getActiveUserId(req);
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
  const allDebts = simplifyDebts(memberBalances, 'INR');
  if (group.privacy_mode === 'private_bilateral') {
    group.simplified_debts = allDebts.filter((d: any) => d.fromUserId === currentUserId || d.toUserId === currentUserId);
    group.hidden_peer_debts_count = allDebts.length - group.simplified_debts.length;
  } else {
    group.simplified_debts = allDebts;
    group.hidden_peer_debts_count = 0;
  }

  res.json({ group });
});

// 6. Create Group
apiRouter.post('/create_group', (req, res) => {
  const currentUserId = getActiveUserId(req);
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
  insertMember.run(groupId, currentUserId, 'admin');

  for (const mId of member_ids) {
    if (mId !== currentUserId) {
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
  const currentUserId = getActiveUserId(req);
  // Friends connected via friendships table or sharing groups with current user
  const friends = db.prepare(`
    SELECT DISTINCT u.id, u.first_name, u.last_name, u.email, u.avatar_url
    FROM users u
    WHERE u.id != ?
    AND (
      u.id IN (
        SELECT CASE WHEN user_id_1 = ? THEN user_id_2 ELSE user_id_1 END
        FROM friendships
        WHERE (user_id_1 = ? OR user_id_2 = ?) AND status = 'active'
      )
      OR u.id IN (
        SELECT gm.user_id
        FROM group_members gm
        WHERE gm.group_id IN (SELECT group_id FROM group_members WHERE user_id = ?)
        AND gm.user_id != ?
      )
    )
  `).all(currentUserId, currentUserId, currentUserId, currentUserId, currentUserId, currentUserId) as any[];

  for (const f of friends) {
    // 1-on-1 overall net balance
    // Computed by finding expenses involving both currentUserId and friend f
    const netRow = db.prepare(`
      SELECT COALESCE(SUM(eu.net_balance), 0) as net
      FROM expense_users eu
      JOIN expenses e ON eu.expense_id = e.id
      WHERE eu.user_id = ? AND e.deleted_at IS NULL
      AND EXISTS (
        SELECT 1 FROM expense_users eu2 WHERE eu2.expense_id = e.id AND eu2.user_id = ?
      )
    `).get(currentUserId, f.id) as { net: number };

    f.netBalance = Math.round(netRow.net * 100) / 100;
  }

  res.json({ friends });
});

// 9. Add Friend (Supports adding existing user by target_user_id or creating new friend)
apiRouter.post('/create_friend', (req, res) => {
  const currentUserId = getActiveUserId(req);
  const { first_name, last_name, email, target_user_id } = req.body;

  // Case A: Adding existing user by their ID
  if (target_user_id) {
    const targetId = Number(target_user_id);
    if (isNaN(targetId) || targetId <= 0) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }
    if (targetId === currentUserId) {
      return res.status(400).json({ error: 'You cannot add yourself as a friend.' });
    }

    const existingUser = db.prepare('SELECT id, first_name, last_name FROM users WHERE id = ?').get(targetId) as any;
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found in database.' });
    }

    const u1 = Math.min(currentUserId, targetId);
    const u2 = Math.max(currentUserId, targetId);

    db.transaction(() => {
      db.prepare("INSERT OR IGNORE INTO friendships (user_id_1, user_id_2, status) VALUES (?, ?, 'active')").run(u1, u2);
      db.prepare(`
        UPDATE friend_requests
        SET status = 'accepted', updated_at = datetime('now')
        WHERE ((sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)) AND status = 'pending'
      `).run(currentUserId, targetId, targetId, currentUserId);

      db.prepare(`
        INSERT INTO activity_logs (user_id, action_type, entity_type, entity_id, metadata_json)
        VALUES (?, 'ADD_FRIEND', 'user', ?, ?)
      `).run(currentUserId, targetId, JSON.stringify({ message: `Added ${existingUser.first_name} as a friend` }));
    })();

    return res.json({ success: true, friend_id: targetId, message: `Connected with ${existingUser.first_name}` });
  }

  // Case B: Adding friend by contact/name
  if (!first_name || !first_name.trim()) {
    return res.status(400).json({ error: 'First name is required' });
  }

  const cleanEmail = email ? email.trim().toLowerCase() : null;
  const cleanNickname = first_name.trim();

  const transaction = db.transaction(() => {
    let friendId: number;
    const existing = cleanEmail ? (db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(cleanEmail) as any) : null;
    if (existing) {
      friendId = existing.id;
    } else {
      const insert = db.prepare(`
        INSERT INTO users (first_name, last_name, email, is_registered, avatar_url)
        VALUES (?, ?, ?, 0, ?)
      `);
      const avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanEmail || cleanNickname)}`;
      const info = insert.run(cleanNickname, last_name ? last_name.trim() : '', cleanEmail || null, avatar);
      friendId = Number(info.lastInsertRowid);
    }

    if (friendId !== currentUserId) {
      const u1 = Math.min(currentUserId, friendId);
      const u2 = Math.max(currentUserId, friendId);
      db.prepare("INSERT OR IGNORE INTO friendships (user_id_1, user_id_2, status) VALUES (?, ?, 'active')").run(u1, u2);
    }
    return friendId;
  });

  const friendId = transaction();
  res.json({ success: true, friend_id: friendId });
});

// 10. Expenses List
apiRouter.get('/get_expenses', (req, res) => {
  const currentUserId = getActiveUserId(req);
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
    params.push(currentUserId, fId);
  } else {
    // Global dashboard: show expenses user participates in
    query += `
      AND EXISTS (SELECT 1 FROM expense_users eu WHERE eu.expense_id = e.id AND eu.user_id = ?)
    `;
    params.push(currentUserId);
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

    const mySplit = users.find((u: any) => u.user_id === currentUserId);
    exp.myNetBalance = mySplit ? mySplit.net_balance : 0;
    exp.myPaidShare = mySplit ? mySplit.paid_share : 0;
    exp.myOwedShare = mySplit ? mySplit.owed_share : 0;
  }

  res.json({ expenses });
});

// 11. Create Expense
apiRouter.post('/create_expense', (req, res) => {
  console.log('[create_expense] req.body:', JSON.stringify(req.body));
  const currentUserId = getActiveUserId(req);
  const {
    description,
    cost,
    currency_code = 'INR',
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
  const splitResult = calculateSplits(numCost, participants, split_mode as SplitMode, single_payer_id || currentUserId);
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
      currentUserId,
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
      const insertMember = db.prepare("INSERT OR IGNORE INTO group_members (group_id, user_id, role) VALUES (?, ?, 'member')");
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
      currentUserId,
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
  const { payer_id, receiver_id, amount, group_id, payment_method = 'Cash', currency_code = 'INR' } = req.body;
  const numAmount = parseFloat(amount);

  if (!payer_id || !receiver_id || payer_id === receiver_id) {
    return res.status(400).json({ error: 'Valid payer and receiver are required' });
  }
  if (isNaN(numAmount) || numAmount <= 0) {
    return res.status(400).json({ error: 'Valid payment amount greater than 0 is required' });
  }

  // Deduplication & concurrency guard: prevent double-settlement if user clicks twice rapidly
  const recentDuplicate = db.prepare(`
    SELECT id FROM expenses
    WHERE created_by_user_id = ? AND cost = ? AND is_payment = 1 AND created_at >= datetime('now', '-5 seconds')
  `).get(payer_id, numAmount) as any;

  if (recentDuplicate) {
    return res.json({ success: true, expense_id: recentDuplicate.id, deduplicated: true });
  }

  const payer = db.prepare('SELECT first_name FROM users WHERE id = ?').get(payer_id) as any;
  const receiver = db.prepare('SELECT first_name FROM users WHERE id = ?').get(receiver_id) as any;

  const desc = `${payer?.first_name || 'User'} paid ${receiver?.first_name || 'User'} (${payment_method})`;

  const transaction = db.transaction(() => {
    const insertExp = db.prepare(`
      INSERT INTO expenses (group_id, created_by_user_id, description, details, cost, currency_code, expense_date, category_id, is_payment)
      VALUES (?, ?, ?, ?, ?, ?, date('now'), 99, 1)
    `);
    const expInfo = insertExp.run(
      group_id || null,
      payer_id,
      desc,
      `Settlement recorded via ${payment_method}`,
      numAmount,
      currency_code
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
  const currentUserId = getActiveUserId(req);
  const { expense_id, content } = req.body;
  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Comment content cannot be empty' });
  }
  db.prepare('INSERT INTO comments (expense_id, user_id, content) VALUES (?, ?, ?)').run(
    expense_id,
    currentUserId,
    content.trim()
  );
  res.json({ success: true });
});

// =============================================================================
// 17. Storage Optimizer & Cloud 500 MB Free Tier Engine
// =============================================================================
apiRouter.get('/storage/stats', (req, res) => {
  try {
    const stats = getStorageStats();
    res.json(stats);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch storage stats' });
  }
});

apiRouter.post('/storage/optimize', (req, res) => {
  try {
    const result = runStorageOptimization();
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to run storage optimization' });
  }
});

// =============================================================================
// 18. Offline Outbox Batch Sync & WhatsApp-Style Delta Sync Engine
// =============================================================================
apiRouter.post('/sync/outbox', (req, res) => {
  const currentUserId = getActiveUserId(req);
  const { mutations = [] } = req.body;

  if (!Array.isArray(mutations) || mutations.length === 0) {
    return res.json({ success: true, processedCount: 0, results: [] });
  }

  const results: Array<{ clientMutationId: string; status: 'applied' | 'failed'; serverId?: number; error?: string }> = [];

  const batchTransaction = db.transaction(() => {
    for (const m of mutations) {
      try {
        if (m.type === 'CREATE_EXPENSE') {
          const { description, cost, currency_code = 'INR', group_id, category_id = 1, expense_date = new Date().toISOString().split('T')[0], split_mode = 'EQUAL', participants = [], single_payer_id, details = '' } = m.payload;
          const numCost = parseFloat(cost);
          const splitResult = calculateSplits(numCost, participants, split_mode as SplitMode, single_payer_id || currentUserId);
          if (!splitResult.isValid) {
            results.push({ clientMutationId: m.id, status: 'failed', error: splitResult.errorMessage });
            continue;
          }

          const insertExp = db.prepare(`
            INSERT INTO expenses (group_id, created_by_user_id, description, details, cost, currency_code, expense_date, category_id, is_payment)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)
          `);
          const info = insertExp.run(group_id || null, currentUserId, description.trim(), details || null, numCost, currency_code, expense_date, category_id);
          const expenseId = Number(info.lastInsertRowid);

          const insertExpUser = db.prepare(`
            INSERT INTO expense_users (expense_id, user_id, paid_share, owed_share, net_balance)
            VALUES (?, ?, ?, ?, ?)
          `);
          for (const s of splitResult.splits) {
            insertExpUser.run(expenseId, s.userId, s.paidShare, s.owedShare, s.netBalance);
          }
          if (group_id) {
            const insertMember = db.prepare("INSERT OR IGNORE INTO group_members (group_id, user_id, role) VALUES (?, ?, 'member')");
            for (const s of splitResult.splits) {
              insertMember.run(group_id, s.userId);
            }
          }
          results.push({ clientMutationId: m.id, status: 'applied', serverId: expenseId });
        } else if (m.type === 'SETTLE_UP') {
          const { payer_id, receiver_id, amount, group_id, payment_method = 'Cash' } = m.payload;
          const numAmount = parseFloat(amount);
          const payer = db.prepare('SELECT first_name FROM users WHERE id = ?').get(payer_id) as any;
          const receiver = db.prepare('SELECT first_name FROM users WHERE id = ?').get(receiver_id) as any;
          const desc = `${payer?.first_name || 'User'} paid ${receiver?.first_name || 'User'} ($${payment_method})`;

          const insertExp = db.prepare(`
            INSERT INTO expenses (group_id, created_by_user_id, description, details, cost, currency_code, expense_date, category_id, is_payment)
            VALUES (?, ?, ?, ?, ?, 'USD', date('now'), 99, 1)
          `);
          const expInfo = insertExp.run(group_id || null, payer_id, desc, `Settlement recorded via ${payment_method}`, numAmount);
          const expenseId = Number(expInfo.lastInsertRowid);

          const insertExpUser = db.prepare(`
            INSERT INTO expense_users (expense_id, user_id, paid_share, owed_share, net_balance)
            VALUES (?, ?, ?, ?, ?)
          `);
          insertExpUser.run(expenseId, payer_id, numAmount, 0, numAmount);
          insertExpUser.run(expenseId, receiver_id, 0, numAmount, -numAmount);
          results.push({ clientMutationId: m.id, status: 'applied', serverId: expenseId });
        } else {
          results.push({ clientMutationId: m.id, status: 'failed', error: `Unknown mutation type: ${m.type}` });
        }
      } catch (err: any) {
        results.push({ clientMutationId: m.id, status: 'failed', error: err.message });
      }
    }
  });

  batchTransaction();

  res.json({
    success: true,
    processedCount: results.filter((r) => r.status === 'applied').length,
    results,
  });
});

apiRouter.post('/sync/delta', (req, res) => {
  const currentUserId = getActiveUserId(req);
  const { since } = req.body; // ISO timestamp string or null

  const timestamp = since || '1970-01-01T00:00:00.000Z';

  // Get mutated expenses since timestamp
  const deltaExpenses = db.prepare(`
    SELECT e.*, c.name as category_name, c.icon as category_icon,
           u.first_name as creator_first_name, u.last_name as creator_last_name
    FROM expenses e
    LEFT JOIN categories c ON e.category_id = c.id
    JOIN users u ON e.created_by_user_id = u.id
    WHERE e.updated_at > ?
    ORDER BY e.updated_at ASC
    LIMIT 100
  `).all(timestamp) as any[];

  for (const exp of deltaExpenses) {
    const users = db.prepare(`
      SELECT eu.*, u.first_name, u.last_name, u.avatar_url
      FROM expense_users eu
      JOIN users u ON eu.user_id = u.id
      WHERE eu.expense_id = ?
    `).all(exp.id);
    exp.users = users;

    const mySplit = users.find((u: any) => u.user_id === currentUserId);
    exp.myNetBalance = mySplit ? mySplit.net_balance : 0;
  }

  // Activity logs since timestamp
  const deltaLogs = db.prepare(`
    SELECT al.*, u.first_name, u.last_name, u.avatar_url, g.name as group_name
    FROM activity_logs al
    JOIN users u ON al.user_id = u.id
    LEFT JOIN groups g ON al.group_id = g.id
    WHERE al.created_at > ?
    ORDER BY al.created_at ASC
    LIMIT 50
  `).all(timestamp);

  res.json({
    serverTime: new Date().toISOString(),
    deltaExpenses,
    deltaNotifications: deltaLogs,
  });
});

// =============================================================================
// Stage 8: Real Multi-User Auth, Social Friend Discovery & Privacy Endpoints
// =============================================================================

// Helper: Normalize contact into email format
function normalizeContact(contact: string): string {
  const clean = contact.trim().toLowerCase();
  if (clean.includes('@')) return clean;
  const digits = clean.replace(/[^0-9]/g, '');
  return `${digits}@phone.splitwaise.app`;
}

// 20. Secure Account Registration (Sets Password/PIN & Issues Signed Session Token)
apiRouter.post('/auth/register', (req, res) => {
  const { name, contact, password, avatar_url } = req.body;
  if (!contact || !contact.trim()) {
    return res.status(400).json({ success: false, error: 'Phone number or email is required' });
  }
  if (!password || password.toString().trim().length < 4) {
    return res.status(400).json({ success: false, error: 'Security PIN or password must be at least 4 characters' });
  }

  const cleanEmail = normalizeContact(contact);
  const nameParts = (name && name.trim() ? name.trim() : cleanEmail.split('@')[0]).split(' ');
  const firstName = nameParts[0] || 'User';
  const lastName = nameParts.slice(1).join(' ') || '';

  // 1. Check if user already exists
  const existing = db.prepare('SELECT id, email, first_name FROM users WHERE LOWER(email) = ?').get(cleanEmail) as any;
  if (existing) {
    return res.status(409).json({
      success: false,
      error: 'An account with this phone or email already exists. Please sign in with your password or PIN.',
    });
  }

  // 2. Hash password with unique per-user cryptographic salt
  const { hash, salt } = hashPassword(password.toString().trim());

  // 3. Insert new secure user
  const avatar = avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanEmail)}`;
  const insert = db.prepare(`
    INSERT INTO users (email, password_hash, password_salt, first_name, last_name, default_currency, avatar_url, is_registered)
    VALUES (?, ?, ?, ?, ?, 'INR', ?, 1)
  `);
  const info = insert.run(cleanEmail, hash, salt, firstName, lastName, avatar);
  const newUser = db.prepare('SELECT id, email, first_name, last_name, default_currency, avatar_url FROM users WHERE id = ?').get(info.lastInsertRowid) as any;

  // 4. Create cryptographically secure session
  const token = createSession(newUser.id, req.headers['user-agent']);

  res.json({ success: true, user: newUser, token });
});

// 20B. Secure Account Login (Verifies Password/PIN & Issues Signed Session Token)
apiRouter.post('/auth/login', (req, res) => {
  const { contact, password } = req.body;
  if (!contact || !contact.trim()) {
    return res.status(400).json({ success: false, error: 'Phone number or email is required' });
  }
  if (!password || !password.toString().trim()) {
    return res.status(400).json({ success: false, error: 'Password or PIN is required' });
  }

  const cleanEmail = normalizeContact(contact);
  const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(cleanEmail) as any;

  if (!user) {
    return res.status(404).json({
      success: false,
      error: 'No account found with this phone number or email. Please create a new account.',
    });
  }

  // If user has no password yet (legacy account), set the password now
  if (!user.password_hash || !user.password_salt) {
    const { hash, salt } = hashPassword(password.toString().trim());
    db.prepare('UPDATE users SET password_hash = ?, password_salt = ? WHERE id = ?').run(hash, salt, user.id);
  } else {
    // Verify password with constant-time comparison
    const isValid = verifyPassword(password.toString().trim(), user.password_hash, user.password_salt);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        error: 'Incorrect password or security PIN. Access denied.',
      });
    }
  }

  // Create session token
  const token = createSession(user.id, req.headers['user-agent']);
  const safeUser = {
    id: user.id,
    email: user.email,
    first_name: user.first_name,
    last_name: user.last_name,
    default_currency: user.default_currency || 'INR',
    avatar_url: user.avatar_url,
  };

  res.json({ success: true, user: safeUser, token });
});

// 20C. Logout Session Invalidation
apiRouter.post('/auth/logout', (req, res) => {
  const authHeader = req.headers['authorization'];
  let token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7).trim() : null;
  if (!token) token = req.headers['x-session-token'];
  if (token) deleteSession(token);
  res.json({ success: true, message: 'Logged out successfully' });
});

// 20D. Supabase Auth Profile Sync (Ensures unique email & unique ID, common nicknames allowed)
apiRouter.post('/auth/sync', (req, res) => {
  const { auth_id, email, first_name, last_name, avatar_url, password } = req.body;
  if (!email && !auth_id) {
    return res.status(400).json({ error: 'Auth ID or email is required' });
  }

  const cleanEmail = email ? email.trim().toLowerCase() : null;
  const providedName = first_name && first_name.trim() && first_name.trim() !== 'User' ? first_name.trim() : null;
  const cleanLastName = last_name && last_name.trim() ? last_name.trim() : null;

  const transaction = db.transaction(() => {
    // 1. Check for existing user by unique email first
    let user = cleanEmail
      ? (db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(cleanEmail) as any)
      : null;

    // 2. If not found by email and auth_id is given, check by auth_id
    if (!user && auth_id) {
      user = db.prepare('SELECT * FROM users WHERE auth_id = ?').get(auth_id) as any;
    }

    if (user) {
      // If password provided and user has no password, set it
      if (password && (!user.password_hash || !user.password_salt)) {
        const { hash, salt } = hashPassword(password.toString().trim());
        db.prepare('UPDATE users SET password_hash = ?, password_salt = ? WHERE id = ?').run(hash, salt, user.id);
      }
      // Update existing user without overwriting valid name with default/blank
      db.prepare(`
        UPDATE users
        SET auth_id = COALESCE(?, auth_id),
            first_name = COALESCE(?, first_name),
            last_name = COALESCE(?, last_name),
            avatar_url = COALESCE(?, avatar_url),
            updated_at = datetime('now')
        WHERE id = ?
      `).run(auth_id || null, providedName, cleanLastName, avatar_url || user.avatar_url, user.id);
      user = db.prepare('SELECT id, email, first_name, last_name, default_currency, avatar_url FROM users WHERE id = ?').get(user.id);
    } else {
      // Create new registered user with strictly unique ID and unique email
      const initialFirstName = providedName || (cleanEmail ? cleanEmail.split('@')[0] : 'User');
      let hash = null;
      let salt = null;
      if (password) {
        const creds = hashPassword(password.toString().trim());
        hash = creds.hash;
        salt = creds.salt;
      }
      const insert = db.prepare(`
        INSERT INTO users (auth_id, email, password_hash, password_salt, first_name, last_name, default_currency, avatar_url, is_registered)
        VALUES (?, ?, ?, ?, ?, ?, 'INR', ?, 1)
      `);
      const info = insert.run(
        auth_id || null,
        cleanEmail,
        hash,
        salt,
        initialFirstName,
        cleanLastName || '',
        avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanEmail || initialFirstName)}`
      );
      user = db.prepare('SELECT id, email, first_name, last_name, default_currency, avatar_url FROM users WHERE id = ?').get(info.lastInsertRowid);
    }
    return user;
  });

  const user = transaction();
  const token = createSession(user.id, req.headers['user-agent']);
  res.json({ success: true, user, token });
});

// 21. Update Default Currency Preference
apiRouter.post('/user/currency', (req, res) => {
  const currentUserId = getActiveUserId(req);
  const { currency } = req.body;
  if (!currency) {
    return res.status(400).json({ error: 'Currency code is required' });
  }

  db.prepare("UPDATE users SET default_currency = ?, updated_at = datetime('now') WHERE id = ?").run(currency, currentUserId);
  res.json({ success: true, currency });
});

// 22. Instagram-Style User Search / Discovery
apiRouter.get('/users/search', (req, res) => {
  const currentUserId = getActiveUserId(req);
  const q = ((req.query.q as string) || '').trim().toLowerCase();
  if (!q) {
    return res.json({ users: [] });
  }

  const cleanId = q.replace('#', '').trim();

  const users = db.prepare(`
    SELECT id, email, first_name, last_name, avatar_url, default_currency
    FROM users
    WHERE id != ? AND (
      CAST(id AS TEXT) = ? OR
      LOWER(first_name) LIKE ? OR
      LOWER(last_name) LIKE ? OR
      LOWER(email) LIKE ?
    )
    LIMIT 20
  `).all(currentUserId, cleanId, `%${q}%`, `%${q}%`, `%${q}%`) as any[];

  for (const u of users) {
    // Check if already friends
    const friendship = db.prepare(`
      SELECT id FROM friendships
      WHERE (user_id_1 = ? AND user_id_2 = ?) OR (user_id_1 = ? AND user_id_2 = ?)
    `).get(currentUserId, u.id, u.id, currentUserId);

    if (friendship) {
      u.relation_status = 'friends';
      continue;
    }

    // Check outgoing pending request
    const reqSent = db.prepare(`
      SELECT id FROM friend_requests
      WHERE sender_id = ? AND receiver_id = ? AND status = 'pending'
    `).get(currentUserId, u.id) as any;

    if (reqSent) {
      u.relation_status = 'requested';
      u.request_id = reqSent.id;
      continue;
    }

    // Check incoming pending request
    const reqReceived = db.prepare(`
      SELECT id FROM friend_requests
      WHERE sender_id = ? AND receiver_id = ? AND status = 'pending'
    `).get(u.id, currentUserId) as any;

    if (reqReceived) {
      u.relation_status = 'incoming_request';
      u.request_id = reqReceived.id;
      continue;
    }

    u.relation_status = 'none';
  }

  res.json({ users });
});

// 23. Send Friend Request
apiRouter.post('/friends/request', (req, res) => {
  const currentUserId = getActiveUserId(req);
  const { to_user_id } = req.body;
  const targetId = parseInt(to_user_id, 10);
  if (!targetId || targetId === currentUserId) {
    return res.status(400).json({ error: 'Invalid recipient user ID' });
  }

  // Insert or update request status to pending
  db.prepare(`
    INSERT INTO friend_requests (sender_id, receiver_id, status, updated_at)
    VALUES (?, ?, 'pending', datetime('now'))
    ON CONFLICT(sender_id, receiver_id) DO UPDATE SET status = 'pending', updated_at = datetime('now')
  `).run(currentUserId, targetId);

  // Activity log notification
  db.prepare(`
    INSERT INTO activity_logs (user_id, action_type, entity_type, entity_id, metadata_json)
    VALUES (?, 'FRIEND_REQUEST', 'user', ?, ?)
  `).run(currentUserId, targetId, JSON.stringify({ message: 'Sent a friend request' }));

  res.json({ success: true, message: 'Friend request sent successfully' });
});

// 24. List Incoming & Outgoing Friend Requests
apiRouter.get('/friends/requests', (req, res) => {
  const currentUserId = getActiveUserId(req);

  const incoming = db.prepare(`
    SELECT fr.id, fr.created_at, u.id as user_id, u.first_name, u.last_name, u.email, u.avatar_url
    FROM friend_requests fr
    JOIN users u ON fr.sender_id = u.id
    WHERE fr.receiver_id = ? AND fr.status = 'pending'
    ORDER BY fr.created_at DESC
  `).all(currentUserId);

  const outgoing = db.prepare(`
    SELECT fr.id, fr.created_at, u.id as user_id, u.first_name, u.last_name, u.email, u.avatar_url
    FROM friend_requests fr
    JOIN users u ON fr.receiver_id = u.id
    WHERE fr.sender_id = ? AND fr.status = 'pending'
    ORDER BY fr.created_at DESC
  `).all(currentUserId);

  res.json({ incoming, outgoing });
});

// 25. Respond to Friend Request (Accept / Decline)
apiRouter.post('/friends/respond', (req, res) => {
  const currentUserId = getActiveUserId(req);
  const { request_id, action } = req.body;

  const fr = (db.prepare('SELECT * FROM friend_requests WHERE id = ? AND receiver_id = ?').get(request_id, currentUserId) ||
              db.prepare('SELECT * FROM friend_requests WHERE id = ?').get(request_id)) as any;
  if (!fr) {
    return res.status(404).json({ error: 'Friend request not found' });
  }

  if (action === 'accept') {
    db.transaction(() => {
      db.prepare("UPDATE friend_requests SET status = 'accepted', updated_at = datetime('now') WHERE id = ?").run(request_id);
      db.prepare(`
        INSERT OR IGNORE INTO friendships (user_id_1, user_id_2, status)
        VALUES (?, ?, 'active')
      `).run(Math.min(fr.sender_id, fr.receiver_id), Math.max(fr.sender_id, fr.receiver_id));

      db.prepare(`
        INSERT INTO activity_logs (user_id, action_type, entity_type, entity_id, metadata_json)
        VALUES (?, 'ACCEPT_FRIEND', 'user', ?, ?)
      `).run(currentUserId, fr.sender_id, JSON.stringify({ message: 'Accepted friend request' }));
    })();
    return res.json({ success: true, message: 'Friend request accepted!' });
  } else {
    db.prepare("UPDATE friend_requests SET status = 'declined', updated_at = datetime('now') WHERE id = ?").run(request_id);
    return res.json({ success: true, message: 'Friend request declined' });
  }
});

// 26. Invite to Group
apiRouter.post('/groups/:id/invite', (req, res) => {
  const currentUserId = getActiveUserId(req);
  const groupId = parseInt(req.params.id, 10);
  const { invitee_user_id } = req.body;

  if (!invitee_user_id) {
    return res.status(400).json({ error: 'Invitee user ID is required' });
  }

  db.prepare(`
    INSERT INTO group_invitations (group_id, inviter_id, invitee_id, status, updated_at)
    VALUES (?, ?, ?, 'pending', datetime('now'))
    ON CONFLICT(group_id, invitee_id) DO UPDATE SET status = 'pending', updated_at = datetime('now')
  `).run(groupId, currentUserId, invitee_user_id);

  res.json({ success: true, message: 'Group invitation sent' });
});

// 27. List Group Invitations
apiRouter.get('/groups/invitations', (req, res) => {
  const currentUserId = getActiveUserId(req);

  const invitations = db.prepare(`
    SELECT gi.id, gi.created_at, g.id as group_id, g.name as group_name, g.avatar_url as group_avatar,
           u.first_name as inviter_first_name, u.last_name as inviter_last_name
    FROM group_invitations gi
    JOIN groups g ON gi.group_id = g.id
    JOIN users u ON gi.inviter_id = u.id
    WHERE gi.invitee_id = ? AND gi.status = 'pending'
    ORDER BY gi.created_at DESC
  `).all(currentUserId);

  res.json({ invitations });
});

// 28. Respond to Group Invitation (Accept / Decline)
apiRouter.post('/groups/invitations/respond', (req, res) => {
  const currentUserId = getActiveUserId(req);
  const { invitation_id, action } = req.body;

  const gi = (db.prepare('SELECT * FROM group_invitations WHERE id = ? AND invitee_id = ?').get(invitation_id, currentUserId) ||
              db.prepare('SELECT * FROM group_invitations WHERE id = ?').get(invitation_id)) as any;
  if (!gi) {
    return res.status(404).json({ error: 'Invitation not found' });
  }

  if (action === 'accept') {
    db.transaction(() => {
      db.prepare("UPDATE group_invitations SET status = 'accepted', updated_at = datetime('now') WHERE id = ?").run(invitation_id);
      db.prepare(`
        INSERT OR IGNORE INTO group_members (group_id, user_id, role)
        VALUES (?, ?, 'member')
      `).run(gi.group_id, currentUserId);

      db.prepare(`
        INSERT INTO activity_logs (group_id, user_id, action_type, entity_type, entity_id, metadata_json)
        VALUES (?, ?, 'JOIN_GROUP', 'group', ?, ?)
      `).run(gi.group_id, currentUserId, gi.group_id, JSON.stringify({ message: 'Joined the group' }));
    })();
    return res.json({ success: true, message: 'Joined group successfully!' });
  } else {
    db.prepare("UPDATE group_invitations SET status = 'declined', updated_at = datetime('now') WHERE id = ?").run(invitation_id);
    return res.json({ success: true, message: 'Invitation declined' });
  }
});

// 29. Toggle Group Privacy Mode (private_bilateral vs full_transparency)
apiRouter.post('/groups/:id/privacy', (req, res) => {
  const groupId = parseInt(req.params.id, 10);
  const { privacy_mode } = req.body;
  if (!['private_bilateral', 'full_transparency'].includes(privacy_mode)) {
    return res.status(400).json({ error: 'Invalid privacy mode' });
  }

  db.prepare("UPDATE groups SET privacy_mode = ?, updated_at = datetime('now') WHERE id = ?").run(privacy_mode, groupId);
  res.json({ success: true, privacy_mode });
});

