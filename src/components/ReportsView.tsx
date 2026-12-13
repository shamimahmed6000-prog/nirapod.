import {
  BookOpen,
  Building2,
  Download,
  FileBarChart2,
  FileSpreadsheet,
  Package,
  Plus,
  Receipt,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import type {
  FinancialSummary,
  FSLineItem,
  PeriodOption,
  Transaction,
  WorkspaceSettings,
} from '../types/finance';
import {
  calculateFinancialSummary,
  formatBDT,
  formatTakaCA,
  getPeriodComparisonContext,
} from '../lib/accounting';
import { downloadFinancialPdf } from '../lib/pdfReport';
import { KpiCard } from './OverviewView';
import { StatutorySheet } from './StatutorySheet';

interface ReportsViewProps {
  summary: FinancialSummary;
  transactions: Transaction[];
  allTransactions: Transaction[];
  period: PeriodOption;
  settings: WorkspaceSettings;
  onAdd: () => void;
  onNotify: (msg: string) => void;
}

export function ReportsView({
  summary,
  transactions,
  allTransactions,
  period,
  settings,
  onAdd,
  onNotify,
}: ReportsViewProps) {
  const [downloading, setDownloading] = useState(false);
  const ctx = getPeriodComparisonContext(allTransactions, period);
  const priorSummary = calculateFinancialSummary(ctx.priorTransactions);

  const summaryRows: FSLineItem[] = [
    {
      label: 'Income & Profitability Summary',
      classification: 'Header',
      amount: 0,
      isSectionHeader: true,
    },
    {
      label: 'Total Sales & Revenue Income',
      noteRef: '13.00',
      classification: 'Income',
      amount: summary.totalIncome,
      priorAmount: priorSummary.totalIncome,
      indent: true,
    },
    {
      label: 'Less: Total Operating & Purchase Expenses',
      noteRef: '14-16',
      classification: 'Expense',
      amount: summary.totalExpenses,
      priorAmount: priorSummary.totalExpenses,
      indent: true,
    },
    {
      label: 'Net Profit / (Loss) for the Period',
      classification: 'Subtotal',
      amount: summary.netProfit,
      priorAmount: priorSummary.netProfit,
      isSubtotal: true,
    },
    {
      label: 'Liquidity, Receivables & Payables',
      classification: 'Header',
      amount: 0,
      isSectionHeader: true,
    },
    {
      label: 'Cash and Bank Movement (Settled)',
      noteRef: '7.00',
      classification: 'Asset',
      amount: summary.cashBank,
      priorAmount: priorSummary.cashBank,
      indent: true,
    },
    {
      label: 'Accounts Receivable (Pending Receipts)',
      noteRef: '5.00',
      classification: 'Asset',
      amount: summary.receivable,
      priorAmount: priorSummary.receivable,
      indent: true,
    },
    {
      label: 'Inventory & Stock Purchases',
      noteRef: '6.00',
      classification: 'Asset',
      amount: summary.inventoryPurchases,
      priorAmount: priorSummary.inventoryPurchases,
      indent: true,
    },
    {
      label: 'Property, Plant & Fixed Assets',
      noteRef: '4.00',
      classification: 'Asset',
      amount: summary.fixedAssets,
      priorAmount: priorSummary.fixedAssets,
      indent: true,
    },
    {
      label: 'Accounts Payable (Outstanding Bills)',
      noteRef: '11.00',
      classification: 'Liability',
      amount: summary.payable,
      priorAmount: priorSummary.payable,
      indent: true,
    },
    {
      label: 'Financial Position & Accounting Equation',
      classification: 'Header',
      amount: 0,
      isSectionHeader: true,
    },
    {
      label: 'Total Assets',
      classification: 'Position',
      amount: summary.totalAssets,
      priorAmount: priorSummary.totalAssets,
      isSubtotal: true,
    },
    {
      label: 'Total Liabilities',
      classification: 'Position',
      amount: summary.totalLiabilities,
      priorAmount: priorSummary.totalLiabilities,
      indent: true,
    },
    {
      label: "Owner's Equity (Assets - Liabilities)",
      classification: 'Total',
      amount: summary.equity,
      priorAmount: priorSummary.equity,
      isTotal: true,
    },
  ];

  const categoryTotals = transactions.reduce<Record<string, number>>(
    (acc, tx) => {
      acc[tx.category] = (acc[tx.category] ?? 0) + tx.amount;
      return acc;
    },
    {},
  );
  const sortedCategories = Object.entries(categoryTotals).sort(
    ([, a], [, b]) => b - a,
  );
  const maxCategoryValue = Math.max(sortedCategories[0]?.[1] ?? 1, 1);

  const reportCards = [
    {
      title: 'Financial summary',
      detail: 'Income, expenses, profit, assets, and owner’s equity position.',
      icon: FileBarChart2,
      tint: 'bg-[#e6f7fd] text-[#0b8ec2]',
      sections: {
        summary: true,
        financialStatements: false,
        trialBalance: false,
        ledger: false,
      },
    },
    {
      title: 'Financial statements',
      detail:
        'Position, comprehensive income, equity, cash flow, and notes (CA format).',
      icon: FileSpreadsheet,
      tint: 'bg-[#eef3fb] text-[#1f65d6]',
      sections: {
        summary: false,
        financialStatements: true,
        trialBalance: false,
        ledger: false,
      },
    },
    {
      title: 'Trial balance',
      detail: 'Debit and credit totals for every account, with statutory footer.',
      icon: Scale,
      tint: 'bg-[#e6f9f1] text-[#047857]',
      sections: {
        summary: false,
        financialStatements: false,
        trialBalance: true,
        ledger: false,
      },
    },
    {
      title: 'Accounting ledger',
      detail: 'Complete double-entry register in boxed statutory layout.',
      icon: BookOpen,
      tint: 'bg-[#fff4e5] text-[#b45309]',
      sections: {
        summary: false,
        financialStatements: false,
        trialBalance: false,
        ledger: true,
      },
    },
  ];

  const handleDownload = (
    sections: {
      summary: boolean;
      financialStatements: boolean;
      trialBalance: boolean;
      ledger: boolean;
    },
    label: string,
  ) => {
    setDownloading(true);
    try {
      downloadFinancialPdf({
        business: settings.businessName,
        period,
        summary,
        transactions: allTransactions,
        settings,
        sections,
      });
      onNotify(`${label} downloaded in CA statutory PDF format.`);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="mt-6 space-y-5">
      {/* Xero Deep Navy Report Center Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-lg border border-[#1b256e] bg-[#000856] p-6 text-white sm:flex-row sm:items-center">
        <div>
          <p className="text-[12px] font-semibold text-[#50dcaa]">
            Report center · {period}
          </p>
          <p className="mt-1 font-display text-[19px] font-bold tracking-[-0.02em] text-white">
            Your {period.toLowerCase()} statutory CA report pack is ready
          </p>
          <p className="mt-1 text-[12.5px] text-[#b5c3e3]">
            Exports directly in formal Bangladesh Chartered Accountants A4 PDF format.
          </p>
        </div>
        <button
          type="button"
          disabled={downloading}
          onClick={() =>
            handleDownload(
              {
                summary: true,
                financialStatements: true,
                trialBalance: true,
                ledger: true,
              },
              'Full statutory financial pack',
            )
          }
          className="inline-flex items-center justify-center gap-2 rounded-md bg-[#50dcaa] px-4 py-2.5 text-[12.5px] font-bold text-[#000856] transition-colors hover:bg-[#6ae3b8] disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <Download size={15} />
          Download full report (PDF)
        </button>
      </div>

      {/* 4 PDF Pack Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {reportCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="flex flex-col rounded-lg border border-[#d6e0e9] bg-white p-5 transition-colors hover:border-[#b7cadb]"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-md ${card.tint}`}
              >
                <Icon size={18} />
              </div>
              <h3 className="mt-3.5 font-display text-[15px] font-bold text-[#000856]">
                {card.title}
              </h3>
              <p className="mt-1 flex-1 text-[12.5px] leading-relaxed text-[#4f5d75]">
                {card.detail}
              </p>
              <button
                type="button"
                disabled={downloading}
                onClick={() => handleDownload(card.sections, card.title)}
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-md border border-[#cdd8e3] bg-[#f7fafc] px-3 py-2 text-[12px] font-semibold text-[#1f65d6] transition-colors hover:border-[#1f65d6] hover:bg-[#eef5fd] disabled:opacity-60"
              >
                <Download size={14} />
                Download PDF
              </button>
            </div>
          );
        })}
      </div>

      {/* 4 Balance Sheet Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total assets"
          value={formatBDT(summary.totalAssets)}
          metaLeft="Calculated"
          metaRight="cash + receivables + stock"
          icon={Building2}
          iconClass="bg-[#eef3fb] text-[#1f65d6]"
        />
        <KpiCard
          label="Total liabilities"
          value={formatBDT(summary.totalLiabilities)}
          metaLeft={summary.payable > 0 ? 'Pending' : 'Clear'}
          metaRight="outstanding payables"
          icon={Receipt}
          iconClass="bg-[#fff4e5] text-[#b45309]"
        />
        <KpiCard
          label="Owner's equity"
          value={formatBDT(summary.equity)}
          metaLeft="Balanced"
          metaRight="assets less liabilities"
          icon={ShieldCheck}
          iconClass="bg-[#e6f9f1] text-[#047857]"
        />
        <KpiCard
          label="Inventory purchases"
          value={formatBDT(summary.inventoryPurchases)}
          metaLeft="Ledger total"
          metaRight="stock acquisition"
          icon={Package}
          iconClass="bg-[#e6f7fd] text-[#0b8ec2]"
        />
      </div>

      {/* Statutory Financial Summary Sheet + Category Breakdown */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.6fr)]">
        <StatutorySheet
          settings={settings}
          statementTitle="Financial Summary"
          dateSubtitle={ctx.forPeriodLabel}
        >
          <table className="w-full min-w-[540px] border-collapse text-[13px] text-[#111111]">
            <thead>
              <tr className="bg-[#fafafa]">
                <th
                  rowSpan={2}
                  className="w-[54%] border border-[#1f1f1f] px-3 py-2 text-center font-bold uppercase"
                >
                  PARTICULARS
                </th>
                <th
                  rowSpan={2}
                  className="w-[10%] border border-[#1f1f1f] px-2 py-2 text-center font-bold uppercase"
                >
                  REF
                </th>
                <th className="w-[18%] border border-[#1f1f1f] px-2 py-1 text-center text-[12px] font-bold">
                  Amount in Taka
                </th>
                <th className="w-[18%] border border-[#1f1f1f] px-2 py-1 text-center text-[12px] font-bold">
                  Amount in Taka
                </th>
              </tr>
              <tr className="bg-[#fafafa]">
                <th className="border border-[#1f1f1f] px-2 py-1 text-center text-[12px] font-bold tabular-nums">
                  {ctx.currentDateShort}
                </th>
                <th className="border border-[#1f1f1f] px-2 py-1 text-center text-[12px] font-bold tabular-nums">
                  {ctx.priorDateShort}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={4} className="h-2" />
              </tr>
              {summaryRows.map((row, idx) => {
                if (row.isSectionHeader) {
                  return (
                    <tr key={`${row.label}-${idx}`}>
                      <td colSpan={4} className="pt-3 pb-1 font-bold">
                        {row.label}
                      </td>
                    </tr>
                  );
                }

                const isBold = Boolean(row.isSubtotal || row.isTotal);
                const cellClass = row.isSubtotal
                  ? 'border border-[#1f1f1f] px-2.5 py-1 text-right font-bold tabular-nums'
                  : row.isTotal
                    ? 'border-t border-b-[3px] border-double border-[#1f1f1f] px-2.5 py-1 text-right font-bold tabular-nums'
                    : 'px-2.5 py-1 text-right tabular-nums';

                return (
                  <tr key={`${row.label}-${idx}`}>
                    <td
                      className={`py-1 pr-3 ${
                        row.indent ? 'pl-5' : 'pl-0.5'
                      } ${isBold ? 'font-bold' : ''}`}
                    >
                      {row.label}
                    </td>
                    <td className="py-1 text-center tabular-nums">
                      {row.noteRef ?? ''}
                    </td>
                    <td className={cellClass}>{formatTakaCA(row.amount)}</td>
                    <td className={cellClass}>
                      {formatTakaCA(row.priorAmount ?? 0)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </StatutorySheet>

        <section className="self-start rounded-lg border border-[#d6e0e9] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-[17px] font-bold text-[#000856]">
                Category breakdown
              </h2>
              <p className="mt-0.5 text-[12px] text-[#4f5d75]">
                Volume by ledger category
              </p>
            </div>
            <button
              type="button"
              onClick={onAdd}
              aria-label="Add transaction"
              className="rounded-md border border-[#cdd8e3] p-2 text-[#1f65d6] transition-colors hover:border-[#1f65d6] hover:bg-[#eef5fd]"
            >
              <Plus size={15} />
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {sortedCategories.length === 0 ? (
              <p className="text-xs text-[#5e6b82]">
                Add transactions to see category totals.
              </p>
            ) : (
              sortedCategories.slice(0, 6).map(([category, amount]) => {
                const widthPct = Math.min(
                  100,
                  Math.max(4, (amount / maxCategoryValue) * 100),
                );
                return (
                  <div key={category}>
                    <div className="mb-1.5 flex justify-between text-[12px]">
                      <span className="font-semibold text-[#33395e]">
                        {category}
                      </span>
                      <span className="font-mono font-semibold text-[#000856] tabular-nums">
                        {formatBDT(amount)}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#ecf2f6]">
                      <div
                        className="h-full rounded-full bg-[#13b5ea] transition-all duration-300"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
