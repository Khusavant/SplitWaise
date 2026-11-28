export interface User {
  id: number;
  auth_id?: string;
  email?: string;
  first_name: string;
  last_name?: string;
  default_currency: string;
  avatar_url?: string;
}

export interface SimplifiedDebt {
  fromUserId: number;
  fromUserName: string;
  toUserId: number;
  toUserName: string;
  amount: number;
  currencyCode: string;
}

export interface GroupMember extends User {
  role?: string;
  netBalance?: number;
}

export interface Group {
  id: number;
  name: string;
  group_type: string;
  simplify_debts: number;
  privacy_mode?: 'private_bilateral' | 'full_transparency';
  hidden_peer_debts_count?: number;
  avatar_url?: string;
  invite_code?: string;
  currentUserBalance?: number;
  members?: GroupMember[];
  simplified_debts?: SimplifiedDebt[];
}

export interface FriendRequest {
  id: number;
  created_at: string;
  user_id: number;
  first_name: string;
  last_name?: string;
  email?: string;
  avatar_url?: string;
}

export interface GroupInvitation {
  id: number;
  created_at: string;
  group_id: number;
  group_name: string;
  group_avatar?: string;
  inviter_first_name: string;
  inviter_last_name?: string;
}

export interface UserSearchResult {
  id: number;
  first_name: string;
  last_name?: string;
  email: string;
  avatar_url?: string;
  default_currency: string;
  relation_status: 'friends' | 'requested' | 'incoming_request' | 'none';
  request_id?: number;
}

export interface Friend extends User {
  netBalance: number;
}

export interface ExpenseUser {
  id: number;
  expense_id: number;
  user_id: number;
  first_name: string;
  last_name?: string;
  avatar_url?: string;
  paid_share: number;
  owed_share: number;
  net_balance: number;
}

export interface Expense {
  id: number;
  group_id?: number;
  created_by_user_id: number;
  creator_first_name: string;
  creator_last_name?: string;
  description: string;
  details?: string;
  cost: number;
  currency_code: string;
  expense_date: string;
  category_id?: number;
  category_name?: string;
  category_icon?: string;
  is_payment: number;
  repeats: number;
  repeat_interval: string;
  users: ExpenseUser[];
  myNetBalance: number;
  myPaidShare: number;
  myOwedShare: number;
}

export interface Summary {
  total_balance: number;
  you_owe: number;
  you_are_owed: number;
  currency_code: string;
}

export interface ActivityNotification {
  id: number;
  group_id?: number;
  group_name?: string;
  user_id: number;
  first_name: string;
  last_name?: string;
  avatar_url?: string;
  action_type: string;
  entity_type: string;
  entity_id: number;
  metadata_json?: string;
  created_at: string;
}

export interface Comment {
  id: number;
  expense_id: number;
  user_id: number;
  first_name: string;
  last_name?: string;
  avatar_url?: string;
  content: string;
  created_at: string;
}
