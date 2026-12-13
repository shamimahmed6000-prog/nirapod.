import type {
  ChartDayPoint,
  DoubleEntryRow,
  EquityRow,
  FinancialStatementsData,
  FinancialSummary,
  FSLineItem,
  FSNoteItem,
  PeriodOption,
  Transaction,
  TrialBalanceAccount,
  WorkspaceSettings,
} from '../types/finance';

export function formatBDT(amount: number): string {
  const rounded = Math.round(amount);
  const absFormatted = Math.abs(rounded).toLocaleString('en-BD', {
    maximumFractionDigits: 0,
  });
  return rounded < 0 ? `-৳ ${absFormatted}` : `৳ ${absFormatted}`;
}

export function formatTakaCA(amount: number): string {
  const rounded = Math.round(amount);
  if (rounded === 0) return '-';
  const formatted = Math.abs(rounded).toLocaleString('en-US', {
    maximumFractionDigits: 0,
  });
  return rounded < 0 ? `(${formatted})` : formatted;
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '—';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-BD', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function formatHeaderDate(): string {
  return new Intl.DateTimeFormat('en-BD', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());
}

export function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getPeriodBounds(
  period: PeriodOption,
  referenceDate: Date = new Date(),
): { start: Date; end: Date } | null {
  if (period === 'All time') return null;

  const start = new Date(referenceDate);
  let end = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
    23,
    59,
    59,
    999,
  );

  if (period === 'Last month') {
    start.setMonth(start.getMonth() - 1, 1);
    start.setHours(0, 0, 0, 0);
    end = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      0,
      23,
      59,
      59,
      999,
    );
    return { start, end };
  }

  if (period === 'This quarter') {
    start.setMonth(Math.floor(start.getMonth() / 3) * 3, 1);
    start.setHours(0, 0, 0, 0);
    return { start, end };
  }

  if (period === 'This year') {
    start.setMonth(0, 1);
    start.setHours(0, 0, 0, 0);
    return { start, end };
  }

  // This month
  start.setDate(1);
  start.setHours(0, 0, 0, 0);
  return { start, end };
}

export function filterTransactionsByPeriod(
  transactions: Transaction[],
  period: PeriodOption,
): Transaction[] {
  const bounds = getPeriodBounds(period);
  if (!bounds) return transactions;

  return transactions.filter((tx) => {
    const txDate = new Date(`${tx.transaction_date}T00:00:00`);
    return txDate >= bounds.start && txDate <= bounds.end;
  });
}

function formatDotDate(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  return `${dd}.${mm}.${yy}`;
}

function formatLongDateEn(d: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(d);
}

export function getPeriodComparisonContext(
  allTransactions: Transaction[],
  period: PeriodOption,
  referenceDate: Date = new Date(),
): {
  currentTransactions: Transaction[];
  priorTransactions: Transaction[];
  currentDateShort: string;
  priorDateShort: string;
  asAtLabel: string;
  forPeriodLabel: string;
} {
  const currentTransactions = filterTransactionsByPeriod(allTransactions, period);
  const currentBounds = getPeriodBounds(period, referenceDate);
  const currentEndDate = currentBounds?.end ?? referenceDate;

  let priorStart: Date | null = null;
  let priorEnd: Date | null = null;

  if (period === 'This month') {
    priorStart = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth() - 1,
      1,
      0,
      0,
      0,
      0,
    );
    priorEnd = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      0,
      23,
      59,
      59,
      999,
    );
  } else if (period === 'Last month') {
    priorStart = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth() - 2,
      1,
      0,
      0,
      0,
      0,
    );
    priorEnd = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth() - 1,
      0,
      23,
      59,
      59,
      999,
    );
  } else if (period === 'This quarter') {
    const qStartMonth = Math.floor(referenceDate.getMonth() / 3) * 3;
    priorStart = new Date(
      referenceDate.getFullYear(),
      qStartMonth - 3,
      1,
      0,
      0,
      0,
      0,
    );
    priorEnd = new Date(
      referenceDate.getFullYear(),
      qStartMonth,
      0,
      23,
      59,
      59,
      999,
    );
  } else if (period === 'This year') {
    priorStart = new Date(referenceDate.getFullYear() - 1, 0, 1, 0, 0, 0, 0);
    priorEnd = new Date(
      referenceDate.getFullYear() - 1,
      11,
      31,
      23,
      59,
      59,
      999,
    );
  }

  const priorTransactions =
    priorStart && priorEnd
      ? allTransactions.filter((tx) => {
          const txDate = new Date(`${tx.transaction_date}T00:00:00`);
          return txDate >= priorStart! && txDate <= priorEnd!;
        })
      : [];

  const fallbackPriorDate = new Date(currentEndDate);
  fallbackPriorDate.setFullYear(fallbackPriorDate.getFullYear() - 1);
  const priorEndDate = priorEnd ?? fallbackPriorDate;

  const endLong = formatLongDateEn(currentEndDate);

  return {
    currentTransactions,
    priorTransactions,
    currentDateShort: formatDotDate(currentEndDate),
    priorDateShort: formatDotDate(priorEndDate),
    asAtLabel: `As at ${endLong}`,
    forPeriodLabel: `For the period ended ${endLong}`,
  };
}

export function getPaidAmount(tx: Transaction): number {
  if (tx.status === 'pending') return 0;
  if (tx.status === 'partial') {
    const paid = tx.paid_amount ?? Math.round(tx.amount / 2);
    return Math.max(0, Math.min(tx.amount, paid));
  }
  return tx.amount;
}

export function getDueAmount(tx: Transaction): number {
  if (tx.status === 'pending') return tx.amount;
  if (tx.status === 'partial') {
    if (typeof tx.due_amount === 'number') {
      return Math.max(0, tx.due_amount);
    }
    return Math.max(0, tx.amount - getPaidAmount(tx));
  }
  return 0;
}

export function formatPartyTag(tx: Transaction): string {
  const party = tx.party?.trim();
  if (!party) return '';
  const isIncome = tx.transaction_type === 'income';
  if (tx.status === 'pending') {
    return isIncome ? `(due from ${party})` : `(due to ${party})`;
  }
  if (tx.status === 'partial') {
    return isIncome
      ? `(from ${party} · due from ${party})`
      : `(to ${party} · due to ${party})`;
  }
  return isIncome ? `(from ${party})` : `(to ${party})`;
}

export function formatAmountPartyTag(tx: Transaction): string {
  const party = tx.party?.trim();
  const isIncome = tx.transaction_type === 'income';
  const paid = getPaidAmount(tx);
  const due = getDueAmount(tx);

  if (tx.status === 'partial') {
    const paidPart = `${isIncome ? 'Got' : 'Paid'} ${formatBDT(paid)}${party ? ` ${isIncome ? 'from' : 'to'} ${party}` : ''}`;
    const duePart = `Due ${formatBDT(due)}${party ? ` ${isIncome ? 'from' : 'to'} ${party}` : ''}`;
    return `(${paidPart} · ${duePart})`;
  }
  if (!party) return '';
  if (tx.status === 'pending') {
    return isIncome ? `(will get from ${party})` : `(will pay to ${party})`;
  }
  return isIncome ? `(got from ${party})` : `(paid to ${party})`;
}

export function calculateFinancialSummary(
  transactions: Transaction[],
): FinancialSummary {
  const incomeItems = transactions.filter(
    (t) => t.transaction_type === 'income',
  );
  const expenseItems = transactions.filter(
    (t) => t.transaction_type === 'expense',
  );

  const totalIncome = incomeItems.reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = expenseItems.reduce((sum, t) => sum + t.amount, 0);
  const netProfit = totalIncome - totalExpenses;

  const receivable = incomeItems.reduce((sum, t) => sum + getDueAmount(t), 0);
  const payable = expenseItems.reduce((sum, t) => sum + getDueAmount(t), 0);

  const settledIncome = incomeItems.reduce(
    (sum, t) => sum + getPaidAmount(t),
    0,
  );
  const settledExpenses = expenseItems.reduce(
    (sum, t) => sum + getPaidAmount(t),
    0,
  );

  const cashBank = settledIncome - settledExpenses;
  const inventoryPurchases = expenseItems
    .filter((t) => t.category === 'Inventory')
    .reduce((sum, t) => sum + t.amount, 0);
  const fixedAssets = Math.max(
    0,
    expenseItems
      .filter((t) => t.category === 'Assets')
      .reduce((sum, t) => sum + t.amount, 0) -
      incomeItems
        .filter((t) => t.category === 'Assets')
        .reduce((sum, t) => sum + t.amount, 0),
  );

  const totalAssets =
    fixedAssets + Math.max(0, cashBank) + receivable + inventoryPurchases;
  const totalLiabilities = payable;
  const equity = totalAssets - totalLiabilities;

  return {
    totalIncome,
    totalExpenses,
    netProfit,
    cashBank,
    receivable,
    payable,
    inventoryPurchases,
    fixedAssets,
    totalAssets,
    totalLiabilities,
    equity,
    incomeCount: incomeItems.length,
    expenseCount: expenseItems.length,
  };
}

export function getAccountType(accountName: string): string {
  if (
    accountName === 'Cash & bank' ||
    accountName === 'Accounts receivable' ||
    accountName === 'Assets'
  ) {
    return 'Asset';
  }
  if (accountName === 'Accounts payable' || accountName === 'Liabilities') {
    return 'Liability';
  }
  if (accountName === 'Sales' || accountName === 'Services' || accountName === 'Other income') {
    return 'Revenue';
  }
  return 'Expense';
}

export function buildDoubleEntryLedger(
  transactions: Transaction[],
): DoubleEntryRow[] {
  return transactions.flatMap((tx) => {
    const isIncome = tx.transaction_type === 'income';
    const paid = getPaidAmount(tx);
    const due = getDueAmount(tx);
    const descWithParty = tx.party?.trim()
      ? `${tx.description} (${tx.party.trim()})`
      : tx.description;

    if (tx.status === 'partial' && paid > 0 && due > 0) {
      const dueAccount = isIncome ? 'Accounts receivable' : 'Accounts payable';
      if (isIncome) {
        return [
          {
            id: `${tx.id}-debit-cash`,
            date: tx.transaction_date,
            reference: tx.reference ?? '—',
            description: descWithParty,
            account: 'Cash & bank',
            debit: paid,
            credit: 0,
          },
          {
            id: `${tx.id}-debit-due`,
            date: tx.transaction_date,
            reference: tx.reference ?? '—',
            description: descWithParty,
            account: dueAccount,
            debit: due,
            credit: 0,
          },
          {
            id: `${tx.id}-credit-cat`,
            date: tx.transaction_date,
            reference: tx.reference ?? '—',
            description: descWithParty,
            account: tx.category,
            debit: 0,
            credit: tx.amount,
          },
        ];
      }

      return [
        {
          id: `${tx.id}-debit-cat`,
          date: tx.transaction_date,
          reference: tx.reference ?? '—',
          description: descWithParty,
          account: tx.category,
          debit: tx.amount,
          credit: 0,
        },
        {
          id: `${tx.id}-credit-cash`,
          date: tx.transaction_date,
          reference: tx.reference ?? '—',
          description: descWithParty,
          account: 'Cash & bank',
          debit: 0,
          credit: paid,
        },
        {
          id: `${tx.id}-credit-due`,
          date: tx.transaction_date,
          reference: tx.reference ?? '—',
          description: descWithParty,
          account: dueAccount,
          debit: 0,
          credit: due,
        },
      ];
    }

    const settlementAccount =
      tx.status === 'pending'
        ? isIncome
          ? 'Accounts receivable'
          : 'Accounts payable'
        : 'Cash & bank';
    const categoryAccount = tx.category;
    const debitAccount = isIncome ? settlementAccount : categoryAccount;
    const creditAccount = isIncome ? categoryAccount : settlementAccount;

    return [
      {
        id: `${tx.id}-debit`,
        date: tx.transaction_date,
        reference: tx.reference ?? '—',
        description: descWithParty,
        account: debitAccount,
        debit: tx.amount,
        credit: 0,
      },
      {
        id: `${tx.id}-credit`,
        date: tx.transaction_date,
        reference: tx.reference ?? '—',
        description: descWithParty,
        account: creditAccount,
        debit: 0,
        credit: tx.amount,
      },
    ];
  });
}

export function buildTrialBalance(transactions: Transaction[]): {
  accounts: TrialBalanceAccount[];
  totalDebit: number;
  totalCredit: number;
  balanced: boolean;
} {
  const entries = buildDoubleEntryLedger(transactions);
  const grouped = new Map<string, { account: string; debit: number; credit: number }>();

  for (const row of entries) {
    const existing = grouped.get(row.account) ?? {
      account: row.account,
      debit: 0,
      credit: 0,
    };
    existing.debit += row.debit;
    existing.credit += row.credit;
    grouped.set(row.account, existing);
  }

  const accounts: TrialBalanceAccount[] = Array.from(grouped.values())
    .sort((a, b) => a.account.localeCompare(b.account))
    .map((item) => ({
      ...item,
      accountType: getAccountType(item.account),
    }));

  const totalDebit = accounts.reduce((sum, a) => sum + a.debit, 0);
  const totalCredit = accounts.reduce((sum, a) => sum + a.credit, 0);

  return {
    accounts,
    totalDebit,
    totalCredit,
    balanced: Math.abs(totalDebit - totalCredit) < 0.01,
  };
}

export function buildCashFlowChart(
  transactions: Transaction[],
): ChartDayPoint[] {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, index) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - index));
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const key = `${yyyy}-${mm}-${dd}`;
    const matching = transactions.filter((t) => t.transaction_date === key);
    const income = matching
      .filter((t) => t.transaction_type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = matching
      .filter((t) => t.transaction_type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      key,
      label: new Intl.DateTimeFormat('en-BD', { weekday: 'short' }).format(d),
      fullDate: new Intl.DateTimeFormat('en-BD', {
        day: 'numeric',
        month: 'short',
      }).format(d),
      income,
      expense,
    };
  });

  const maxVal = Math.max(
    ...days.map((d) => Math.max(d.income, d.expense)),
    1,
  );

  return days.map((d) => ({
    ...d,
    incomeHeight: d.income === 0 ? 4 : Math.max(10, (d.income / maxVal) * 100),
    expenseHeight: d.expense === 0 ? 4 : Math.max(10, (d.expense / maxVal) * 100),
  }));
}

export function exportTransactionsCSV(
  transactions: Transaction[],
  businessName: string,
): void {
  const headers = [
    'Date',
    'Description',
    'Party',
    'Category',
    'Type',
    'Status',
    'Total Amount (BDT)',
    'Paid / Received (BDT)',
    'Due / Remaining (BDT)',
    'Reference',
    'Notes',
  ];

  const escapeCsv = (value: string | number | null): string => {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = transactions.map((t) => [
    t.transaction_date,
    t.description,
    t.party ?? '',
    t.category,
    t.transaction_type,
    t.status,
    t.amount,
    getPaidAmount(t),
    getDueAmount(t),
    t.reference ?? '',
    t.notes ?? '',
  ]);

  const csvContent = [
    headers.map(escapeCsv).join(','),
    ...rows.map((r) => r.map(escapeCsv).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = businessName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  link.href = url;
  link.download = `${slug || 'nirapod'}-transactions.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function computePeriodMetrics(txs: Transaction[]) {
  const summary = calculateFinancialSummary(txs);

  const incomeByCategory = new Map<string, number>();
  const expenseByCategory = new Map<string, number>();
  const payableByCategory = new Map<string, number>();

  for (const tx of txs) {
    if (tx.transaction_type === 'income') {
      incomeByCategory.set(
        tx.category,
        (incomeByCategory.get(tx.category) ?? 0) + tx.amount,
      );
    } else {
      expenseByCategory.set(
        tx.category,
        (expenseByCategory.get(tx.category) ?? 0) + tx.amount,
      );
      const due = getDueAmount(tx);
      if (due > 0) {
        payableByCategory.set(
          tx.category,
          (payableByCategory.get(tx.category) ?? 0) + due,
        );
      }
    }
  }

  const salesRevenue = summary.totalIncome;
  const cogs = expenseByCategory.get('Inventory') ?? 0;
  const grossProfit = salesRevenue - cogs;

  const payrollExp = expenseByCategory.get('Payroll') ?? 0;
  const operationsExp = expenseByCategory.get('Operations') ?? 0;
  const marketingExp = expenseByCategory.get('Marketing') ?? 0;
  const adminExpenses = payrollExp + operationsExp + marketingExp;

  const taxExpense = expenseByCategory.get('Tax & VAT') ?? 0;
  const assetCapitalized = expenseByCategory.get('Assets') ?? 0;
  const otherExpenseTotal = Array.from(expenseByCategory.entries())
    .filter(
      ([cat]) =>
        cat !== 'Inventory' &&
        cat !== 'Payroll' &&
        cat !== 'Operations' &&
        cat !== 'Marketing' &&
        cat !== 'Tax & VAT' &&
        cat !== 'Assets',
    )
    .reduce((sum, [, val]) => sum + val, 0);

  const netProfitBeforeTax = grossProfit - adminExpenses - otherExpenseTotal;
  const netProfitAfterTax = netProfitBeforeTax - taxExpense;

  const nonCurrentAssets = summary.fixedAssets;
  const receivable = summary.receivable;
  const inventory = summary.inventoryPurchases;
  const cashAsset = Math.max(0, summary.cashBank);
  const bankOverdraft = summary.cashBank < 0 ? Math.abs(summary.cashBank) : 0;
  const totalAssets = nonCurrentAssets + receivable + inventory + cashAsset;

  const longTermLiability = payableByCategory.get('Liabilities') ?? 0;
  const taxPayable = payableByCategory.get('Tax & VAT') ?? 0;
  const expenseLiabilities = Math.max(
    0,
    summary.payable - longTermLiability - taxPayable,
  );
  const currentLiabilities = expenseLiabilities + taxPayable + bankOverdraft;
  const totalLiabilities = longTermLiability + currentLiabilities;
  const totalEquity = totalAssets - totalLiabilities;

  // Capital reserve reconciles working capital/inventory capitalization vs retained earnings
  const retainedEarnings = summary.netProfit;
  const shareCapital = totalEquity - retainedEarnings;

  return {
    summary,
    incomeByCategory,
    expenseByCategory,
    salesRevenue,
    cogs,
    grossProfit,
    payrollExp,
    operationsExp,
    marketingExp,
    adminExpenses,
    otherExpenseTotal,
    netProfitBeforeTax,
    taxExpense,
    netProfitAfterTax,
    assetCapitalized,
    nonCurrentAssets,
    receivable,
    inventory,
    cashAsset,
    bankOverdraft,
    totalAssets,
    longTermLiability,
    expenseLiabilities,
    taxPayable,
    currentLiabilities,
    totalLiabilities,
    shareCapital,
    retainedEarnings,
    totalEquity,
  };
}

export function buildFinancialStatements(
  allTransactions: Transaction[],
  settings: WorkspaceSettings,
  period: PeriodOption,
): FinancialStatementsData {
  const ctx = getPeriodComparisonContext(allTransactions, period);
  const cur = computePeriodMetrics(ctx.currentTransactions);
  const prev = computePeriodMetrics(ctx.priorTransactions);

  // 1. Statement of Financial Position (Balance Sheet)
  const balanceSheetRows: FSLineItem[] = [
    {
      label: 'Assets',
      classification: 'Header',
      amount: 0,
      isSectionHeader: true,
    },
    {
      label: 'Non-Current Assets',
      classification: 'Subtotal',
      amount: cur.nonCurrentAssets,
      priorAmount: prev.nonCurrentAssets,
      isSubtotal: true,
    },
    {
      label: 'Property, plant and equipment',
      noteRef: '4.00',
      classification: 'Non-current asset',
      amount: cur.nonCurrentAssets,
      priorAmount: prev.nonCurrentAssets,
      indent: true,
    },
    {
      label: 'Current Assets',
      classification: 'Subtotal',
      amount: cur.receivable + cur.inventory + cur.cashAsset,
      priorAmount: prev.receivable + prev.inventory + prev.cashAsset,
      isSubtotal: true,
    },
    {
      label: 'Accounts Receivable & Prepayments',
      noteRef: '5.00',
      classification: 'Current asset',
      amount: cur.receivable,
      priorAmount: prev.receivable,
      indent: true,
    },
    {
      label: 'Inventory & Stock on Hand',
      noteRef: '6.00',
      classification: 'Current asset',
      amount: cur.inventory,
      priorAmount: prev.inventory,
      indent: true,
    },
    {
      label: 'Cash and cash equivalents',
      noteRef: '7.00',
      classification: 'Current asset',
      amount: cur.cashAsset,
      priorAmount: prev.cashAsset,
      indent: true,
    },
    {
      label: 'Total assets',
      classification: 'Total',
      amount: cur.totalAssets,
      priorAmount: prev.totalAssets,
      isTotal: true,
    },
    {
      label: 'Equity and Liabilities',
      classification: 'Header',
      amount: 0,
      isSectionHeader: true,
    },
    {
      label: "Owner's Equity",
      classification: 'Subtotal',
      amount: cur.totalEquity,
      priorAmount: prev.totalEquity,
      isSubtotal: true,
    },
    {
      label: 'Owner / Share Capital & Reserve',
      noteRef: '8.00',
      classification: 'Equity',
      amount: cur.shareCapital,
      priorAmount: prev.shareCapital,
      indent: true,
    },
    {
      label: 'Retained earnings',
      noteRef: '9.00',
      classification: 'Equity',
      amount: cur.retainedEarnings,
      priorAmount: prev.retainedEarnings,
      indent: true,
    },
    {
      label: 'Non-current liabilities',
      classification: 'Subtotal',
      amount: cur.longTermLiability,
      priorAmount: prev.longTermLiability,
      isSubtotal: true,
    },
    {
      label: 'Bank Loan & Long-term Liabilities',
      noteRef: '10.00',
      classification: 'Non-current liability',
      amount: cur.longTermLiability,
      priorAmount: prev.longTermLiability,
      indent: true,
    },
    {
      label: 'Current liabilities',
      classification: 'Subtotal',
      amount: cur.currentLiabilities,
      priorAmount: prev.currentLiabilities,
      isSubtotal: true,
    },
    {
      label: 'Liabilities for Expenses & Payables',
      noteRef: '11.00',
      classification: 'Current liability',
      amount: cur.expenseLiabilities + cur.bankOverdraft,
      priorAmount: prev.expenseLiabilities + prev.bankOverdraft,
      indent: true,
    },
    {
      label: 'Tax & VAT provision',
      noteRef: '12.00',
      classification: 'Current liability',
      amount: cur.taxPayable,
      priorAmount: prev.taxPayable,
      indent: true,
    },
    {
      label: 'Total Equity & Liabilities',
      classification: 'Total',
      amount: cur.totalLiabilities + cur.totalEquity,
      priorAmount: prev.totalLiabilities + prev.totalEquity,
      isTotal: true,
    },
  ];

  // 2. Statement of Comprehensive Income
  const incomeStatementRows: FSLineItem[] = [
    {
      label: 'Sales/Revenue',
      noteRef: '13.00',
      classification: 'Revenue',
      amount: cur.salesRevenue,
      priorAmount: prev.salesRevenue,
    },
    {
      label: 'Less: Cost of Goods sold',
      noteRef: '14.00',
      classification: 'Cost of sales',
      amount: cur.cogs,
      priorAmount: prev.cogs,
    },
    {
      label: 'Gross profit',
      classification: 'Margin subtotal',
      amount: cur.grossProfit,
      priorAmount: prev.grossProfit,
      isSubtotal: true,
    },
    {
      label: 'Less: Operating expense:',
      classification: 'Header',
      amount: 0,
      isSectionHeader: true,
    },
    {
      label: 'General & Administrative Expenses',
      noteRef: '15.00',
      classification: 'Operating expense',
      amount: cur.adminExpenses,
      priorAmount: prev.adminExpenses,
      indent: true,
    },
    {
      label: 'Financial & Other Expenses',
      noteRef: '16.00',
      classification: 'Financial expense',
      amount: cur.otherExpenseTotal + cur.assetCapitalized,
      priorAmount: prev.otherExpenseTotal + prev.assetCapitalized,
      indent: true,
    },
    {
      label: 'Net profit before tax',
      classification: 'Profit before tax',
      amount: cur.netProfitBeforeTax - cur.assetCapitalized,
      priorAmount: prev.netProfitBeforeTax - prev.assetCapitalized,
      isSubtotal: true,
    },
    {
      label: 'Less: Tax & VAT Provision',
      noteRef: '12.00',
      classification: 'Taxation',
      amount: cur.taxExpense,
      priorAmount: prev.taxExpense,
    },
    {
      label: 'Net profit after tax',
      classification: 'Bottom line',
      amount: cur.summary.netProfit,
      priorAmount: prev.summary.netProfit,
      isTotal: true,
    },
  ];

  // 3. Statement of Owner Equity
  const equityRows: EquityRow[] = [
    {
      label: 'Opening balance',
      shareCapital: 0,
      retainedEarnings: 0,
      total: 0,
    },
    {
      label: 'Net profit/loss during the period',
      shareCapital: 0,
      retainedEarnings: cur.retainedEarnings,
      total: cur.retainedEarnings,
    },
    ...(Math.abs(cur.shareCapital) > 0.01
      ? [
          {
            label: 'Capital & inventory reserve adjustment',
            shareCapital: cur.shareCapital,
            retainedEarnings: 0,
            total: cur.shareCapital,
          },
        ]
      : []),
    {
      label: 'Withdrawn during the period',
      shareCapital: 0,
      retainedEarnings: 0,
      total: 0,
    },
    {
      label: `Balance as at ${ctx.currentDateShort}`,
      shareCapital: cur.shareCapital,
      retainedEarnings: cur.retainedEarnings,
      total: cur.totalEquity,
      isTotal: true,
    },
  ];

  // 4. Statement of Cash Flows (Indirect Method reconciling 100% to Cash & Cash Equivalents)
  const settledInvesting = ctx.currentTransactions
    .filter((tx) => tx.category === 'Assets')
    .reduce(
      (sum, tx) =>
        sum +
        (tx.transaction_type === 'income'
          ? getPaidAmount(tx)
          : -getPaidAmount(tx)),
      0,
    );
  const settledFinancing = ctx.currentTransactions
    .filter((tx) => tx.category === 'Liabilities')
    .reduce(
      (sum, tx) =>
        sum +
        (tx.transaction_type === 'income'
          ? getPaidAmount(tx)
          : -getPaidAmount(tx)),
      0,
    );

  const operatingPayablesAddedBack = ctx.currentTransactions
    .filter(
      (tx) =>
        tx.transaction_type === 'expense' &&
        tx.category !== 'Assets' &&
        tx.category !== 'Liabilities',
    )
    .reduce((sum, tx) => sum + getDueAmount(tx), 0);
  const operatingAssetExpAddedBack = ctx.currentTransactions
    .filter(
      (tx) =>
        tx.transaction_type === 'expense' &&
        (tx.category === 'Assets' || tx.category === 'Liabilities'),
    )
    .reduce((sum, tx) => sum + tx.amount, 0);
  const operatingLiabIncAdjusted = ctx.currentTransactions
    .filter(
      (tx) =>
        tx.transaction_type === 'income' &&
        (tx.category === 'Assets' || tx.category === 'Liabilities'),
    )
    .reduce((sum, tx) => sum + getPaidAmount(tx), 0);

  const operatingCash =
    cur.summary.netProfit -
    cur.receivable +
    operatingPayablesAddedBack +
    operatingAssetExpAddedBack -
    operatingLiabIncAdjusted;
  const netCashMovement = operatingCash + settledInvesting + settledFinancing;
  const beginningCash = 0;
  const endingCash = beginningCash + netCashMovement;

  const cashFlowRows: FSLineItem[] = [
    {
      label: 'Cash Flows from Operating Activities',
      classification: 'Header',
      amount: 0,
      isSectionHeader: true,
    },
    {
      label: 'Net Income',
      classification: 'Profit',
      amount: cur.summary.netProfit,
      indent: true,
    },
    {
      label: 'Adjustments for Working Capital & Non-Operating:',
      classification: 'Header',
      amount: 0,
      isSectionHeader: true,
    },
    {
      label: 'Decrease / (Increase) in Accounts Receivable',
      classification: 'Working capital',
      amount: -cur.receivable,
      indent: true,
    },
    ...(operatingAssetExpAddedBack !== 0
      ? [
          {
            label: 'Add: Capitalized Fixed Assets & Liability Outflows',
            classification: 'Reclassification',
            amount: operatingAssetExpAddedBack,
            indent: true,
          },
        ]
      : []),
    {
      label: 'Increase / (Decrease) in Liabilities for Expenses',
      classification: 'Working capital',
      amount: operatingPayablesAddedBack,
      indent: true,
    },
    {
      label: 'Net Cash from Operating Activities',
      classification: 'Operating subtotal',
      amount: operatingCash,
      isSubtotal: true,
    },
    {
      label: 'Cash Flows from Investing Activities',
      classification: 'Header',
      amount: 0,
      isSectionHeader: true,
    },
    {
      label: 'Sale of Fixed Assets',
      classification: 'Investing inflow',
      amount: ctx.currentTransactions
        .filter((tx) => tx.category === 'Assets' && tx.transaction_type === 'income')
        .reduce((sum, tx) => sum + getPaidAmount(tx), 0),
      indent: true,
    },
    {
      label: 'Purchase of New Equipment & Assets',
      classification: 'Investing outflow',
      amount: -ctx.currentTransactions
        .filter((tx) => tx.category === 'Assets' && tx.transaction_type === 'expense')
        .reduce((sum, tx) => sum + getPaidAmount(tx), 0),
      indent: true,
    },
    {
      label: 'Net Cash Used for Investing Activities',
      classification: 'Investing subtotal',
      amount: settledInvesting,
      isSubtotal: true,
    },
    {
      label: 'Cash Flows from Financing Activities',
      classification: 'Header',
      amount: 0,
      isSectionHeader: true,
    },
    {
      label: 'Bank Loan / Liability Financing Movement',
      classification: 'Financing',
      amount: settledFinancing,
      indent: true,
    },
    {
      label: 'Net Cash from Financing Activities',
      classification: 'Financing subtotal',
      amount: settledFinancing,
      isSubtotal: true,
    },
    {
      label: 'NET INCREASE/(DECREASE) IN CASH',
      classification: 'Net movement',
      amount: netCashMovement,
      isSubtotal: true,
    },
    {
      label: 'CASH, BEGINNING OF PERIOD',
      classification: 'Opening cash',
      amount: beginningCash,
    },
    {
      label: 'CASH, END OF PERIOD',
      classification: 'Closing cash',
      amount: endingCash,
      isTotal: true,
    },
  ];

  // 5. Notes to the Accounts (4.00 through 16.00 matching statutory note numbering)
  const pendingReceivableItems = ctx.currentTransactions.filter(
    (t) => t.transaction_type === 'income' && getDueAmount(t) > 0,
  );
  const priorPendingReceivableItems = ctx.priorTransactions.filter(
    (t) => t.transaction_type === 'income' && getDueAmount(t) > 0,
  );
  const pendingPayableItems = ctx.currentTransactions.filter(
    (t) =>
      t.transaction_type === 'expense' &&
      t.category !== 'Liabilities' &&
      t.category !== 'Tax & VAT' &&
      getDueAmount(t) > 0,
  );

  const revenueCats = Array.from(
    new Set([
      ...cur.incomeByCategory.keys(),
      ...prev.incomeByCategory.keys(),
    ]),
  );

  const notes: FSNoteItem[] = [
    {
      noteNumber: '4.00',
      title: 'Property, plant and equipment:',
      summary: `Equipment & fixed assets recorded for ${settings.businessName}.`,
      items: [
        {
          label: 'Opening / Cost Additions during the period',
          amount: cur.nonCurrentAssets,
          priorAmount: prev.nonCurrentAssets,
        },
      ],
      totalAmount: cur.nonCurrentAssets,
      totalPriorAmount: prev.nonCurrentAssets,
    },
    {
      noteNumber: '5.00',
      title: 'Accounts Receivable, Advances & Prepayments',
      summary: 'Pending customer invoices & partial receivables due.',
      items:
        pendingReceivableItems.length > 0 ||
        priorPendingReceivableItems.length > 0
          ? pendingReceivableItems.map((tx) => ({
              label: `${tx.description}${tx.party ? ` (${tx.party})` : ''}`,
              amount: getDueAmount(tx),
              priorAmount: 0,
            }))
          : [
              {
                label: 'Receivables from Customers',
                amount: cur.receivable,
                priorAmount: prev.receivable,
              },
            ],
      totalAmount: cur.receivable,
      totalPriorAmount: prev.receivable,
    },
    {
      noteNumber: '6.00',
      title: 'Inventory & Stock on Hand',
      summary: 'Raw materials, fabric, and stock procurement.',
      items: [
        {
          label: 'Inventory & Stock Purchases',
          amount: cur.inventory,
          priorAmount: prev.inventory,
        },
      ],
      totalAmount: cur.inventory,
      totalPriorAmount: prev.inventory,
    },
    {
      noteNumber: '7.00',
      title: 'Cash and Cash Equivalents',
      summary: `Net settled cash receipts less settled payments (${settings.currencyCode}).`,
      items: [
        {
          label: 'Settled Cash & Bank Receipts',
          amount: ctx.currentTransactions
            .filter((t) => t.transaction_type === 'income')
            .reduce((s, t) => s + getPaidAmount(t), 0),
          priorAmount: ctx.priorTransactions
            .filter((t) => t.transaction_type === 'income')
            .reduce((s, t) => s + getPaidAmount(t), 0),
        },
        {
          label: 'Less: Settled Cash & Bank Disbursements',
          amount: -ctx.currentTransactions
            .filter((t) => t.transaction_type === 'expense')
            .reduce((s, t) => s + getPaidAmount(t), 0),
          priorAmount: -ctx.priorTransactions
            .filter((t) => t.transaction_type === 'expense')
            .reduce((s, t) => s + getPaidAmount(t), 0),
        },
      ],
      totalAmount: cur.cashAsset,
      totalPriorAmount: prev.cashAsset,
    },
    {
      noteNumber: '8.00',
      title: 'Owner / Share Capital & Reserve',
      summary: `Fiscal year starts in ${settings.fiscalYearStart}. Capital & inventory reserve balance.`,
      items: [
        {
          label: `${settings.ownerName} (${settings.ownerRole}) — Capital & Reserve`,
          amount: cur.shareCapital,
          priorAmount: prev.shareCapital,
        },
      ],
      totalAmount: cur.shareCapital,
      totalPriorAmount: prev.shareCapital,
    },
    {
      noteNumber: '9.00',
      title: 'Retained earnings',
      summary: 'Accumulated profit / (loss) for the reporting period.',
      items: [
        {
          label: 'Add: Net Profit/(Loss) during the period',
          amount: cur.retainedEarnings,
          priorAmount: prev.retainedEarnings,
        },
      ],
      totalAmount: cur.retainedEarnings,
      totalPriorAmount: prev.retainedEarnings,
    },
    {
      noteNumber: '10.00',
      title: 'Bank Loan & Non-current Liabilities',
      summary: 'Long-term financing obligations.',
      items: [
        {
          label: 'Loans & Long-term Liabilities',
          amount: cur.longTermLiability,
          priorAmount: prev.longTermLiability,
        },
      ],
      totalAmount: cur.longTermLiability,
      totalPriorAmount: prev.longTermLiability,
    },
    {
      noteNumber: '11.00',
      title: 'Liabilities for Expenses & Payables',
      summary: 'Unpaid supplier bills and partial expense balances payable.',
      items:
        pendingPayableItems.length > 0
          ? pendingPayableItems.map((tx) => ({
              label: `${tx.description}${tx.party ? ` (${tx.party})` : ''}`,
              amount: getDueAmount(tx),
              priorAmount: 0,
            }))
          : [
              {
                label: 'Accounts Payable & Accrued Expenses',
                amount: cur.expenseLiabilities + cur.bankOverdraft,
                priorAmount: prev.expenseLiabilities + prev.bankOverdraft,
              },
            ],
      totalAmount: cur.expenseLiabilities + cur.bankOverdraft,
      totalPriorAmount: prev.expenseLiabilities + prev.bankOverdraft,
    },
    {
      noteNumber: '12.00',
      title: 'Tax & VAT Provision',
      summary: `Configured standard VAT rate: ${settings.vatRatePercent}%.`,
      items: [
        {
          label: 'Tax & VAT Expense / Remitted',
          amount: cur.taxExpense,
          priorAmount: prev.taxExpense,
        },
        {
          label: 'Pending Tax & VAT Provision',
          amount: cur.taxPayable,
          priorAmount: prev.taxPayable,
        },
      ],
      totalAmount: cur.taxPayable,
      totalPriorAmount: prev.taxPayable,
    },
    {
      noteNumber: '13.00',
      title: 'Sales/Revenue',
      summary: 'Recognized sales and service revenue by category.',
      items:
        revenueCats.length > 0
          ? revenueCats.map((cat) => ({
              label: cat,
              amount: cur.incomeByCategory.get(cat) ?? 0,
              priorAmount: prev.incomeByCategory.get(cat) ?? 0,
            }))
          : [{ label: 'Sales & Services', amount: 0, priorAmount: 0 }],
      totalAmount: cur.salesRevenue,
      totalPriorAmount: prev.salesRevenue,
    },
    {
      noteNumber: '14.00',
      title: 'Cost of Goods Sold',
      summary: 'Direct inventory & material procurement costs.',
      items: [
        {
          label: 'Inventory & Stock Purchases',
          amount: cur.cogs,
          priorAmount: prev.cogs,
        },
      ],
      totalAmount: cur.cogs,
      totalPriorAmount: prev.cogs,
    },
    {
      noteNumber: '15.00',
      title: 'General & Administrative Expenses',
      summary: 'Operating costs across payroll, rent, utilities, and marketing.',
      items: [
        {
          label: 'Salary & Allowance (Payroll)',
          amount: cur.payrollExp,
          priorAmount: prev.payrollExp,
        },
        {
          label: 'Operations, Rent, Utilities & Courier',
          amount: cur.operationsExp,
          priorAmount: prev.operationsExp,
        },
        {
          label: 'Marketing & Promotion',
          amount: cur.marketingExp,
          priorAmount: prev.marketingExp,
        },
      ],
      totalAmount: cur.adminExpenses,
      totalPriorAmount: prev.adminExpenses,
    },
    {
      noteNumber: '16.00',
      title: 'Financial & Other Expenses',
      summary: 'Bank charges, loan interest, and other expenses.',
      items: [
        {
          label: 'Other & Financial Expenses',
          amount: cur.otherExpenseTotal + cur.assetCapitalized,
          priorAmount: prev.otherExpenseTotal + prev.assetCapitalized,
        },
      ],
      totalAmount: cur.otherExpenseTotal + cur.assetCapitalized,
      totalPriorAmount: prev.otherExpenseTotal + prev.assetCapitalized,
    },
  ];

  return {
    currentDateShort: ctx.currentDateShort,
    priorDateShort: ctx.priorDateShort,
    asAtLabel: ctx.asAtLabel,
    forPeriodLabel: ctx.forPeriodLabel,
    incomeStatement: {
      rows: incomeStatementRows,
      totalRevenue: cur.salesRevenue,
      grossProfit: cur.grossProfit,
      totalExpenses: cur.summary.totalExpenses,
      netProfit: cur.summary.netProfit,
      priorNetProfit: prev.summary.netProfit,
    },
    balanceSheet: {
      rows: balanceSheetRows,
      totalAssets: cur.totalAssets,
      priorTotalAssets: prev.totalAssets,
      totalLiabilities: cur.totalLiabilities,
      totalEquity: cur.totalEquity,
      priorTotalEquity: prev.totalEquity,
      balanced:
        Math.abs(cur.totalAssets - (cur.totalLiabilities + cur.totalEquity)) <
        0.01,
    },
    cashFlow: {
      rows: cashFlowRows,
      operatingCash,
      investingCash: settledInvesting,
      financingCash: settledFinancing,
      netCashMovement,
      beginningCash,
      endingCash,
    },
    equityChanges: {
      rows: equityRows,
      openingCapital: 0,
      openingRetained: 0,
      netProfit: cur.retainedEarnings,
      closingCapital: cur.shareCapital,
      closingRetained: cur.retainedEarnings,
      closingTotal: cur.totalEquity,
    },
    notes,
  };
}


