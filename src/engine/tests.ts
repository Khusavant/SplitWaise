import { simplifyDebts, UserBalance } from './debtSimplifier';
import { calculateSplits, ParticipantInput } from './splitCalculator';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`❌ TEST FAILED: ${message}`);
    process.exit(1);
  }
  console.log(`✅ ${message}`);
}

console.log('=== RUNNING CALCULATION ENGINE TESTS ===\n');

// 1. Debt Simplification Test: 3-person transitive cycle
// Alice owes Bob $20, Bob owes Charlie $20 -> Alice owes Charlie $20
const balances: UserBalance[] = [
  { userId: 1, userName: 'Alice', netBalance: -20 },
  { userId: 2, userName: 'Bob', netBalance: 0 },
  { userId: 3, userName: 'Charlie', netBalance: 20 },
];
const simplified = simplifyDebts(balances);
assert(simplified.length === 1, 'Transitive debt simplifies to 1 transaction');
assert(simplified[0].fromUserId === 1, 'Alice is debtor');
assert(simplified[0].toUserId === 3, 'Charlie is creditor');
assert(simplified[0].amount === 20, 'Amount is exactly $20');

// 2. Complex 4-way settlement:
// Alice: -40, Bob: -60, Charlie: +50, David: +50
const balances4: UserBalance[] = [
  { userId: 1, userName: 'Alice', netBalance: -40 },
  { userId: 2, userName: 'Bob', netBalance: -60 },
  { userId: 3, userName: 'Charlie', netBalance: 50 },
  { userId: 4, userName: 'David', netBalance: 50 },
];
const simplified4 = simplifyDebts(balances4);
assert(simplified4.length <= 3, '4 users simplify into <= 3 transactions (bound V-1)');
const totalSettled = simplified4.reduce((sum, t) => sum + t.amount, 0);
assert(totalSettled === 100, `Total settled cash matches gross credit ($100), got ${totalSettled}`);

// 3. Split Engine Test: Equal Split with Remainder ($100 across 3 people)
const participants: ParticipantInput[] = [
  { userId: 1, userName: 'Alice' },
  { userId: 2, userName: 'Bob' },
  { userId: 3, userName: 'Charlie' },
];
const equalSplit = calculateSplits(100.0, participants, 'EQUAL', 1);
assert(equalSplit.isValid, 'Equal split is valid');
assert(equalSplit.splits[0].paidShare === 100.0, 'Alice paid $100');
assert(equalSplit.splits[0].owedShare === 33.34, 'Alice owes $33.34 (got 1st penny remainder)');
assert(equalSplit.splits[1].owedShare === 33.33, 'Bob owes $33.33');
assert(equalSplit.splits[2].owedShare === 33.33, 'Charlie owes $33.33');
const totalOwed = equalSplit.splits.reduce((s, u) => s + u.owedShare, 0);
assert(Math.round(totalOwed * 100) === 10000, 'Sum of owed shares is exact $100.00');

// 4. Split Engine Test: Percent Split
const percentParticipants: ParticipantInput[] = [
  { userId: 1, userName: 'Alice', percentage: 50 },
  { userId: 2, userName: 'Bob', percentage: 25 },
  { userId: 3, userName: 'Charlie', percentage: 25 },
];
const percentSplit = calculateSplits(80.0, percentParticipants, 'PERCENT', 1);
assert(percentSplit.isValid, 'Percent split is valid');
assert(percentSplit.splits[0].owedShare === 40.0, '50% of $80 is $40');
assert(percentSplit.splits[1].owedShare === 20.0, '25% of $80 is $20');
assert(percentSplit.splits[2].owedShare === 20.0, '25% of $80 is $20');

// 5. Split Engine Test: Shares Split (2 shares vs 1 share vs 1 share = 4 shares)
const sharesParticipants: ParticipantInput[] = [
  { userId: 1, userName: 'Alice', shares: 2 },
  { userId: 2, userName: 'Bob', shares: 1 },
  { userId: 3, userName: 'Charlie', shares: 1 },
];
const sharesSplit = calculateSplits(120.0, sharesParticipants, 'SHARES', 2);
assert(sharesSplit.isValid, 'Shares split is valid');
assert(sharesSplit.splits[0].owedShare === 60.0, 'Alice has 2/4 = $60');
assert(sharesSplit.splits[1].owedShare === 30.0, 'Bob has 1/4 = $30');
assert(sharesSplit.splits[2].owedShare === 30.0, 'Charlie has 1/4 = $30');

// 6. Split Engine Test: Exact Split with Discrepancy Detection
const exactFail = calculateSplits(
  50.0,
  [
    { userId: 1, userName: 'Alice', exactAmount: 20 },
    { userId: 2, userName: 'Bob', exactAmount: 25 },
  ],
  'EXACT',
  1
);
assert(!exactFail.isValid, 'Exact split that sums to $45 instead of $50 correctly fails');

console.log('\n✨ ALL CALCULATION ENGINE TESTS PASSED SUCCESFULLY!\n');
