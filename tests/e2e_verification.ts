import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'http://localhost:3001';

async function runE2E() {
  console.log('🚀 Starting Splitwise Clone End-to-End Verification Suite...\n');
  const results: any = { timestamp: new Date().toISOString(), tests: [] };

  function record(name: string, passed: boolean, details?: any) {
    results.tests.push({ name, passed, details });
    if (passed) {
      console.log(`✅ [PASS] ${name}`);
    } else {
      console.error(`❌ [FAIL] ${name}`, details);
      process.exit(1);
    }
  }

  // 1. Health check
  const healthRes = await fetch(`${BASE_URL}/health`);
  const healthData = await healthRes.json();
  record('Health Check Endpoint (/health)', healthRes.status === 200 && healthData.status === 'ok', healthData);

  // 2. Current User Profile
  const userRes = await fetch(`${BASE_URL}/api/v3.0/get_current_user`);
  const userData = await userRes.json();
  record('Current User Profile (/get_current_user)', userData.user?.id === 1 && userData.user?.first_name === 'Khush', userData.user);

  // 3. User Summary Balances
  const sumRes = await fetch(`${BASE_URL}/api/v3.0/get_summary`);
  const sumData = await sumRes.json();
  record('User Financial Summary (/get_summary)', typeof sumData.total_balance === 'number', sumData);

  // 4. Groups Roster
  const groupsRes = await fetch(`${BASE_URL}/api/v3.0/get_groups`);
  const groupsData = await groupsRes.json();
  record('List Groups (/get_groups)', groupsData.groups?.length >= 2, { count: groupsData.groups?.length });

  // 5. Group Details & Simplified Debts
  const group1Res = await fetch(`${BASE_URL}/api/v3.0/get_group/1`);
  const group1Data = await group1Res.json();
  const hasSimplified = Array.isArray(group1Data.group?.simplified_debts);
  record('Group Details with Simplified Debts (/get_group/1)', hasSimplified && group1Data.group?.members?.length >= 3, {
    name: group1Data.group?.name,
    simplified_debts: group1Data.group?.simplified_debts,
  });

  // 6. Create Expense: New bill with Equal Split
  const createExpRes = await fetch(`${BASE_URL}/api/v3.0/create_expense`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      description: 'Gourmet Pizza Dinner',
      cost: 90.00,
      currency_code: 'USD',
      group_id: 1,
      split_mode: 'EQUAL',
      single_payer_id: 1, // Khush paid $90
      participants: [
        { userId: 1, userName: 'Khush Patel' },
        { userId: 2, userName: 'Sarah Chen' },
        { userId: 3, userName: 'Alex Miller' },
      ],
      details: 'Large pepperoni, margherita, and drinks',
    }),
  });
  const createExpData = await createExpRes.json();
  record('Create Expense (/create_expense)', createExpData.success && typeof createExpData.expense_id === 'number', createExpData);

  // 7. Verify Group Debts Updated Dynamically
  const group1UpdatedRes = await fetch(`${BASE_URL}/api/v3.0/get_group/1`);
  const group1UpdatedData = await group1UpdatedRes.json();
  const khushBal = group1UpdatedData.group?.members?.find((m: any) => m.id === 1)?.netBalance;
  record('Dynamic Net Balance Recomputation after Expense', khushBal > 0, {
    khush_net_balance: khushBal,
    simplified_debts: group1UpdatedData.group?.simplified_debts,
  });

  // 8. Settle Up (Alex pays Khush to clear debt)
  const settleRes = await fetch(`${BASE_URL}/api/v3.0/settle_up`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      payer_id: 3, // Alex Miller
      receiver_id: 1, // Khush Patel
      amount: 40.00,
      group_id: 1,
      payment_method: 'Venmo',
    }),
  });
  const settleData = await settleRes.json();
  record('Settle Up Debt Payment (/settle_up)', settleData.success && typeof settleData.expense_id === 'number', settleData);

  // 9. Activity Feed / Audit Trail
  const notifRes = await fetch(`${BASE_URL}/api/v3.0/get_notifications`);
  const notifData = await notifRes.json();
  record('Activity Log & Audit Trail (/get_notifications)', notifData.notifications?.length > 0, {
    latest_event: notifData.notifications?.[0]?.action_type,
  });

  // 10. Frontend Static Assets Serving
  const htmlRes = await fetch(`${BASE_URL}/`);
  const htmlText = await htmlRes.text();
  record('Frontend SPA Serving (GET /)', htmlRes.status === 200 && htmlText.includes('Splitwise - Split expenses with friends'), {
    length: htmlText.length,
  });

  // Save report artifact to dedicated folder
  const artifactsDir1 = path.join(__dirname, '../../reports/acceptance_artifacts/splitwise_acceptance');
  const artifactsDir2 = path.join(__dirname, '../reports/acceptance_artifacts/splitwise_acceptance');
  fs.mkdirSync(artifactsDir1, { recursive: true });
  fs.mkdirSync(artifactsDir2, { recursive: true });

  const artifactPath1 = path.join(artifactsDir1, 'acceptance_report.json');
  const artifactPath2 = path.join(artifactsDir2, 'acceptance_report.json');
  fs.writeFileSync(artifactPath1, JSON.stringify(results, null, 2));
  fs.writeFileSync(artifactPath2, JSON.stringify(results, null, 2));

  console.log(`\n🎉 ALL 10 END-TO-END VERIFICATION CHECKS PASSED!`);
  console.log(`📁 Acceptance artifact saved to: ${artifactPath1}\n`);
}

runE2E().catch((err) => {
  console.error('E2E Verification failed:', err);
  process.exit(1);
});
