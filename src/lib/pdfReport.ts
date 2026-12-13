import { jsPDF } from 'jspdf';
import type {
  FinancialSummary,
  FSLineItem,
  PeriodOption,
  Transaction,
  WorkspaceSettings,
} from '../types/finance';
import { DEFAULT_SETTINGS } from '../data/seed';
import {
  buildDoubleEntryLedger,
  buildFinancialStatements,
  buildTrialBalance,
  calculateFinancialSummary,
  formatTakaCA,
  getPeriodComparisonContext,
} from './accounting';

interface PdfReportOptions {
  business: string;
  period: PeriodOption;
  summary?: FinancialSummary;
  transactions: Transaction[];
  settings?: WorkspaceSettings;
  sections?: {
    summary?: boolean;
    financialStatements?: boolean;
    trialBalance?: boolean;
    ledger?: boolean;
  };
}

const INK_BLACK: [number, number, number] = [18, 18, 18];
const RULE_DARK: [number, number, number] = [30, 30, 30];
const HEADER_TINT: [number, number, number] = [250, 250, 250];

function formatOrdinalDate(date: Date = new Date()): string {
  const day = date.getDate();
  const suffix =
    day % 10 === 1 && day !== 11
      ? 'st'
      : day % 10 === 2 && day !== 12
        ? 'nd'
        : day % 10 === 3 && day !== 13
          ? 'rd'
          : 'th';
  const month = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(date);
  const year = date.getFullYear();
  return `${day}${suffix} ${month}, ${year}`;
}

export function downloadFinancialPdf({
  business,
  period,
  transactions,
  settings = DEFAULT_SETTINGS,
  sections = {
    summary: true,
    financialStatements: true,
    trialBalance: true,
    ledger: true,
  },
}: PdfReportOptions): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 15;
  const contentWidth = pageWidth - margin * 2; // 180mm
  const maxY = pageHeight - 24;
  let y = 16;
  let hasStartedFirstPage = false;

  const ctx = getPeriodComparisonContext(transactions, period);
  const curSummary = calculateFinancialSummary(ctx.currentTransactions);
  const prevSummary = calculateFinancialSummary(ctx.priorTransactions);
  const fs = buildFinancialStatements(transactions, settings, period);

  const resolvedBusiness = settings.businessName || business;
  const resolvedLocation = settings.location || 'Dhaka, Bangladesh';
  const firmName = settings.auditFirmName || 'Nirapod Chartered Advisory';
  const firmTitle = settings.auditFirmTitle || 'Chartered Accountants';
  const signatoryName = settings.signatoryName || settings.ownerName;
  const signatoryDesignation =
    settings.signatoryDesignation || settings.ownerRole || 'Partner';
  const enrollmentNo = settings.enrollmentNo || '2300';
  const firmRegNo = settings.firmRegNo || 'Caf-001-239';
  const placeName = resolvedLocation.split(',')[0]?.trim() || resolvedLocation;
  const signedDateText = formatOrdinalDate(new Date());

  const drawTopRightFirmHeader = () => {
    doc.setFont('times', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...INK_BLACK);
    doc.text(firmName, pageWidth - margin, 14, { align: 'right' });
    doc.text(firmTitle, pageWidth - margin, 18.2, { align: 'right' });
  };

  const drawCenteredStatementHeader = (
    statementTitle: string,
    dateSubtitle: string,
  ) => {
    drawTopRightFirmHeader();
    doc.setTextColor(...INK_BLACK);
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.text(resolvedBusiness, pageWidth / 2, 27, { align: 'center' });

    doc.setFontSize(10);
    doc.text(resolvedLocation, pageWidth / 2, 32, { align: 'center' });
    doc.text(statementTitle, pageWidth / 2, 37, { align: 'center' });
    doc.text(dateSubtitle, pageWidth / 2, 42, { align: 'center' });

    y = 48;
  };

  const startStatementPage = (
    statementTitle: string,
    dateSubtitle: string,
  ) => {
    if (hasStartedFirstPage) {
      doc.addPage();
    }
    hasStartedFirstPage = true;
    drawCenteredStatementHeader(statementTitle, dateSubtitle);
  };

  const clipText = (text: string, widthMm: number): string => {
    const clean = String(text ?? '');
    const maxChars = Math.max(6, Math.floor(widthMm / 1.75));
    return clean.length > maxChars ? `${clean.slice(0, maxChars - 3)}...` : clean;
  };

  const drawDoubleUnderline = (x: number, yPos: number, w: number) => {
    doc.setDrawColor(...RULE_DARK);
    doc.setLineWidth(0.28);
    doc.line(x, yPos - 0.8, x + w, yPos - 0.8);
    doc.line(x, yPos, x + w, yPos);
  };

  const drawStatutoryFooter = (includeAnnexedNote = true) => {
    const needed = 64;
    if (y + needed > pageHeight - 14) {
      doc.addPage();
      drawTopRightFirmHeader();
      y = 30;
    }

    y += 5;
    doc.setTextColor(...INK_BLACK);

    if (includeAnnexedNote) {
      doc.setFont('times', 'normal');
      doc.setFontSize(9.5);
      doc.text(
        'The annexed notes form an integral part of these financial statements',
        pageWidth / 2,
        y,
        { align: 'center' },
      );
      y += 14;
    } else {
      y += 8;
    }

    doc.setFont('times', 'bold');
    doc.setFontSize(9.5);
    doc.text('Director/Chairman', margin + 35, y);
    doc.text('Managing Director', pageWidth - margin - 18, y, {
      align: 'right',
    });

    y += 5.5;
    doc.setFont('times', 'normal');
    doc.setFontSize(9.5);
    doc.text(
      'Signed in terms of our separate report of even date.',
      pageWidth / 2 - 4,
      y,
      { align: 'center' },
    );

    y += 16;
    const sigBoxWidth = 64;
    const sigBoxX = pageWidth - margin - sigBoxWidth;
    doc.setDrawColor(...RULE_DARK);
    doc.setLineWidth(0.28);
    doc.line(sigBoxX, y, sigBoxX + sigBoxWidth, y);

    const sigCenterX = sigBoxX + sigBoxWidth / 2;
    doc.setFont('times', 'bold');
    doc.setFontSize(9.5);
    doc.text(signatoryName, sigCenterX, y + 4.5, { align: 'center' });
    doc.text(signatoryDesignation, sigCenterX, y + 9, { align: 'center' });
    doc.text(`Enrollment: ${enrollmentNo}`, sigCenterX, y + 13.5, {
      align: 'center',
    });
    doc.text(`Firm Reg. No. ${firmRegNo}`, sigCenterX, y + 18, {
      align: 'center',
    });
    doc.text(firmName, sigCenterX, y + 22.5, { align: 'center' });
    doc.text(firmTitle, sigCenterX, y + 27, { align: 'center' });

    doc.text(`Place: ${placeName}`, margin, y + 22.5);
    doc.text(`Date: ${signedDateText}`, margin, y + 27);
    doc.text('DVC-', sigBoxX - 4, y + 27, { align: 'right' });
  };

  // Shared 4-column Comparative Statement Table (Balance Sheet, Income Statement, Financial Summary)
  const drawComparativeHeader = (
    firstColHeader = 'PARTICULARS',
    secondColHeader = 'NOTES',
  ) => {
    const col1 = 94;
    const col2 = 18;
    const col3 = 34;
    const col4 = 34;
    const headH = 12;

    doc.setDrawColor(...RULE_DARK);
    doc.setLineWidth(0.28);
    doc.setFillColor(...HEADER_TINT);
    doc.rect(margin, y, contentWidth, headH, 'FD');

    // Vertical dividers
    doc.line(margin + col1, y, margin + col1, y + headH);
    doc.line(margin + col1 + col2, y, margin + col1 + col2, y + headH);
    doc.line(
      margin + col1 + col2 + col3,
      y,
      margin + col1 + col2 + col3,
      y + headH,
    );

    // Split horizontal line inside the two Amount in Taka columns
    doc.line(margin + col1 + col2, y + 6, pageWidth - margin, y + 6);

    doc.setFont('times', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...INK_BLACK);
    doc.text(firstColHeader, margin + col1 / 2, y + 7.2, { align: 'center' });
    doc.text(secondColHeader, margin + col1 + col2 / 2, y + 7.2, {
      align: 'center',
    });

    doc.setFontSize(9);
    doc.text('Amount in Taka', margin + col1 + col2 + col3 / 2, y + 4.2, {
      align: 'center',
    });
    doc.text('Amount in Taka', margin + col1 + col2 + col3 + col4 / 2, y + 4.2, {
      align: 'center',
    });

    doc.text(ctx.currentDateShort, margin + col1 + col2 + col3 / 2, y + 10.2, {
      align: 'center',
    });
    doc.text(
      ctx.priorDateShort,
      margin + col1 + col2 + col3 + col4 / 2,
      y + 10.2,
      { align: 'center' },
    );

    y += headH + 2;
    return { col1, col2, col3, col4 };
  };

  const drawComparativeRows = (
    statementTitle: string,
    dateSubtitle: string,
    rows: FSLineItem[],
    firstColHeader = 'PARTICULARS',
    secondColHeader = 'NOTES',
  ) => {
    startStatementPage(statementTitle, dateSubtitle);
    let cols = drawComparativeHeader(firstColHeader, secondColHeader);
    const amtStartX = margin + cols.col1 + cols.col2;
    const amtWidth = cols.col3 + cols.col4;
    const rowH = 5.6;

    rows.forEach((row) => {
      if (y + rowH > maxY) {
        doc.addPage();
        drawCenteredStatementHeader(statementTitle, dateSubtitle);
        cols = drawComparativeHeader(firstColHeader, secondColHeader);
      }

      if (row.isSectionHeader) {
        y += 1.8;
        doc.setFont('times', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(...INK_BLACK);
        doc.text(row.label, margin + 2, y + 4);
        y += rowH;
        return;
      }

      const isBold = Boolean(row.isSubtotal || row.isTotal);
      doc.setFont('times', isBold ? 'bold' : 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(...INK_BLACK);

      const labelX = row.indent ? margin + 5 : margin + 2;
      doc.text(clipText(row.label, cols.col1 - 7), labelX, y + 4);

      if (row.noteRef) {
        doc.setFont('times', 'normal');
        doc.text(row.noteRef, margin + cols.col1 + cols.col2 / 2, y + 4, {
          align: 'center',
        });
      }

      doc.setFont('times', isBold ? 'bold' : 'normal');
      const curStr = formatTakaCA(row.amount);
      const prevStr = formatTakaCA(row.priorAmount ?? 0);

      doc.text(curStr, amtStartX + cols.col3 - 2.5, y + 4, { align: 'right' });
      doc.text(prevStr, amtStartX + cols.col3 + cols.col4 - 2.5, y + 4, {
        align: 'right',
      });

      doc.setDrawColor(...RULE_DARK);
      doc.setLineWidth(0.25);

      if (row.isSubtotal) {
        doc.rect(amtStartX, y - 0.3, cols.col3, rowH, 'S');
        doc.rect(amtStartX + cols.col3, y - 0.3, cols.col4, rowH, 'S');
      } else if (row.isTotal) {
        doc.line(amtStartX, y, amtStartX + amtWidth, y);
        drawDoubleUnderline(amtStartX, y + rowH - 0.3, amtWidth);
      }

      y += rowH;
    });

    drawStatutoryFooter(true);
  };

  // 1. FINANCIAL STATEMENTS (5 Parts)
  if (sections.financialStatements) {
    // Part 1: Statement of Financial Position
    drawComparativeRows(
      'Statement of Financial Position',
      fs.asAtLabel,
      fs.balanceSheet.rows,
    );

    // Part 2: Statement of Comprehensive Income
    drawComparativeRows(
      'Statement of Comprehensive Income',
      fs.forPeriodLabel,
      fs.incomeStatement.rows,
    );

    // Part 3: Statement of Owner Equity (4-column boxed table on one clean page)
    startStatementPage('Statement of Owner Equity', fs.forPeriodLabel);
    const eqW1 = 76;
    const eqW2 = 34;
    const eqW3 = 36;
    const eqW4 = 34;
    const eqHeadH = 11;

    doc.setDrawColor(...RULE_DARK);
    doc.setLineWidth(0.28);
    doc.setFillColor(...HEADER_TINT);
    doc.rect(margin, y, contentWidth, eqHeadH, 'FD');
    doc.line(margin + eqW1, y, margin + eqW1, y + eqHeadH);
    doc.line(margin + eqW1 + eqW2, y, margin + eqW1 + eqW2, y + eqHeadH);
    doc.line(
      margin + eqW1 + eqW2 + eqW3,
      y,
      margin + eqW1 + eqW2 + eqW3,
      y + eqHeadH,
    );

    doc.setFont('times', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...INK_BLACK);
    doc.text('PARTICULARS', margin + eqW1 / 2, y + 6.8, { align: 'center' });
    doc.text('Share Capital', margin + eqW1 + eqW2 / 2, y + 6.8, {
      align: 'center',
    });
    doc.text('RETAINED EARNINGS', margin + eqW1 + eqW2 + eqW3 / 2, y + 6.8, {
      align: 'center',
    });
    doc.text('TOTAL', margin + eqW1 + eqW2 + eqW3 + eqW4 / 2, y + 6.8, {
      align: 'center',
    });
    y += eqHeadH;

    const eqRowH = 7;
    fs.equityChanges.rows.forEach((row) => {
      doc.setDrawColor(...RULE_DARK);
      doc.setLineWidth(0.25);
      doc.rect(margin, y, contentWidth, eqRowH, 'S');
      doc.line(margin + eqW1, y, margin + eqW1, y + eqRowH);
      doc.line(margin + eqW1 + eqW2, y, margin + eqW1 + eqW2, y + eqRowH);
      doc.line(
        margin + eqW1 + eqW2 + eqW3,
        y,
        margin + eqW1 + eqW2 + eqW3,
        y + eqRowH,
      );

      doc.setFont('times', row.isTotal ? 'bold' : 'normal');
      doc.setFontSize(9.5);
      doc.text(clipText(row.label, eqW1 - 4), margin + 2.5, y + 4.8);
      doc.text(
        formatTakaCA(row.shareCapital),
        margin + eqW1 + eqW2 - 2.5,
        y + 4.8,
        { align: 'right' },
      );
      doc.text(
        formatTakaCA(row.retainedEarnings),
        margin + eqW1 + eqW2 + eqW3 - 2.5,
        y + 4.8,
        { align: 'right' },
      );
      doc.text(
        formatTakaCA(row.total),
        margin + eqW1 + eqW2 + eqW3 + eqW4 - 2.5,
        y + 4.8,
        { align: 'right' },
      );

      if (row.isTotal) {
        drawDoubleUnderline(margin + eqW1, y + eqRowH, eqW2 + eqW3 + eqW4);
      }
      y += eqRowH;
    });
    drawStatutoryFooter(true);

    // Part 4: Statement of Cash Flows
    startStatementPage('Statement of Cash Flows', fs.forPeriodLabel);
    const drawCashFlowHead = () => {
      const cfW1 = 134;
      const cfW2 = 46;
      const headH = 11;
      doc.setDrawColor(...RULE_DARK);
      doc.setLineWidth(0.28);
      doc.setFillColor(...HEADER_TINT);
      doc.rect(margin, y, contentWidth, headH, 'FD');
      doc.line(margin + cfW1, y, margin + cfW1, y + headH);
      doc.line(margin + cfW1, y + 5.5, pageWidth - margin, y + 5.5);

      doc.setFont('times', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...INK_BLACK);
      doc.text('Particulars', margin + cfW1 / 2, y + 6.8, { align: 'center' });
      doc.setFontSize(9);
      doc.text('Amount in Taka', margin + cfW1 + cfW2 / 2, y + 4, {
        align: 'center',
      });
      doc.text(ctx.currentDateShort, margin + cfW1 + cfW2 / 2, y + 9.4, {
        align: 'center',
      });
      y += headH + 1;
      return { cfW1, cfW2 };
    };

    let cfCols = drawCashFlowHead();
    const cfRowH = 5.6;
    fs.cashFlow.rows.forEach((row) => {
      if (y + cfRowH > maxY) {
        doc.addPage();
        drawCenteredStatementHeader('Statement of Cash Flows', fs.forPeriodLabel);
        cfCols = drawCashFlowHead();
      }
      const isBold = Boolean(row.isSubtotal || row.isTotal);
      doc.setFont('times', isBold ? 'bold' : 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(...INK_BLACK);

      if (row.isSectionHeader) {
        doc.text(row.label, margin + 2, y + 4);
        y += cfRowH;
        return;
      }

      const labelX = row.indent ? margin + 6 : margin + 2;
      doc.text(clipText(row.label, cfCols.cfW1 - 8), labelX, y + 4);
      doc.text(
        formatTakaCA(row.amount),
        margin + cfCols.cfW1 + cfCols.cfW2 - 2.5,
        y + 4,
        { align: 'right' },
      );

      doc.setDrawColor(...RULE_DARK);
      doc.setLineWidth(0.25);
      if (row.isSubtotal) {
        doc.line(
          margin + cfCols.cfW1,
          y,
          margin + cfCols.cfW1 + cfCols.cfW2,
          y,
        );
      } else if (row.isTotal) {
        doc.line(
          margin + cfCols.cfW1,
          y,
          margin + cfCols.cfW1 + cfCols.cfW2,
          y,
        );
        drawDoubleUnderline(
          margin + cfCols.cfW1,
          y + cfRowH - 0.3,
          cfCols.cfW2,
        );
      }
      y += cfRowH;
    });
    drawStatutoryFooter(true);

    // Part 5: Notes to the Accounts
    startStatementPage('Notes to the Accounts', fs.forPeriodLabel);
    const drawNotesHead = () => {
      const nW1 = 20;
      const nW2 = 92;
      const nW3 = 34;
      const nW4 = 34;
      const headH = 11;

      doc.setDrawColor(...RULE_DARK);
      doc.setLineWidth(0.28);
      doc.setFillColor(...HEADER_TINT);
      doc.rect(margin, y, contentWidth, headH, 'FD');
      doc.line(margin + nW1, y, margin + nW1, y + headH);
      doc.line(margin + nW1 + nW2, y, margin + nW1 + nW2, y + headH);
      doc.line(
        margin + nW1 + nW2 + nW3,
        y,
        margin + nW1 + nW2 + nW3,
        y + headH,
      );
      doc.line(margin + nW1 + nW2, y + 5.5, pageWidth - margin, y + 5.5);

      doc.setFont('times', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...INK_BLACK);
      doc.text('Notes', margin + nW1 / 2, y + 6.8, { align: 'center' });
      doc.text('Particulars', margin + nW1 + nW2 / 2, y + 6.8, {
        align: 'center',
      });
      doc.setFontSize(9);
      doc.text('Amount in Taka', margin + nW1 + nW2 + nW3 / 2, y + 4, {
        align: 'center',
      });
      doc.text('Amount in Taka', margin + nW1 + nW2 + nW3 + nW4 / 2, y + 4, {
        align: 'center',
      });
      doc.text(ctx.currentDateShort, margin + nW1 + nW2 + nW3 / 2, y + 9.4, {
        align: 'center',
      });
      doc.text(
        ctx.priorDateShort,
        margin + nW1 + nW2 + nW3 + nW4 / 2,
        y + 9.4,
        { align: 'center' },
      );

      y += headH + 3;
      return { nW1, nW2, nW3, nW4 };
    };

    let nCols = drawNotesHead();
    const noteAmtX = margin + nCols.nW1 + nCols.nW2;
    const noteAmtW = nCols.nW3 + nCols.nW4;

    fs.notes.forEach((note) => {
      const estHeight = 12 + note.items.length * 5.2;
      if (y + Math.min(estHeight, 32) > maxY) {
        doc.addPage();
        drawCenteredStatementHeader('Notes to the Accounts', fs.forPeriodLabel);
        nCols = drawNotesHead();
      }

      doc.setFont('times', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...INK_BLACK);
      doc.text(note.noteNumber, margin + 2, y + 4);
      doc.text(clipText(note.title, nCols.nW2 - 4), margin + nCols.nW1 + 2, y + 4);
      y += 5.4;

      note.items.forEach((sub) => {
        if (y + 5.4 > maxY) {
          doc.addPage();
          drawCenteredStatementHeader('Notes to the Accounts', fs.forPeriodLabel);
          nCols = drawNotesHead();
        }
        doc.setFont('times', sub.isSubtotal ? 'bold' : 'normal');
        doc.setFontSize(9);
        doc.text(
          clipText(sub.label, nCols.nW2 - 6),
          margin + nCols.nW1 + 2,
          y + 3.8,
        );
        doc.text(
          formatTakaCA(sub.amount),
          noteAmtX + nCols.nW3 - 2.5,
          y + 3.8,
          { align: 'right' },
        );
        doc.text(
          formatTakaCA(sub.priorAmount),
          noteAmtX + nCols.nW3 + nCols.nW4 - 2.5,
          y + 3.8,
          { align: 'right' },
        );
        y += 5.1;
      });

      // Note total row with top line + bottom double underline
      doc.setDrawColor(...RULE_DARK);
      doc.setLineWidth(0.25);
      doc.line(noteAmtX, y, noteAmtX + noteAmtW, y);
      doc.setFont('times', 'bold');
      doc.setFontSize(9);
      doc.text(
        formatTakaCA(note.totalAmount),
        noteAmtX + nCols.nW3 - 2.5,
        y + 4,
        { align: 'right' },
      );
      doc.text(
        formatTakaCA(note.totalPriorAmount),
        noteAmtX + nCols.nW3 + nCols.nW4 - 2.5,
        y + 4,
        { align: 'right' },
      );
      drawDoubleUnderline(noteAmtX, y + 5.2, noteAmtW);
      y += 8.2;
    });

    drawStatutoryFooter(false);
  }

  // 2. FINANCIAL SUMMARY (Same Statutory CA Comparative Format)
  if (sections.summary) {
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
        amount: curSummary.totalIncome,
        priorAmount: prevSummary.totalIncome,
        indent: true,
      },
      {
        label: 'Less: Total Operating & Purchase Expenses',
        noteRef: '14-16',
        classification: 'Expense',
        amount: curSummary.totalExpenses,
        priorAmount: prevSummary.totalExpenses,
        indent: true,
      },
      {
        label: 'Net Profit / (Loss) for the Period',
        classification: 'Subtotal',
        amount: curSummary.netProfit,
        priorAmount: prevSummary.netProfit,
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
        amount: curSummary.cashBank,
        priorAmount: prevSummary.cashBank,
        indent: true,
      },
      {
        label: 'Accounts Receivable (Pending Receipts)',
        noteRef: '5.00',
        classification: 'Asset',
        amount: curSummary.receivable,
        priorAmount: prevSummary.receivable,
        indent: true,
      },
      {
        label: 'Inventory & Stock Purchases',
        noteRef: '6.00',
        classification: 'Asset',
        amount: curSummary.inventoryPurchases,
        priorAmount: prevSummary.inventoryPurchases,
        indent: true,
      },
      {
        label: 'Property, Plant & Fixed Assets',
        noteRef: '4.00',
        classification: 'Asset',
        amount: curSummary.fixedAssets,
        priorAmount: prevSummary.fixedAssets,
        indent: true,
      },
      {
        label: 'Accounts Payable (Outstanding Bills)',
        noteRef: '11.00',
        classification: 'Liability',
        amount: curSummary.payable,
        priorAmount: prevSummary.payable,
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
        amount: curSummary.totalAssets,
        priorAmount: prevSummary.totalAssets,
        isSubtotal: true,
      },
      {
        label: 'Total Liabilities',
        classification: 'Position',
        amount: curSummary.totalLiabilities,
        priorAmount: prevSummary.totalLiabilities,
        indent: true,
      },
      {
        label: "Owner's Equity (Assets - Liabilities)",
        classification: 'Total',
        amount: curSummary.equity,
        priorAmount: prevSummary.equity,
        isTotal: true,
      },
    ];

    drawComparativeRows(
      'Financial Summary',
      ctx.forPeriodLabel,
      summaryRows,
      'PARTICULARS',
      'REF',
    );
  }

  // 3. TRIAL BALANCE (Same Statutory CA Format)
  if (sections.trialBalance) {
    const tb = buildTrialBalance(ctx.currentTransactions);
    startStatementPage('Trial Balance', ctx.asAtLabel);

    const drawTbHead = () => {
      const tbW1 = 72;
      const tbW2 = 34;
      const tbW3 = 37;
      const tbW4 = 37;
      const headH = 11;

      doc.setDrawColor(...RULE_DARK);
      doc.setLineWidth(0.28);
      doc.setFillColor(...HEADER_TINT);
      doc.rect(margin, y, contentWidth, headH, 'FD');
      doc.line(margin + tbW1, y, margin + tbW1, y + headH);
      doc.line(margin + tbW1 + tbW2, y, margin + tbW1 + tbW2, y + headH);
      doc.line(
        margin + tbW1 + tbW2 + tbW3,
        y,
        margin + tbW1 + tbW2 + tbW3,
        y + headH,
      );
      doc.line(margin + tbW1 + tbW2, y + 5.5, pageWidth - margin, y + 5.5);

      doc.setFont('times', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...INK_BLACK);
      doc.text('PARTICULARS / ACCOUNT', margin + tbW1 / 2, y + 6.8, {
        align: 'center',
      });
      doc.text('TYPE', margin + tbW1 + tbW2 / 2, y + 6.8, { align: 'center' });
      doc.setFontSize(9);
      doc.text('Debit (Taka)', margin + tbW1 + tbW2 + tbW3 / 2, y + 4, {
        align: 'center',
      });
      doc.text(
        'Credit (Taka)',
        margin + tbW1 + tbW2 + tbW3 + tbW4 / 2,
        y + 4,
        { align: 'center' },
      );
      doc.text(ctx.currentDateShort, margin + tbW1 + tbW2 + tbW3 / 2, y + 9.4, {
        align: 'center',
      });
      doc.text(
        ctx.currentDateShort,
        margin + tbW1 + tbW2 + tbW3 + tbW4 / 2,
        y + 9.4,
        { align: 'center' },
      );

      y += headH + 1;
      return { tbW1, tbW2, tbW3, tbW4 };
    };

    let tbCols = drawTbHead();
    const rowH = 6.2;

    tb.accounts.forEach((acc) => {
      if (y + rowH > maxY) {
        doc.addPage();
        drawCenteredStatementHeader('Trial Balance', ctx.asAtLabel);
        tbCols = drawTbHead();
      }
      doc.setDrawColor(...RULE_DARK);
      doc.setLineWidth(0.2);
      doc.rect(margin, y, contentWidth, rowH, 'S');
      doc.line(margin + tbCols.tbW1, y, margin + tbCols.tbW1, y + rowH);
      doc.line(
        margin + tbCols.tbW1 + tbCols.tbW2,
        y,
        margin + tbCols.tbW1 + tbCols.tbW2,
        y + rowH,
      );
      doc.line(
        margin + tbCols.tbW1 + tbCols.tbW2 + tbCols.tbW3,
        y,
        margin + tbCols.tbW1 + tbCols.tbW2 + tbCols.tbW3,
        y + rowH,
      );

      doc.setFont('times', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(...INK_BLACK);
      doc.text(clipText(acc.account, tbCols.tbW1 - 4), margin + 2.5, y + 4.3);
      doc.text(acc.accountType, margin + tbCols.tbW1 + 2.5, y + 4.3);
      doc.text(
        formatTakaCA(acc.debit),
        margin + tbCols.tbW1 + tbCols.tbW2 + tbCols.tbW3 - 2.5,
        y + 4.3,
        { align: 'right' },
      );
      doc.text(
        formatTakaCA(acc.credit),
        pageWidth - margin - 2.5,
        y + 4.3,
        { align: 'right' },
      );
      y += rowH;
    });

    // Total Row
    if (y + 8 > maxY) {
      doc.addPage();
      drawCenteredStatementHeader('Trial Balance', ctx.asAtLabel);
      tbCols = drawTbHead();
    }
    doc.setFont('times', 'bold');
    doc.setFontSize(9.5);
    doc.text('Trial Balance Total', margin + 2.5, y + 4.5);
    doc.text(
      formatTakaCA(tb.totalDebit),
      margin + tbCols.tbW1 + tbCols.tbW2 + tbCols.tbW3 - 2.5,
      y + 4.5,
      { align: 'right' },
    );
    doc.text(
      formatTakaCA(tb.totalCredit),
      pageWidth - margin - 2.5,
      y + 4.5,
      { align: 'right' },
    );
    const tbAmtStart = margin + tbCols.tbW1 + tbCols.tbW2;
    doc.line(tbAmtStart, y, pageWidth - margin, y);
    drawDoubleUnderline(tbAmtStart, y + 6.2, tbCols.tbW3 + tbCols.tbW4);
    y += 7;

    drawStatutoryFooter(false);
  }

  // 4. ACCOUNTING LEDGER (Same Statutory CA Format)
  if (sections.ledger) {
    const ledger = buildDoubleEntryLedger(ctx.currentTransactions);
    const totalDebit = ledger.reduce((sum, r) => sum + r.debit, 0);
    const totalCredit = ledger.reduce((sum, r) => sum + r.credit, 0);
    startStatementPage('Accounting Ledger', ctx.forPeriodLabel);

    const drawLedgerHead = () => {
      const lW1 = 20; // Date
      const lW2 = 22; // Ref
      const lW3 = 60; // Particulars
      const lW4 = 30; // Account
      const lW5 = 24; // Debit
      const lW6 = 24; // Credit
      const headH = 11;

      doc.setDrawColor(...RULE_DARK);
      doc.setLineWidth(0.28);
      doc.setFillColor(...HEADER_TINT);
      doc.rect(margin, y, contentWidth, headH, 'FD');

      let cx = margin + lW1;
      [lW2, lW3, lW4, lW5].forEach((w) => {
        doc.line(cx, y, cx, y + headH);
        cx += w;
      });
      doc.line(cx, y, cx, y + headH);

      doc.setFont('times', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(...INK_BLACK);
      doc.text('DATE', margin + lW1 / 2, y + 6.8, { align: 'center' });
      doc.text('REF.', margin + lW1 + lW2 / 2, y + 6.8, { align: 'center' });
      doc.text('PARTICULARS', margin + lW1 + lW2 + lW3 / 2, y + 6.8, {
        align: 'center',
      });
      doc.text('ACCOUNT', margin + lW1 + lW2 + lW3 + lW4 / 2, y + 6.8, {
        align: 'center',
      });
      doc.text('DEBIT (TAKA)', margin + lW1 + lW2 + lW3 + lW4 + lW5 / 2, y + 6.8, {
        align: 'center',
      });
      doc.text(
        'CREDIT (TAKA)',
        margin + lW1 + lW2 + lW3 + lW4 + lW5 + lW6 / 2,
        y + 6.8,
        { align: 'center' },
      );

      y += headH + 1;
      return { lW1, lW2, lW3, lW4, lW5, lW6 };
    };

    let lCols = drawLedgerHead();
    const rowH = 5.8;

    ledger.forEach((row) => {
      if (y + rowH > maxY) {
        doc.addPage();
        drawCenteredStatementHeader('Accounting Ledger', ctx.forPeriodLabel);
        lCols = drawLedgerHead();
      }
      doc.setDrawColor(...RULE_DARK);
      doc.setLineWidth(0.18);
      doc.rect(margin, y, contentWidth, rowH, 'S');
      let cx = margin + lCols.lW1;
      [lCols.lW2, lCols.lW3, lCols.lW4, lCols.lW5].forEach((w) => {
        doc.line(cx, y, cx, y + rowH);
        cx += w;
      });
      doc.line(cx, y, cx, y + rowH);

      doc.setFont('times', 'normal');
      doc.setFontSize(8.3);
      doc.setTextColor(...INK_BLACK);

      const dParts = row.date.split('-');
      const shortDotDate =
        dParts.length === 3
          ? `${dParts[2]}.${dParts[1]}.${dParts[0].slice(-2)}`
          : row.date;

      doc.text(shortDotDate, margin + 2, y + 4.1);
      doc.text(clipText(row.reference, lCols.lW2 - 3), margin + lCols.lW1 + 2, y + 4.1);
      doc.text(
        clipText(row.description, lCols.lW3 - 4),
        margin + lCols.lW1 + lCols.lW2 + 2,
        y + 4.1,
      );
      doc.text(
        clipText(row.account, lCols.lW4 - 3),
        margin + lCols.lW1 + lCols.lW2 + lCols.lW3 + 2,
        y + 4.1,
      );
      doc.text(
        formatTakaCA(row.debit),
        margin + lCols.lW1 + lCols.lW2 + lCols.lW3 + lCols.lW4 + lCols.lW5 - 2,
        y + 4.1,
        { align: 'right' },
      );
      doc.text(
        formatTakaCA(row.credit),
        pageWidth - margin - 2,
        y + 4.1,
        { align: 'right' },
      );
      y += rowH;
    });

    if (y + 8 > maxY) {
      doc.addPage();
      drawCenteredStatementHeader('Accounting Ledger', ctx.forPeriodLabel);
      lCols = drawLedgerHead();
    }
    doc.setFont('times', 'bold');
    doc.setFontSize(9);
    doc.text('Total Ledger Movement', margin + 2, y + 4.5);
    doc.text(
      formatTakaCA(totalDebit),
      margin + lCols.lW1 + lCols.lW2 + lCols.lW3 + lCols.lW4 + lCols.lW5 - 2,
      y + 4.5,
      { align: 'right' },
    );
    doc.text(
      formatTakaCA(totalCredit),
      pageWidth - margin - 2,
      y + 4.5,
      { align: 'right' },
    );
    const ledgerAmtStart = margin + lCols.lW1 + lCols.lW2 + lCols.lW3 + lCols.lW4;
    doc.line(ledgerAmtStart, y, pageWidth - margin, y);
    drawDoubleUnderline(ledgerAmtStart, y + 6.2, lCols.lW5 + lCols.lW6);
    y += 7;

    drawStatutoryFooter(false);
  }

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i += 1) {
    doc.setPage(i);
    doc.setFont('times', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(95, 95, 95);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - 8, {
      align: 'center',
    });
  }

  const slugify = (val: string) =>
    val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

  doc.save(`${slugify(resolvedBusiness)}-${slugify(period)}-ca-statements.pdf`);
}

export function downloadTransactionReceiptPdf(
  tx: Transaction,
  settings: WorkspaceSettings = DEFAULT_SETTINGS,
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a5' });
  const pageWidth = 148;
  const pageHeight = 210;
  const margin = 12;
  const contentWidth = pageWidth - margin * 2; // 124mm

  const resolvedBusiness = settings.businessName || 'Shonar Shop';
  const resolvedLocation = settings.location || 'Dhaka, Bangladesh';
  const issuedBy = settings.ownerName || 'Niloy';
  const isIncome = tx.transaction_type === 'income';
  const receiptTitle = isIncome
    ? tx.category === 'Services'
      ? 'SERVICE RECEIPT'
      : 'SALES & PAYMENT RECEIPT'
    : 'PAYMENT VOUCHER / RECEIPT';
  const receiptNo = tx.reference?.trim() || `RCP-${tx.id.slice(-6).toUpperCase()}`;

  const paidNow =
    typeof tx.paid_amount === 'number'
      ? tx.paid_amount
      : tx.status === 'pending'
        ? 0
        : tx.amount;
  const dueLeft =
    typeof tx.due_amount === 'number'
      ? tx.due_amount
      : Math.max(0, tx.amount - paidNow);

  const fmtTk = (n: number) =>
    `BDT ${Math.round(n).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

  // Top Xero-inspired navy header bar
  doc.setFillColor(0, 8, 86);
  doc.rect(0, 0, pageWidth, 28, 'F');

  doc.setFillColor(19, 181, 234);
  doc.rect(0, 28, pageWidth, 1.4, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(resolvedBusiness, margin, 12.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(197, 210, 235);
  doc.text(resolvedLocation, margin, 18);
  doc.text(`Issued by: ${issuedBy}`, margin, 22.8);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(80, 220, 170);
  doc.text(receiptTitle, pageWidth - margin, 12.5, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text(`Receipt No: ${receiptNo}`, pageWidth - margin, 18, { align: 'right' });
  doc.text(`Date: ${tx.transaction_date}`, pageWidth - margin, 22.8, { align: 'right' });

  // Meta Info Box
  let y = 37;
  doc.setDrawColor(214, 224, 233);
  doc.setFillColor(247, 250, 252);
  doc.roundedRect(margin, y, contentWidth, 24, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(94, 107, 130);
  doc.text(isIncome ? 'RECEIVED FROM' : 'PAID TO', margin + 4, y + 6);
  doc.text('CATEGORY', margin + 68, y + 6);
  doc.text('STATUS', margin + 100, y + 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(0, 8, 86);
  const partyText = tx.party?.trim() || 'Walk-in Customer / Party';
  doc.text(partyText.slice(0, 32), margin + 4, y + 12.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(tx.category, margin + 68, y + 12.5);

  const statusText =
    tx.status === 'received'
      ? 'Received'
      : tx.status === 'paid'
        ? 'Paid'
        : tx.status === 'partial'
          ? 'Half / Partial'
          : 'Pending';
  doc.text(statusText, margin + 100, y + 12.5);

  doc.setFontSize(8);
  doc.setTextColor(79, 93, 117);
  doc.text(
    `Type: ${isIncome ? 'Income / Sales & Service' : 'Expense / Payout'}`,
    margin + 4,
    y + 19.5,
  );

  // Line Item Table
  y += 32;
  doc.setFillColor(236, 242, 246);
  doc.setDrawColor(205, 216, 227);
  doc.rect(margin, y, contentWidth, 8, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(0, 8, 86);
  doc.text('DESCRIPTION / PARTICULARS', margin + 3, y + 5.3);
  doc.text('AMOUNT', pageWidth - margin - 3, y + 5.3, { align: 'right' });

  y += 8;
  const descLines = doc.splitTextToSize(
    tx.description + (tx.notes ? `\nNote: ${tx.notes}` : ''),
    contentWidth - 38,
  );
  const rowHeight = Math.max(14, descLines.length * 4.8 + 7);
  doc.setFillColor(255, 255, 255);
  doc.rect(margin, y, contentWidth, rowHeight, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(18, 18, 18);
  doc.text(descLines, margin + 3, y + 5.8);

  doc.setFont('helvetica', 'bold');
  doc.text(fmtTk(tx.amount), pageWidth - margin - 3, y + 6, { align: 'right' });

  // Payment Breakdown Summary Box
  y += rowHeight + 8;
  const summaryW = 66;
  const summaryX = pageWidth - margin - summaryW;

  doc.setDrawColor(214, 224, 233);
  doc.setFillColor(247, 250, 252);
  doc.roundedRect(summaryX, y, summaryW, 29, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(79, 93, 117);
  doc.text('Total Bill Amount', summaryX + 4, y + 6.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 8, 86);
  doc.text(fmtTk(tx.amount), pageWidth - margin - 4, y + 6.5, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(4, 120, 87);
  doc.text(isIncome ? 'Received Now' : 'Paid Now', summaryX + 4, y + 13.5);
  doc.setFont('helvetica', 'bold');
  doc.text(fmtTk(paidNow), pageWidth - margin - 4, y + 13.5, { align: 'right' });

  doc.setDrawColor(205, 216, 227);
  doc.line(summaryX + 3, y + 17.5, pageWidth - margin - 3, y + 17.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(dueLeft > 0 ? 180 : 0, dueLeft > 0 ? 83 : 8, dueLeft > 0 ? 9 : 86);
  doc.text(isIncome ? 'Due / Receivable' : 'Due / Payable', summaryX + 4, y + 24);
  doc.text(fmtTk(dueLeft), pageWidth - margin - 4, y + 24, { align: 'right' });

  // Signature & Footer
  const sigY = pageHeight - 28;
  doc.setDrawColor(180, 195, 210);
  doc.line(margin, sigY, margin + 42, sigY);
  doc.line(pageWidth - margin - 42, sigY, pageWidth - margin, sigY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(94, 107, 130);
  doc.text('Customer / Party Signature', margin, sigY + 4.5);
  doc.text(`Authorized (${issuedBy})`, pageWidth - margin, sigY + 4.5, {
    align: 'right',
  });

  doc.setFontSize(7.5);
  doc.setTextColor(124, 137, 160);
  doc.text(
    `Generated by ${resolvedBusiness} · ${formatOrdinalDate(new Date())}`,
    pageWidth / 2,
    pageHeight - 9,
    { align: 'center' },
  );

  const slugify = (val: string) =>
    val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

  const safeRef = slugify(receiptNo) || 'receipt';
  doc.save(`${slugify(resolvedBusiness)}-${safeRef}.pdf`);
}

