import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Landmark,
  Scale,
  TrendingUp,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type {
  ChartDayPoint,
  FinancialSummary,
  PeriodOption,
  Transaction,
} from '../types/finance';
import { formatBDT } from '../lib/accounting';
import { TransactionTable } from './TransactionsView';

interface OverviewViewProps {
  summary: FinancialSummary;
  transactions: Transaction[];
  chartData: ChartDayPoint[];
  period: PeriodOption;
  onViewReports: () => void;
  onViewTransactions: () => void;
  onAddTransaction: () => void;
}

export function KpiCard({
  label,
  value,
  metaLeft,
  metaRight,
  icon: Icon,
  iconClass,
}: {
  label: string;
  value: string;
  metaLeft: string;
  metaRight: string;
  icon: LucideIcon;
  iconClass: string;
}) {
  return (
    <div className="rounded-lg border border-[#d6e0e9] bg-white p-5 transition-colors duration-150 hover:border-[#b7cadb]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12.5px] font-semibold text-[#4f5d75]">{label}</p>
          <p className="mt-2 font-display text-[25px] font-bold tracking-[-0.03em] text-[#000856] tabular-nums">
            {value}
          </p>
        </div>
        <div className={`shrink-0 rounded-md p-2.5 ${iconClass}`}>
          <Icon size={17} strokeWidth={2.2} />
        </div>
      </div>
      <div className="mt-4 flex items-center gap-1.5 border-t border-[#edf2f7] pt-3 text-[12px] text-[#5e6b82]">
        <span className="font-semibold text-[#000856]">{metaLeft}</span>
        <span aria-hidden="true" className="text-[#b8c6d6]">
          ·
        </span>
        <span className="truncate">{metaRight}</span>
      </div>
    </div>
  );
}

function PositionBar({
  label,
  value,
  percent,
  barColor,
}: {
  label: string;
  value: string;
  percent: string;
  barColor: string;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
        <span className="text-[#c5d2eb]">{label}</span>
        <span className="font-mono font-semibold text-white tabular-nums">
          {value}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/12">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: percent }}
        />
      </div>
    </div>
  );
}

export function OverviewView({
  summary,
  transactions,
  chartData,
  period,
  onViewReports,
  onViewTransactions,
  onAddTransaction,
}: OverviewViewProps) {
  const recent = transactions.slice(0, 5);

  const assetWidth =
    summary.totalAssets > 0
      ? `${Math.min(100, Math.max(8, (Math.max(0, summary.cashBank) / summary.totalAssets) * 100))}%`
      : '0%';
  const liabilityWidth =
    summary.totalAssets > 0
      ? `${Math.min(100, (summary.totalLiabilities / summary.totalAssets) * 100)}%`
      : '0%';
  const equityWidth =
    summary.totalAssets > 0
      ? `${Math.min(100, (Math.max(0, summary.equity) / summary.totalAssets) * 100)}%`
      : '0%';

  return (
    <>
      {/* 4 Xero Summary Widget Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total income"
          value={formatBDT(summary.totalIncome)}
          metaLeft={`${summary.incomeCount} entries`}
          metaRight={period.toLowerCase()}
          icon={ArrowDownLeft}
          iconClass="bg-[#e6f7fd] text-[#0b8ec2]"
        />
        <KpiCard
          label="Total expenses"
          value={formatBDT(summary.totalExpenses)}
          metaLeft={`${summary.expenseCount} entries`}
          metaRight={period.toLowerCase()}
          icon={ArrowUpRight}
          iconClass="bg-[#fff4e5] text-[#b45309]"
        />
        <KpiCard
          label="Net profit / loss"
          value={formatBDT(summary.netProfit)}
          metaLeft={summary.netProfit >= 0 ? 'Surplus' : 'Deficit'}
          metaRight="income less expenses"
          icon={TrendingUp}
          iconClass="bg-[#e6f9f1] text-[#047857]"
        />
        <KpiCard
          label="Cash & bank balance"
          value={formatBDT(summary.cashBank)}
          metaLeft={`${transactions.length} records`}
          metaRight="settled ledger"
          icon={Landmark}
          iconClass="bg-[#eef3fb] text-[#1f65d6]"
        />
      </div>

      {/* Xero Modular Row: Total cash in and out + Business balance & position */}
      <div className="mt-5 grid items-stretch gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(310px,0.9fr)]">
        <section className="flex flex-col justify-between rounded-lg border border-[#d6e0e9] bg-white p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <div className="flex items-baseline gap-2">
                <h2 className="font-display text-[17px] font-bold text-[#000856]">
                  Total cash in and out
                </h2>
                <span className="text-[12px] font-medium text-[#5e6b82]">
                  · Last 7 days
                </span>
              </div>
              <p className="mt-0.5 text-[12.5px] text-[#4f5d75]">
                Daily money received vs paid across your business ledger
              </p>
            </div>
            <div className="flex items-center gap-4 text-[12px] font-semibold text-[#33395e]">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#13b5ea]" />
                Cash in
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#33395e]" />
                Cash out
              </span>
            </div>
          </div>

          <div className="mt-7 flex h-[212px] gap-3">
            <div className="flex flex-col justify-between pb-6 font-mono text-[10.5px] text-[#7c89a0]">
              <span>Peak</span>
              <span>Mid</span>
              <span>Low</span>
              <span>0</span>
            </div>
            <div className="relative flex flex-1 items-end gap-2 border-b border-l border-[#d6e0e9] px-2 pb-1 sm:gap-4 sm:px-5">
              <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[calc(100%-24px)] flex-col justify-between">
                {[0, 1, 2].map((line) => (
                  <span
                    key={line}
                    className="border-t border-dashed border-[#e1eaf2]"
                  />
                ))}
              </div>
              {chartData.map((day) => (
                <div
                  key={day.key}
                  className="group relative z-10 flex h-full flex-1 items-end gap-1"
                >
                  <div
                    style={{ height: `${day.incomeHeight}%` }}
                    className="w-1/2 rounded-t-[3px] bg-[#13b5ea] transition-colors duration-150 group-hover:bg-[#0e9aca]"
                  />
                  <div
                    style={{ height: `${day.expenseHeight}%` }}
                    className="w-1/2 rounded-t-[3px] bg-[#33395e] transition-colors duration-150 group-hover:bg-[#000856]"
                  />
                  <div className="pointer-events-none absolute -top-13 left-1/2 z-20 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-[#1d2766] bg-[#000856] px-3 py-1.5 text-[11px] font-medium text-white shadow-lg group-hover:block">
                    <div className="font-semibold text-[#50dcaa]">
                      {day.fullDate}
                    </div>
                    <div className="font-mono tabular-nums text-[#e6eff8]">
                      In: {formatBDT(day.income)} · Out: {formatBDT(day.expense)}
                    </div>
                  </div>
                </div>
              ))}
              <div className="pointer-events-none absolute -bottom-6 inset-x-0 flex justify-between px-2 text-[11px] font-medium text-[#5e6b82] sm:px-5">
                {chartData.map((d) => (
                  <span key={d.key} className="flex-1 text-center">
                    {d.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-[#edf2f7] pt-4">
            <div>
              <p className="text-[11.5px] font-semibold text-[#5e6b82]">
                Net cash movement
              </p>
              <p
                className={`mt-0.5 font-display text-[18px] font-bold tabular-nums ${
                  summary.cashBank >= 0 ? 'text-[#047857]' : 'text-[#b45309]'
                }`}
              >
                {summary.cashBank >= 0 ? '+' : ''}
                {formatBDT(summary.cashBank)}
              </p>
            </div>
            <div>
              <p className="text-[11.5px] font-semibold text-[#5e6b82]">
                Invoices owed to you
              </p>
              <p className="mt-0.5 font-display text-[18px] font-bold text-[#000856] tabular-nums">
                {formatBDT(summary.receivable)}
              </p>
            </div>
            <div>
              <p className="text-[11.5px] font-semibold text-[#5e6b82]">
                Bills to pay
              </p>
              <p className="mt-0.5 font-display text-[18px] font-bold text-[#b45309] tabular-nums">
                {formatBDT(summary.payable)}
              </p>
            </div>
            <button
              type="button"
              onClick={onViewReports}
              className="ml-auto inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1f65d6] transition-colors hover:text-[#1751b0]"
            >
              View financial summary
              <ArrowRight size={14} />
            </button>
          </div>
        </section>

        {/* Xero Deep Navy Business Position Widget */}
        <section className="relative flex flex-col justify-between overflow-hidden rounded-lg border border-[#1b256e] bg-[#000856] p-6 text-white">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 h-36 w-36 text-[#1a2575]/80"
            viewBox="0 0 144 144"
            fill="none"
          >
            <path
              d="M0 36H144M0 72H144M0 108H144M36 0V144M72 0V144M108 0V144"
              stroke="currentColor"
              strokeWidth="1"
            />
          </svg>

          <div className="relative">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[12px] font-semibold text-[#50dcaa]">
                  Financial position
                </p>
                <h2 className="mt-1 font-display text-[22px] font-bold tracking-[-0.02em] text-white">
                  Business balance
                </h2>
              </div>
              <div className="rounded-md border border-[#1f2c7d] bg-[#0a146e] p-2.5 text-[#13b5ea]">
                <Scale size={18} />
              </div>
            </div>
            <p className="mt-2 text-[12.5px] leading-relaxed text-[#b5c3e3]">
              Live snapshot of your accounting equation from saved ledger entries.
            </p>

            <div className="mt-7 space-y-4">
              <PositionBar
                label="Total assets"
                value={formatBDT(summary.totalAssets)}
                percent={assetWidth}
                barColor="bg-[#13b5ea]"
              />
              <PositionBar
                label="Total liabilities"
                value={formatBDT(summary.totalLiabilities)}
                percent={liabilityWidth}
                barColor="bg-[#f59e0b]"
              />
              <PositionBar
                label="Owner's equity"
                value={formatBDT(summary.equity)}
                percent={equityWidth}
                barColor="bg-[#50dcaa]"
              />
            </div>
          </div>

          <div className="relative mt-7 flex items-center justify-between border-t border-white/15 pt-4">
            <span className="font-mono text-[11px] text-[#b5c3e3]">
              Assets = Liabilities + Equity
            </span>
            <button
              type="button"
              onClick={onViewReports}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#50dcaa] transition-colors hover:text-white"
            >
              Open summary
              <ArrowRight size={14} />
            </button>
          </div>
        </section>
      </div>

      {/* Recent Activity + Accounting Watchlist */}
      <div className="mt-5 grid items-stretch gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.8fr)]">
        <section className="rounded-lg border border-[#d6e0e9] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-[17px] font-bold text-[#000856]">
                Recent activity
              </h2>
              <p className="mt-0.5 text-[12.5px] text-[#4f5d75]">
                Latest entries recorded in your ledger
              </p>
            </div>
            <button
              type="button"
              onClick={onViewTransactions}
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#1f65d6] transition-colors hover:text-[#1751b0] whitespace-nowrap"
            >
              View all
              <ArrowRight size={14} />
            </button>
          </div>
          <div className="mt-4 overflow-x-auto">
            {recent.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm font-semibold text-[#000856]">
                  No activity in this period
                </p>
                <button
                  type="button"
                  onClick={onAddTransaction}
                  className="mt-3 rounded-md bg-[#1f65d6] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1751b0]"
                >
                  Add transaction
                </button>
              </div>
            ) : (
              <TransactionTable transactions={recent} compact />
            )}
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-lg border border-[#d6e0e9] bg-white p-5 sm:p-6">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-[17px] font-bold text-[#000856]">
                  Account watchlist
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#4f5d75]">
                  Double-entry coverage &amp; open dues
                </p>
              </div>
              <Scale size={18} className="text-[#13b5ea]" />
            </div>

            <div className="mt-5 divide-y divide-[#edf2f7] border-y border-[#edf2f7]">
              <div className="flex items-center justify-between py-3.5">
                <span className="text-[13px] font-medium text-[#33395e]">
                  Income and expense entries
                </span>
                <span className="font-mono text-[13px] font-semibold text-[#000856] tabular-nums">
                  {summary.incomeCount + summary.expenseCount}
                </span>
              </div>
              <div className="flex items-center justify-between py-3.5">
                <span className="text-[13px] font-medium text-[#33395e]">
                  Invoices owed to you
                </span>
                <span className="font-mono text-[13px] font-semibold text-[#047857] tabular-nums">
                  {summary.receivable > 0
                    ? formatBDT(summary.receivable)
                    : 'Clear'}
                </span>
              </div>
              <div className="flex items-center justify-between py-3.5">
                <span className="text-[13px] font-medium text-[#33395e]">
                  Bills to pay
                </span>
                <span className="font-mono text-[13px] font-semibold text-[#b45309] tabular-nums">
                  {summary.payable > 0 ? formatBDT(summary.payable) : 'Clear'}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onViewReports}
            className="mt-6 w-full rounded-md border border-[#cdd8e3] bg-[#f7fafc] py-2.5 text-[12.5px] font-semibold text-[#1f65d6] transition-colors hover:border-[#1f65d6] hover:bg-[#eef5fd]"
          >
            Open financial summary
          </button>
        </section>
      </div>
    </>
  );
}
