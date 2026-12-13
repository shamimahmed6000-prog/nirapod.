import {
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  Building2,
  ChevronDown,
  FileBarChart2,
  FileSpreadsheet,
  Landmark,
  Layers,
  Menu,
  Package,
  Percent,
  Plus,
  Receipt,
  Scale,
  Settings,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { NavSection } from '../types/finance';

interface TopNavProps {
  activeSection: NavSection;
  onSelect: (section: NavSection) => void;
  onAddTransaction: () => void;
}

interface DropdownItem {
  label: NavSection;
  description: string;
  icon: LucideIcon;
}

const BUSINESS_ITEMS: DropdownItem[] = [
  { label: 'Income', description: 'Sales receipts & inflows', icon: ArrowDownLeft },
  { label: 'Expenses', description: 'Bills & operating costs', icon: ArrowUpRight },
  { label: 'Sales & purchases', description: 'Invoices & orders', icon: ShoppingBag },
  { label: 'Inventory', description: 'Stock & materials', icon: Package },
  { label: 'Payroll', description: 'Staff salaries & payouts', icon: Users },
  { label: 'Assets & liabilities', description: 'Equipment, loans & dues', icon: Building2 },
  { label: 'Tax & VAT', description: 'VAT returns & challans', icon: Percent },
  { label: 'Bank & cash', description: 'Settled cash & bank', icon: Landmark },
];

const ACCOUNTING_ITEMS: DropdownItem[] = [
  {
    label: 'Accounting ledger',
    description: 'Double-entry register',
    icon: BookOpen,
  },
  {
    label: 'Trial balance',
    description: 'Debit & credit summary',
    icon: Scale,
  },
  {
    label: 'Financial statements',
    description: '5-part statutory CA statements',
    icon: FileSpreadsheet,
  },
  {
    label: 'Reports',
    description: 'Financial summary & PDF pack',
    icon: FileBarChart2,
  },
  {
    label: 'Chart of accounts',
    description: 'Account codes & structure',
    icon: Layers,
  },
];

const BUSINESS_SECTIONS = new Set<NavSection>(BUSINESS_ITEMS.map((i) => i.label));
const ACCOUNTING_SECTIONS = new Set<NavSection>(
  ACCOUNTING_ITEMS.map((i) => i.label),
);

export function TopNav({
  activeSection,
  onSelect,
  onAddTransaction,
}: TopNavProps) {
  const [openMenu, setOpenMenu] = useState<'business' | 'accounting' | null>(
    null,
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleChoose = (section: NavSection) => {
    onSelect(section);
    setOpenMenu(null);
    setMobileOpen(false);
  };

  const linkClass = (isActive: boolean) =>
    `inline-flex items-center gap-1 border-b-2 py-5 text-[13.5px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
      isActive
        ? 'border-[#13b5ea] text-[#000856]'
        : 'border-transparent text-[#33395e] hover:border-[#b9d8ea] hover:text-[#000856]'
    }`;

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-30 border-b border-[#d6e0e9] bg-white"
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-10">
        {/* Zone 1: Brand Mark (single-line wordmark + Xero sky-blue circle) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setMobileOpen((o) => !o)}
            className="rounded-md border border-[#d6e0e9] p-1.5 text-[#000856] hover:bg-[#ecf2f6] lg:hidden"
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>

          <button
            type="button"
            onClick={() => handleChoose('Overview')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#13b5ea] text-white font-bold text-[15px] tracking-tight">
              ni
            </span>
            <span className="text-[19px] font-bold tracking-[-0.03em] text-[#000856]">
              Nirapod
            </span>
          </button>
        </div>

        {/* Zone 2: 5 Single-line Horizontal Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          <button
            type="button"
            onClick={() => handleChoose('Overview')}
            className={linkClass(activeSection === 'Overview')}
          >
            Dashboard
          </button>

          <button
            type="button"
            onClick={() => handleChoose('Transactions')}
            className={linkClass(activeSection === 'Transactions')}
          >
            Transactions
          </button>

          {/* Business Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === 'business'}
              onClick={() =>
                setOpenMenu((prev) => (prev === 'business' ? null : 'business'))
              }
              className={linkClass(BUSINESS_SECTIONS.has(activeSection))}
            >
              <span>Business</span>
              <ChevronDown
                size={14}
                className={`transition-transform duration-150 ${
                  openMenu === 'business' ? 'rotate-180' : ''
                }`}
              />
            </button>

            {openMenu === 'business' && (
              <div className="absolute left-0 top-full mt-0.5 w-[440px] rounded-lg border border-[#d6e0e9] bg-white p-3 shadow-[0_14px_32px_rgba(0,8,86,0.12)]">
                <div className="grid grid-cols-2 gap-1">
                  {BUSINESS_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = activeSection === item.label;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => handleChoose(item.label)}
                        className={`flex items-start gap-2.5 rounded-md p-2.5 text-left transition-colors ${
                          active
                            ? 'bg-[#ecf2f6] text-[#000856]'
                            : 'hover:bg-[#f4f8fb] text-[#33395e]'
                        }`}
                      >
                        <Icon
                          size={16}
                          className={`mt-0.5 shrink-0 ${
                            active ? 'text-[#1f65d6]' : 'text-[#13b5ea]'
                          }`}
                        />
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-semibold text-[#000856]">
                            {item.label}
                          </p>
                          <p className="text-[11px] text-[#5e6b82]">
                            {item.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Accounting Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === 'accounting'}
              onClick={() =>
                setOpenMenu((prev) =>
                  prev === 'accounting' ? null : 'accounting',
                )
              }
              className={linkClass(ACCOUNTING_SECTIONS.has(activeSection))}
            >
              <span>Accounting</span>
              <ChevronDown
                size={14}
                className={`transition-transform duration-150 ${
                  openMenu === 'accounting' ? 'rotate-180' : ''
                }`}
              />
            </button>

            {openMenu === 'accounting' && (
              <div className="absolute left-0 top-full mt-0.5 w-[290px] rounded-lg border border-[#d6e0e9] bg-white p-2 shadow-[0_14px_32px_rgba(0,8,86,0.12)]">
                {ACCOUNTING_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.label;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleChoose(item.label)}
                      className={`flex w-full items-start gap-2.5 rounded-md p-2.5 text-left transition-colors ${
                        active
                          ? 'bg-[#ecf2f6] text-[#000856]'
                          : 'hover:bg-[#f4f8fb] text-[#33395e]'
                      }`}
                    >
                      <Icon
                        size={16}
                        className={`mt-0.5 shrink-0 ${
                          active ? 'text-[#1f65d6]' : 'text-[#13b5ea]'
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-semibold text-[#000856]">
                          {item.label}
                        </p>
                        <p className="text-[11px] text-[#5e6b82]">
                          {item.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleChoose('Settings')}
            className={linkClass(activeSection === 'Settings')}
          >
            Settings
          </button>
        </nav>

        {/* Zone 3: Primary Xero Cobalt Blue CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onAddTransaction}
            className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#1f65d6] px-4 text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-[#1751b0] whitespace-nowrap shrink-0"
          >
            <Plus size={15} strokeWidth={2.5} />
            Add transaction
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#d6e0e9] bg-white px-5 py-4 lg:hidden max-h-[75vh] overflow-y-auto">
          <div className="space-y-4">
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => handleChoose('Overview')}
                className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-[13px] font-semibold ${
                  activeSection === 'Overview'
                    ? 'bg-[#ecf2f6] text-[#000856]'
                    : 'text-[#33395e]'
                }`}
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => handleChoose('Transactions')}
                className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-[13px] font-semibold ${
                  activeSection === 'Transactions'
                    ? 'bg-[#ecf2f6] text-[#000856]'
                    : 'text-[#33395e]'
                }`}
              >
                <Receipt size={15} className="text-[#13b5ea]" />
                Transactions
              </button>
            </div>

            <div>
              <p className="px-3 pb-1 text-[11px] font-semibold text-[#5e6b82]">
                Accounting &amp; Reports
              </p>
              <div className="space-y-1">
                {ACCOUNTING_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleChoose(item.label)}
                      className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-[13px] font-semibold ${
                        activeSection === item.label
                          ? 'bg-[#ecf2f6] text-[#000856]'
                          : 'text-[#33395e]'
                      }`}
                    >
                      <Icon size={15} className="text-[#13b5ea]" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="px-3 pb-1 text-[11px] font-semibold text-[#5e6b82]">
                Business
              </p>
              <div className="grid grid-cols-2 gap-1">
                {BUSINESS_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleChoose(item.label)}
                      className={`flex items-center gap-2 rounded-md px-3 py-2 text-left text-[12.5px] font-semibold ${
                        activeSection === item.label
                          ? 'bg-[#ecf2f6] text-[#000856]'
                          : 'text-[#33395e]'
                      }`}
                    >
                      <Icon size={14} className="shrink-0 text-[#13b5ea]" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleChoose('Settings')}
              className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-[13px] font-semibold ${
                activeSection === 'Settings'
                  ? 'bg-[#ecf2f6] text-[#000856]'
                  : 'text-[#33395e]'
              }`}
            >
              <Settings size={15} className="text-[#13b5ea]" />
              Settings
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
