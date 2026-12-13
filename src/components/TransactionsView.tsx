import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Download,
  Pencil,
  Plus,
  Printer,
  Receipt,
  Trash2,
} from 'lucide-react';
import type { Transaction, TransactionStatus } from '../types/finance';
import {
  exportTransactionsCSV,
  formatAmountPartyTag,
  formatBDT,
  formatPartyTag,
  formatShortDate,
  getDueAmount,
} from '../lib/accounting';

interface TransactionTableProps {
  transactions: Transaction[];
  compact?: boolean;
  onEdit?: (tx: Transaction) => void;
  onDelete?: (tx: Transaction) => void;
  onSettle?: (tx: Transaction) => void;
  onPrintReceipt?: (tx: Transaction) => void;
}

const STATUS_STYLE: Record<TransactionStatus, string> = {
  received: 'bg-[#e6f9f1] text-[#047857] border border-[#b8edd7]',
  paid: 'bg-[#eef3f8] text-[#33395e] border border-[#d6e0e9]',
  partial: 'bg-[#e6f7fd] text-[#0b8ec2] border border-[#bce7f7]',
  pending: 'bg-[#fff4e5] text-[#b45309] border border-[#fde0b4]',
};

const STATUS_LABEL: Record<TransactionStatus, string> = {
  received: 'Received',
  paid: 'Paid',
  partial: 'Half / Partial',
  pending: 'Pending',
};

export function TransactionTable({
  transactions,
  compact = false,
  onEdit,
  onDelete,
  onSettle,
  onPrintReceipt,
}: TransactionTableProps) {
  return (
    <table className="w-full min-w-[680px] text-left">
      <thead>
        <tr className="border-b border-[#d6e0e9] text-[11.5px] font-semibold text-[#5e6b82]">
          <th className="pb-3 font-semibold">Description</th>
          <th className="pb-3 font-semibold">Category</th>
          <th className="pb-3 font-semibold">Date</th>
          <th className="pb-3 text-right font-semibold">Amount</th>
          <th className="pb-3 text-right font-semibold">Status</th>
          {!compact && (onEdit || onDelete || onPrintReceipt) && (
            <th className="pb-3 text-right font-semibold">Actions</th>
          )}
        </tr>
      </thead>
      <tbody className="divide-y divide-[#edf2f7]">
        {transactions.map((tx) => {
          const isIncome = tx.transaction_type === 'income';
          const descParty = formatPartyTag(tx);
          const amtParty = formatAmountPartyTag(tx);
          const hasDue = getDueAmount(tx) > 0;
          return (
            <tr
              key={tx.id}
              className="transition-colors duration-150 hover:bg-[#f4f8fb]"
            >
              <td className="py-3 pr-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${
                      isIncome
                        ? 'bg-[#e6f7fd] text-[#0b8ec2]'
                        : 'bg-[#fff4e5] text-[#b45309]'
                    }`}
                  >
                    {isIncome ? (
                      <ArrowDownLeft size={15} />
                    ) : (
                      <ArrowUpRight size={15} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-[#000856]">
                      <span>{tx.description}</span>
                      {descParty && (
                        <span className="ml-1.5 font-normal text-[#5e6b82]">
                          {descParty}
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#7c89a0]">
                      {tx.reference ?? 'No reference'}
                    </p>
                  </div>
                </div>
              </td>
              <td className="py-3 pr-3 text-[12.5px] text-[#33395e] whitespace-nowrap">
                {tx.category}
              </td>
              <td className="py-3 pr-3 text-[12.5px] text-[#5e6b82] tabular-nums whitespace-nowrap">
                {formatShortDate(tx.transaction_date)}
              </td>
              <td className="py-3 pr-3 text-right tabular-nums">
                <div
                  className={`font-mono text-[13px] font-semibold whitespace-nowrap ${
                    isIncome ? 'text-[#047857]' : 'text-[#b45309]'
                  }`}
                >
                  <span>
                    {isIncome ? '+' : '-'}
                    {formatBDT(tx.amount)}
                  </span>
                  {amtParty && (
                    <span className="ml-1.5 font-sans text-[11px] font-medium text-[#5e6b82]">
                      {amtParty}
                    </span>
                  )}
                </div>
              </td>
              <td className="py-3 text-right whitespace-nowrap">
                <div className="inline-flex items-center justify-end gap-1.5">
                  <span
                    className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${
                      STATUS_STYLE[tx.status]
                    }`}
                  >
                    {STATUS_LABEL[tx.status]}
                  </span>
                  {!compact && hasDue && onSettle && (
                    <button
                      type="button"
                      onClick={() => onSettle(tx)}
                      title={
                        isIncome
                          ? 'Mark full amount received'
                          : 'Mark full amount paid'
                      }
                      className="inline-flex items-center gap-1 rounded border border-[#b8edd7] bg-[#e6f9f1] px-2 py-0.5 text-[11px] font-semibold text-[#047857] transition-colors hover:bg-[#d2f4e5]"
                    >
                      <CheckCircle2 size={12} />
                      Settle
                    </button>
                  )}
                </div>
              </td>
              {!compact && (onEdit || onDelete || onPrintReceipt) && (
                <td className="py-3 pl-3 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    {onPrintReceipt && (
                      <button
                        type="button"
                        aria-label={`Print receipt for ${tx.description}`}
                        title="Print / Save Receipt"
                        onClick={() => onPrintReceipt(tx)}
                        className="rounded-md p-1.5 text-[#1f65d6] transition-colors hover:bg-[#eef5fd] hover:text-[#1751b0]"
                      >
                        <Printer size={14} />
                      </button>
                    )}
                    {onEdit && (
                      <button
                        type="button"
                        aria-label={`Edit ${tx.description}`}
                        onClick={() => onEdit(tx)}
                        className="rounded-md p-1.5 text-[#6b7890] transition-colors hover:bg-[#ecf2f6] hover:text-[#000856]"
                      >
                        <Pencil size={14} />
                      </button>
                    )}
                    {onDelete && (
                      <button
                        type="button"
                        aria-label={`Remove ${tx.description}`}
                        onClick={() => onDelete(tx)}
                        className="rounded-md p-1.5 text-[#6b7890] transition-colors hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

interface TransactionsViewProps {
  transactions: Transaction[];
  searchTerm: string;
  typeFilter: string;
  statusFilter: string;
  setTypeFilter: (val: string) => void;
  setStatusFilter: (val: string) => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
  onSettle: (tx: Transaction) => void;
  onPrintReceipt: (tx: Transaction) => void;
  onAdd: () => void;
  businessName: string;
}

export function TransactionsView({
  transactions,
  searchTerm,
  typeFilter,
  statusFilter,
  setTypeFilter,
  setStatusFilter,
  onEdit,
  onDelete,
  onSettle,
  onPrintReceipt,
  onAdd,
  businessName,
}: TransactionsViewProps) {
  return (
    <section className="mt-6 rounded-lg border border-[#d6e0e9] bg-white p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-[18px] font-bold text-[#000856]">
            Transaction ledger
          </h2>
          <p className="mt-0.5 text-[12.5px] text-[#4f5d75]">
            Record income, expenses, payroll, inventory purchases, and settlements.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => exportTransactionsCSV(transactions, businessName)}
            disabled={transactions.length === 0}
            className="inline-flex items-center gap-2 rounded-md border border-[#cdd8e3] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#33395e] transition-colors hover:border-[#1f65d6] hover:text-[#000856] disabled:opacity-50 whitespace-nowrap"
          >
            <Download size={14} />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex items-center gap-2 rounded-md bg-[#1f65d6] px-4 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#1751b0] whitespace-nowrap"
          >
            <Plus size={14} />
            New transaction
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-5 flex flex-wrap items-center gap-3 border-y border-[#edf2f7] py-3.5">
        <div className="flex items-center rounded-md bg-[#ecf2f6] p-1">
          {[
            { value: 'all', label: 'All types' },
            { value: 'income', label: 'Income' },
            { value: 'expense', label: 'Expenses' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setTypeFilter(opt.value)}
              className={`rounded px-3 py-1 text-[12px] font-semibold transition-colors whitespace-nowrap ${
                typeFilter === opt.value
                  ? 'bg-white text-[#000856] shadow-xs'
                  : 'text-[#4f5d75] hover:text-[#000856]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-md border border-[#cdd8e3] bg-white px-3 text-[12px] font-semibold text-[#000856] outline-none focus:border-[#1f65d6]"
        >
          <option value="all">All statuses</option>
          <option value="received">Received</option>
          <option value="paid">Paid</option>
          <option value="partial">Half / Partial</option>
          <option value="pending">Pending</option>
        </select>

        <span className="ml-auto font-mono text-[12px] text-[#5e6b82] tabular-nums">
          {transactions.length} {transactions.length === 1 ? 'record' : 'records'}
          {searchTerm ? ` · matching "${searchTerm}"` : ''}
        </span>
      </div>

      {transactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#ecf2f6] text-[#1f65d6]">
            <Receipt size={22} />
          </div>
          <h3 className="mt-4 font-display text-sm font-bold text-[#000856]">
            No transactions found
          </h3>
          <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#4f5d75]">
            Adjust your active filters or add a new business transaction to populate the ledger.
          </p>
          <button
            type="button"
            onClick={onAdd}
            className="mt-4 rounded-md bg-[#1f65d6] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1751b0]"
          >
            Add transaction
          </button>
        </div>
      ) : (
        <div className="mt-2 overflow-x-auto">
          <TransactionTable
            transactions={transactions}
            onEdit={onEdit}
            onDelete={onDelete}
            onSettle={onSettle}
            onPrintReceipt={onPrintReceipt}
          />
        </div>
      )}
    </section>
  );
}
