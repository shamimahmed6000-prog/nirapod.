export type TransactionType = 'income' | 'expense';

export type TransactionStatus = 'received' | 'paid' | 'partial' | 'pending';

export type PeriodOption =
  | 'This month'
  | 'Last month'
  | 'This quarter'
  | 'This year'
  | 'All time';

export type NavSection =
  | 'Overview'
  | 'Transactions'
  | 'Accounting ledger'
  | 'Trial balance'
  | 'Financial statements'
  | 'Reports'
  | 'Income'
  | 'Expenses'
  | 'Sales & purchases'
  | 'Inventory'
  | 'Payroll'
  | 'Assets & liabilities'
  | 'Tax & VAT'
  | 'Bank & cash'
  | 'Chart of accounts'
  | 'Settings';

export interface FSLineItem {
  label: string;
  noteRef?: string;
  classification: string;
  amount: number;
  priorAmount?: number;
  indent?: boolean;
  isSectionHeader?: boolean;
  isSubtotal?: boolean;
  isTotal?: boolean;
}

export interface EquityRow {
  label: string;
  shareCapital: number;
  retainedEarnings: number;
  total: number;
  isTotal?: boolean;
}

export interface FSNoteSubItem {
  label: string;
  amount: number;
  priorAmount: number;
  isSubtotal?: boolean;
}

export interface FSNoteItem {
  noteNumber: string; // e.g. "4.00"
  title: string;
  summary: string;
  items: FSNoteSubItem[];
  totalAmount: number;
  totalPriorAmount: number;
}

export interface FinancialStatementsData {
  currentDateShort: string; // e.g. "13.12.26"
  priorDateShort: string; // e.g. "30.11.26"
  asAtLabel: string; // e.g. "As at December 13, 2026"
  forPeriodLabel: string; // e.g. "For the period ended December 13, 2026"
  incomeStatement: {
    rows: FSLineItem[];
    totalRevenue: number;
    grossProfit: number;
    totalExpenses: number;
    netProfit: number;
    priorNetProfit: number;
  };
  balanceSheet: {
    rows: FSLineItem[];
    totalAssets: number;
    priorTotalAssets: number;
    totalLiabilities: number;
    totalEquity: number;
    priorTotalEquity: number;
    balanced: boolean;
  };
  cashFlow: {
    rows: FSLineItem[];
    operatingCash: number;
    investingCash: number;
    financingCash: number;
    netCashMovement: number;
    beginningCash: number;
    endingCash: number;
  };
  equityChanges: {
    rows: EquityRow[];
    openingCapital: number;
    openingRetained: number;
    netProfit: number;
    closingCapital: number;
    closingRetained: number;
    closingTotal: number;
  };
  notes: FSNoteItem[];
}

export const TRANSACTION_CATEGORIES = [
  'Sales',
  'Services',
  'Operations',
  'Payroll',
  'Inventory',
  'Marketing',
  'Assets',
  'Liabilities',
  'Tax & VAT',
  'Other income',
] as const;

export type TransactionCategory = (typeof TRANSACTION_CATEGORIES)[number];

export const PERIOD_OPTIONS: PeriodOption[] = [
  'This month',
  'Last month',
  'This quarter',
  'This year',
  'All time',
];

export interface Transaction {
  id: string;
  description: string;
  party?: string | null;
  category: TransactionCategory | string;
  transaction_type: TransactionType;
  status: TransactionStatus;
  amount: number;
  paid_amount?: number;
  due_amount?: number;
  transaction_date: string; // YYYY-MM-DD
  reference: string | null;
  notes: string | null;
  created_at: string;
}

export interface TransactionInput {
  description: string;
  party?: string | null;
  category: string;
  transaction_type: TransactionType;
  status: TransactionStatus;
  amount: number;
  paid_amount?: number;
  due_amount?: number;
  transaction_date: string;
  reference: string | null;
  notes: string | null;
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
  cashBank: number;
  receivable: number;
  payable: number;
  inventoryPurchases: number;
  fixedAssets: number;
  totalAssets: number;
  totalLiabilities: number;
  equity: number;
  incomeCount: number;
  expenseCount: number;
}

export interface DoubleEntryRow {
  id: string;
  date: string;
  reference: string;
  description: string;
  account: string;
  debit: number;
  credit: number;
}

export interface TrialBalanceAccount {
  account: string;
  accountType: string;
  debit: number;
  credit: number;
}

export interface ChartDayPoint {
  key: string;
  label: string;
  fullDate: string;
  income: number;
  expense: number;
  incomeHeight: number;
  expenseHeight: number;
}

export interface WorkspaceSettings {
  businessName: string;
  location: string;
  ownerName: string;
  ownerRole: string;
  currencyCode: string;
  fiscalYearStart: string;
  vatRatePercent: number;
  auditFirmName: string;
  auditFirmTitle: string;
  signatoryName: string;
  signatoryDesignation: string;
  enrollmentNo: string;
  firmRegNo: string;
}
