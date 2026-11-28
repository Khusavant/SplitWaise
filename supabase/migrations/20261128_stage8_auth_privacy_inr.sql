-- =============================================================================
-- SplitWaise: Stage 8 Production Supabase Migration
-- Features: Multi-User Auth, Instagram-style Friend/Group Requests,
--           Indian Bilateral Debt Privacy Mode & INR Currency Support
-- Project: https://cesdicdxkpvowrqobfnm.supabase.co
-- =============================================================================

-- 1. Add privacy_mode to groups (private_bilateral vs full_transparency)
ALTER TABLE IF EXISTS public.groups
ADD COLUMN IF NOT EXISTS privacy_mode VARCHAR(50) DEFAULT 'private_bilateral' NOT NULL;

-- 2. Ensure default currency can be INR
ALTER TABLE IF EXISTS public.users
ALTER COLUMN default_currency SET DEFAULT 'INR';

-- 3. Friend Requests Table (Instagram-style User Discovery & Request Flow)
CREATE TABLE IF NOT EXISTS public.friend_requests (
    id SERIAL PRIMARY KEY,
    sender_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    receiver_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'accepted', 'declined')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT uq_friend_request UNIQUE (sender_id, receiver_id)
);

-- 4. Group Invitations Table (Request-based Group Onboarding)
CREATE TABLE IF NOT EXISTS public.group_invitations (
    id SERIAL PRIMARY KEY,
    group_id INTEGER NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    inviter_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    invitee_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'accepted', 'declined')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT uq_group_invitation UNIQUE (group_id, invitee_id)
);

-- 5. Indexes for fast lookup
CREATE INDEX IF NOT EXISTS idx_friend_requests_receiver ON public.friend_requests(receiver_id, status);
CREATE INDEX IF NOT EXISTS idx_friend_requests_sender ON public.friend_requests(sender_id, status);
CREATE INDEX IF NOT EXISTS idx_group_invitations_invitee ON public.group_invitations(invitee_id, status);

-- 6. Enable Row Level Security (RLS)
ALTER TABLE public.friend_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_invitations ENABLE ROW LEVEL SECURITY;

-- 7. Public RLS Policies
DROP POLICY IF EXISTS "Public read friend requests" ON public.friend_requests;
CREATE POLICY "Public read friend requests" ON public.friend_requests FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public insert friend requests" ON public.friend_requests;
CREATE POLICY "Public insert friend requests" ON public.friend_requests FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public update friend requests" ON public.friend_requests;
CREATE POLICY "Public update friend requests" ON public.friend_requests FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Public read group invitations" ON public.group_invitations;
CREATE POLICY "Public read group invitations" ON public.group_invitations FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public insert group invitations" ON public.group_invitations;
CREATE POLICY "Public insert group invitations" ON public.group_invitations FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public update group invitations" ON public.group_invitations;
CREATE POLICY "Public update group invitations" ON public.group_invitations FOR UPDATE USING (true);
