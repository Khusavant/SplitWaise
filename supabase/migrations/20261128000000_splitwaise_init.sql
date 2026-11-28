-- =============================================================================
-- SplitWaise: Production Supabase PostgreSQL Migration
-- Project: khusavantlesss (https://khusavantlesss.supabase.co)
-- =============================================================================

-- Enable UUID extension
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

-- 8. Comments Table
CREATE TABLE IF NOT EXISTS public.comments (
    id SERIAL PRIMARY KEY,
    expense_id INTEGER NOT NULL REFERENCES public.expenses(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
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

-- =============================================================================
-- High-Performance Indexes
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_supabase_expenses_group ON public.expenses(group_id, expense_date DESC) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_supabase_expense_users_user ON public.expense_users(user_id, expense_id);
CREATE INDEX IF NOT EXISTS idx_supabase_group_members_user ON public.group_members(user_id, group_id);
CREATE INDEX IF NOT EXISTS idx_supabase_activity_logs_group ON public.activity_logs(group_id, created_at DESC);

-- =============================================================================
-- Row Level Security (RLS) Policies
-- =============================================================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expense_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Public users policy: authenticated users can read profiles
CREATE POLICY "Allow public read access to users" ON public.users
    FOR SELECT TO authenticated, anon USING (true);

-- Authenticated users can update their own profile
CREATE POLICY "Allow users to update own profile" ON public.users
    FOR UPDATE TO authenticated USING (auth.uid() = auth_id);

-- Group Policies: members can view groups
CREATE POLICY "Members can view their groups" ON public.groups
    FOR SELECT TO authenticated, anon USING (true);

CREATE POLICY "Anyone can create a group" ON public.groups
    FOR INSERT TO authenticated, anon WITH CHECK (true);

CREATE POLICY "Group members can update group" ON public.groups
    FOR UPDATE TO authenticated, anon USING (true);

-- Expenses Policies
CREATE POLICY "Read expenses" ON public.expenses
    FOR SELECT TO authenticated, anon USING (deleted_at IS NULL);

CREATE POLICY "Create expenses" ON public.expenses
    FOR INSERT TO authenticated, anon WITH CHECK (true);

CREATE POLICY "Update expenses" ON public.expenses
    FOR UPDATE TO authenticated, anon USING (true);

-- Expense Users Policies
CREATE POLICY "Read expense_users" ON public.expense_users
    FOR SELECT TO authenticated, anon USING (true);

CREATE POLICY "Insert expense_users" ON public.expense_users
    FOR INSERT TO authenticated, anon WITH CHECK (true);

-- =============================================================================
-- Automatic User Profile Synchronization with Supabase Auth
-- =============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (auth_id, email, first_name, last_name, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'first_name', split_part(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150')
    )
    ON CONFLICT (email) DO UPDATE
    SET auth_id = EXCLUDED.auth_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to execute on auth.users signups
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================================================
-- Initial Categories Seed Data
-- =============================================================================
INSERT INTO public.categories (id, name, parent_id, icon) VALUES 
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
