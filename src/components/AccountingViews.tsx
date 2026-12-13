import { BookOpen, Download, Plus, Scale } from 'lucide-react';
import {
  TRANSACTION_CATEGORIES,
  type PeriodOption,
  type Transaction,
  type WorkspaceSettings,
} from '../types/finance';
import {
  buildDoubleEntryLedger,
  buildTrialBalance,
  calculateFinancialSummary,
  formatBDT,
  formatTakaCA,
  getAccountType,
  getPeriodComparisonContext,
} from '../lib/accounting';
import { downloadFinancialPdf } from '../lib/pdfReport';
import { StatutorySheet } from './StatutorySheet';

function formatDotDateStr(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}.${parts[1]}.${parts[0].slice(-2)}`;
}

export function AccountingLedgerView({
  transactions,
  allTransactions,
  settings,
  period,
  onAdd,
  onNotify,
}: {
  transactions: Transaction[];
  allTransactions: Transaction[];
  settings: WorkspaceSettings;
  period: PeriodOption;
  onAdd: () => void;
  onNotify: (msg: string) => void;
}) {
  const rows = buildDoubleEntryLedger(transactions);
  const totalDebit = rows.reduce((sum, r) => sum + r.debit, 0);
  const totalCredit = rows.reduce((sum, r) => sum + r.credit, 0);
  const ctx = getPeriodComparisonContext(allTransactions, period);
  const summary = calculateFinancialSummary(transactions);

  const handleDownloadPdf = () => {
    downloadFinancialPdf({
      business: settings.businessName,
      period,
      summary,
      transactions: allTransactions,
      settings,
      sections: {
        summary: false,
        financialStatements: false,
        trialBalance: false,
        ledger: true,
      },
    });
    onNotify('Statutory Accounting Ledger PDF downloaded.');
  };

  return (
    <div className="mt-6 space-y-5">
      <section className="rounded-lg border border-[#d6e0e9] bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-baseline gap-2.5">
              <h2 className="font-display text-[18px] font-bold text-[#000856]">
                Accounting ledger
              </h2>
              <span className="text-[12px] font-semibold text-[#047857]">
                · Double-entry statutory register
              </span>
            </div>
            <p className="mt-1 text-[12.5px] text-[#4f5d75]">
              Every saved transaction recorded as balanced debit and credit entries in formal CA format.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="text-right">
              <p className="text-[11px] font-semibold text-[#5e6b82]">
                Ledger balance
              </p>
              <p className="mt-0.5 font-mono text-[13.5px] font-semibold text-[#047857] tabular-nums">
                {formatBDT(totalDebit)} = {formatBDT(totalCredit)}
              </p>
            </div>
            <button
              type="button"
              disabled={rows.length === 0}
              onClick={handleDownloadPdf}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-[#1f65d6] px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#1751b0] disabled:opacity-50 whitespace-nowrap"
            >
              <Download size={14} />
              Download Ledger PDF
            </button>
          </div>
        </div>
      </section>

      {rows.length === 0 ? (
        <section className="flex flex-col items-center justify-center rounded-lg border border-[#d6e0e9] bg-white py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#ecf2f6] text-[#1f65d6]">
            <BookOpen size={22} />
          </div>
          <h3 className="mt-4 font-display text-sm font-bold text-[#000856]">
            Your ledger is empty
          </h3>
          <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#4f5d75]">
            Add an income or expense entry to generate balanced double-entry records.
          </p>
          <button
            type="button"
            onClick={onAdd}
            className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#1f65d6] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1751b0]"
          >
            <Plus size={14} />
            Add transaction
          </button>
        </section>
      ) : (
        <StatutorySheet
          settings={settings}
          statementTitle="Accounting Ledger"
          dateSubtitle={ctx.forPeriodLabel}
          includeAnnexedNote={false}
        >
          <table className="w-full min-w-[780px] border-collapse text-[12.5px] text-[#111111]">
            <thead>
              <tr className="bg-[#fafafa]">
                <th className="w-[10%] border border-[#1f1f1f] px-2 py-2.5 text-center font-bold uppercase">
                  DATE
                </th>
                <th className="w-[12%] border border-[#1f1f1f] px-2 py-2.5 text-center font-bold uppercase">
                  REF.
                </th>
                <th className="w-[34%] border border-[#1f1f1f] px-3 py-2.5 text-center font-bold uppercase">
                  PARTICULARS
                </th>
                <th className="w-[16%] border border-[#1f1f1f] px-2 py-2.5 text-center font-bold uppercase">
                  ACCOUNT
                </th>
                <th className="w-[14%] border border-[#1f1f1f] px-2.5 py-2.5 text-center font-bold uppercase">
                  DEBIT (TAKA)
                </th>
                <th className="w-[14%] border border-[#1f1f1f] px-2.5 py-2.5 text-center font-bold uppercase">
                  CREDIT (TAKA)
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-[#fafafa]">
                  <td className="border border-[#1f1f1f] px-2 py-1.5 text-center tabular-nums whitespace-nowrap">
                    {formatDotDateStr(row.date)}
                  </td>
                  <td className="border border-[#1f1f1f] px-2 py-1.5 text-center tabular-nums whitespace-nowrap">
                    {row.reference}
                  </td>
                  <td className="border border-[#1f1f1f] px-2.5 py-1.5">
                    {row.description}
                  </td>
                  <td className="border border-[#1f1f1f] px-2.5 py-1.5 whitespace-nowrap">
                    {row.account}
                  </td>
                  <td className="border border-[#1f1f1f] px-2.5 py-1.5 text-right tabular-nums whitespace-nowrap">
                    {formatTakaCA(row.debit)}
                  </td>
                  <td className="border border-[#1f1f1f] px-2.5 py-1.5 text-right tabular-nums whitespace-nowrap">
                    {formatTakaCA(row.credit)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-bold">
                <td colSpan={4} className="px-2.5 py-2">
                  Total Ledger Movement
                </td>
                <td className="border-t border-b-[3px] border-double border-[#1f1f1f] px-2.5 py-2 text-right tabular-nums">
                  {formatTakaCA(totalDebit)}
                </td>
                <td className="border-t border-b-[3px] border-double border-[#1f1f1f] px-2.5 py-2 text-right tabular-nums">
                  {formatTakaCA(totalCredit)}
                </td>
              </tr>
            </tfoot>
          </table>
        </StatutorySheet>
      )}
    </div>
  );
}

export function TrialBalanceView({
  transactions,
  allTransactions,
  settings,
  period,
  onAdd,
  onNotify,
}: {
  transactions: Transaction[];
  allTransactions: Transaction[];
  settings: WorkspaceSettings;
  period: PeriodOption;
  onAdd: () => void;
  onNotify: (msg: string) => void;
}) {
  const { accounts, totalDebit, totalCredit, balanced } =
    buildTrialBalance(transactions);
  const ctx = getPeriodComparisonContext(allTransactions, period);
  const summary = calculateFinancialSummary(transactions);

  const handleDownloadPdf = () => {
    downloadFinancialPdf({
      business: settings.businessName,
      period,
      summary,
      transactions: allTransactions,
      settings,
      sections: {
        summary: false,
        financialStatements: false,
        trialBalance: true,
        ledger: false,
      },
    });
    onNotify('Statutory Trial Balance PDF downloaded.');
  };

  return (
    <div className="mt-6 space-y-5">
      <section className="rounded-lg border border-[#d6e0e9] bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-baseline gap-2.5">
              <h2 className="font-display text-[18px] font-bold text-[#000856]">
                Trial balance
              </h2>
              <span
                className={`text-[12px] font-semibold ${
                  balanced ? 'text-[#047857]' : 'text-[#b45309]'
                }`}
              >
                · {balanced ? 'Balanced' : 'Review required'}
              </span>
            </div>
            <p className="mt-1 text-[12.5px] text-[#4f5d75]">
              Control summary of every account&apos;s debit and credit balance in formal CA statutory format.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="border-r border-[#d6e0e9] pr-4 text-right">
              <p className="text-[11px] font-semibold text-[#5e6b82]">Debits</p>
              <p className="mt-0.5 font-mono text-[13.5px] font-semibold text-[#047857] tabular-nums">
                {formatBDT(totalDebit)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-semibold text-[#5e6b82]">Credits</p>
              <p className="mt-0.5 font-mono text-[13.5px] font-semibold text-[#b45309] tabular-nums">
                {formatBDT(totalCredit)}
              </p>
            </div>
            <button
              type="button"
              disabled={accounts.length === 0}
              onClick={handleDownloadPdf}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-[#1f65d6] px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#1751b0] disabled:opacity-50 whitespace-nowrap"
            >
              <Download size={14} />
              Download TB PDF
            </button>
          </div>
        </div>
      </section>

      {accounts.length === 0 ? (
        <section className="flex flex-col items-center justify-center rounded-lg border border-[#d6e0e9] bg-white py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#ecf2f6] text-[#1f65d6]">
            <Scale size={22} />
          </div>
          <h3 className="mt-4 font-display text-sm font-bold text-[#000856]">
            No trial balance yet
          </h3>
          <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#4f5d75]">
            Add a transaction to generate account balances.
          </p>
          <button
            type="button"
            onClick={onAdd}
            className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#1f65d6] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1751b0]"
          >
            <Plus size={14} />
            Add transaction
          </button>
        </section>
      ) : (
        <StatutorySheet
          settings={settings}
          statementTitle="Trial Balance"
          dateSubtitle={ctx.asAtLabel}
          includeAnnexedNote={false}
        >
          <table className="w-full min-w-[650px] border-collapse text-[13px] text-[#111111]">
            <thead>
              <tr className="bg-[#fafafa]">
                <th
                  rowSpan={2}
                  className="w-[42%] border border-[#1f1f1f] px-3 py-2 text-center font-bold uppercase"
                >
                  PARTICULARS / ACCOUNT
                </th>
                <th
                  rowSpan={2}
                  className="w-[18%] border border-[#1f1f1f] px-2.5 py-2 text-center font-bold uppercase"
                >
                  TYPE
                </th>
                <th className="w-[20%] border border-[#1f1f1f] px-2.5 py-1 text-center text-[12px] font-bold">
                  Debit (Taka)
                </th>
                <th className="w-[20%] border border-[#1f1f1f] px-2.5 py-1 text-center text-[12px] font-bold">
                  Credit (Taka)
                </th>
              </tr>
              <tr className="bg-[#fafafa]">
                <th className="border border-[#1f1f1f] px-2.5 py-1 text-center text-[12px] font-bold tabular-nums">
                  {ctx.currentDateShort}
                </th>
                <th className="border border-[#1f1f1f] px-2.5 py-1 text-center text-[12px] font-bold tabular-nums">
                  {ctx.currentDateShort}
                </th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((acc) => (
                <tr key={acc.account} className="hover:bg-[#fafafa]">
                  <td className="border border-[#1f1f1f] px-3 py-1.5 font-medium">
                    {acc.account}
                  </td>
                  <td className="border border-[#1f1f1f] px-2.5 py-1.5 text-center">
                    {acc.accountType}
                  </td>
                  <td className="border border-[#1f1f1f] px-3 py-1.5 text-right tabular-nums">
                    {formatTakaCA(acc.debit)}
                  </td>
                  <td className="border border-[#1f1f1f] px-3 py-1.5 text-right tabular-nums">
                    {formatTakaCA(acc.credit)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-bold">
                <td colSpan={2} className="px-3 py-2">
                  Trial Balance Total
                </td>
                <td className="border-t border-b-[3px] border-double border-[#1f1f1f] px-3 py-2 text-right tabular-nums">
                  {formatTakaCA(totalDebit)}
                </td>
                <td className="border-t border-b-[3px] border-double border-[#1f1f1f] px-3 py-2 text-right tabular-nums">
                  {formatTakaCA(totalCredit)}
                </td>
              </tr>
            </tfoot>
          </table>
        </StatutorySheet>
      )}
    </div>
  );
}

export function ChartOfAccountsView({
  transactions,
  onAddCategory,
}: {
  transactions: Transaction[];
  onAddCategory: (category: string) => void;
}) {
  const coreAccounts = [
    { name: 'Cash & bank', code: '1010', type: 'Asset' },
    { name: 'Accounts receivable', code: '1100', type: 'Asset' },
    { name: 'Accounts payable', code: '2010', type: 'Liability' },
  ];

  const categoryAccounts = TRANSACTION_CATEGORIES.map((cat, idx) => ({
    name: cat,
    code: String(4000 + idx * 10),
    type: getAccountType(cat),
  }));

  const tb = buildTrialBalance(transactions);
  const balanceMap = new Map(tb.accounts.map((a) => [a.account, a]));

  const allAccounts = [...coreAccounts, ...categoryAccounts];

  return (
    <section className="mt-6 rounded-lg border border-[#d6e0e9] bg-white p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-[18px] font-bold text-[#000856]">
            Chart of accounts
          </h2>
          <p className="mt-1 text-[12.5px] text-[#4f5d75]">
            Standard SME account structure powering your double-entry ledger and reports.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onAddCategory('Sales')}
          className="inline-flex items-center gap-2 rounded-md bg-[#1f65d6] px-4 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#1751b0] whitespace-nowrap"
        >
          <Plus size={14} />
          New entry
        </button>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[680px] text-left">
          <thead>
            <tr className="border-b border-[#d6e0e9] text-[11.5px] font-semibold text-[#5e6b82]">
              <th className="pb-3 font-semibold">Code</th>
              <th className="pb-3 font-semibold">Account name</th>
              <th className="pb-3 font-semibold">Type</th>
              <th className="pb-3 text-right font-semibold">Debits</th>
              <th className="pb-3 text-right font-semibold">Credits</th>
              <th className="pb-3 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#edf2f7]">
            {allAccounts.map((acc) => {
              const totals = balanceMap.get(acc.name);
              const isCategory = TRANSACTION_CATEGORIES.includes(
                acc.name as (typeof TRANSACTION_CATEGORIES)[number],
              );
              return (
                <tr key={acc.code} className="transition-colors hover:bg-[#f4f8fb]">
                  <td className="py-3 pr-3 font-mono text-[12px] text-[#7c89a0] tabular-nums">
                    {acc.code}
                  </td>
                  <td className="py-3 pr-3 text-[13px] font-semibold text-[#000856]">
                    {acc.name}
                  </td>
                  <td className="py-3 pr-3 text-[12.5px] text-[#4f5d75]">
                    {acc.type}
                  </td>
                  <td className="py-3 pr-3 text-right font-mono text-[12.5px] font-semibold text-[#047857] tabular-nums">
                    {totals?.debit ? formatBDT(totals.debit) : '—'}
                  </td>
                  <td className="py-3 pr-3 text-right font-mono text-[12.5px] font-semibold text-[#b45309] tabular-nums">
                    {totals?.credit ? formatBDT(totals.credit) : '—'}
                  </td>
                  <td className="py-3 text-right">
                    {isCategory ? (
                      <button
                        type="button"
                        onClick={() => onAddCategory(acc.name)}
                        className="text-[12px] font-semibold text-[#1f65d6] hover:underline"
                      >
                        Post entry
                      </button>
                    ) : (
                      <span className="text-[11.5px] text-[#7c89a0]">
                        System account
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
