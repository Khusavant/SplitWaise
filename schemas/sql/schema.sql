-- =============================================================================
-- Splitwise Clone: Production SQL Schema
-- Compatible with PostgreSQL 15+ and SQLite 3.35+
-- =============================================================================

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE,
    password_hash VARCHAR(255),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    default_currency VARCHAR(3) DEFAULT 'USD' NOT NULL,
    avatar_url VARCHAR(500),
    is_registered BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 2. Groups Table
CREATE TABLE IF NOT EXISTS groups (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    group_type VARCHAR(50) DEFAULT 'home' NOT NULL, -- home, trip, couple, other
    simplify_debts BOOLEAN DEFAULT TRUE NOT NULL,
    avatar_url VARCHAR(500),
    invite_code VARCHAR(64) UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 3. Group Members Junction Table
CREATE TABLE IF NOT EXISTS group_members (
    id SERIAL PRIMARY KEY,
    group_id INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'member' NOT NULL, -- admin, member
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uq_group_member UNIQUE (group_id, user_id)
);

-- 4. Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    parent_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    icon VARCHAR(100)
);

-- 5. Expenses Table
CREATE TABLE IF NOT EXISTS expenses (
    id SERIAL PRIMARY KEY,
    group_id INTEGER REFERENCES groups(id) ON DELETE CASCADE,
    created_by_user_id INTEGER NOT NULL REFERENCES users(id),
    description VARCHAR(255) NOT NULL,
    details TEXT,
    cost DECIMAL(12, 2) NOT NULL CHECK (cost > 0),
    currency_code VARCHAR(3) DEFAULT 'USD' NOT NULL,
    expense_date DATE DEFAULT CURRENT_DATE NOT NULL,
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    is_payment BOOLEAN DEFAULT FALSE NOT NULL,
    repeats BOOLEAN DEFAULT FALSE NOT NULL,
    repeat_interval VARCHAR(50) DEFAULT 'never' NOT NULL, -- never, weekly, fortnightly, monthly, yearly
    deleted_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 6. Expense Users Table (Individual Splits)
CREATE TABLE IF NOT EXISTS expense_users (
    id SERIAL PRIMARY KEY,
    expense_id INTEGER NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    paid_share DECIMAL(12, 2) DEFAULT 0.00 NOT NULL CHECK (paid_share >= 0),
    owed_share DECIMAL(12, 2) DEFAULT 0.00 NOT NULL CHECK (owed_share >= 0),
    net_balance DECIMAL(12, 2) NOT NULL, -- paid_share - owed_share
    CONSTRAINT uq_expense_user UNIQUE (expense_id, user_id)
);

-- 7. Friendships Table (1:1 Ledgers outside groups)
CREATE TABLE IF NOT EXISTS friendships (
    id SERIAL PRIMARY KEY,
    user_id_1 INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    user_id_2 INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'active' NOT NULL, -- active, pending, blocked
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_friendship_order CHECK (user_id_1 < user_id_2),
    CONSTRAINT uq_friendship_pair UNIQUE (user_id_1, user_id_2)
);

-- 8. Comments Table
CREATE TABLE IF NOT EXISTS comments (
    id SERIAL PRIMARY KEY,
    expense_id INTEGER NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 9. Activity Logs / Audit Trail
CREATE TABLE IF NOT EXISTS activity_logs (
    id SERIAL PRIMARY KEY,
    group_id INTEGER REFERENCES groups(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action_type VARCHAR(50) NOT NULL, -- CREATE_EXPENSE, UPDATE_EXPENSE, DELETE_EXPENSE, SETTLE_UP
    entity_type VARCHAR(50) NOT NULL, -- expense, group, payment, comment
    entity_id INTEGER NOT NULL,
    metadata_json TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- =============================================================================
-- High-Performance Indexes
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_expenses_group_date ON expenses(group_id, expense_date DESC) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_expense_users_user ON expense_users(user_id, expense_id);
CREATE INDEX IF NOT EXISTS idx_group_members_user ON group_members(user_id, group_id);
CREATE INDEX IF NOT EXISTS idx_friendships_lookup ON friendships(user_id_1, user_id_2);
CREATE INDEX IF NOT EXISTS idx_activity_group_date ON activity_logs(group_id, created_at DESC);

-- =============================================================================
-- Initial Categories Seed Data
-- =============================================================================
INSERT INTO categories (id, name, parent_id, icon) VALUES 
(1, 'General', NULL, 'file-text'),
(2, 'Food & Drink', NULL, 'utensils'),
(3, 'Groceries', 2, 'shopping-cart'),
(4, 'Dining Out', 2, 'coffee'),
(5, 'Liquor', 2, 'wine'),
(6, 'Home & Utilities', NULL, 'home'),
(7, 'Rent', 6, 'key'),
(8, 'Electricity', 6, 'zap'),
(9, 'Water', 6, 'droplet'),
(10, 'Internet / Cable', 6, 'wifi'),
(11, 'Transportation', NULL, 'truck'),
(12, 'Gas / Fuel', 11, 'fuel'),
(13, 'Taxi / Rideshare', 11, 'car'),
(14, 'Plane Tickets', 11, 'plane'),
(15, 'Entertainment', NULL, 'film'),
(16, 'Movies', 15, 'video'),
(17, 'Games', 15, 'gamepad-2'),
(99, 'Payment / Settlement', NULL, 'check-circle')
ON CONFLICT (id) DO NOTHING;
