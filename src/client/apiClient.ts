import { User, Group, Friend, Expense, Summary, ActivityNotification, Comment, FriendRequest, GroupInvitation, UserSearchResult } from './types';

const API_BASE = '/api/v3.0';

export function getActiveUserId(): number {
  try {
    const saved = localStorage.getItem('splitwaise_active_user_id');
    if (saved && !isNaN(Number(saved))) {
      return Number(saved);
    }
  } catch (e) {
    // fallback
  }
  return 1; // Default to Khush Patel
}

export function setActiveUserId(id: number): void {
  try {
    localStorage.setItem('splitwaise_active_user_id', id.toString());
  } catch (e) {
    // fallback
  }
}

// ---------------------------------------------------------------------------
// Standalone Demo Fallback (for GitHub Pages & Offline Environments)
// ---------------------------------------------------------------------------
const DEMO_USERS: User[] = [
  { id: 1, first_name: 'Khush', last_name: 'Patel', email: 'khush@splitwaise.app', default_currency: 'USD' },
  { id: 2, first_name: 'Sarah', last_name: 'Connor', email: 'sarah@splitwaise.app', default_currency: 'USD' },
  { id: 3, first_name: 'Alex', last_name: 'Chen', email: 'alex@splitwaise.app', default_currency: 'USD' },
  { id: 4, first_name: 'David', last_name: 'Miller', email: 'david@splitwaise.app', default_currency: 'USD' },
];

function getDemoStore() {
  const STORE_KEY = 'splitwaise_demo_store_v1';
  try {
    const existing = localStorage.getItem(STORE_KEY);
    if (existing) {
      return JSON.parse(existing);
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
    localStorage.setItem(STORE_KEY, JSON.stringify(initialStore));
  } catch (e) {
    // ignore
  }
  return initialStore;
}

function saveDemoStore(store: any) {
  try {
    localStorage.setItem('splitwaise_demo_store_v1', JSON.stringify(store));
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
    return DEMO_USERS.find((u) => u.id === activeId) || DEMO_USERS[0];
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
    return DEMO_USERS;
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
    const user = DEMO_USERS.find((u) => u.id === userId) || DEMO_USERS[0];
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
    return DEMO_USERS.filter((u) => u.id !== activeId).map((u) => ({
      ...u,
      balance: activeId === 1 ? (u.id === 2 ? 50.0 : 75.0) : -50.0,
      groups: [{ id: 1, name: 'Tokyo Vacation 2026' }],
    }));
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
      date: new Date().toISOString(),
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
    try {
      const res = await authFetch(`${API_BASE}/auth/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user?.id) {
          setActiveUserId(data.user.id);
        }
        return data;
      }
    } catch (e) {
      // offline fallback
    }
    const user: User = {
      id: 1,
      auth_id: profile.auth_id,
      email: profile.email || 'user@example.com',
      first_name: profile.first_name || 'Khush',
      last_name: profile.last_name || 'Patel',
      default_currency: 'INR',
      avatar_url: profile.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    };
    return { success: true, user };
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
    const currentId = getActiveUserId();
    const query = q.toLowerCase();
    return DEMO_USERS.filter(
      (u) => u.id !== currentId && (u.first_name.toLowerCase().includes(query) || (u.email && u.email.toLowerCase().includes(query)))
    ).map((u) => ({
      ...u,
      email: u.email || '',
      relation_status: 'none' as const,
    }));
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
    return { success: true, message: 'Friend request sent!' };
  },

  getFriendRequests: async (): Promise<{ incoming: FriendRequest[]; outgoing: FriendRequest[] }> => {
    try {
      const res = await authFetch(`${API_BASE}/friends/requests`);
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
    return {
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
  },

  respondFriendRequest: async (request_id: number, action: 'accept' | 'decline'): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await authFetch(`${API_BASE}/friends/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request_id, action }),
      });
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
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
    return { success: true, message: 'Group invite sent!' };
  },

  getGroupInvitations: async (): Promise<{ invitations: GroupInvitation[] }> => {
    try {
      const res = await authFetch(`${API_BASE}/groups/invitations`);
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
    return {
      invitations: [
        {
          id: 501,
          created_at: new Date(Date.now() - 86400000).toISOString(),
          group_id: 1,
          group_name: 'Tokyo Vacation 2026',
          group_avatar: '✈️',
          inviter_first_name: 'Sarah',
          inviter_last_name: 'Connor',
        },
      ],
    };
  },

  respondGroupInvitation: async (invitation_id: number, action: 'accept' | 'decline'): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await authFetch(`${API_BASE}/groups/invitations/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invitation_id, action }),
      });
      if (res.ok) return res.json();
    } catch (e) {
      // offline fallback
    }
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
