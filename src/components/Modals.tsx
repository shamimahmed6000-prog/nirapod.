import { Printer, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  TRANSACTION_CATEGORIES,
  type Transaction,
  type TransactionInput,
  type TransactionStatus,
  type TransactionType,
} from '../types/finance';
import { formatBDT, getDueAmount, getPaidAmount } from '../lib/accounting';

type PaymentOption = 'full' | 'partial' | 'due';

interface TransactionModalProps {
  initialTransaction?: Transaction | null;
  defaultCategory: string;
  defaultType: TransactionType;
  onClose: () => void;
  onSave: (
    input: TransactionInput,
    existingId?: string,
    openReceipt?: boolean,
  ) => void;
}

function resolveInitialPaymentOption(tx?: Transaction | null): PaymentOption {
  if (!tx) return 'full';
  if (tx.status === 'partial') return 'partial';
  if (tx.status === 'pending') return 'due';
  return 'full';
}

export function TransactionModal({
  initialTransaction,
  defaultCategory,
  defaultType,
  onClose,
  onSave,
}: TransactionModalProps) {
  const isEditing = Boolean(initialTransaction);
  const resolvedDefaultCategory = TRANSACTION_CATEGORIES.includes(
    defaultCategory as (typeof TRANSACTION_CATEGORIES)[number],
  )
    ? defaultCategory
    : 'Sales';

  const [description, setDescription] = useState(
    initialTransaction?.description ?? '',
  );
  const [txType, setTxType] = useState<TransactionType>(
    initialTransaction?.transaction_type ?? defaultType,
  );
  const [paymentOption, setPaymentOption] = useState<PaymentOption>(() =>
    resolveInitialPaymentOption(initialTransaction),
  );
  const [party, setParty] = useState(initialTransaction?.party ?? '');

  const [singleAmount, setSingleAmount] = useState(
    initialTransaction ? String(initialTransaction.amount) : '',
  );
  const [paidAmount, setPaidAmount] = useState(
    initialTransaction
      ? String(getPaidAmount(initialTransaction))
      : '',
  );
  const [dueAmount, setDueAmount] = useState(
    initialTransaction
      ? String(getDueAmount(initialTransaction))
      : '',
  );

  const [date, setDate] = useState(
    initialTransaction?.transaction_date ??
      new Date().toISOString().slice(0, 10),
  );
  const [category, setCategory] = useState(
    initialTransaction?.category ?? resolvedDefaultCategory,
  );
  const [reference, setReference] = useState(
    initialTransaction?.reference ?? '',
  );
  const [notes, setNotes] = useState(initialTransaction?.notes ?? '');
  const [formError, setFormError] = useState('');

  const handlePaymentOptionChange = (nextOption: PaymentOption) => {
    setFormError('');
    if (nextOption === 'partial' && paymentOption !== 'partial') {
      const currentTotal = Number(singleAmount);
      if (
        Number.isFinite(currentTotal) &&
        currentTotal > 0 &&
        !paidAmount &&
        !dueAmount
      ) {
        const half = Math.round(currentTotal / 2);
        setPaidAmount(String(half));
        setDueAmount(String(currentTotal - half));
      }
    } else if (nextOption !== 'partial' && paymentOption === 'partial') {
      const p = Number(paidAmount) || 0;
      const d = Number(dueAmount) || 0;
      if (p + d > 0) {
        setSingleAmount(String(p + d));
      }
    }
    setPaymentOption(nextOption);
  };

  const partialTotal =
    (Number(paidAmount) || 0) + (Number(dueAmount) || 0);

  const partyLabel =
    txType === 'income'
      ? paymentOption === 'full'
        ? 'Received from (Customer / Party)'
        : paymentOption === 'partial'
          ? 'Received & due from (Customer / Party)'
          : 'Receivable from (Customer / Party)'
      : paymentOption === 'full'
        ? 'Paid to (Supplier / Party)'
        : paymentOption === 'partial'
          ? 'Paid & payable to (Supplier / Party)'
          : 'Payable to (Supplier / Party)';

  const submitTransaction = (openReceipt = false) => {
    setFormError('');

    if (!description.trim()) {
      setFormError('Please enter a transaction description.');
      return;
    }

    let finalAmount = 0;
    let finalPaid = 0;
    let finalDue = 0;
    let finalStatus: TransactionStatus = 'paid';

    if (paymentOption === 'partial') {
      const p = Number(paidAmount);
      const d = Number(dueAmount);
      if (!Number.isFinite(p) || p < 0 || !Number.isFinite(d) || d < 0) {
        setFormError('Enter valid paid and due amounts.');
        return;
      }
      finalAmount = p + d;
      if (finalAmount <= 0) {
        setFormError('Total amount must be greater than zero.');
        return;
      }
      finalPaid = p;
      finalDue = d;
      if (d === 0) {
        finalStatus = txType === 'income' ? 'received' : 'paid';
      } else if (p === 0) {
        finalStatus = 'pending';
      } else {
        finalStatus = 'partial';
      }
    } else {
      const amt = Number(singleAmount);
      if (!Number.isFinite(amt) || amt <= 0) {
        setFormError('Amount must be greater than zero.');
        return;
      }
      finalAmount = amt;
      if (paymentOption === 'due') {
        finalPaid = 0;
        finalDue = amt;
        finalStatus = 'pending';
      } else {
        finalPaid = amt;
        finalDue = 0;
        finalStatus = txType === 'income' ? 'received' : 'paid';
      }
    }

    onSave(
      {
        description: description.trim(),
        party: party.trim() || null,
        category,
        transaction_type: txType,
        status: finalStatus,
        amount: finalAmount,
        paid_amount: finalPaid,
        due_amount: finalDue,
        transaction_date: date,
        reference: reference.trim() || null,
        notes: notes.trim() || null,
      },
      initialTransaction?.id,
      openReceipt,
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitTransaction(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#000856]/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-[560px] overflow-y-auto rounded-lg border border-[#cdd8e3] bg-white p-6 shadow-[0_24px_56px_rgba(0,8,86,0.2)]">
        <div className="flex items-start justify-between border-b border-[#edf2f7] pb-4">
          <div>
            <p className="text-[11.5px] font-semibold text-[#0b8ec2]">
              Double-entry ledger
            </p>
            <h2
              id="tx-modal-title"
              className="mt-0.5 font-display text-xl font-bold tracking-[-0.02em] text-[#000856]"
            >
              {isEditing ? 'Edit transaction' : 'Add transaction'}
            </h2>
            <p className="mt-1 text-xs text-[#4f5d75]">
              Record full, half/partial, or due entries with party tracking.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#6b7890] transition-colors hover:bg-[#ecf2f6] hover:text-[#000856]"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* 1. Description */}
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
              1. Description
            </span>
            <input
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Wholesale fabric order or client invoice"
              className="h-10 w-full rounded-md border border-[#cdd8e3] px-3 text-[13px] text-[#000856] outline-none transition-colors placeholder:text-[#7c89a0] focus:border-[#1f65d6]"
            />
          </label>

          {/* 2. Income / Expense + Payment Option */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
                2. Transaction type
              </span>
              <div className="grid grid-cols-2 gap-1 rounded-md bg-[#ecf2f6] p-1">
                <button
                  type="button"
                  onClick={() => setTxType('income')}
                  className={`rounded py-1.5 text-[12px] font-semibold transition-colors ${
                    txType === 'income'
                      ? 'bg-white text-[#047857] shadow-xs'
                      : 'text-[#4f5d75] hover:text-[#000856]'
                  }`}
                >
                  Income
                </button>
                <button
                  type="button"
                  onClick={() => setTxType('expense')}
                  className={`rounded py-1.5 text-[12px] font-semibold transition-colors ${
                    txType === 'expense'
                      ? 'bg-white text-[#b45309] shadow-xs'
                      : 'text-[#4f5d75] hover:text-[#000856]'
                  }`}
                >
                  Expense
                </button>
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
                3. Payment option
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-md bg-[#ecf2f6] p-1">
                <button
                  type="button"
                  onClick={() => handlePaymentOptionChange('full')}
                  className={`rounded py-1.5 text-[11.5px] font-semibold transition-colors whitespace-nowrap ${
                    paymentOption === 'full'
                      ? 'bg-white text-[#000856] shadow-xs'
                      : 'text-[#4f5d75] hover:text-[#000856]'
                  }`}
                >
                  Full
                </button>
                <button
                  type="button"
                  onClick={() => handlePaymentOptionChange('partial')}
                  className={`rounded py-1.5 text-[11.5px] font-semibold transition-colors whitespace-nowrap ${
                    paymentOption === 'partial'
                      ? 'bg-white text-[#0b8ec2] shadow-xs'
                      : 'text-[#4f5d75] hover:text-[#000856]'
                  }`}
                >
                  Half / Part
                </button>
                <button
                  type="button"
                  onClick={() => handlePaymentOptionChange('due')}
                  className={`rounded py-1.5 text-[11.5px] font-semibold transition-colors whitespace-nowrap ${
                    paymentOption === 'due'
                      ? 'bg-white text-[#b45309] shadow-xs'
                      : 'text-[#4f5d75] hover:text-[#000856]'
                  }`}
                >
                  Due
                </button>
              </div>
            </div>
          </div>

          {/* 4. Amount section */}
          {paymentOption === 'partial' ? (
            <div className="rounded-md border border-[#cdd8e3] bg-[#f4f8fb] p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[12px] font-semibold text-[#000856]">
                  Split payment breakdown
                </span>
                <span className="font-mono text-[12px] font-semibold text-[#000856] tabular-nums">
                  Total: {formatBDT(partialTotal)}
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-[11.5px] font-semibold text-[#047857]">
                    {txType === 'income'
                      ? 'Received now (BDT)'
                      : 'Paid now (BDT)'}
                  </span>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#6b7890]">
                      ৳
                    </span>
                    <input
                      required
                      min="0"
                      step="0.01"
                      type="number"
                      value={paidAmount}
                      onChange={(e) => setPaidAmount(e.target.value)}
                      placeholder="0"
                      className="h-10 w-full rounded-md border border-[#cdd8e3] bg-white pl-7 pr-3 font-mono text-[13px] text-[#000856] outline-none tabular-nums focus:border-[#047857]"
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[11.5px] font-semibold text-[#b45309]">
                    {txType === 'income'
                      ? 'Remaining receivable / Due (BDT)'
                      : 'Remaining payable / Due (BDT)'}
                  </span>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#d97706]">
                      ৳
                    </span>
                    <input
                      required
                      min="0"
                      step="0.01"
                      type="number"
                      value={dueAmount}
                      onChange={(e) => setDueAmount(e.target.value)}
                      placeholder="0"
                      className="h-10 w-full rounded-md border border-[#fde0b4] bg-white pl-7 pr-3 font-mono text-[13px] text-[#000856] outline-none tabular-nums focus:border-[#d97706]"
                    />
                  </div>
                </label>
              </div>
            </div>
          ) : (
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
                {paymentOption === 'due'
                  ? txType === 'income'
                    ? 'Receivable / Due amount (BDT)'
                    : 'Payable / Due amount (BDT)'
                  : 'Amount (BDT)'}
              </span>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#6b7890]">
                  ৳
                </span>
                <input
                  required
                  min="1"
                  step="0.01"
                  type="number"
                  value={singleAmount}
                  onChange={(e) => setSingleAmount(e.target.value)}
                  placeholder="0"
                  className="h-10 w-full rounded-md border border-[#cdd8e3] pl-7 pr-3 font-mono text-[13px] text-[#000856] outline-none tabular-nums transition-colors placeholder:text-[#7c89a0] focus:border-[#1f65d6]"
                />
              </div>
            </label>
          )}

          {/* 5. Party / Counterparty */}
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
              {partyLabel}
            </span>
            <input
              value={party}
              onChange={(e) => setParty(e.target.value)}
              placeholder={
                txType === 'income'
                  ? 'e.g. Rahim Traders or Apex Agro Ltd'
                  : 'e.g. Narayanganj Mill or Steadfast Courier'
              }
              className="h-10 w-full rounded-md border border-[#cdd8e3] px-3 text-[13px] text-[#000856] outline-none transition-colors placeholder:text-[#7c89a0] focus:border-[#1f65d6]"
            />
          </label>

          {/* Category & Date */}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
                Category
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-10 w-full rounded-md border border-[#cdd8e3] bg-white px-3 text-[13px] text-[#000856] outline-none focus:border-[#1f65d6]"
              >
                {TRANSACTION_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
                Date
              </span>
              <input
                required
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-10 w-full rounded-md border border-[#cdd8e3] px-3 text-[13px] text-[#000856] outline-none tabular-nums focus:border-[#1f65d6]"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
                Reference{' '}
                <span className="font-normal text-[#7c89a0]">(optional)</span>
              </span>
              <input
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Invoice or receipt no."
                className="h-10 w-full rounded-md border border-[#cdd8e3] px-3 font-mono text-[12.5px] text-[#000856] outline-none transition-colors placeholder:font-sans placeholder:text-[#7c89a0] focus:border-[#1f65d6]"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-[#33395e]">
                Notes{' '}
                <span className="font-normal text-[#7c89a0]">(optional)</span>
              </span>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Supporting context"
                className="h-10 w-full rounded-md border border-[#cdd8e3] px-3 text-[13px] text-[#000856] outline-none transition-colors placeholder:text-[#7c89a0] focus:border-[#1f65d6]"
              />
            </label>
          </div>

          {formError && (
            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {formError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#edf2f7] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md px-4 py-2 text-xs font-semibold text-[#4f5d75] transition-colors hover:bg-[#ecf2f6] hover:text-[#000856]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => submitTransaction(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#1f65d6] bg-[#eef5fd] px-3.5 py-2 text-xs font-semibold text-[#1f65d6] transition-colors hover:bg-[#ddebfb] whitespace-nowrap"
            >
              <Printer size={14} />
              {isEditing ? 'Update & Print' : 'Print & Save'}
            </button>
            <button
              type="submit"
              className="rounded-md bg-[#1f65d6] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1751b0] whitespace-nowrap"
            >
              {isEditing ? 'Update transaction' : 'Save transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ConfirmModal({
  title,
  message,
  confirmLabel,
  danger = false,
  onCancel,
  onConfirm,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#000856]/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-[400px] rounded-lg border border-[#cdd8e3] bg-white p-6 shadow-[0_24px_56px_rgba(0,8,86,0.2)]">
        <h3 className="font-display text-[17px] font-bold text-[#000856]">
          {title}
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-[#4f5d75]">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md px-4 py-2 text-xs font-semibold text-[#4f5d75] transition-colors hover:bg-[#ecf2f6] hover:text-[#000856]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-md px-4 py-2 text-xs font-semibold text-white transition-colors ${
              danger
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-[#1f65d6] hover:bg-[#1751b0]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
