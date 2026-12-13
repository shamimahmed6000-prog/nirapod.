import {
  Bell,
  Calendar,
  Check,
  ChevronDown,
  Search,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  PERIOD_OPTIONS,
  type NavSection,
  type PeriodOption,
  type Transaction,
  type TransactionInput,
  type TransactionType,
  type WorkspaceSettings,
} from './types/finance';
import {
  createSampleTransactions,
  loadSettings,
  loadTransactions,
  saveSettings,
  saveTransactions,
} from './data/seed';
import {
  buildCashFlowChart,
  calculateFinancialSummary,
  filterTransactionsByPeriod,
  formatBDT,
  formatHeaderDate,
  getDueAmount,
  getTimeGreeting,
} from './lib/accounting';
import { TopNav } from './components/TopNav';
import { OverviewView } from './components/OverviewView';
import { TransactionsView } from './components/TransactionsView';
import {
  AccountingLedgerView,
  ChartOfAccountsView,
  TrialBalanceView,
} from './components/AccountingViews';
import { FinancialStatementsView } from './components/FinancialStatementsView';
import { ReportsView } from './components/ReportsView';
import {
  BusinessModuleView,
  SettingsView,
} from './components/ModuleAndSettingsView';
import { ConfirmModal, TransactionModal } from './components/Modals';
import { ReceiptModal } from './components/ReceiptModal';

interface ToastMessage {
  tone: 'success' | 'error';
  text: string;
}

type PendingConfirm =
  | { kind: 'delete'; tx: Transaction }
  | { kind: 'resetSample' }
  | { kind: 'clearAll' }
  | null;

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('Overview');
  const [period, setPeriod] = useState<PeriodOption>('This month');
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    loadTransactions(),
  );
  const [settings, setSettings] = useState<WorkspaceSettings>(() =>
    loadSettings(),
  );

  // Filters & search
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals & popovers
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [modalCategory, setModalCategory] = useState('Sales');
  const [modalType, setModalType] = useState<TransactionType>('income');
  const [confirmState, setConfirmState] = useState<PendingConfirm>(null);
  const [receiptTx, setReceiptTx] = useState<Transaction | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const showToast = (text: string, tone: 'success' | 'error' = 'success') => {
    setToast({ text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3200);
  };

  const periodTransactions = useMemo(
    () => filterTransactionsByPeriod(transactions, period),
    [transactions, period],
  );

  const summary = useMemo(
    () => calculateFinancialSummary(periodTransactions),
    [periodTransactions],
  );

  const chartData = useMemo(
    () => buildCashFlowChart(transactions),
    [transactions],
  );

  const filteredTransactions = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return periodTransactions.filter((tx) => {
      const matchesSearch =
        !query ||
        `${tx.description} ${tx.party ?? ''} ${tx.category} ${tx.reference ?? ''} ${tx.notes ?? ''}`
          .toLowerCase()
          .includes(query);
      const matchesType =
        typeFilter === 'all' || tx.transaction_type === typeFilter;
      const matchesStatus =
        statusFilter === 'all' || tx.status === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [periodTransactions, searchTerm, typeFilter, statusFilter]);

  const pendingItems = useMemo(
    () => transactions.filter((tx) => getDueAmount(tx) > 0),
    [transactions],
  );

  const handleSelectSection = (section: NavSection) => {
    setActiveSection(section);
    setNotificationsOpen(false);
  };

  const openAddModal = (
    category = 'Sales',
    defaultType: TransactionType = 'income',
  ) => {
    setEditingTx(null);
    setModalCategory(category);
    setModalType(defaultType);
    setTxModalOpen(true);
  };

  const openEditModal = (tx: Transaction) => {
    setEditingTx(tx);
    setModalCategory(tx.category);
    setModalType(tx.transaction_type);
    setTxModalOpen(true);
  };

  const handleSaveTransaction = (
    input: TransactionInput,
    existingId?: string,
    openReceipt = false,
  ) => {
    let savedRecord: Transaction | null = null;
    if (existingId) {
      const existingItem = transactions.find((item) => item.id === existingId);
      savedRecord = existingItem
        ? { ...existingItem, ...input }
        : {
            ...input,
            id: existingId,
            created_at: new Date().toISOString(),
          };
      setTransactions((prev) =>
        prev.map((item) =>
          item.id === existingId ? { ...item, ...input } : item,
        ),
      );
      showToast('Transaction updated and ledger recalculated.');
    } else {
      const newRecord: Transaction = {
        ...input,
        id: `tx-${Date.now()}`,
        created_at: new Date().toISOString(),
      };
      savedRecord = newRecord;
      setTransactions((prev) => [newRecord, ...prev]);
      showToast('Transaction saved and summary updated.');
    }
    setTxModalOpen(false);
    setEditingTx(null);
    if (openReceipt && savedRecord) {
      setReceiptTx(savedRecord);
    }
  };

  const handleSettleTransaction = (tx: Transaction) => {
    const settledStatus = tx.transaction_type === 'income' ? 'received' : 'paid';
    setTransactions((prev) =>
      prev.map((item) =>
        item.id === tx.id
          ? {
              ...item,
              status: settledStatus,
              paid_amount: item.amount,
              due_amount: 0,
            }
          : item,
      ),
    );
    showToast(`Marked "${tx.description}" as ${settledStatus}.`);
  };

  const handleConfirmAction = () => {
    if (!confirmState) return;
    if (confirmState.kind === 'delete') {
      const target = confirmState.tx;
      setTransactions((prev) => prev.filter((item) => item.id !== target.id));
      showToast('Transaction removed from the ledger.');
    } else if (confirmState.kind === 'resetSample') {
      setTransactions(createSampleTransactions());
      showToast('Sample Shonar Shop ledger restored.');
    } else if (confirmState.kind === 'clearAll') {
      setTransactions([]);
      showToast('All transactions cleared.');
    }
    setConfirmState(null);
  };

  const handleExportJsonBackup = () => {
    const payload = JSON.stringify({ settings, transactions }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'nirapod-finance-backup.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Workspace backup downloaded.');
  };

  const firstName = settings.ownerName.split(/\s+/)[0] || 'Niloy';
  const pageTitle =
    activeSection === 'Overview'
      ? `${getTimeGreeting()}, ${firstName}`
      : activeSection;
  const pageSubtitle =
    activeSection === 'Overview'
      ? `Here is ${settings.businessName}'s financial homepage for ${period.toLowerCase()}.`
      : `Manage ${activeSection.toLowerCase()} and keep your business accounts balanced.`;

  return (
    <div className="min-h-screen bg-[#ecf2f6] text-[#000856]">
      <TopNav
        activeSection={activeSection}
        onSelect={handleSelectSection}
        onAddTransaction={() =>
          openAddModal(
            activeSection === 'Expenses' ? 'Operations' : 'Sales',
            activeSection === 'Expenses' ? 'expense' : 'income',
          )
        }
      />

      {/* Xero Page Header & Workspace Utility Band */}
      <div className="border-b border-[#d6e0e9] bg-[#f7fafc]">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-4 px-5 py-5 sm:px-8 lg:flex-row lg:items-center lg:px-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#5e6b82]">
              <span className="font-semibold text-[#000856]">
                {settings.businessName}
              </span>
              <span aria-hidden="true">·</span>
              <span>{settings.location}</span>
              <span aria-hidden="true">·</span>
              <span>{formatHeaderDate()}</span>
            </div>
            <h1 className="mt-1 text-[24px] font-bold tracking-[-0.025em] text-[#000856] sm:text-[28px] [text-wrap:balance]">
              {pageTitle}
            </h1>
            <p className="mt-0.5 text-[13px] text-[#4f5d75]">{pageSubtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* Search */}
            <div className="relative w-[180px] sm:w-[230px]">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#6b7890]"
              />
              <input
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  if (
                    e.target.value.trim() &&
                    activeSection !== 'Transactions'
                  ) {
                    setActiveSection('Transactions');
                  }
                }}
                aria-label="Search transactions"
                placeholder="Search ledger..."
                className="h-9 w-full rounded-md border border-[#cdd8e3] bg-white pl-9 pr-7 text-[12.5px] text-[#000856] outline-none transition-colors placeholder:text-[#7c89a0] focus:border-[#1f65d6]"
              />
              {searchTerm && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6b7890] hover:text-[#000856]"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Period selector */}
            <div className="relative">
              <Calendar
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#5e6b82]"
              />
              <select
                aria-label="Reporting period"
                value={period}
                onChange={(e) => setPeriod(e.target.value as PeriodOption)}
                className="h-9 appearance-none rounded-md border border-[#cdd8e3] bg-white pl-8 pr-8 text-[12.5px] font-semibold text-[#000856] outline-none transition-colors hover:border-[#9fb4c8] focus:border-[#1f65d6]"
              >
                {PERIOD_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5e6b82]"
              />
            </div>

            {/* Pending alerts popover */}
            <div className="relative">
              <button
                type="button"
                aria-label="Pending receivables and payables"
                onClick={() => setNotificationsOpen((open) => !open)}
                className="relative flex h-9 w-9 items-center justify-center rounded-md border border-[#cdd8e3] bg-white text-[#33395e] transition-colors hover:border-[#1f65d6] hover:text-[#000856]"
              >
                <Bell size={16} />
                {pendingItems.length > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded bg-[#d97706] px-1 font-mono text-[10px] font-semibold text-white tabular-nums">
                    {pendingItems.length}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 z-30 mt-2 w-80 rounded-lg border border-[#cdd8e3] bg-white p-4 shadow-[0_14px_32px_rgba(0,8,86,0.14)]">
                  <div className="flex items-center justify-between border-b border-[#e8eef3] pb-2.5">
                    <p className="text-[13px] font-semibold text-[#000856]">
                      Pending settlements
                    </p>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      className="rounded p-1 text-[#6b7890] hover:bg-[#ecf2f6] hover:text-[#000856]"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  {pendingItems.length === 0 ? (
                    <p className="py-5 text-center text-xs text-[#5e6b82]">
                      All receivables and payables are settled.
                    </p>
                  ) : (
                    <div className="mt-2 divide-y divide-[#eef3f7]">
                      {pendingItems.slice(0, 4).map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-[12.5px] font-semibold text-[#000856]">
                              {item.description}
                              {item.party ? ` (${item.party})` : ''}
                            </p>
                            <p className="text-[11px] text-[#5e6b82] tabular-nums">
                              {item.transaction_type === 'income'
                                ? 'Due receivable'
                                : 'Due payable'}{' '}
                              · {formatBDT(getDueAmount(item))}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              handleSettleTransaction(item);
                              setNotificationsOpen(false);
                            }}
                            className="shrink-0 rounded bg-[#e6f9f1] px-2.5 py-1 text-[11px] font-semibold text-[#047857] transition-colors hover:bg-[#ccf3e3]"
                          >
                            Settle
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setStatusFilter('pending');
                          handleSelectSection('Transactions');
                        }}
                        className="mt-2 w-full pt-2 text-center text-[12px] font-semibold text-[#1f65d6] hover:underline"
                      >
                        Review all pending in ledger
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Viewport */}
      <main className="mx-auto max-w-[1440px] px-5 pb-12 pt-1 sm:px-8 lg:px-10">

          {activeSection === 'Overview' && (
            <OverviewView
              summary={summary}
              transactions={periodTransactions}
              chartData={chartData}
              period={period}
              onViewReports={() => handleSelectSection('Reports')}
              onViewTransactions={() => handleSelectSection('Transactions')}
              onAddTransaction={() => openAddModal('Sales', 'income')}
            />
          )}

          {activeSection === 'Transactions' && (
            <TransactionsView
              transactions={filteredTransactions}
              searchTerm={searchTerm}
              typeFilter={typeFilter}
              statusFilter={statusFilter}
              setTypeFilter={setTypeFilter}
              setStatusFilter={setStatusFilter}
              onEdit={openEditModal}
              onDelete={(tx) => setConfirmState({ kind: 'delete', tx })}
              onSettle={handleSettleTransaction}
              onPrintReceipt={(tx) => setReceiptTx(tx)}
              onAdd={() => openAddModal('Sales', 'income')}
              businessName={settings.businessName}
            />
          )}

          {activeSection === 'Accounting ledger' && (
            <AccountingLedgerView
              transactions={periodTransactions}
              allTransactions={transactions}
              settings={settings}
              period={period}
              onAdd={() => openAddModal('Sales', 'income')}
              onNotify={(msg) => showToast(msg)}
            />
          )}

          {activeSection === 'Trial balance' && (
            <TrialBalanceView
              transactions={periodTransactions}
              allTransactions={transactions}
              settings={settings}
              period={period}
              onAdd={() => openAddModal('Sales', 'income')}
              onNotify={(msg) => showToast(msg)}
            />
          )}

          {activeSection === 'Financial statements' && (
            <FinancialStatementsView
              allTransactions={transactions}
              settings={settings}
              period={period}
              onAdd={() => openAddModal('Sales', 'income')}
              onNotify={(msg) => showToast(msg)}
            />
          )}

          {activeSection === 'Reports' && (
            <ReportsView
              summary={summary}
              transactions={periodTransactions}
              allTransactions={transactions}
              period={period}
              settings={settings}
              onAdd={() => openAddModal('Sales', 'income')}
              onNotify={(msg) => showToast(msg)}
            />
          )}

          {activeSection === 'Chart of accounts' && (
            <ChartOfAccountsView
              transactions={periodTransactions}
              onAddCategory={(cat) =>
                openAddModal(
                  cat,
                  cat === 'Sales' || cat === 'Services' || cat === 'Other income'
                    ? 'income'
                    : 'expense',
                )
              }
            />
          )}

          {activeSection === 'Settings' && (
            <SettingsView
              settings={settings}
              transactionCount={transactions.length}
              onSaveSettings={(next) => {
                setSettings(next);
                showToast('Workspace settings saved.');
              }}
              onExportBackup={handleExportJsonBackup}
              onRequestResetSample={() =>
                setConfirmState({ kind: 'resetSample' })
              }
              onRequestClearAll={() => setConfirmState({ kind: 'clearAll' })}
            />
          )}

          {activeSection !== 'Overview' &&
            activeSection !== 'Transactions' &&
            activeSection !== 'Accounting ledger' &&
            activeSection !== 'Trial balance' &&
            activeSection !== 'Financial statements' &&
            activeSection !== 'Reports' &&
            activeSection !== 'Chart of accounts' &&
            activeSection !== 'Settings' && (
              <BusinessModuleView
                moduleName={activeSection}
                transactions={periodTransactions}
                onAddForModule={(cat, type) => openAddModal(cat, type)}
                onViewTransactions={() => handleSelectSection('Transactions')}
                onEditTransaction={openEditModal}
              />
            )}
      </main>

      {/* Toast Banner */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex max-w-[calc(100vw-40px)] items-center gap-2.5 rounded-lg border px-4 py-3 text-xs font-semibold text-white shadow-[0_12px_28px_rgba(0,8,86,0.22)] ${
            toast.tone === 'success'
              ? 'border-[#1d2766] bg-[#000856]'
              : 'border-red-800 bg-red-900'
          }`}
        >
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#50dcaa]/20 text-[#50dcaa]">
            <Check size={13} strokeWidth={3} />
          </span>
          <span>{toast.text}</span>
        </div>
      )}

      {/* Transaction Create/Edit Modal */}
      {txModalOpen && (
        <TransactionModal
          initialTransaction={editingTx}
          defaultCategory={modalCategory}
          defaultType={modalType}
          onClose={() => {
            setTxModalOpen(false);
            setEditingTx(null);
          }}
          onSave={handleSaveTransaction}
        />
      )}

      {/* Receipt Print & Save PDF Modal */}
      {receiptTx && (
        <ReceiptModal
          transaction={receiptTx}
          settings={settings}
          onClose={() => setReceiptTx(null)}
          onNotify={(msg) => showToast(msg)}
        />
      )}

      {/* Confirmation Modal */}
      {confirmState && (
        <ConfirmModal
          title={
            confirmState.kind === 'delete'
              ? 'Remove transaction'
              : confirmState.kind === 'resetSample'
                ? 'Restore sample ledger'
                : 'Clear all transactions'
          }
          message={
            confirmState.kind === 'delete'
              ? `Remove "${confirmState.tx.description}" (${formatBDT(confirmState.tx.amount)}) from your accounting ledger?`
              : confirmState.kind === 'resetSample'
                ? 'This will replace your current transactions with the default Shonar Shop sample records.'
                : 'This will permanently delete all transactions from this browser. Consider downloading a backup first.'
          }
          confirmLabel={
            confirmState.kind === 'delete'
              ? 'Remove'
              : confirmState.kind === 'resetSample'
                ? 'Restore sample data'
                : 'Clear all'
          }
          danger={confirmState.kind !== 'resetSample'}
          onCancel={() => setConfirmState(null)}
          onConfirm={handleConfirmAction}
        />
      )}
    </div>
  );
}
