import type { ReactNode } from 'react';
import type { WorkspaceSettings } from '../types/finance';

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
  return `${day}${suffix} ${month}, ${date.getFullYear()}`;
}

export function StatutorySheet({
  settings,
  statementTitle,
  dateSubtitle,
  includeAnnexedNote = true,
  children,
}: {
  settings: WorkspaceSettings;
  statementTitle: string;
  dateSubtitle: string;
  includeAnnexedNote?: boolean;
  children: ReactNode;
}) {
  const firmName = settings.auditFirmName || 'Nirapod Chartered Advisory';
  const firmTitle = settings.auditFirmTitle || 'Chartered Accountants';
  const businessName = settings.businessName || 'Shonar Shop';
  const location = settings.location || 'Dhaka, Bangladesh';
  const placeName = location.split(',')[0]?.trim() || location;
  const signatoryName = settings.signatoryName || settings.ownerName;
  const signatoryDesignation =
    settings.signatoryDesignation || settings.ownerRole || 'Partner';
  const enrollmentNo = settings.enrollmentNo || '2300';
  const firmRegNo = settings.firmRegNo || 'Caf-001-239';

  return (
    <div className="rounded-lg border border-[#cdd8e3] bg-[#e1eaf1]/70 p-2 sm:p-5">
      <section
        className="mx-auto border border-[#b9c7d4] bg-white px-5 py-7 text-[#121212] shadow-[0_8px_28px_rgba(0,8,86,0.07)] sm:px-10 sm:py-9"
        style={{ fontFamily: 'Georgia, "Times New Roman", Times, serif' }}
      >
        {/* Top-right CA Firm Header */}
        <div className="flex justify-end">
          <div className="text-right text-[12.5px] leading-snug text-[#1a1a1a]">
            <p>{firmName}</p>
            <p>{firmTitle}</p>
          </div>
        </div>

        {/* Centered Statutory Title Block */}
        <div className="mt-4 text-center">
          <h3 className="text-[16px] font-bold text-[#111111]">
            {businessName}
          </h3>
          <p className="mt-0.5 text-[13.5px] font-bold text-[#111111]">
            {location}
          </p>
          <p className="mt-0.5 text-[14px] font-bold text-[#111111]">
            {statementTitle}
          </p>
          <p className="mt-0.5 text-[13px] font-bold text-[#111111]">
            {dateSubtitle}
          </p>
        </div>

        {/* Statement Table Body */}
        <div className="mt-6 overflow-x-auto">{children}</div>

        {/* Statutory Signatory Block */}
        <div className="mt-7 text-[12.5px] text-[#111111]">
          {includeAnnexedNote && (
            <p className="text-center">
              The annexed notes form an integral part of these financial statements
            </p>
          )}

          <div className="mt-10 grid grid-cols-2 gap-6 text-center font-bold sm:px-8">
            <p>Director/Chairman</p>
            <p>Managing Director</p>
          </div>

          <p className="mt-2.5 text-center">
            Signed in terms of our separate report of even date.
          </p>

          <div className="mt-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="space-y-1 font-bold">
              <p>Place: {placeName}</p>
              <p>Date: {formatOrdinalDate()}</p>
            </div>

            <div className="flex items-end gap-4 sm:justify-end">
              <span className="font-bold">DVC-</span>
              <div className="min-w-[230px] border-t border-[#1f1f1f] pt-1.5 text-center font-bold leading-snug">
                <p>{signatoryName}</p>
                <p>{signatoryDesignation}</p>
                <p>Enrollment: {enrollmentNo}</p>
                <p>Firm Reg. No. {firmRegNo}</p>
                <p>{firmName}</p>
                <p>{firmTitle}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
