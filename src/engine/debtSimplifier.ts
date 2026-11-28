export interface UserBalance {
  userId: number;
  userName: string;
  netBalance: number; // positive = owed money (creditor), negative = owes money (debtor)
  currencyCode?: string;
}

export interface SimplifiedDebt {
  fromUserId: number;
  fromUserName: string;
  toUserId: number;
  toUserName: string;
  amount: number;
  currencyCode: string;
}

/**
 * Greedy Min-Cash-Flow Account Balancing Algorithm
 * Complexity: O(V log V)
 * Result: At most V - 1 transactions, eliminating all circular debt chains.
 */
export function simplifyDebts(
  balances: UserBalance[],
  currencyCode: string = 'USD'
): SimplifiedDebt[] {
  // Discard users who are already settled within 1 cent epsilon
  const creditors: { userId: number; userName: string; cents: number }[] = [];
  const debtors: { userId: number; userName: string; cents: number }[] = [];

  for (const b of balances) {
    const cents = Math.round(b.netBalance * 100);
    if (cents > 0) {
      creditors.push({ userId: b.userId, userName: b.userName, cents });
    } else if (cents < 0) {
      debtors.push({ userId: b.userId, userName: b.userName, cents: -cents });
    }
  }

  // Sort descending by amount to greedily pair highest creditor with highest debtor
  creditors.sort((a, b) => b.cents - a.cents);
  debtors.sort((a, b) => b.cents - a.cents);

  const simplified: SimplifiedDebt[] = [];
  let c = 0;
  let d = 0;

  while (c < creditors.length && d < debtors.length) {
    const creditor = creditors[c];
    const debtor = debtors[d];

    const transferCents = Math.min(creditor.cents, debtor.cents);

    simplified.push({
      fromUserId: debtor.userId,
      fromUserName: debtor.userName,
      toUserId: creditor.userId,
      toUserName: creditor.userName,
      amount: Math.round(transferCents) / 100,
      currencyCode,
    });

    creditor.cents -= transferCents;
    debtor.cents -= transferCents;

    if (creditor.cents === 0) c++;
    if (debtor.cents === 0) d++;
  }

  return simplified;
}
