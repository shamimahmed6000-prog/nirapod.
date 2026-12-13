import type { Transaction, WorkspaceSettings } from '../types/finance';

const TRANSACTIONS_KEY = 'nirapod_finance_transactions_v1';
const SETTINGS_KEY = 'nirapod_finance_settings_v1';

export const DEFAULT_SETTINGS: WorkspaceSettings = {
  businessName: 'Shonar Shop',
  location: 'Dhaka, Bangladesh',
  ownerName: 'Niloy',
  ownerRole: 'Business owner',
  currencyCode: 'BDT',
  fiscalYearStart: 'July',
  vatRatePercent: 15,
  auditFirmName: 'Nirapod Chartered Advisory',
  auditFirmTitle: 'Chartered Accountants',
  signatoryName: 'Niloy',
  signatoryDesignation: 'Managing Partner',
  enrollmentNo: '2300',
  firmRegNo: 'Caf-001-239',
};

function daysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function createSampleTransactions(): Transaction[] {
  const nowIso = new Date().toISOString();
  return [
    {
      id: 'tx-1001',
      description: 'Wholesale textile order',
      party: 'Dhanmondi Boutique',
      category: 'Sales',
      transaction_type: 'income',
      status: 'received',
      amount: 148500,
      paid_amount: 148500,
      due_amount: 0,
      transaction_date: daysAgo(0),
      reference: 'INV-2026-412',
      notes: 'Settled via bKash merchant & bank transfer.',
      created_at: nowIso,
    },
    {
      id: 'tx-1002',
      description: 'Cotton & muslin fabric restock',
      party: 'Narayanganj Mill',
      category: 'Inventory',
      transaction_type: 'expense',
      status: 'partial',
      amount: 64000,
      paid_amount: 34000,
      due_amount: 30000,
      transaction_date: daysAgo(1),
      reference: 'PO-8841',
      notes: 'Half paid upfront; balance due upon second lot delivery.',
      created_at: nowIso,
    },
    {
      id: 'tx-1003',
      description: 'Retail showroom daily sales',
      party: 'Walk-in Customers',
      category: 'Sales',
      transaction_type: 'income',
      status: 'received',
      amount: 52400,
      paid_amount: 52400,
      due_amount: 0,
      transaction_date: daysAgo(2),
      reference: 'POS-904',
      notes: 'In-store POS and cash receipts.',
      created_at: nowIso,
    },
    {
      id: 'tx-1004',
      description: 'Showroom & tailoring staff payroll',
      party: 'Showroom Team',
      category: 'Payroll',
      transaction_type: 'expense',
      status: 'paid',
      amount: 45000,
      paid_amount: 45000,
      due_amount: 0,
      transaction_date: daysAgo(2),
      reference: 'PAY-DEC-01',
      notes: 'Monthly salary disbursement for 4 staff members.',
      created_at: nowIso,
    },
    {
      id: 'tx-1005',
      description: 'Corporate gift hamper order',
      party: 'Apex Agro Ltd',
      category: 'Sales',
      transaction_type: 'income',
      status: 'partial',
      amount: 76000,
      paid_amount: 38000,
      due_amount: 38000,
      transaction_date: daysAgo(3),
      reference: 'INV-2026-409',
      notes: '50% advance received; remaining 50% due on Net-15.',
      created_at: nowIso,
    },
    {
      id: 'tx-1006',
      description: 'Social campaign & catalog shoot',
      party: 'Frame Studio Dhaka',
      category: 'Marketing',
      transaction_type: 'expense',
      status: 'paid',
      amount: 14500,
      paid_amount: 14500,
      due_amount: 0,
      transaction_date: daysAgo(4),
      reference: 'MKT-219',
      notes: 'Winter collection promotional reach.',
      created_at: nowIso,
    },
    {
      id: 'tx-1007',
      description: 'Packaging boxes & courier dispatch',
      party: 'Steadfast Courier',
      category: 'Operations',
      transaction_type: 'expense',
      status: 'pending',
      amount: 11800,
      paid_amount: 0,
      due_amount: 11800,
      transaction_date: daysAgo(4),
      reference: 'BILL-553',
      notes: 'Monthly courier settlement due.',
      created_at: nowIso,
    },
    {
      id: 'tx-1008',
      description: 'Custom embroidery & tailoring service',
      party: 'Nadia Chowdhury',
      category: 'Services',
      transaction_type: 'income',
      status: 'received',
      amount: 38200,
      paid_amount: 38200,
      due_amount: 0,
      transaction_date: daysAgo(5),
      reference: 'SRV-118',
      notes: 'Bespoke bridal alterations and handwork.',
      created_at: nowIso,
    },
    {
      id: 'tx-1009',
      description: 'Banani studio rent & DESCO electricity',
      party: 'Banani Holding',
      category: 'Operations',
      transaction_type: 'expense',
      status: 'paid',
      amount: 32000,
      paid_amount: 32000,
      due_amount: 0,
      transaction_date: daysAgo(6),
      reference: 'RENT-DEC',
      notes: 'Monthly showroom lease and utility charges.',
      created_at: nowIso,
    },
    {
      id: 'tx-1010',
      description: 'NBR monthly VAT & Mushak return deposit',
      party: 'Sonali Bank Treasury',
      category: 'Tax & VAT',
      transaction_type: 'expense',
      status: 'paid',
      amount: 16200,
      paid_amount: 16200,
      due_amount: 0,
      transaction_date: daysAgo(6),
      reference: 'VAT-2026-12',
      notes: 'Treasury challan deposited at Sonali Bank.',
      created_at: nowIso,
    },
    {
      id: 'tx-1011',
      description: 'Sylhet distributor consignment',
      party: 'Surma Emporium',
      category: 'Sales',
      transaction_type: 'income',
      status: 'received',
      amount: 112000,
      paid_amount: 112000,
      due_amount: 0,
      transaction_date: daysAgo(32),
      reference: 'INV-2026-388',
      notes: 'Prior month wholesale settlement.',
      created_at: nowIso,
    },
    {
      id: 'tx-1012',
      description: 'Silk dye & loom yarn procurement',
      party: 'Tangail Loom Co.',
      category: 'Inventory',
      transaction_type: 'expense',
      status: 'paid',
      amount: 58000,
      paid_amount: 58000,
      due_amount: 0,
      transaction_date: daysAgo(35),
      reference: 'PO-8790',
      notes: 'Prior month raw stock purchase.',
      created_at: nowIso,
    },
  ];
}

export function loadTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(TRANSACTIONS_KEY);
    if (!raw) {
      const seed = createSampleTransactions();
      localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return createSampleTransactions();

    const seedById = new Map(createSampleTransactions().map((s) => [s.id, s]));
    return parsed.map((item: Transaction) => {
      const seedMatch = seedById.get(item.id);
      if (seedMatch && item.party === undefined) {
        return { ...seedMatch, ...item, party: seedMatch.party, status: seedMatch.status, paid_amount: seedMatch.paid_amount, due_amount: seedMatch.due_amount, description: seedMatch.description };
      }
      return item;
    });
  } catch {
    return createSampleTransactions();
  }
}

export function saveTransactions(transactions: Transaction[]): void {
  try {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadSettings(): WorkspaceSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
      return DEFAULT_SETTINGS;
    }
    const merged: WorkspaceSettings = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    if (merged.ownerName === 'Ayesha Rahman') {
      merged.ownerName = 'Niloy';
    }
    if (merged.signatoryName === 'Ayesha Rahman') {
      merged.signatoryName = 'Niloy';
    }
    return merged;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: WorkspaceSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
