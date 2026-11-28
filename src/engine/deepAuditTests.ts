import assert from 'assert';

async function runDeepAudit() {
  const BASE_URL = 'http://localhost:3001/api/v3.0';
  console.log('=== STARTING DEEP AUDIT: AUTH, CONCURRENCY & BUSINESS LOGIC ===\n');

  // Test 1: Case-Insensitive Unique Email & No Duplicate Accounts
  console.log('--- Test 1: Unique Email & No Duplicate Accounts ---');
  const email = `audit_user_${Date.now()}@example.com`;
  
  // First sync
  const res1 = await fetch(`${BASE_URL}/auth/sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email.toLowerCase(),
      first_name: 'AuditKhush',
      auth_id: 'test_auth_1',
    }),
  });
  const data1 = await res1.json();
  assert(data1.success, 'First sync should succeed');
  const userId1 = data1.user.id;
  console.log(`Created user 1 with ID: ${userId1}, email: ${data1.user.email}`);

  // Second sync with UPPERCASE email
  const res2 = await fetch(`${BASE_URL}/auth/sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email.toUpperCase(),
      first_name: 'AuditKhushUpdated',
      auth_id: 'test_auth_1',
    }),
  });
  const data2 = await res2.json();
  assert(data2.success, 'Second sync should succeed');
  assert.strictEqual(data2.user.id, userId1, 'Same email with different casing MUST return the exact same user ID (No duplicates)');
  console.log(`✅ Passed: Duplicate account prevented. Exact same User ID returned: ${data2.user.id}\n`);

  // Test 2: Common Nicknames Allowed with Unique User IDs and Unique Emails
  console.log('--- Test 2: Common Nicknames with Unique IDs & Emails ---');
  const resFriendA = await fetch(`${BASE_URL}/auth/sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: `alex_dev_${Date.now()}@gmail.com`,
      first_name: 'Alex',
    }),
  });
  const dataFriendA = await resFriendA.json();

  const resFriendB = await fetch(`${BASE_URL}/auth/sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: `alex_design_${Date.now()}@gmail.com`,
      first_name: 'Alex', // Common nickname
    }),
  });
  const dataFriendB = await resFriendB.json();

  assert.notStrictEqual(dataFriendA.user.id, dataFriendB.user.id, 'Different users must have different user IDs');
  assert.strictEqual(dataFriendA.user.first_name, 'Alex', 'Friend A has nickname Alex');
  assert.strictEqual(dataFriendB.user.first_name, 'Alex', 'Friend B has common nickname Alex');
  console.log(`✅ Passed: Two users share common nickname "Alex" with unique IDs: ${dataFriendA.user.id} vs ${dataFriendB.user.id}\n`);

  // Test 3: Settle Up Concurrency Deduplication Guard
  console.log('--- Test 3: Settle Up Concurrency Deduplication ---');
  const settlePayload = {
    payer_id: 1,
    receiver_id: 2,
    amount: 15.00,
    group_id: 1,
    payment_method: 'UPI',
    currency_code: 'INR',
  };

  const [settleRes1, settleRes2] = await Promise.all([
    fetch(`${BASE_URL}/settle_up`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settlePayload),
    }),
    fetch(`${BASE_URL}/settle_up`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settlePayload),
    }),
  ]);

  const settleData1 = await settleRes1.json();
  const settleData2 = await settleRes2.json();
  assert(settleData1.success, 'First settlement should succeed');
  assert(settleData2.success, 'Second concurrent settlement should succeed');
  // One of them was deduplicated or both share the same payment
  const isDeduplicated = settleData1.deduplicated || settleData2.deduplicated || settleData1.expense_id === settleData2.expense_id;
  console.log(`Settlement 1: id=${settleData1.expense_id}, dedup=${settleData1.deduplicated}`);
  console.log(`Settlement 2: id=${settleData2.expense_id}, dedup=${settleData2.deduplicated}`);
  assert(isDeduplicated, 'Concurrent duplicate settlement was caught and deduplicated');
  console.log('✅ Passed: Concurrency guard prevented double-charging settlement!\n');

  // Test 4: Bilateral Debt Transparency Filter
  console.log('--- Test 4: Bilateral Debt Transparency Filter ---');
  const groupRes = await fetch(`${BASE_URL}/get_group/2`, {
    headers: { 'x-user-id': '1' }
  });
  const groupData = await groupRes.json();
  assert(groupData.group, 'Group 2 should exist');
  console.log(`Group 2 privacy mode: ${groupData.group.privacy_mode}`);
  console.log(`Simplified debts returned for User 1: ${groupData.group.simplified_debts.length}`);
  for (const d of groupData.group.simplified_debts) {
    assert(d.fromUserId === 1 || d.toUserId === 1, 'In private_bilateral mode, debts must only involve user 1');
  }
  console.log(`Hidden peer debts count: ${groupData.group.hidden_peer_debts_count}`);
  console.log('✅ Passed: Bilateral debt privacy correctly masks third-party debts!\n');

  console.log('🎉 ALL DEEP AUDIT VERIFICATIONS PASSED WITH 100% SUCCESS!');
}

runDeepAudit().catch((err) => {
  console.error('❌ Audit failure:', err);
  process.exit(1);
});
