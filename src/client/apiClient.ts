import { User, Group, Friend, Expense, Summary, ActivityNotification, Comment } from './types';

const API_BASE = '/api/v3.0';

export const api = {
  getCurrentUser: async (): Promise<User> => {
    const res = await fetch(`${API_BASE}/get_current_user`);
    const data = await res.json();
    return data.user;
  },

  getAllUsers: async (): Promise<User[]> => {
    const res = await fetch(`${API_BASE}/get_users`);
    const data = await res.json();
    return data.users;
  },

  getSummary: async (): Promise<Summary> => {
    const res = await fetch(`${API_BASE}/get_summary`);
    return res.json();
  },

  getGroups: async (): Promise<Group[]> => {
    const res = await fetch(`${API_BASE}/get_groups`);
    const data = await res.json();
    return data.groups;
  },

  getGroup: async (id: number): Promise<Group> => {
    const res = await fetch(`${API_BASE}/get_group/${id}`);
    const data = await res.json();
    return data.group;
  },

  createGroup: async (payload: { name: string; group_type?: string; member_ids?: number[] }): Promise<{ success: boolean; group_id: number }> => {
    const res = await fetch(`${API_BASE}/create_group`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  updateGroup: async (id: number, payload: { name?: string; group_type?: string; simplify_debts?: boolean }): Promise<{ success: boolean }> => {
    const res = await fetch(`${API_BASE}/update_group/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  getFriends: async (): Promise<Friend[]> => {
    const res = await fetch(`${API_BASE}/get_friends`);
    const data = await res.json();
    return data.friends;
  },

  createFriend: async (payload: { first_name: string; last_name?: string; email?: string }): Promise<{ success: boolean; friend_id: number }> => {
    const res = await fetch(`${API_BASE}/create_friend`, {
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
    const res = await fetch(`${API_BASE}/get_expenses?${query.toString()}`);
    const data = await res.json();
    return data.expenses;
  },

  createExpense: async (payload: any): Promise<{ success: boolean; expense_id: number; error?: string }> => {
    const res = await fetch(`${API_BASE}/create_expense`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  deleteExpense: async (id: number): Promise<{ success: boolean }> => {
    const res = await fetch(`${API_BASE}/delete_expense/${id}`, {
      method: 'POST',
    });
    return res.json();
  },

  settleUp: async (payload: { payer_id: number; receiver_id: number; amount: number; group_id?: number; payment_method?: string }): Promise<{ success: boolean; expense_id: number; error?: string }> => {
    const res = await fetch(`${API_BASE}/settle_up`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  getNotifications: async (): Promise<ActivityNotification[]> => {
    const res = await fetch(`${API_BASE}/get_notifications`);
    const data = await res.json();
    return data.notifications;
  },

  getComments: async (expenseId: number): Promise<Comment[]> => {
    const res = await fetch(`${API_BASE}/get_comments?expense_id=${expenseId}`);
    const data = await res.json();
    return data.comments;
  },

  createComment: async (expenseId: number, content: string): Promise<{ success: boolean }> => {
    const res = await fetch(`${API_BASE}/create_comment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expense_id: expenseId, content }),
    });
    return res.json();
  },
};
