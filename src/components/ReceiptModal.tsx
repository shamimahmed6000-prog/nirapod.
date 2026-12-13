import { Download, Printer, Receipt, X } from 'lucide-react';
import type { Transaction, WorkspaceSettings } from '../types/finance';
import {
  formatBDT,
  formatShortDate,
  getDueAmount,
  getPaidAmount,
} from '../lib/accounting';
import { downloadTransactionReceiptPdf } from '../lib/pdfReport';

interface ReceiptModalProps {
  transaction: Transaction;
  settings: WorkspaceSettings;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export function ReceiptModal({
  transaction,
  settings,
  onClose,
  onNotify,
}: ReceiptModalProps) {
  const isIncome = transaction.transaction_type === 'income';
  const paidNow = getPaidAmount(transaction);
  const dueLeft = getDueAmount(transaction);
  const receiptNo =
    transaction.reference?.trim() ||
    `RCP-${transaction.id.slice(-6).toUpperCase()}`;

  const receiptHeading = isIncome
    ? transaction.category === 'Services'
      ? 'SERVICE RECEIPT'
      : 'SALES & SERVICE RECEIPT'
    : 'PAYMENT VOUCHER / RECEIPT';

  const statusText =
    transaction.status === 'received'
      ? 'Received'
      : transaction.status === 'paid'
        ? 'Paid'
        : transaction.status === 'partial'
          ? 'Half / Partial'
          : 'Pending';

  const handleSavePdf = () => {
    downloadTransactionReceiptPdf(transaction, settings);
    onNotify(`Receipt PDF (${receiptNo}) downloaded.`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#000856]/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div className="max-h-[94vh] w-full max-w-[660px] overflow-y-auto rounded-lg border border-[#cdd8e3] bg-[#f7fafc] shadow-[0_24px_56px_rgba(0,8,86,0.22)]">
        {/* Modal Control Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d6e0e9] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#e6f7fd] text-[#0b8ec2]">
              <Receipt size={18} />
            </div>
            <div>
              <h2
                id="receipt-modal-title"
                className="font-display text-[16px] font-bold text-[#000856]"
              >
                Receipt &amp; Print Preview
              </h2>
              <p className="text-[11.5px] text-[#5e6b82]">
                Save as PDF or print directly for your customer or records
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#cdd8e3] bg-white px-3 text-[12px] font-semibold text-[#000856] transition-colors hover:border-[#1f65d6] hover:bg-[#eef5fd]"
            >
              <Printer size={14} />
              Print
            </button>
            <button
              type="button"
              onClick={handleSavePdf}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#1f65d6] px-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#1751b0]"
            >
              <Download size={14} />
              Save PDF
            </button>
            <button
              type="button"
              aria-label="Close receipt preview"
              onClick={onClose}
              className="rounded-md p-1.5 text-[#6b7890] transition-colors hover:bg-[#ecf2f6] hover:text-[#000856]"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Receipt Sheet */}
        <div className="p-4 sm:p-6">
          <div
            id="printable-receipt-sheet"
            className="mx-auto overflow-hidden rounded-md border border-[#cdd8e3] bg-white shadow-xs"
          >
            {/* Navy + Sky-blue Banner */}
            <div className="border-b-4 border-[#13b5ea] bg-[#000856] px-6 py-5 text-white">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <h3 className="font-display text-[20px] font-bold tracking-[-0.02em] text-white">
                    {settings.businessName}
                  </h3>
                  <p className="mt-0.5 text-[12px] text-[#c5d2eb]">
                    {settings.location}
                  </p>
                  <p className="mt-1 text-[11.5px] text-[#9fb2d8]">
                    Issued by: {settings.ownerName} ({settings.ownerRole})
                  </p>
                </div>
                <div className="sm:text-right">
                  <p className="text-[11.5px] font-bold tracking-wider text-[#50dcaa]">
                    {receiptHeading}
                  </p>
                  <p className="mt-1 font-mono text-[13px] font-semibold text-white tabular-nums">
                    #{receiptNo}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#c5d2eb] tabular-nums">
                    Date: {formatShortDate(transaction.transaction_date)}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              {/* Party & Meta Block */}
              <div className="grid gap-4 rounded-md border border-[#e1eaf2] bg-[#f7fafc] p-4 sm:grid-cols-3">
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-wide text-[#5e6b82]">
                    {isIncome ? 'Received from' : 'Paid to'}
                  </p>
                  <p className="mt-1 text-[13.5px] font-bold text-[#000856]">
                    {transaction.party?.trim() || 'Walk-in Customer / Party'}
                  </p>
                </div>
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-wide text-[#5e6b82]">
                    Category
                  </p>
                  <p className="mt-1 text-[13px] font-semibold text-[#33395e]">
                    {transaction.category}
                  </p>
                </div>
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-wide text-[#5e6b82]">
                    Payment status
                  </p>
                  <p
                    className={`mt-1 text-[13px] font-bold ${
                      dueLeft > 0 ? 'text-[#b45309]' : 'text-[#047857]'
                    }`}
                  >
                    {statusText}
                  </p>
                </div>
              </div>

              {/* Particulars Table */}
              <div className="mt-5 overflow-hidden rounded-md border border-[#d6e0e9]">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-[#d6e0e9] bg-[#ecf2f6] text-[11px] font-bold uppercase tracking-wide text-[#000856]">
                      <th className="px-4 py-2.5">Description / Particulars</th>
                      <th className="px-4 py-2.5 text-right">Amount (BDT)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-4 py-3.5 align-top">
                        <p className="text-[13.5px] font-semibold text-[#000856]">
                          {transaction.description}
                        </p>
                        {transaction.notes && (
                          <p className="mt-1 text-[12px] text-[#5e6b82]">
                            {transaction.notes}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right align-top font-mono text-[14px] font-bold text-[#000856] tabular-nums whitespace-nowrap">
                        {formatBDT(transaction.amount)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Payment Breakdown Box */}
              <div className="mt-5 flex justify-end">
                <div className="w-full max-w-[270px] space-y-2 rounded-md border border-[#d6e0e9] bg-[#f7fafc] p-4 text-[12.5px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#4f5d75]">Total bill amount</span>
                    <span className="font-mono font-semibold text-[#000856] tabular-nums">
                      {formatBDT(transaction.amount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#047857]">
                      {isIncome ? 'Received now' : 'Paid now'}
                    </span>
                    <span className="font-mono font-semibold text-[#047857] tabular-nums">
                      {formatBDT(paidNow)}
                    </span>
                  </div>
                  <div className="border-t border-[#d6e0e9] pt-2 flex items-center justify-between">
                    <span
                      className={`font-bold ${
                        dueLeft > 0 ? 'text-[#b45309]' : 'text-[#000856]'
                      }`}
                    >
                      {isIncome ? 'Due / Receivable' : 'Due / Payable'}
                    </span>
                    <span
                      className={`font-mono text-[14px] font-bold tabular-nums ${
                        dueLeft > 0 ? 'text-[#b45309]' : 'text-[#000856]'
                      }`}
                    >
                      {formatBDT(dueLeft)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Signatory Footer */}
              <div className="mt-10 grid grid-cols-2 gap-8 border-t border-dashed border-[#d6e0e9] pt-8 text-[11.5px] text-[#5e6b82]">
                <div>
                  <div className="h-8 border-b border-[#b9c7d4]" />
                  <p className="mt-1.5 font-semibold text-[#33395e]">
                    Customer / Party Signature
                  </p>
                </div>
                <div className="text-right">
                  <div className="h-8 border-b border-[#b9c7d4]" />
                  <p className="mt-1.5 font-semibold text-[#33395e]">
                    Authorized ({settings.ownerName})
                  </p>
                </div>
              </div>

              <p className="mt-6 text-center text-[11px] text-[#7c89a0]">
                Thank you for doing business with {settings.businessName}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
