import { Download, FileSpreadsheet, Plus } from 'lucide-react';
import { Fragment, useState } from 'react';
import type {
  FSLineItem,
  PeriodOption,
  Transaction,
  WorkspaceSettings,
} from '../types/finance';
import {
  buildFinancialStatements,
  calculateFinancialSummary,
  formatBDT,
  formatTakaCA,
  getPeriodComparisonContext,
} from '../lib/accounting';
import { downloadFinancialPdf } from '../lib/pdfReport';
import { StatutorySheet } from './StatutorySheet';

type FSTab =
  | 'all'
  | 'balance'
  | 'income'
  | 'equity'
  | 'cashflow'
  | 'notes';

const FS_TABS: Array<{ id: FSTab; label: string }> = [
  { id: 'all', label: 'All 5 statements' },
  { id: 'balance', label: '1. Financial Position' },
  { id: 'income', label: '2. Comprehensive Income' },
  { id: 'equity', label: '3. Owner Equity' },
  { id: 'cashflow', label: '4. Cash Flows' },
  { id: 'notes', label: '5. Notes to Accounts' },
];

function ComparativeStatementTable({
  rows,
  currentDateShort,
  priorDateShort,
}: {
  rows: FSLineItem[];
  currentDateShort: string;
  priorDateShort: string;
}) {
  return (
    <table className="w-full min-w-[660px] border-collapse text-[13px] text-[#111111]">
      <thead>
        <tr>
          <th
            rowSpan={2}
            className="w-[54%] border border-[#1f1f1f] bg-[#fafafa] px-3 py-2 text-center font-bold uppercase tracking-wide"
          >
            PARTICULARS
          </th>
          <th
            rowSpan={2}
            className="w-[10%] border border-[#1f1f1f] bg-[#fafafa] px-2 py-2 text-center font-bold uppercase"
          >
            NOTES
          </th>
          <th className="w-[18%] border border-[#1f1f1f] bg-[#fafafa] px-2 py-1 text-center text-[12px] font-bold">
            Amount in Taka
          </th>
          <th className="w-[18%] border border-[#1f1f1f] bg-[#fafafa] px-2 py-1 text-center text-[12px] font-bold">
            Amount in Taka
          </th>
        </tr>
        <tr>
          <th className="border border-[#1f1f1f] bg-[#fafafa] px-2 py-1 text-center text-[12px] font-bold tabular-nums">
            {currentDateShort}
          </th>
          <th className="border border-[#1f1f1f] bg-[#fafafa] px-2 py-1 text-center text-[12px] font-bold tabular-nums">
            {priorDateShort}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td colSpan={4} className="h-2" />
        </tr>
        {rows.map((row, index) => {
          if (row.isSectionHeader) {
            return (
              <tr key={`${row.label}-${index}`}>
                <td colSpan={4} className="pt-3 pb-1 font-bold text-[#111111]">
                  {row.label}
                </td>
              </tr>
            );
          }

          const isBold = Boolean(row.isSubtotal || row.isTotal);
          const amountCellClass = row.isSubtotal
            ? 'border border-[#1f1f1f] px-2.5 py-1 text-right font-bold tabular-nums'
            : row.isTotal
              ? 'border-t border-b-[3px] border-double border-[#1f1f1f] px-2.5 py-1 text-right font-bold tabular-nums'
              : 'px-2.5 py-1 text-right tabular-nums';

          return (
            <tr key={`${row.label}-${index}`}>
              <td
                className={`py-1 pr-3 ${row.indent ? 'pl-5' : 'pl-0.5'} ${
                  isBold ? 'font-bold' : 'font-normal'
                }`}
              >
                {row.label}
              </td>
              <td className="py-1 text-center font-normal tabular-nums">
                {row.noteRef ?? ''}
              </td>
              <td className={amountCellClass}>{formatTakaCA(row.amount)}</td>
              <td className={amountCellClass}>
                {formatTakaCA(row.priorAmount ?? 0)}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function FinancialStatementsView({
  allTransactions,
  settings,
  period,
  onAdd,
  onNotify,
}: {
  allTransactions: Transaction[];
  settings: WorkspaceSettings;
  period: PeriodOption;
  onAdd: () => void;
  onNotify: (msg: string) => void;
}) {
  const [activeTab, setActiveTab] = useState<FSTab>('all');
  const ctx = getPeriodComparisonContext(allTransactions, period);
  const fs = buildFinancialStatements(allTransactions, settings, period);
  const summary = calculateFinancialSummary(ctx.currentTransactions);

  const handleDownloadFsPdf = () => {
    downloadFinancialPdf({
      business: settings.businessName,
      period,
      summary,
      transactions: allTransactions,
      settings,
      sections: {
        summary: false,
        financialStatements: true,
        trialBalance: false,
        ledger: false,
      },
    });
    onNotify('Statutory 5-part Financial Statements PDF downloaded.');
  };

  return (
    <div className="mt-6 space-y-5">
      {/* Control & Tabs Bar */}
      <section className="rounded-lg border border-[#d6e0e9] bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-baseline gap-2.5">
              <h2 className="font-display text-[18px] font-bold text-[#000856]">
                Financial statements
              </h2>
              <span
                className={`text-[12px] font-semibold ${
                  fs.balanceSheet.balanced ? 'text-[#047857]' : 'text-[#b45309]'
                }`}
              >
                · {fs.balanceSheet.balanced ? 'Balanced CA format' : 'Review required'}
              </span>
            </div>
            <p className="mt-1 text-[12.5px] text-[#4f5d75]">
              Statutory 5-part format: Financial Position, Comprehensive Income, Owner Equity, Cash Flows, and Notes to the Accounts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="border-r border-[#d6e0e9] pr-4 text-right">
              <p className="text-[11px] font-semibold text-[#5e6b82]">
                Net profit
              </p>
              <p
                className={`mt-0.5 font-mono text-[14px] font-semibold tabular-nums ${
                  fs.incomeStatement.netProfit >= 0
                    ? 'text-[#047857]'
                    : 'text-[#b45309]'
                }`}
              >
                {formatBDT(fs.incomeStatement.netProfit)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-semibold text-[#5e6b82]">
                Total assets
              </p>
              <p className="mt-0.5 font-mono text-[14px] font-semibold text-[#000856] tabular-nums">
                {formatBDT(fs.balanceSheet.totalAssets)}
              </p>
            </div>
            <button
              type="button"
              disabled={ctx.currentTransactions.length === 0}
              onClick={handleDownloadFsPdf}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-[#1f65d6] px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#1751b0] disabled:opacity-50 whitespace-nowrap"
            >
              <Download size={14} />
              Download FS PDF
            </button>
          </div>
        </div>

        <div className="mt-5 border-t border-[#edf2f7] pt-4">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-md bg-[#ecf2f6] p-1">
            {FS_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded px-3 py-1.5 text-[12px] font-semibold transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-white text-[#000856] shadow-xs ring-1 ring-[#13b5ea]/40'
                    : 'text-[#4f5d75] hover:text-[#000856]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {ctx.currentTransactions.length === 0 ? (
        <section className="flex flex-col items-center justify-center rounded-lg border border-[#d6e0e9] bg-white py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#ecf2f6] text-[#1f65d6]">
            <FileSpreadsheet size={22} />
          </div>
          <h3 className="mt-4 font-display text-sm font-bold text-[#000856]">
            No financial statements for {period.toLowerCase()}
          </h3>
          <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#4f5d75]">
            Add transactions in this period to generate your 5-part CA statutory financial statements and PDF pack.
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
        <div className="space-y-6">
          {/* 1. Statement of Financial Position */}
          {(activeTab === 'all' || activeTab === 'balance') && (
            <StatutorySheet
              settings={settings}
              statementTitle="Statement of Financial Position"
              dateSubtitle={fs.asAtLabel}
            >
              <ComparativeStatementTable
                rows={fs.balanceSheet.rows}
                currentDateShort={fs.currentDateShort}
                priorDateShort={fs.priorDateShort}
              />
            </StatutorySheet>
          )}

          {/* 2. Statement of Comprehensive Income */}
          {(activeTab === 'all' || activeTab === 'income') && (
            <StatutorySheet
              settings={settings}
              statementTitle="Statement of Comprehensive Income"
              dateSubtitle={fs.forPeriodLabel}
            >
              <ComparativeStatementTable
                rows={fs.incomeStatement.rows}
                currentDateShort={fs.currentDateShort}
                priorDateShort={fs.priorDateShort}
              />
            </StatutorySheet>
          )}

          {/* 3. Statement of Owner Equity */}
          {(activeTab === 'all' || activeTab === 'equity') && (
            <StatutorySheet
              settings={settings}
              statementTitle="Statement of Owner Equity"
              dateSubtitle={fs.forPeriodLabel}
            >
              <table className="w-full min-w-[660px] border-collapse text-[13px] text-[#111111]">
                <thead>
                  <tr className="bg-[#fafafa]">
                    <th className="w-[40%] border border-[#1f1f1f] px-3 py-2.5 text-center font-bold uppercase">
                      PARTICULARS
                    </th>
                    <th className="w-[20%] border border-[#1f1f1f] px-2.5 py-2.5 text-center font-bold">
                      Share Capital
                    </th>
                    <th className="w-[20%] border border-[#1f1f1f] px-2.5 py-2.5 text-center font-bold uppercase">
                      RETAINED EARNINGS
                    </th>
                    <th className="w-[20%] border border-[#1f1f1f] px-2.5 py-2.5 text-center font-bold uppercase">
                      TOTAL
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {fs.equityChanges.rows.map((row) => (
                    <tr
                      key={row.label}
                      className={row.isTotal ? 'font-bold' : 'font-normal'}
                    >
                      <td className="border border-[#1f1f1f] px-3 py-2">
                        {row.label}
                      </td>
                      <td
                        className={`border border-[#1f1f1f] px-2.5 py-2 text-right tabular-nums ${
                          row.isTotal ? 'border-b-[3px] border-double' : ''
                        }`}
                      >
                        {formatTakaCA(row.shareCapital)}
                      </td>
                      <td
                        className={`border border-[#1f1f1f] px-2.5 py-2 text-right tabular-nums ${
                          row.isTotal ? 'border-b-[3px] border-double' : ''
                        }`}
                      >
                        {formatTakaCA(row.retainedEarnings)}
                      </td>
                      <td
                        className={`border border-[#1f1f1f] px-2.5 py-2 text-right tabular-nums ${
                          row.isTotal ? 'border-b-[3px] border-double' : ''
                        }`}
                      >
                        {formatTakaCA(row.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </StatutorySheet>
          )}

          {/* 4. Statement of Cash Flows */}
          {(activeTab === 'all' || activeTab === 'cashflow') && (
            <StatutorySheet
              settings={settings}
              statementTitle="Statement of Cash Flows"
              dateSubtitle={fs.forPeriodLabel}
            >
              <table className="w-full min-w-[620px] border-collapse text-[13px] text-[#111111]">
                <thead>
                  <tr className="bg-[#fafafa]">
                    <th
                      rowSpan={2}
                      className="w-[74%] border border-[#1f1f1f] px-3 py-2 text-center font-bold"
                    >
                      Particulars
                    </th>
                    <th className="w-[26%] border border-[#1f1f1f] px-2.5 py-1 text-center text-[12px] font-bold">
                      Amount in Taka
                    </th>
                  </tr>
                  <tr className="bg-[#fafafa]">
                    <th className="border border-[#1f1f1f] px-2.5 py-1 text-center text-[12px] font-bold tabular-nums">
                      {fs.currentDateShort}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td colSpan={2} className="h-1.5" />
                  </tr>
                  {fs.cashFlow.rows.map((row, idx) => {
                    if (row.isSectionHeader) {
                      return (
                        <tr key={`${row.label}-${idx}`}>
                          <td colSpan={2} className="pt-2 pb-1 font-bold">
                            {row.label}
                          </td>
                        </tr>
                      );
                    }
                    const isBold = Boolean(row.isSubtotal || row.isTotal);
                    return (
                      <tr key={`${row.label}-${idx}`}>
                        <td
                          className={`py-1 pr-3 ${
                            row.indent ? 'pl-6' : 'pl-1'
                          } ${isBold ? 'font-bold' : ''}`}
                        >
                          {row.label}
                        </td>
                        <td
                          className={`px-3 py-1 text-right tabular-nums ${
                            row.isSubtotal
                              ? 'border-t border-[#1f1f1f] font-bold'
                              : row.isTotal
                                ? 'border-t border-b-[3px] border-double border-[#1f1f1f] font-bold'
                                : ''
                          }`}
                        >
                          {formatTakaCA(row.amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </StatutorySheet>
          )}

          {/* 5. Notes to the Accounts */}
          {(activeTab === 'all' || activeTab === 'notes') && (
            <StatutorySheet
              settings={settings}
              statementTitle="Notes to the Accounts"
              dateSubtitle={fs.forPeriodLabel}
              includeAnnexedNote={false}
            >
              <table className="w-full min-w-[660px] border-collapse text-[13px] text-[#111111]">
                <thead>
                  <tr className="bg-[#fafafa]">
                    <th
                      rowSpan={2}
                      className="w-[10%] border border-[#1f1f1f] px-2 py-2 text-center font-bold"
                    >
                      Notes
                    </th>
                    <th
                      rowSpan={2}
                      className="w-[54%] border border-[#1f1f1f] px-3 py-2 text-center font-bold"
                    >
                      Particulars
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
                      {fs.currentDateShort}
                    </th>
                    <th className="border border-[#1f1f1f] px-2 py-1 text-center text-[12px] font-bold tabular-nums">
                      {fs.priorDateShort}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {fs.notes.map((note) => (
                    <Fragment key={note.noteNumber}>
                      <tr>
                        <td className="pt-4 pb-1 pl-2 align-top font-bold tabular-nums">
                          {note.noteNumber}
                        </td>
                        <td colSpan={3} className="pt-4 pb-1 pl-2 font-bold">
                          {note.title}
                        </td>
                      </tr>
                      {note.items.map((item, idx) => (
                        <tr key={`${note.noteNumber}-item-${idx}`}>
                          <td />
                          <td className="py-0.5 pl-4 text-[12.5px]">
                            {item.label}
                          </td>
                          <td className="px-2.5 py-0.5 text-right text-[12.5px] tabular-nums">
                            {formatTakaCA(item.amount)}
                          </td>
                          <td className="px-2.5 py-0.5 text-right text-[12.5px] tabular-nums">
                            {formatTakaCA(item.priorAmount)}
                          </td>
                        </tr>
                      ))}
                      <tr>
                        <td />
                        <td className="pb-2 pl-4 text-[11.5px] italic text-[#555555]">
                          {note.summary}
                        </td>
                        <td className="border-t border-b-[3px] border-double border-[#1f1f1f] px-2.5 py-1 text-right font-bold tabular-nums">
                          {formatTakaCA(note.totalAmount)}
                        </td>
                        <td className="border-t border-b-[3px] border-double border-[#1f1f1f] px-2.5 py-1 text-right font-bold tabular-nums">
                          {formatTakaCA(note.totalPriorAmount)}
                        </td>
                      </tr>
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </StatutorySheet>
          )}
        </div>
      )}
    </div>
  );
}
