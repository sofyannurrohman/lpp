import type { Candidate, VoteReceipt } from '../types/election';
import { CandidateCard } from './CandidateCard';
import { VoteReceiptBanner } from './VoteReceiptBanner';

interface CandidateGridProps {
  candidates: Candidate[];
  receipt: VoteReceipt | null;
  onInspect: (candidate: Candidate) => void;
  onVoteClick: (candidate: Candidate) => void;
  onViewResults: () => void;
}

export function CandidateGrid({
  candidates,
  receipt,
  onInspect,
  onVoteClick,
  onViewResults,
}: CandidateGridProps) {
  const chosenCandidate = receipt
    ? candidates.find((c) => c.id === receipt.candidateId)
    : undefined;

  return (
    <section id="kandidat-section" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      {receipt && (
        <VoteReceiptBanner
          receipt={receipt}
          candidate={chosenCandidate}
          onViewResults={onViewResults}
        />
      )}

      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-block rounded-full bg-[#E8F5ED] px-3 py-1 text-xs font-bold tracking-wider text-[#0B5D2E] uppercase">
            Daftar Calon Resmi
          </span>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-[#063B1C] sm:text-3xl">
            Calon Kandidat Ketua LPP Kuncup Melati
          </h2>
          <p className="mt-1 text-sm text-[#0D2115]/70 sm:text-base">
            Pelajari visi, misi, dan program kerja masing-masing kandidat sebelum menentukan pilihan Anda.
          </p>
        </div>

        <p className="text-xs font-medium text-[#0B5D2E]/80 sm:text-right">
          {receipt
            ? 'Hak suara pada browser ini telah digunakan.'
            : 'Pilih 1 kandidat terbaik • 1 browser = 1 suara'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {candidates.map((candidate) => (
          <CandidateCard
            key={candidate.id}
            candidate={candidate}
            hasVoted={receipt !== null}
            isSelectedByUser={receipt?.candidateId === candidate.id}
            onInspect={onInspect}
            onVoteClick={onVoteClick}
          />
        ))}
      </div>
    </section>
  );
}
