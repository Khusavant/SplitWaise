import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, '../../splitwise.db');

export const db = new Database(DB_PATH);

// Enable WAL mode for high concurrency
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      password_hash TEXT,
      first_name TEXT NOT NULL,
      last_name TEXT,
      default_currency TEXT DEFAULT 'USD' NOT NULL,
      avatar_url TEXT,
      is_registered INTEGER DEFAULT 1 NOT NULL,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL,
      updated_at TEXT DEFAULT (datetime('now')) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS groups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      group_type TEXT DEFAULT 'home' NOT NULL,
      simplify_debts INTEGER DEFAULT 1 NOT NULL,
      privacy_mode TEXT DEFAULT 'private_bilateral' NOT NULL,
      avatar_url TEXT,
      invite_code TEXT UNIQUE,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL,
      updated_at TEXT DEFAULT (datetime('now')) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS group_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      group_id INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role TEXT DEFAULT 'member' NOT NULL,
      joined_at TEXT DEFAULT (datetime('now')) NOT NULL,
      UNIQUE(group_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS friend_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      receiver_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      status TEXT DEFAULT 'pending' NOT NULL,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL,
      updated_at TEXT DEFAULT (datetime('now')) NOT NULL,
      UNIQUE(sender_id, receiver_id)
    );

    CREATE TABLE IF NOT EXISTS group_invitations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      group_id INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
      inviter_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      invitee_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      status TEXT DEFAULT 'pending' NOT NULL,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL,
      updated_at TEXT DEFAULT (datetime('now')) NOT NULL,
      UNIQUE(group_id, invitee_id)
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      parent_id INTEGER,
      icon TEXT
    );

    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      group_id INTEGER REFERENCES groups(id) ON DELETE CASCADE,
      created_by_user_id INTEGER NOT NULL REFERENCES users(id),
      description TEXT NOT NULL,
      details TEXT,
      cost REAL NOT NULL CHECK (cost > 0),
      currency_code TEXT DEFAULT 'USD' NOT NULL,
      expense_date TEXT DEFAULT (date('now')) NOT NULL,
      category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
      is_payment INTEGER DEFAULT 0 NOT NULL,
      repeats INTEGER DEFAULT 0 NOT NULL,
      repeat_interval TEXT DEFAULT 'never' NOT NULL,
      deleted_at TEXT,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL,
      updated_at TEXT DEFAULT (datetime('now')) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS expense_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      expense_id INTEGER NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      paid_share REAL DEFAULT 0.0 NOT NULL,
      owed_share REAL DEFAULT 0.0 NOT NULL,
      net_balance REAL NOT NULL,
      UNIQUE(expense_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS friendships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id_1 INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      user_id_2 INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      status TEXT DEFAULT 'active' NOT NULL,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL,
      UNIQUE(user_id_1, user_id_2)
    );

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      expense_id INTEGER NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      group_id INTEGER REFERENCES groups(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      action_type TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id INTEGER NOT NULL,
      metadata_json TEXT,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_expenses_group ON expenses(group_id, expense_date);
    CREATE INDEX IF NOT EXISTS idx_expense_users ON expense_users(user_id, expense_id);
    CREATE INDEX IF NOT EXISTS idx_group_members ON group_members(user_id, group_id);
    CREATE INDEX IF NOT EXISTS idx_activity_logs ON activity_logs(group_id, created_at DESC);
  `);

  // Safe schema migrations for existing SQLite databases
  try { db.exec(`ALTER TABLE groups ADD COLUMN privacy_mode TEXT DEFAULT 'private_bilateral' NOT NULL`); } catch (e) {}
  try { db.exec(`ALTER TABLE users ADD COLUMN auth_id TEXT`); } catch (e) {}
  try { db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_nocase ON users(email COLLATE NOCASE)`); } catch (e) {}

  // Seed Categories
  const catCount = db.prepare('SELECT COUNT(*) as count FROM categories').get() as { count: number };
  if (catCount.count === 0) {
    const insertCat = db.prepare('INSERT INTO categories (id, name, parent_id, icon) VALUES (?, ?, ?, ?)');
    insertCat.run(1, 'General', null, 'file-text');
    insertCat.run(2, 'Food & Drink', null, 'utensils');
    insertCat.run(3, 'Groceries', 2, 'shopping-cart');
    insertCat.run(4, 'Dining Out', 2, 'coffee');
    insertCat.run(5, 'Home & Rent', null, 'home');
    insertCat.run(6, 'Utilities & Wi-Fi', null, 'zap');
    insertCat.run(7, 'Transportation & Flights', null, 'plane');
    insertCat.run(8, 'Entertainment & Movies', null, 'film');
    insertCat.run(99, 'Payment / Settlement', null, 'check-circle');
  }

  // Seed Initial Demo Data if empty
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userCount.count === 0) {
    console.log('🌱 Seeding initial Splitwise demo dataset...');

    const insertUser = db.prepare(`
      INSERT INTO users (id, email, password_hash, first_name, last_name, default_currency, avatar_url, is_registered)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `);
    insertUser.run(1, 'khush@example.com', 'hash', 'Khush', 'Patel', 'USD', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150');
    insertUser.run(2, 'sarah@example.com', 'hash', 'Sarah', 'Chen', 'USD', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150');
    insertUser.run(3, 'alex@example.com', 'hash', 'Alex', 'Miller', 'USD', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150');
    insertUser.run(4, 'david@example.com', 'hash', 'David', 'Kim', 'USD', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150');

    // Groups
    const insertGroup = db.prepare(`
      INSERT INTO groups (id, name, group_type, simplify_debts, avatar_url, invite_code)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertGroup.run(1, 'Apartment 4B', 'home', 1, '🏠', 'APT4B-INVITE');
    insertGroup.run(2, 'Tokyo Vacation 2026', 'trip', 1, '✈️', 'TOKYO-TRIP');

    // Group Members
    const insertMember = db.prepare('INSERT INTO group_members (group_id, user_id, role) VALUES (?, ?, ?)');
    insertMember.run(1, 1, 'admin');
    insertMember.run(1, 2, 'member');
    insertMember.run(1, 3, 'member');

    insertMember.run(2, 1, 'admin');
    insertMember.run(2, 2, 'member');
    insertMember.run(2, 3, 'member');
    insertMember.run(2, 4, 'member');

    // Friendships
    const insertFriend = db.prepare('INSERT INTO friendships (user_id_1, user_id_2, status) VALUES (?, ?, ?)');
    insertFriend.run(1, 2, 'active');
    insertFriend.run(1, 3, 'active');
    insertFriend.run(1, 4, 'active');

    // Seed Expenses
    const insertExp = db.prepare(`
      INSERT INTO expenses (id, group_id, created_by_user_id, description, details, cost, currency_code, expense_date, category_id, is_payment)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertExpUser = db.prepare(`
      INSERT INTO expense_users (expense_id, user_id, paid_share, owed_share, net_balance)
      VALUES (?, ?, ?, ?, ?)
    `);

    // Expense 1: Groceries at Trader Joe's in Apt 4B ($120 paid by Khush, split equal 3-ways)
    insertExp.run(1, 1, 1, "Trader Joe's Groceries", "Weekly groceries, milk, eggs, pantry supplies", 120.00, 'USD', '2026-11-20', 3, 0);
    insertExpUser.run(1, 1, 120.00, 40.00, 80.00);
    insertExpUser.run(1, 2, 0.00, 40.00, -40.00);
    insertExpUser.run(1, 3, 0.00, 40.00, -40.00);

    // Expense 2: High-speed Wi-Fi in Apt 4B ($75 paid by Sarah, split equal 3-ways)
    insertExp.run(2, 1, 2, 'Fiber Internet Bill', 'Monthly fiber internet plan', 75.00, 'USD', '2026-11-22', 6, 0);
    insertExpUser.run(2, 1, 0.00, 25.00, -25.00);
    insertExpUser.run(2, 2, 75.00, 25.00, 50.00);
    insertExpUser.run(2, 3, 0.00, 25.00, -25.00);

    // Expense 3: Shibuya Ramen in Tokyo ($100 paid by Alex, split across 4)
    insertExp.run(3, 2, 3, 'Shibuya Ichiran Ramen', 'Group dinner after arrival', 100.00, 'USD', '2026-11-24', 4, 0);
    insertExpUser.run(3, 1, 0.00, 25.00, -25.00);
    insertExpUser.run(3, 2, 0.00, 25.00, -25.00);
    insertExpUser.run(3, 3, 100.00, 25.00, 75.00);
    insertExpUser.run(3, 4, 0.00, 25.00, -25.00);

    // Activity Logs
    const insertLog = db.prepare(`
      INSERT INTO activity_logs (group_id, user_id, action_type, entity_type, entity_id, metadata_json)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertLog.run(1, 1, 'CREATE_EXPENSE', 'expense', 1, JSON.stringify({ description: "Trader Joe's Groceries", cost: 120.00 }));
    insertLog.run(1, 2, 'CREATE_EXPENSE', 'expense', 2, JSON.stringify({ description: 'Fiber Internet Bill', cost: 75.00 }));
    insertLog.run(2, 3, 'CREATE_EXPENSE', 'expense', 3, JSON.stringify({ description: 'Shibuya Ichiran Ramen', cost: 100.00 }));

    console.log('✅ Splitwise demo database initialized with groups, expenses, and members!');
  }

  // Seed initial demo friend request and group invitation if empty
  try {
    const reqCount = db.prepare('SELECT COUNT(*) as count FROM friend_requests').get() as { count: number };
    if (reqCount.count === 0) {
      db.prepare(`
        INSERT OR IGNORE INTO friend_requests (id, sender_id, receiver_id, status)
        VALUES (991, 3, 1, 'pending')
      `).run();
    }

    const invCount = db.prepare('SELECT COUNT(*) as count FROM group_invitations').get() as { count: number };
    if (invCount.count === 0) {
      db.prepare(`
        INSERT OR IGNORE INTO group_invitations (id, group_id, inviter_id, invitee_id, status)
        VALUES (501, 2, 2, 1, 'pending')
      `).run();
    }
  } catch (e) {
    // ignore
  }
}
