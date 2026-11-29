import { Expense, User } from '../types';

export function exportLedgerToCSV(expenses: Expense[], currentUser?: User | null) {
  if (!expenses || expenses.length === 0) {
    alert('No expenses to export.');
    return;
  }

  const headers = [
    'Date',
    'Description',
    'Category',
    'Cost',
    'Currency',
    'Paid By',
    'Your Paid Share',
    'Your Owed Share',
    'Your Net Balance',
    'Is Settlement',
  ];

  const rows = expenses.map((e) => {
    const paidBy = `${e.creator_first_name} ${e.creator_last_name || ''}`.trim();
    const cleanDesc = `"${e.description.replace(/"/g, '""')}"`;
    const cleanCat = `"${(e.category_name || 'General').replace(/"/g, '""')}"`;
    const myPaid = e.myPaidShare?.toFixed(2) || '0.00';
    const myOwed = e.myOwedShare?.toFixed(2) || '0.00';
    const myNet = e.myNetBalance?.toFixed(2) || '0.00';
    const isPayment = e.is_payment ? 'YES' : 'NO';

    return [
      e.expense_date,
      cleanDesc,
      cleanCat,
      e.cost.toFixed(2),
      e.currency_code || 'INR',
      `"${paidBy}"`,
      myPaid,
      myOwed,
      myNet,
      isPayment,
    ].join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const today = new Date().toISOString().split('T')[0];

  link.setAttribute('href', url);
  link.setAttribute('download', `splitwaise_ledger_${today}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
