-- =============================================================================
-- SplitWaise: Live Production Supabase Migration
-- Project Reference: cesdicdxkpvowrqobfnm
-- Project URL: https://cesdicdxkpvowrqobfnm.supabase.co
-- Run this in your Supabase Dashboard -> SQL Editor (Click 'Run')
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Users Table (Public Profile synced with Supabase Auth)
CREATE TABLE IF NOT EXISTS public.users (
    id SERIAL PRIMARY KEY,
    auth_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    email VARCHAR(255) UNIQUE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    default_currency VARCHAR(3) DEFAULT 'USD' NOT NULL,
    avatar_url VARCHAR(500),
    is_registered BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Groups Table
CREATE TABLE IF NOT EXISTS public.groups (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    group_type VARCHAR(50) DEFAULT 'home' NOT NULL, -- home, trip, couple, other
    simplify_debts BOOLEAN DEFAULT TRUE NOT NULL,
    avatar_url VARCHAR(500),
    invite_code VARCHAR(64) UNIQUE DEFAULT encode(gen_random_bytes(6), 'hex'),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Group Members Junction Table
CREATE TABLE IF NOT EXISTS public.group_members (
    id SERIAL PRIMARY KEY,
    group_id INTEGER NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'member' NOT NULL, -- admin, member
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT uq_group_member UNIQUE (group_id, user_id)
);

-- 4. Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    parent_id INTEGER REFERENCES public.categories(id) ON DELETE SET NULL,
    icon VARCHAR(100)
);

-- 5. Expenses Table
CREATE TABLE IF NOT EXISTS public.expenses (
    id SERIAL PRIMARY KEY,
    group_id INTEGER REFERENCES public.groups(id) ON DELETE CASCADE,
    created_by_user_id INTEGER NOT NULL REFERENCES public.users(id),
    description VARCHAR(255) NOT NULL,
    details TEXT,
    cost DECIMAL(12, 2) NOT NULL CHECK (cost > 0),
    currency_code VARCHAR(3) DEFAULT 'USD' NOT NULL,
    expense_date DATE DEFAULT CURRENT_DATE NOT NULL,
    category_id INTEGER REFERENCES public.categories(id) ON DELETE SET NULL,
    is_payment BOOLEAN DEFAULT FALSE NOT NULL,
    repeats BOOLEAN DEFAULT FALSE NOT NULL,
    repeat_interval VARCHAR(50) DEFAULT 'never' NOT NULL,
    deleted_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Expense Users (Splits Ledger)
CREATE TABLE IF NOT EXISTS public.expense_users (
    id SERIAL PRIMARY KEY,
    expense_id INTEGER NOT NULL REFERENCES public.expenses(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    paid_share DECIMAL(12, 2) DEFAULT 0.00 NOT NULL CHECK (paid_share >= 0),
    owed_share DECIMAL(12, 2) DEFAULT 0.00 NOT NULL CHECK (owed_share >= 0),
    net_balance DECIMAL(12, 2) NOT NULL, -- paid_share - owed_share
    CONSTRAINT uq_expense_user UNIQUE (expense_id, user_id)
);

-- 7. Friendships Table (Direct 1:1 Ledgers)
CREATE TABLE IF NOT EXISTS public.friendships (
    id SERIAL PRIMARY KEY,
    user_id_1 INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    user_id_2 INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'active' NOT NULL, -- active, pending, blocked
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT chk_friendship_order CHECK (user_id_1 < user_id_2),
    CONSTRAINT uq_friendship_pair UNIQUE (user_id_1, user_id_2)
);

-- 8. Archived Ledgers (Zlib Gzip Compressed Blobs to respect 500 MB Free Tier)
CREATE TABLE IF NOT EXISTS public.archived_ledgers (
    id SERIAL PRIMARY KEY,
    group_id INTEGER REFERENCES public.groups(id) ON DELETE SET NULL,
    period_label VARCHAR(100) NOT NULL,
    record_count INTEGER NOT NULL,
    original_bytes INTEGER NOT NULL,
    compressed_bytes INTEGER NOT NULL,
    compression_ratio DECIMAL(6, 2) NOT NULL,
    compressed_payload TEXT NOT NULL,
    archived_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 9. Activity Logs / Audit Trail
CREATE TABLE IF NOT EXISTS public.activity_logs (
    id SERIAL PRIMARY KEY,
    group_id INTEGER REFERENCES public.groups(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    action_type VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id INTEGER NOT NULL,
    metadata_json TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- High-Performance Indexes
CREATE INDEX IF NOT EXISTS idx_supabase_expenses_group ON public.expenses(group_id, expense_date DESC) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_supabase_expense_users_user ON public.expense_users(user_id, expense_id);
CREATE INDEX IF NOT EXISTS idx_supabase_group_members_user ON public.group_members(user_id, group_id);
CREATE INDEX IF NOT EXISTS idx_supabase_activity_logs_group ON public.activity_logs(group_id, created_at DESC);

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expense_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.archived_ledgers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Allow public/anon access for seamless multi-device demo & production app
CREATE POLICY "Allow read users" ON public.users FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "Allow update users" ON public.users FOR UPDATE TO authenticated, anon USING (true);
CREATE POLICY "Allow read groups" ON public.groups FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "Allow insert groups" ON public.groups FOR INSERT TO authenticated, anon WITH CHECK (true);
CREATE POLICY "Allow update groups" ON public.groups FOR UPDATE TO authenticated, anon USING (true);
CREATE POLICY "Allow read group_members" ON public.group_members FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "Allow insert group_members" ON public.group_members FOR INSERT TO authenticated, anon WITH CHECK (true);
CREATE POLICY "Allow read expenses" ON public.expenses FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "Allow insert expenses" ON public.expenses FOR INSERT TO authenticated, anon WITH CHECK (true);
CREATE POLICY "Allow update expenses" ON public.expenses FOR UPDATE TO authenticated, anon USING (true);
CREATE POLICY "Allow read expense_users" ON public.expense_users FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "Allow insert expense_users" ON public.expense_users FOR INSERT TO authenticated, anon WITH CHECK (true);
CREATE POLICY "Allow read archived_ledgers" ON public.archived_ledgers FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "Allow insert archived_ledgers" ON public.archived_ledgers FOR INSERT TO authenticated, anon WITH CHECK (true);
CREATE POLICY "Allow read activity_logs" ON public.activity_logs FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "Allow insert activity_logs" ON public.activity_logs FOR INSERT TO authenticated, anon WITH CHECK (true);

-- Seed Initial Demo Users
INSERT INTO public.users (id, email, first_name, last_name, avatar_url) VALUES 
(1, 'khush@example.com', 'Khush', 'Patel', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'),
(2, 'sarah@example.com', 'Sarah', 'Chen', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'),
(3, 'alex@example.com', 'Alex', 'Miller', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'),
(4, 'david@example.com', 'David', 'Kim', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150')
ON CONFLICT (id) DO NOTHING;

-- Seed Groups
INSERT INTO public.groups (id, name, group_type, simplify_debts, avatar_url, invite_code) VALUES 
(1, 'Apartment 4B', 'home', TRUE, '🏠', 'APT4B-INVITE'),
(2, 'Tokyo Vacation 2026', 'trip', TRUE, '✈️', 'TOKYO-TRIP')
ON CONFLICT (id) DO NOTHING;

-- Seed Group Members
INSERT INTO public.group_members (group_id, user_id, role) VALUES 
(1, 1, 'admin'), (1, 2, 'member'), (1, 3, 'member'),
(2, 1, 'admin'), (2, 2, 'member'), (2, 3, 'member'), (2, 4, 'member')
ON CONFLICT DO NOTHING;
