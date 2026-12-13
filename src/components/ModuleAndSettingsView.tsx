import {
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  Download,
  Landmark,
  Package,
  Percent,
  Plus,
  Receipt,
  RotateCcw,
  Save,
  ShoppingBag,
  Trash2,
  Users,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { LucideIcon } from 'lucide-react';
import type {
  NavSection,
  Transaction,
  TransactionType,
  WorkspaceSettings,
} from '../types/finance';
import {
  formatAmountPartyTag,
  formatBDT,
  formatPartyTag,
  formatShortDate,
  getDueAmount,
  getPaidAmount,
} from '../lib/accounting';

interface ModuleMeta {
  description: string;
  defaultCategory: string;
  defaultType: TransactionType;
  icon: LucideIcon;
  filterFn: (tx: Transaction) => boolean;
}

const MODULE_CONFIG: Record<string, ModuleMeta> = {
  Income: {
    description:
      'Record product sales, bespoke services, rental income, and customer settlements.',
    defaultCategory: 'Sales',
    defaultType: 'income',
    icon: ArrowDownLeft,
    filterFn: (tx) => tx.transaction_type === 'income',
  },
  Expenses: {
    description:
      'Track rent, utilities, courier dispatch, marketing, and everyday operating expenses.',
    defaultCategory: 'Operations',
    defaultType: 'expense',
    icon: ArrowUpRight,
    filterFn: (tx) => tx.transaction_type === 'expense',
  },
  'Sales & purchases': {
    description:
      'Connect customer invoices and supplier purchase orders directly with your ledger.',
    defaultCategory: 'Sales',
    defaultType: 'income',
    icon: ShoppingBag,
    filterFn: (tx) =>
      tx.category === 'Sales' ||
      tx.category === 'Services' ||
      tx.category === 'Inventory',
  },
  Inventory: {
    description:
      'Monitor raw fabric, stock purchases, and inventory valuation across periods.',
    defaultCategory: 'Inventory',
    defaultType: 'expense',
    icon: Package,
    filterFn: (tx) => tx.category === 'Inventory',
  },
  Payroll: {
    description:
      'Keep monthly staff salaries, bonuses, and contractor payouts organized.',
    defaultCategory: 'Payroll',
    defaultType: 'expense',
    icon: Users,
    filterFn: (tx) => tx.category === 'Payroll',
  },
  'Assets & liabilities': {
    description:
      'Track equipment purchases, receivables, business loans, and pending supplier bills.',
    defaultCategory: 'Assets',
    defaultType: 'expense',
    icon: Building2,
    filterFn: (tx) =>
      tx.category === 'Assets' ||
      tx.category === 'Liabilities' ||
      getDueAmount(tx) > 0,
  },
  'Tax & VAT': {
    description:
      'Keep NBR VAT deposits, Mushak returns, and tax challans ready for audit review.',
    defaultCategory: 'Tax & VAT',
    defaultType: 'expense',
    icon: Percent,
    filterFn: (tx) => tx.category === 'Tax & VAT',
  },
  'Bank & cash': {
    description:
      'Follow settled cash receipts, bKash settlements, and bank deposits in real time.',
    defaultCategory: 'Sales',
    defaultType: 'income',
    icon: Landmark,
    filterFn: (tx) => getPaidAmount(tx) > 0,
  },
};

export function BusinessModuleView({
  moduleName,
  transactions,
  onAddForModule,
  onViewTransactions,
  onEditTransaction,
}: {
  moduleName: NavSection;
  transactions: Transaction[];
  onAddForModule: (category: string, type: TransactionType) => void;
  onViewTransactions: () => void;
  onEditTransaction: (tx: Transaction) => void;
}) {
  const meta = MODULE_CONFIG[moduleName] ?? {
    description: 'Keep your business records clear and connected.',
    defaultCategory: 'Sales',
    defaultType: 'income' as TransactionType,
    icon: Receipt,
    filterFn: () => true,
  };

  const Icon = meta.icon;
  const matching = transactions.filter(meta.filterFn);
  const inflow = matching
    .filter((t) => t.transaction_type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const outflow = matching
    .filter((t) => t.transaction_type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  const pendingCount = matching.filter((t) => getDueAmount(t) > 0).length;

  return (
    <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
      <section className="flex flex-col justify-between rounded-lg border border-[#d6e0e9] bg-white p-6">
        <div>
          <div className="flex h-11 w-11 items-center justify-center rounded-md bg-[#e6f7fd] text-[#0b8ec2]">
            <Icon size={20} />
          </div>
          <h2 className="mt-5 font-display text-2xl font-bold tracking-[-0.02em] text-[#000856]">
            {moduleName}
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#4f5d75]">
            {meta.description}
          </p>

          <div className="mt-6 grid divide-y divide-[#edf2f7] border-y border-[#edf2f7] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="py-3 sm:pr-4">
              <p className="text-[11.5px] font-semibold text-[#5e6b82]">
                Module inflow
              </p>
              <p className="mt-1 font-mono text-base font-semibold text-[#047857] tabular-nums">
                {formatBDT(inflow)}
              </p>
            </div>
            <div className="py-3 sm:px-4">
              <p className="text-[11.5px] font-semibold text-[#5e6b82]">
                Module outflow
              </p>
              <p className="mt-1 font-mono text-base font-semibold text-[#b45309] tabular-nums">
                {formatBDT(outflow)}
              </p>
            </div>
            <div className="py-3 sm:pl-4">
              <p className="text-[11.5px] font-semibold text-[#5e6b82]">
                Pending items
              </p>
              <p className="mt-1 font-mono text-base font-semibold text-[#000856] tabular-nums">
                {pendingCount}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onAddForModule(meta.defaultCategory, meta.defaultType)}
            className="inline-flex items-center gap-2 rounded-md bg-[#1f65d6] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1751b0]"
          >
            <Plus size={15} />
            Add to {moduleName.toLowerCase()}
          </button>
          <button
            type="button"
            onClick={onViewTransactions}
            className="inline-flex items-center gap-2 rounded-md border border-[#cdd8e3] bg-white px-4 py-2.5 text-xs font-semibold text-[#33395e] transition-colors hover:border-[#1f65d6] hover:text-[#000856]"
          >
            <Receipt size={15} />
            View all transactions
          </button>
        </div>
      </section>

      <section className="rounded-lg border border-[#d6e0e9] bg-white p-6">
        <div className="flex items-baseline justify-between">
          <p className="text-[12.5px] font-semibold text-[#4f5d75]">
            Matching records
          </p>
          <span className="font-mono text-[12px] font-semibold text-[#000856] tabular-nums">
            {matching.length} {matching.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        <div className="mt-4 divide-y divide-[#edf2f7]">
          {matching.slice(0, 6).map((tx) => {
            const isIncome = tx.transaction_type === 'income';
            const descParty = formatPartyTag(tx);
            const amtParty = formatAmountPartyTag(tx);
            return (
              <button
                key={tx.id}
                type="button"
                onClick={() => onEditTransaction(tx)}
                className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-[#f4f8fb]"
              >
                <div className="min-w-0">
                  <p className="text-[12.5px] font-semibold text-[#000856]">
                    <span>{tx.description}</span>
                    {descParty && (
                      <span className="ml-1 font-normal text-[#5e6b82]">
                        {descParty}
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5e6b82]">
                    {formatShortDate(tx.transaction_date)} · {tx.status}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p
                    className={`font-mono text-[12.5px] font-semibold tabular-nums ${
                      isIncome ? 'text-[#047857]' : 'text-[#b45309]'
                    }`}
                  >
                    {isIncome ? '+' : '-'}
                    {formatBDT(tx.amount)}
                  </p>
                  {amtParty && (
                    <p className="mt-0.5 text-[10.5px] text-[#5e6b82]">
                      {amtParty}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
          {matching.length === 0 && (
            <p className="py-8 text-center text-xs text-[#5e6b82]">
              No entries yet. Add a transaction to start tracking {moduleName.toLowerCase()}.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

export function SettingsView({
  settings,
  transactionCount,
  onSaveSettings,
  onExportBackup,
  onRequestResetSample,
  onRequestClearAll,
}: {
  settings: WorkspaceSettings;
  transactionCount: number;
  onSaveSettings: (next: WorkspaceSettings) => void;
  onExportBackup: () => void;
  onRequestResetSample: () => void;
  onRequestClearAll: () => void;
}) {
  const [form, setForm] = useState<WorkspaceSettings>(settings);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      ...form,
      businessName: form.businessName.trim() || 'Shonar Shop',
      location: form.location.trim() || 'Dhaka, Bangladesh',
      ownerName: form.ownerName.trim() || 'Niloy',
      ownerRole: form.ownerRole.trim() || 'Business owner',
    });
  };

  return (
    <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(300px,0.75fr)]">
      <section className="rounded-lg border border-[#d6e0e9] bg-white p-6">
        <h2 className="font-display text-[18px] font-bold text-[#000856]">
          Business profile &amp; accounting defaults
        </h2>
        <p className="mt-1 text-[12.5px] text-[#4f5d75]">
          Update your business details used across the workspace and statutory PDF reports.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
                Business name
              </span>
              <input
                required
                value={form.businessName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, businessName: e.target.value }))
                }
                className="h-10 w-full rounded-md border border-[#cdd8e3] px-3 text-[13px] text-[#000856] outline-none focus:border-[#1f65d6]"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
                Location
              </span>
              <input
                required
                value={form.location}
                onChange={(e) =>
                  setForm((f) => ({ ...f, location: e.target.value }))
                }
                className="h-10 w-full rounded-md border border-[#cdd8e3] px-3 text-[13px] text-[#000856] outline-none focus:border-[#1f65d6]"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
                Owner name
              </span>
              <input
                required
                value={form.ownerName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, ownerName: e.target.value }))
                }
                className="h-10 w-full rounded-md border border-[#cdd8e3] px-3 text-[13px] text-[#000856] outline-none focus:border-[#1f65d6]"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
                Role title
              </span>
              <input
                required
                value={form.ownerRole}
                onChange={(e) =>
                  setForm((f) => ({ ...f, ownerRole: e.target.value }))
                }
                className="h-10 w-full rounded-md border border-[#cdd8e3] px-3 text-[13px] text-[#000856] outline-none focus:border-[#1f65d6]"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
                Fiscal year start
              </span>
              <select
                value={form.fiscalYearStart}
                onChange={(e) =>
                  setForm((f) => ({ ...f, fiscalYearStart: e.target.value }))
                }
                className="h-10 w-full rounded-md border border-[#cdd8e3] bg-white px-3 text-[13px] text-[#000856] outline-none focus:border-[#1f65d6]"
              >
                <option value="January">January</option>
                <option value="July">July (Bangladesh fiscal year)</option>
                <option value="April">April</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
                Standard VAT rate (%)
              </span>
              <input
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={form.vatRatePercent}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    vatRatePercent: Number(e.target.value) || 0,
                  }))
                }
                className="h-10 w-full rounded-md border border-[#cdd8e3] px-3 font-mono text-[13px] text-[#000856] outline-none tabular-nums focus:border-[#1f65d6]"
              />
            </label>
          </div>

          <div className="border-t border-[#edf2f7] pt-4">
            <h3 className="font-display text-[14px] font-bold text-[#000856]">
              Statutory Audit Firm &amp; Signatory Footer
            </h3>
            <p className="mt-0.5 text-[12px] text-[#4f5d75]">
              Shown in the top-right header and bottom signatory block of Financial Statements, Trial Balance, Ledger, and Summary PDFs.
            </p>

            <div className="mt-3.5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
                  CA / Advisory firm name
                </span>
                <input
                  value={form.auditFirmName}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, auditFirmName: e.target.value }))
                  }
                  placeholder="Nirapod Chartered Advisory"
                  className="h-10 w-full rounded-md border border-[#cdd8e3] px-3 text-[13px] text-[#000856] outline-none focus:border-[#1f65d6]"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
                  Firm subtitle
                </span>
                <input
                  value={form.auditFirmTitle}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, auditFirmTitle: e.target.value }))
                  }
                  placeholder="Chartered Accountants"
                  className="h-10 w-full rounded-md border border-[#cdd8e3] px-3 text-[13px] text-[#000856] outline-none focus:border-[#1f65d6]"
                />
              </label>
            </div>

            <div className="mt-3.5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
                  Signatory name
                </span>
                <input
                  value={form.signatoryName}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, signatoryName: e.target.value }))
                  }
                  placeholder="Kallol Das, ACA"
                  className="h-10 w-full rounded-md border border-[#cdd8e3] px-3 text-[13px] text-[#000856] outline-none focus:border-[#1f65d6]"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
                  Signatory designation
                </span>
                <input
                  value={form.signatoryDesignation}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      signatoryDesignation: e.target.value,
                    }))
                  }
                  placeholder="Partner"
                  className="h-10 w-full rounded-md border border-[#cdd8e3] px-3 text-[13px] text-[#000856] outline-none focus:border-[#1f65d6]"
                />
              </label>
            </div>

            <div className="mt-3.5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
                  Enrollment No.
                </span>
                <input
                  value={form.enrollmentNo}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, enrollmentNo: e.target.value }))
                  }
                  placeholder="2300"
                  className="h-10 w-full rounded-md border border-[#cdd8e3] px-3 font-mono text-[13px] text-[#000856] outline-none tabular-nums focus:border-[#1f65d6]"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
                  Firm Reg. No.
                </span>
                <input
                  value={form.firmRegNo}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, firmRegNo: e.target.value }))
                  }
                  placeholder="Caf-001-239"
                  className="h-10 w-full rounded-md border border-[#cdd8e3] px-3 font-mono text-[13px] text-[#000856] outline-none focus:border-[#1f65d6]"
                />
              </label>
            </div>
          </div>

          <div className="border-t border-[#edf2f7] pt-4">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-md bg-[#1f65d6] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1751b0]"
            >
              <Save size={14} />
              Save workspace settings
            </button>
          </div>
        </form>
      </section>

      <section className="self-start rounded-lg border border-[#d6e0e9] bg-white p-6">
        <h2 className="font-display text-[17px] font-bold text-[#000856]">
          Ledger data management
        </h2>
        <p className="mt-1 text-[12.5px] text-[#4f5d75]">
          {transactionCount} saved{' '}
          {transactionCount === 1 ? 'transaction' : 'transactions'} stored
          locally in this browser.
        </p>

        <div className="mt-5 space-y-3">
          <button
            type="button"
            onClick={onExportBackup}
            className="flex w-full items-center justify-between rounded-md border border-[#cdd8e3] px-4 py-3 text-left text-[12.5px] font-semibold text-[#000856] transition-colors hover:border-[#1f65d6] hover:bg-[#f4f8fb]"
          >
            <span>Download JSON backup</span>
            <Download size={15} className="text-[#1f65d6]" />
          </button>

          <button
            type="button"
            onClick={onRequestResetSample}
            className="flex w-full items-center justify-between rounded-md border border-[#cdd8e3] px-4 py-3 text-left text-[12.5px] font-semibold text-[#000856] transition-colors hover:border-[#1f65d6] hover:bg-[#f4f8fb]"
          >
            <span>Restore sample Shonar Shop ledger</span>
            <RotateCcw size={15} className="text-[#1f65d6]" />
          </button>

          <button
            type="button"
            onClick={onRequestClearAll}
            className="flex w-full items-center justify-between rounded-md border border-red-200 bg-red-50/50 px-4 py-3 text-left text-[12.5px] font-semibold text-red-700 transition-colors hover:bg-red-50"
          >
            <span>Clear all transactions</span>
            <Trash2 size={15} />
          </button>
        </div>
      </section>
    </div>
  );
}
