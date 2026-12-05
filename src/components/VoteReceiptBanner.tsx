import { BarChart3, CheckCircle2, ReceiptText } from 'lucide-react';
import type { Candidate, VoteReceipt } from '../types/election';

interface VoteReceiptBannerProps {
  receipt: VoteReceipt;
  candidate?: Candidate;
  onViewResults: () => void;
}

export function VoteReceiptBanner({ receipt, candidate, onViewResults }: VoteReceiptBannerProps) {
  const formattedTime = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(receipt.votedAt));

  return (
    <div className="mb-8 overflow-hidden rounded-3xl border-2 border-[#15803D]/30 bg-gradient-to-br from-[#E8F5ED] via-white to-[#FEFCE8] p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          {candidate ? (
            <img
              src={candidate.photoUrl}
              alt={candidate.name}
              className="h-20 w-16 shrink-0 rounded-xl border-2 border-[#EAB308] object-cover object-top shadow-sm"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#0B5D2E] text-white">
              <CheckCircle2 className="h-8 w-8" />
            </div>
          )}

          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0B5D2E] px-3 py-1 text-xs font-bold text-white">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#FACC15]" />
              Suara Anda Telah Tersimpan
            </div>
            <h3 className="mt-2 font-display text-lg font-bold text-[#063B1C] sm:text-xl">
              Pilihan: No. {receipt.candidateOrderNumber} — {receipt.candidateName}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#063B1C]/75 sm:text-sm">
              <span className="inline-flex items-center gap-1 font-semibold text-[#0B5D2E]">
                <ReceiptText className="h-3.5 w-3.5" />
                Kode Bukti: {receipt.receiptCode}
              </span>
              <span>Waktu: {formattedTime}</span>
              {receipt.voterName && <span>Pemilih: {receipt.voterName}</span>}
              {receipt.voterRt && <span>Wilayah: {receipt.voterRt}</span>}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onViewResults}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0B5D2E] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#063B1C]"
        >
          <BarChart3 className="h-4 w-4 text-[#FACC15]" />
          Lihat Hasil Suara
        </button>
      </div>
    </div>
  );
}
