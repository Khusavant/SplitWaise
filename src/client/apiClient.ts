import { User, Group, Friend, Expense, Summary, ActivityNotification, Comment } from './types';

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
    const res = await authFetch(`${API_BASE}/get_current_user`);
    const data = await res.json();
    return data.user;
  },

  getAllUsers: async (): Promise<User[]> => {
    const res = await authFetch(`${API_BASE}/get_users`);
    const data = await res.json();
    return data.users;
  },

  switchUser: async (userId: number): Promise<{ success: boolean; user: User }> => {
    setActiveUserId(userId);
    const res = await authFetch(`${API_BASE}/switch_user`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId }),
    });
    return res.json();
  },

  getSummary: async (): Promise<Summary> => {
    const res = await authFetch(`${API_BASE}/get_summary`);
    return res.json();
  },

  getGroups: async (): Promise<Group[]> => {
    const res = await authFetch(`${API_BASE}/get_groups`);
    const data = await res.json();
    return data.groups;
  },

  getGroup: async (id: number): Promise<Group> => {
    const res = await authFetch(`${API_BASE}/get_group/${id}`);
    const data = await res.json();
    return data.group;
  },

  createGroup: async (payload: { name: string; group_type?: string; member_ids?: number[] }): Promise<{ success: boolean; group_id: number }> => {
    const res = await authFetch(`${API_BASE}/create_group`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  updateGroup: async (id: number, payload: { name?: string; group_type?: string; simplify_debts?: boolean }): Promise<{ success: boolean }> => {
    const res = await authFetch(`${API_BASE}/update_group/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  getFriends: async (): Promise<Friend[]> => {
    const res = await authFetch(`${API_BASE}/get_friends`);
    const data = await res.json();
    return data.friends;
  },

  createFriend: async (payload: { first_name: string; last_name?: string; email?: string }): Promise<{ success: boolean; friend_id: number }> => {
    const res = await authFetch(`${API_BASE}/create_friend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  getExpenses: async (params?: { group_id?: number; friend_id?: number }): Promise<Expense[]> => {
    const query = new URLSearchParams();
    if (params?.group_id) query.append('group_id', params.group_id.toString());
    if (params?.friend_id) query.append('friend_id', params.friend_id.toString());
    const res = await authFetch(`${API_BASE}/get_expenses?${query.toString()}`);
    const data = await res.json();
    return data.expenses;
  },

  createExpense: async (payload: any): Promise<{ success: boolean; expense_id: number; error?: string }> => {
    const res = await authFetch(`${API_BASE}/create_expense`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  deleteExpense: async (id: number): Promise<{ success: boolean }> => {
    const res = await authFetch(`${API_BASE}/delete_expense/${id}`, {
      method: 'POST',
    });
    return res.json();
  },

  settleUp: async (payload: { payer_id: number; receiver_id: number; amount: number; group_id?: number; payment_method?: string }): Promise<{ success: boolean; expense_id: number; error?: string }> => {
    const res = await authFetch(`${API_BASE}/settle_up`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  getNotifications: async (): Promise<ActivityNotification[]> => {
    const res = await authFetch(`${API_BASE}/get_notifications`);
    const data = await res.json();
    return data.notifications;
  },

  getComments: async (expenseId: number): Promise<Comment[]> => {
    const res = await authFetch(`${API_BASE}/get_comments?expense_id=${expenseId}`);
    const data = await res.json();
    return data.comments;
  },

  createComment: async (expenseId: number, content: string): Promise<{ success: boolean }> => {
    const res = await authFetch(`${API_BASE}/create_comment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expense_id: expenseId, content }),
    });
    return res.json();
  },

  // ---------------------------------------------------------------------------
  // Storage Optimizer & Quota Monitor
  // ---------------------------------------------------------------------------
  getStorageStats: async (): Promise<any> => {
    const res = await authFetch(`${API_BASE}/storage/stats`);
    return res.json();
  },

  optimizeStorage: async (): Promise<any> => {
    const res = await authFetch(`${API_BASE}/storage/optimize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    return res.json();
  },

  // ---------------------------------------------------------------------------
  // Offline Outbox Sync & Delta Sync Engine
  // ---------------------------------------------------------------------------
  syncOutbox: async (mutations: any[]): Promise<any> => {
    const res = await authFetch(`${API_BASE}/sync/outbox`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mutations }),
    });
    return res.json();
  },

  syncDelta: async (since?: string): Promise<any> => {
    const res = await authFetch(`${API_BASE}/sync/delta`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ since }),
    });
    return res.json();
  },
};