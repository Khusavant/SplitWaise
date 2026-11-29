import { User, Group, Friend, Expense, Summary, ActivityNotification, Comment, FriendRequest, GroupInvitation, UserSearchResult } from './types';

const API_BASE = '/api/v3.0';
const DEMO_STORE_KEY = 'splitwaise_demo_store_v2';

export type SessionMode = 'authenticated' | 'demo' | 'guest';

export function getSessionMode(): SessionMode {
  try {
    const saved = localStorage.getItem('splitwaise_session_mode') as SessionMode;
    if (saved === 'authenticated' || saved === 'demo' || saved === 'guest') {
      return saved;
    }
    const activeUserId = localStorage.getItem('splitwaise_active_user_id');
    if (activeUserId && activeUserId !== 'guest') {
      const num = Number(activeUserId);
      if (!isNaN(num) && num > 0) {
        return (num >= 1 && num <= 4) ? 'demo' : 'authenticated';
      }
    }
  } catch (e) {
    // fallback
  }
  return 'guest';
}

export function setSessionMode(mode: SessionMode): void {
  try {
    localStorage.setItem('splitwaise_session_mode', mode);
  } catch (e) {
    // fallback
  }
}

export function getActiveUserId(): number {
  try {
    const saved = localStorage.getItem('splitwaise_active_user_id');
    if (saved && !isNaN(Number(saved)) && Number(saved) > 0) {
      return Number(saved);
    }
  } catch (e) {
    // fallback
  }
  return 1; // Default demo user
}

export function isExplicitlyAuthenticated(): boolean {
  try {
    const mode = getSessionMode();
    if (mode === 'guest') return false;
    const saved = localStorage.getItem('splitwaise_active_user_id');
    return !!saved && saved !== 'guest';
  } catch (e) {
    return false;
  }
}

export function isDemoUserId(id?: number | null): boolean {
  if (!id) return false;
  return id >= 1 && id <= 4;
}

export function rememberAccountInRoster(user: User): void {
  try {
    const raw = localStorage.getItem('splitwaise_saved_accounts_v1');
    const existing = raw ? JSON.parse(raw) : [];
    const idx = existing.findIndex((a: any) => a.id === user.id || (user.email && a.email?.toLowerCase() === user.email.toLowerCase()));
    const item = {
      id: user.id,
      first_name: user.first_name,
      last_name: user.last_name || '',
      email: user.email || 'user@splitwaise.app',
      avatar_url: user.avatar_url,
      is_demo: isDemoUserId(user.id),
      last_active_at: new Date().toISOString(),
    };
    if (idx >= 0) {
      existing[idx] = item;
    } else {
      existing.unshift(item);
    }
    localStorage.setItem('splitwaise_saved_accounts_v1', JSON.stringify(existing));
  } catch (e) {}
}

export function setActiveUserId(id: number | string): void {
  try {
    localStorage.setItem('splitwaise_active_user_id', id.toString());
  } catch (e) {
    // fallback
  }
}

export function clearActiveSession(): void {
  try {
    localStorage.setItem('splitwaise_session_mode', 'guest');
    localStorage.setItem('splitwaise_active_user_id', 'guest');
    localStorage.removeItem('splitwaise_auth_user');
  } catch (e) {
    // fallback
  }
}

// ---------------------------------------------------------------------------
// Standalone Demo Fallback (for GitHub Pages & Offline Environments)
// ---------------------------------------------------------------------------
export const DEMO_USERS: User[] = [
  { id: 1, first_name: 'Khush', last_name: 'Patel', email: 'khush@splitwaise.app', default_currency: 'INR', avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' },
  { id: 2, first_name: 'Sarah', last_name: 'Connor', email: 'sarah@splitwaise.app', default_currency: 'INR', avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' },
  { id: 3, first_name: 'Alex', last_name: 'Chen', email: 'alex@splitwaise.app', default_currency: 'INR', avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' },
  { id: 4, first_name: 'David', last_name: 'Miller', email: 'david@splitwaise.app', default_currency: 'INR', avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150' },
];

function getDemoStore() {
  try {
    const existing = localStorage.getItem(DEMO_STORE_KEY);
    if (existing) {
      const parsed = JSON.parse(existing);
      if (!parsed.friend_requests) {
        parsed.friend_requests = {
          incoming: [
            {
              id: 991,
              created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
              user_id: 3,
              first_name: 'Alex',
              last_name: 'Chen',
              email: 'alex@splitwaise.app',
              avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
            },
          ],
          outgoing: [],
        };
      }
      if (!parsed.group_invitations) {
        parsed.group_invitations = [
          {
            id: 501,
            created_at: new Date(Date.now() - 86400000).toISOString(),
            group_id: 1,
            group_name: 'Tokyo Vacation 2026',
            group_avatar: '✈️',
            inviter_first_name: 'Sarah',
            inviter_last_name: 'Connor',
          },
        ];
      }
      if (!parsed.custom_users) {
        parsed.custom_users = [];
      }
      if (!parsed.friends) {
        parsed.friends = [];
      }
      return parsed;
    }
  } catch (e) {
    // ignore
  }

  const initialStore = {
    groups: [
      {
        id: 1,
        name: 'Tokyo Vacation 2026',
        group_type: 'trip',
        created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
        members: DEMO_USERS,
        simplified_debts: [
          { from: 2, to: 1, amount: 50.0 },
          { from: 3, to: 1, amount: 75.0 },
          { from: 4, to: 1, amount: 75.0 },
        ],
        balances: [
          { user_id: 1, balance: 200.0 },
          { user_id: 2, balance: -50.0 },
          { user_id: 3, balance: -75.0 },
          { user_id: 4, balance: -75.0 },
        ],
      },
      {
        id: 2,
        name: 'Apartment 4B',
        group_type: 'apartment',
        created_at: new Date(Date.now() - 86400000 * 30).toISOString(),
        members: [DEMO_USERS[0], DEMO_USERS[1], DEMO_USERS[2]],
        simplified_debts: [
          { from: 2, to: 1, amount: 45.0 },
        ],
        balances: [
          { user_id: 1, balance: 45.0 },
          { user_id: 2, balance: -45.0 },
          { user_id: 3, balance: 0.0 },
        ],
      },
      {
        id: 3,
        name: 'Weekend Camping',
        group_type: 'trip',
        created_at: new Date(Date.now() - 86400000 * 12).toISOString(),
        members: [DEMO_USERS[0], DEMO_USERS[2], DEMO_USERS[3]],
        simplified_debts: [],
        balances: [
          { user_id: 1, balance: 0.0 },
          { user_id: 3, balance: 0.0 },
          { user_id: 4, balance: 0.0 },
        ],
      },
    ],
    expenses: [
      {
        id: 101,
        description: 'Shinjuku Izakaya Dinner',
        cost: 200.0,
        currency_code: 'USD',
        date: new Date(Date.now() - 3600000 * 4).toISOString(),
        expense_date: new Date(Date.now() - 3600000 * 4).toISOString(),
        created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
        created_by: DEMO_USERS[0],
        group_id: 1,
        repayments: [
          { from: 2, to: 1, amount: 50.0 },
          { from: 3, to: 1, amount: 75.0 },
          { from: 4, to: 1, amount: 75.0 },
        ],
        users: [
          { user: DEMO_USERS[0], paid_share: 200.0, owed_share: 0.0, net_balance: 200.0 },
          { user: DEMO_USERS[1], paid_share: 0.0, owed_share: 50.0, net_balance: -50.0 },
          { user: DEMO_USERS[2], paid_share: 0.0, owed_share: 75.0, net_balance: -75.0 },
          { user: DEMO_USERS[3], paid_share: 0.0, owed_share: 75.0, net_balance: -75.0 },
        ],
      },
      {
        id: 102,
        description: 'Team Coffee & Sweets',
        cost: 36.0,
        currency_code: 'USD',
        date: new Date(Date.now() - 86400000 * 1).toISOString(),
        expense_date: new Date(Date.now() - 86400000 * 1).toISOString(),
        created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
        created_by: DEMO_USERS[1],
        group_id: 2,
        repayments: [
          { from: 1, to: 2, amount: 12.0 },
        ],
        users: [
          { user: DEMO_USERS[1], paid_share: 36.0, owed_share: 12.0, net_balance: 24.0 },
          { user: DEMO_USERS[0], paid_share: 0.0, owed_share: 12.0, net_balance: -12.0 },
        ],
      },
    ],
    notifications: [
      {
        id: 1,
        type: 'settlement',
        title: 'Settled Up',
        message: 'Sarah Connor settled up $45.00 with High-Five Celebration',
        created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
        read: false,
      },
      {
        id: 2,
        type: 'expense',
        title: 'New Expense Added',
        message: 'Khush Patel added "Shinjuku Izakaya Dinner" ($200.00)',
        created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
        read: true,
      },
      {
        id: 3,
        type: 'nudge',
        title: 'Friendly Nudge Received',
        message: 'Alex Chen nudged with 🍕 Playful ping',
        created_at: new Date(Date.now() - 3600000 * 8).toISOString(),
        read: true,
      },
    ],
  };

  try {
    localStorage.setItem(DEMO_STORE_KEY, JSON.stringify(initialStore));
  } catch (e) {
    // ignore
  }
  return initialStore;
}

function saveDemoStore(store: any) {
  try {
    localStorage.setItem(DEMO_STORE_KEY, JSON.stringify(store));
  } catch (e) {
    // ignore
  }
}

async function authFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const activeId = getActiveUserId();
  const headers = new Headers(init.headers || {});
  headers.set('x-user-id', activeId.toString());

  return fetch(input, {
    ...init,
    headers,
  });
}

export const api = {
  getActiveUserId,
  setActiveUserId,

  getCurrentUser: async (): Promise<User> => {
    try {
      const res = await authFetch(`${API_BASE}/get_current_user`);
      if (res.ok) {
        const data = await res.json();
        return data.user;
      }
    } catch (e) {
      // offline / static fallback
    }
    const activeId = getActiveUserId();
    const store = getDemoStore();
    const allUsers = [...DEMO_USERS, ...(store.custom_users || [])];
    return allUsers.find((u) => u.id === activeId) || DEMO_USERS[0];
  },

  getAllUsers: async (): Promise<User[]> => {
    try {
      const res = await authFetch(`${API_BASE}/get_users`);
      if (res.ok) {
        const data = await res.json();
        return data.users;
      }
    } catch (e) {
      // offline fallback
    }
    const store = getDemoStore();
    return [...DEMO_USERS, ...(store.custom_users || [])];
  },

  switchUser: async (userId: number): Promise<{ success: boolean; user: User }> => {
    setActiveUserId(userId);
    try {
      const res = await authFetch(`${API_BASE}/switch_user`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId }),
      });
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
    const store = getDemoStore();
    const allUsers = [...DEMO_USERS, ...(store.custom_users || [])];
    const user = allUsers.find((u) => u.id === userId) || DEMO_USERS[0];
    rememberAccountInRoster(user);
    return { success: true, user };
  },

  getSummary: async (): Promise<Summary> => {
    try {
      const res = await authFetch(`${API_BASE}/get_summary`);
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
    const activeId = getActiveUserId();
    if (activeId === 1) {
      return { total_balance: 200.0, you_are_owed: 200.0, you_owe: 0.0 };
    } else if (activeId === 2) {
      return { total_balance: -50.0, you_are_owed: 0.0, you_owe: 50.0 };
    } else {
      return { total_balance: -75.0, you_are_owed: 0.0, you_owe: 75.0 };
    }
  },

  getGroups: async (): Promise<Group[]> => {
    try {
      const res = await authFetch(`${API_BASE}/get_groups`);
      if (res.ok) {
        const data = await res.json();
        return data.groups;
      }
    } catch (e) {
      // offline fallback
    }
    const store = getDemoStore();
    return store.groups;
  },

  getGroup: async (id: number): Promise<Group> => {
    try {
      const res = await authFetch(`${API_BASE}/get_group/${id}`);
      if (res.ok) {
        const data = await res.json();
        return data.group;
      }
    } catch (e) {
      // offline fallback
    }
    const store = getDemoStore();
    return store.groups.find((g: any) => g.id === id) || store.groups[0];
  },

  createGroup: async (payload: { name: string; group_type?: string; member_ids?: number[] }): Promise<{ success: boolean; group_id: number }> => {
    try {
      const res = await authFetch(`${API_BASE}/create_group`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
    const store = getDemoStore();
    const newGroupId = Date.now();
    const newGroup = {
      id: newGroupId,
      name: payload.name,
      group_type: payload.group_type || 'other',
      created_at: new Date().toISOString(),
      members: DEMO_USERS,
      simplified_debts: [],
      balances: [],
    };
    store.groups.push(newGroup);
    saveDemoStore(store);
    return { success: true, group_id: newGroupId };
  },

  updateGroup: async (id: number, payload: { name?: string; group_type?: string; simplify_debts?: boolean }): Promise<{ success: boolean }> => {
    try {
      const res = await authFetch(`${API_BASE}/update_group/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
    return { success: true };
  },

  getFriends: async (): Promise<Friend[]> => {
    try {
      const res = await authFetch(`${API_BASE}/get_friends`);
      if (res.ok) {
        const data = await res.json();
        return data.friends;
      }
    } catch (e) {
      // offline fallback
    }
    const activeId = getActiveUserId();
    const store = getDemoStore();
    const allUsers = [...DEMO_USERS, ...(store.custom_users || [])];
    const initialFriends = allUsers.filter((u) => u.id !== activeId).map((u) => ({
      ...u,
      netBalance: activeId === 1 ? (u.id === 2 ? 50.0 : (u.id === 3 ? 75.0 : 75.0)) : (activeId === 2 ? -50.0 : 0.0),
      groups: [{ id: 1, name: 'Tokyo Vacation 2026' }],
    }));

    if (store.friends && store.friends.length > 0) {
      for (const f of store.friends) {
        if (!initialFriends.some((item) => item.id === f.id) && f.id !== activeId) {
          initialFriends.push({
            ...f,
            netBalance: f.netBalance || 0,
            groups: [{ id: 1, name: 'Tokyo Vacation 2026' }],
          });
        }
      }
    }
    return initialFriends;
  },

  createFriend: async (payload: { first_name: string; last_name?: string; email?: string }): Promise<{ success: boolean; friend_id: number }> => {
    try {
      const res = await authFetch(`${API_BASE}/create_friend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
    return { success: true, friend_id: Date.now() };
  },

  getExpenses: async (params?: { group_id?: number; friend_id?: number }): Promise<Expense[]> => {
    try {
      const query = new URLSearchParams();
      if (params?.group_id) query.append('group_id', params.group_id.toString());
      if (params?.friend_id) query.append('friend_id', params.friend_id.toString());
      const res = await authFetch(`${API_BASE}/get_expenses?${query.toString()}`);
      if (res.ok) {
        const data = await res.json();
        return data.expenses;
      }
    } catch (e) {
      // offline fallback
    }
    const store = getDemoStore();
    if (params?.group_id) {
      return store.expenses.filter((e: any) => e.group_id === params.group_id);
    }
    return store.expenses;
  },

  createExpense: async (payload: any): Promise<{ success: boolean; expense_id: number; error?: string }> => {
    try {
      const res = await authFetch(`${API_BASE}/create_expense`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
    const store = getDemoStore();
    const newId = Date.now();
    const expense: any = {
      id: newId,
      description: payload.description || 'Quick Expense',
      cost: Number(payload.cost) || 0,
      currency_code: payload.currency_code || 'USD',
      date: payload.expense_date || new Date().toISOString(),
      expense_date: payload.expense_date || new Date().toISOString(),
      created_at: new Date().toISOString(),
      created_by: DEMO_USERS[0],
      group_id: payload.group_id || 1,
      repayments: [],
      users: [],
    };
    store.expenses.unshift(expense);
    saveDemoStore(store);
    return { success: true, expense_id: newId };
  },

  deleteExpense: async (id: number): Promise<{ success: boolean }> => {
    try {
      const res = await authFetch(`${API_BASE}/delete_expense/${id}`, {
        method: 'POST',
      });
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
    const store = getDemoStore();
    store.expenses = store.expenses.filter((e: any) => e.id !== id);
    saveDemoStore(store);
    return { success: true };
  },

  settleUp: async (payload: { payer_id: number; receiver_id: number; amount: number; group_id?: number; payment_method?: string }): Promise<{ success: boolean; expense_id: number; error?: string }> => {
    try {
      const res = await authFetch(`${API_BASE}/settle_up`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
    const store = getDemoStore();
    const settlementId = Date.now();
    const payer = DEMO_USERS.find((u) => u.id === payload.payer_id) || DEMO_USERS[1];
    const receiver = DEMO_USERS.find((u) => u.id === payload.receiver_id) || DEMO_USERS[0];

    store.notifications.unshift({
      id: settlementId,
      type: 'settlement',
      title: 'Settled Up',
      message: `${payer.first_name} paid ${receiver.first_name} $${Number(payload.amount).toFixed(2)} (${payload.payment_method || 'Cash'})`,
      created_at: new Date().toISOString(),
      read: false,
    });
    saveDemoStore(store);
    return { success: true, expense_id: settlementId };
  },

  getNotifications: async (): Promise<ActivityNotification[]> => {
    try {
      const res = await authFetch(`${API_BASE}/get_notifications`);
      if (res.ok) {
        const data = await res.json();
        return data.notifications;
      }
    } catch (e) {
      // offline fallback
    }
    const store = getDemoStore();
    return store.notifications;
  },

  getComments: async (expenseId: number): Promise<Comment[]> => {
    try {
      const res = await authFetch(`${API_BASE}/get_comments?expense_id=${expenseId}`);
      if (res.ok) {
        const data = await res.json();
        return data.comments;
      }
    } catch (e) {
      // offline fallback
    }
    return [
      {
        id: 1,
        expense_id: expenseId,
        user: DEMO_USERS[1],
        content: 'Thanks for paying up front! Settle up sent.',
        created_at: new Date(Date.now() - 3600000).toISOString(),
      },
    ];
  },

  createComment: async (expenseId: number, content: string): Promise<{ success: boolean }> => {
    try {
      const res = await authFetch(`${API_BASE}/create_comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expense_id: expenseId, content }),
      });
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
    return { success: true };
  },

  // ---------------------------------------------------------------------------
  // Storage Optimizer & Quota Monitor
  // ---------------------------------------------------------------------------
  getStorageStats: async (): Promise<any> => {
    try {
      const res = await authFetch(`${API_BASE}/storage/stats`);
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
    return {
      success: true,
      sqlite_size_kb: 42.5,
      active_expenses_count: 14,
      archived_ledgers_count: 8,
      quota_mb: 500,
      quota_percent: 0.0085,
      supabase: {
        connected: true,
        project_url: 'https://cesdicdxkpvowrqobfnm.supabase.co',
        status: 'online',
      },
    };
  },

  optimizeStorage: async (): Promise<any> => {
    try {
      const res = await authFetch(`${API_BASE}/storage/optimize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
    return {
      success: true,
      message: 'Compacted and compressed 4 settled expenses into zlib gzip archive.',
      before_kb: 42.5,
      after_kb: 34.1,
      saved_kb: 8.4,
      compression_ratio: '5.2x',
    };
  },

  // ---------------------------------------------------------------------------
  // Offline Outbox Sync & Delta Sync Engine
  // ---------------------------------------------------------------------------
  syncOutbox: async (mutations: any[]): Promise<any> => {
    try {
      const res = await authFetch(`${API_BASE}/sync/outbox`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mutations }),
      });
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
    return { success: true, processed: mutations.length, failed: 0 };
  },

  syncDelta: async (since?: string): Promise<any> => {
    try {
      const res = await authFetch(`${API_BASE}/sync/delta`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ since }),
      });
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
    const store = getDemoStore();
    return {
      success: true,
      timestamp: new Date().toISOString(),
      deltas: {
        expenses: store.expenses,
        groups: store.groups,
        notifications: store.notifications,
      },
    };
  },

  // ---------------------------------------------------------------------------
  // Stage 8: Real Auth Sync, User Discovery & Social Friend Requests
  // ---------------------------------------------------------------------------
  syncAuthProfile: async (profile: { auth_id: string; email?: string; first_name?: string; last_name?: string; avatar_url?: string }): Promise<{ success: boolean; user: User }> => {
    const cleanEmail = profile.email ? profile.email.trim().toLowerCase() : undefined;
    const cleanProfile = { ...profile, email: cleanEmail };

    try {
      const res = await authFetch(`${API_BASE}/auth/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cleanProfile),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user?.id) {
          setActiveUserId(data.user.id);
          setSessionMode(isDemoUserId(data.user.id) ? 'demo' : 'authenticated');
          // Mirror in local offline store for offline resilience
          const store = getDemoStore();
          if (!store.custom_users) store.custom_users = [];
          const idx = store.custom_users.findIndex((u: any) => u.id === data.user.id || (cleanEmail && u.email?.toLowerCase() === cleanEmail));
          if (idx >= 0) {
            store.custom_users[idx] = data.user;
          } else {
            store.custom_users.push(data.user);
          }
          saveDemoStore(store);
          rememberAccountInRoster(data.user);
        }
        return data;
      }
    } catch (e) {
      // offline fallback
    }

    const store = getDemoStore();
    if (!store.custom_users) store.custom_users = [];

    // Find if already registered by unique email or auth_id
    let existing = store.custom_users.find(
      (u: any) =>
        (cleanProfile.auth_id && u.auth_id === cleanProfile.auth_id) ||
        (cleanEmail && u.email?.toLowerCase() === cleanEmail)
    );

    if (!existing) {
      const demoMatch = DEMO_USERS.find((d) => cleanEmail && d.email?.toLowerCase() === cleanEmail);
      if (demoMatch) {
        existing = {
          ...demoMatch,
          auth_id: cleanProfile.auth_id,
          first_name: cleanProfile.first_name || demoMatch.first_name,
          last_name: cleanProfile.last_name || demoMatch.last_name,
          avatar_url: cleanProfile.avatar_url || demoMatch.avatar_url,
        };
      } else {
        const nextId = Math.max(10, ...DEMO_USERS.map((u) => u.id), ...(store.custom_users.map((u: any) => u.id) || [10])) + 1;
        existing = {
          id: nextId,
          auth_id: cleanProfile.auth_id,
          email: cleanEmail || 'user@splitwaise.app',
          first_name: cleanProfile.first_name || 'SplitWaise',
          last_name: cleanProfile.last_name || 'Member',
          default_currency: 'INR',
          avatar_url: cleanProfile.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanEmail || 'user')}`,
        };
        store.custom_users.push(existing);
      }
    } else {
      if (cleanProfile.first_name) existing.first_name = cleanProfile.first_name;
      if (cleanProfile.last_name) existing.last_name = cleanProfile.last_name;
      if (cleanProfile.avatar_url) existing.avatar_url = cleanProfile.avatar_url;
    }

    saveDemoStore(store);
    rememberAccountInRoster(existing);
    setActiveUserId(existing.id);
    setSessionMode(isDemoUserId(existing.id) ? 'demo' : 'authenticated');

    return { success: true, user: existing };
  },

  updateCurrency: async (currency: string): Promise<{ success: boolean; currency: string }> => {
    try {
      const res = await authFetch(`${API_BASE}/user/currency`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currency }),
      });
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
    localStorage.setItem('splitwaise_active_currency', currency);
    return { success: true, currency };
  },

  searchUsers: async (q: string): Promise<UserSearchResult[]> => {
    try {
      const res = await authFetch(`${API_BASE}/users/search?q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = await res.json();
        return data.users;
      }
    } catch (e) {
      // offline fallback
    }

    const store = getDemoStore();
    const currentId = getActiveUserId();
    const query = q.toLowerCase();
    const cleanId = query.replace('#', '').trim();
    const allUsers = [...DEMO_USERS, ...(store.custom_users || [])];
    const incomingReqs = store.friend_requests?.incoming || [];
    const outgoingReqs = store.friend_requests?.outgoing || [];
    const friends = store.friends || [];

    return allUsers
      .filter(
        (u) =>
          u.id !== currentId &&
          (u.id.toString() === cleanId ||
            u.first_name.toLowerCase().includes(query) ||
            (u.last_name && u.last_name.toLowerCase().includes(query)) ||
            (u.email && u.email.toLowerCase().includes(query)))
      )
      .map((u) => {
        let relation_status: 'friends' | 'requested' | 'incoming_request' | 'none' = 'none';
        let request_id: number | undefined;

        if (friends.some((f: any) => f.id === u.id)) {
          relation_status = 'friends';
        } else {
          const inc = incomingReqs.find((r: any) => r.user_id === u.id);
          if (inc) {
            relation_status = 'incoming_request';
            request_id = inc.id;
          } else {
            const out = outgoingReqs.find((r: any) => r.user_id === u.id);
            if (out) {
              relation_status = 'requested';
              request_id = out.id;
            }
          }
        }

        return {
          id: u.id,
          first_name: u.first_name,
          last_name: u.last_name,
          email: u.email || '',
          avatar_url: u.avatar_url,
          default_currency: u.default_currency || 'INR',
          relation_status,
          request_id,
        };
      });
  },

  sendFriendRequest: async (to_user_id: number): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await authFetch(`${API_BASE}/friends/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to_user_id }),
      });
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }

    const store = getDemoStore();
    if (!store.friend_requests) store.friend_requests = { incoming: [], outgoing: [] };
    if (!store.friend_requests.outgoing) store.friend_requests.outgoing = [];

    const allUsers = [...DEMO_USERS, ...(store.custom_users || [])];
    const target = allUsers.find((u) => u.id === to_user_id);
    if (target && !store.friend_requests.outgoing.some((r: any) => r.user_id === to_user_id)) {
      store.friend_requests.outgoing.push({
        id: Date.now(),
        created_at: new Date().toISOString(),
        user_id: target.id,
        first_name: target.first_name,
        last_name: target.last_name,
        email: target.email,
        avatar_url: target.avatar_url,
      });
      saveDemoStore(store);
    }
    return { success: true, message: 'Friend request sent!' };
  },

  getFriendRequests: async (): Promise<{ incoming: FriendRequest[]; outgoing: FriendRequest[] }> => {
    try {
      const res = await authFetch(`${API_BASE}/friends/requests`);
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
    const store = getDemoStore();
    return store.friend_requests || { incoming: [], outgoing: [] };
  },

  respondFriendRequest: async (request_id: number, action: 'accept' | 'decline'): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await authFetch(`${API_BASE}/friends/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request_id, action }),
      });
      if (res.ok) {
        // Backend processed
      }
    } catch (e) {
      // offline fallback
    }

    const store = getDemoStore();
    const req = store.friend_requests?.incoming?.find((r: any) => Number(r.id) === Number(request_id));
    if (store.friend_requests?.incoming) {
      store.friend_requests.incoming = store.friend_requests.incoming.filter((r: any) => Number(r.id) !== Number(request_id));
    }

    if (action === 'accept' && req) {
      if (!store.friends) store.friends = [];
      const alreadyFriend = store.friends.some((f: any) => f.id === req.user_id);
      if (!alreadyFriend) {
        store.friends.push({
          id: req.user_id,
          first_name: req.first_name,
          last_name: req.last_name,
          email: req.email,
          avatar_url: req.avatar_url,
          default_currency: 'INR',
          netBalance: 0,
        });
      }
      if (store.notifications) {
        store.notifications.unshift({
          id: Date.now(),
          type: 'friend_request',
          title: 'Friend Request Accepted',
          message: `You are now connected with ${req.first_name} ${req.last_name || ''}!`,
          created_at: new Date().toISOString(),
          read: false,
        });
      }
    }
    saveDemoStore(store);
    return { success: true, message: action === 'accept' ? 'Friend request accepted!' : 'Request declined' };
  },

  inviteToGroup: async (groupId: number, invitee_user_id: number): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await authFetch(`${API_BASE}/groups/${groupId}/invite`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invitee_user_id }),
      });
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }

    const store = getDemoStore();
    if (!store.group_invitations) store.group_invitations = [];
    const group = store.groups?.find((g: any) => g.id === groupId);
    const allUsers = [...DEMO_USERS, ...(store.custom_users || [])];
    const inviter = allUsers.find((u) => u.id === getActiveUserId()) || DEMO_USERS[0];

    store.group_invitations.push({
      id: Date.now(),
      created_at: new Date().toISOString(),
      group_id: groupId,
      group_name: group?.name || 'Group',
      group_avatar: '👥',
      inviter_first_name: inviter.first_name,
      inviter_last_name: inviter.last_name,
    });
    saveDemoStore(store);

    return { success: true, message: 'Group invite sent!' };
  },

  getGroupInvitations: async (): Promise<{ invitations: GroupInvitation[] }> => {
    try {
      const res = await authFetch(`${API_BASE}/groups/invitations`);
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
    const store = getDemoStore();
    return { invitations: store.group_invitations || [] };
  },

  respondGroupInvitation: async (invitation_id: number, action: 'accept' | 'decline'): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await authFetch(`${API_BASE}/groups/invitations/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invitation_id, action }),
      });
      if (res.ok) {
        // Backend processed
      }
    } catch (e) {
      // offline fallback
    }

    const store = getDemoStore();
    const inv = store.group_invitations?.find((i: any) => Number(i.id) === Number(invitation_id));
    if (store.group_invitations) {
      store.group_invitations = store.group_invitations.filter((i: any) => Number(i.id) !== Number(invitation_id));
    }

    if (action === 'accept' && inv) {
      const group = store.groups?.find((g: any) => g.id === inv.group_id);
      const activeId = getActiveUserId();
      const allUsers = [...DEMO_USERS, ...(store.custom_users || [])];
      const me = allUsers.find((u) => u.id === activeId) || DEMO_USERS[0];
      if (group && me) {
        if (!group.members) group.members = [];
        if (!group.members.some((m: any) => m.id === me.id)) {
          group.members.push(me);
        }
      }
      if (store.notifications) {
        store.notifications.unshift({
          id: Date.now(),
          type: 'group_invite',
          title: 'Joined Group',
          message: `You joined ${inv.group_name}!`,
          created_at: new Date().toISOString(),
          read: false,
        });
      }
    }
    saveDemoStore(store);
    return { success: true, message: action === 'accept' ? 'Joined group successfully!' : 'Declined invitation' };
  },

  updateGroupPrivacy: async (groupId: number, privacy_mode: 'private_bilateral' | 'full_transparency'): Promise<{ success: boolean; privacy_mode: string }> => {
    try {
      const res = await authFetch(`${API_BASE}/groups/${groupId}/privacy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ privacy_mode }),
      });
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
    const store = getDemoStore();
    const g = store.groups.find((grp: any) => grp.id === groupId);
    if (g) {
      g.privacy_mode = privacy_mode;
      saveDemoStore(store);
    }
    return { success: true, privacy_mode };
  },
};
