import { Award, BarChart3, Lock, Trophy, Users, Vote } from 'lucide-react';
import type { Candidate, VoteReceipt } from '../types/election';

interface ResultsDashboardProps {
  candidates: Candidate[];
  totalVotes: number;
  receipt: VoteReceipt | null;
  showLiveResultsToPublic: boolean;
  onGoToVote: () => void;
}

export function ResultsDashboard({
  candidates,
  totalVotes,
  receipt,
  showLiveResultsToPublic,
  onGoToVote,
}: ResultsDashboardProps) {
  const canViewResults = showLiveResultsToPublic || receipt !== null;

  if (!canViewResults) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-[#0B5D2E]/15 bg-white p-8 text-center shadow-sm sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8F5ED] text-[#0B5D2E]">
            <Lock className="h-8 w-8" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-extrabold text-[#063B1C]">
            Hasil Suara Sementara Disembunyikan
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#0D2115]/70">
            Panitia mengaktifkan mode netralitas sehingga hasil perolehan suara baru dapat dilihat setelah Anda menyalurkan hak suara.
          </p>
          <button
            type="button"
            onClick={onGoToVote}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0B5D2E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#063B1C]"
          >
            <Vote className="h-4 w-4 text-[#FACC15]" />
            Kembali ke Daftar Kandidat
          </button>
        </div>
      </section>
    );
  }

  const sorted = [...candidates].sort((a, b) => b.votes - a.votes || a.id - b.id);
  const topCandidate = totalVotes > 0 ? sorted[0] : null;
  const maxVotes = sorted[0]?.votes ?? 0;

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F5ED] px-3 py-1 text-xs font-bold tracking-wider text-[#0B5D2E] uppercase">
            <BarChart3 className="h-3.5 w-3.5" />
            Perhitungan Lokal (Frontend DB)
          </span>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-[#063B1C] sm:text-3xl">
            Rekapitulasi Perolehan Suara
          </h2>
          <p className="mt-1 text-sm text-[#0D2115]/70">
            Data perolehan suara tersimpan di penyimpanan lokal browser ini.
          </p>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#0B5D2E]/12 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0B5D2E]/75 uppercase">
            <Vote className="h-4 w-4 text-[#15803D]" />
            Total Suara Masuk
          </div>
          <p className="mt-2 font-display text-3xl font-extrabold text-[#063B1C]">
            {totalVotes}
          </p>
        </div>

        <div className="rounded-2xl border border-[#0B5D2E]/12 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0B5D2E]/75 uppercase">
            <Users className="h-4 w-4 text-[#15803D]" />
            Jumlah Kandidat
          </div>
          <p className="mt-2 font-display text-3xl font-extrabold text-[#063B1C]">
            {candidates.length} Calon
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAB308]/50 bg-gradient-to-br from-[#FEFCE8] to-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-800 uppercase">
            <Trophy className="h-4 w-4 text-[#EAB308]" />
            Perolehan Tertinggi
          </div>
          <p className="mt-2 font-display text-xl font-extrabold text-[#063B1C] sm:text-2xl">
            {topCandidate ? `${topCandidate.orderNumber}. ${topCandidate.name}` : 'Belum Ada Suara'}
          </p>
        </div>
      </div>

      {/* Horizontal Ranked Bars */}
      <div className="space-y-4 rounded-3xl border border-[#0B5D2E]/12 bg-white p-5 shadow-sm sm:p-7">
        {sorted.map((candidate, index) => {
          const percentage = totalVotes > 0 ? (candidate.votes / totalVotes) * 100 : 0;
          const isLeader = totalVotes > 0 && candidate.votes === maxVotes && maxVotes > 0;
          const isUserChoice = receipt?.candidateId === candidate.id;

          return (
            <div
              key={candidate.id}
              className={`rounded-2xl border p-4 transition ${
                isLeader
                  ? 'border-[#EAB308]/60 bg-[#FEFCE8]/50'
                  : 'border-[#0B5D2E]/10 bg-[#F6FAF7]/60'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold ${
                      isLeader
                        ? 'bg-[#EAB308] text-[#063B1C]'
                        : 'bg-[#0B5D2E]/10 text-[#0B5D2E]'
                    }`}
                  >
                    #{index + 1}
                  </span>

                  <img
                    src={candidate.photoUrl}
                    alt={candidate.name}
                    className="h-12 w-10 shrink-0 rounded-lg border border-[#0B5D2E]/15 bg-red-600 object-cover object-top"
                  />

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#0B5D2E] px-2 py-0.5 text-[11px] font-bold text-[#FACC15]">
                        No. {candidate.orderNumber}
                      </span>
                      <h3 className="font-display text-base font-bold text-[#063B1C] sm:text-lg">
                        {candidate.name}
                      </h3>
                      {isLeader && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#EAB308]/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                          <Award className="h-3 w-3" />
                          Unggul Sementara
                        </span>
                      )}
                      {isUserChoice && (
                        <span className="rounded-full bg-[#E8F5ED] px-2.5 py-0.5 text-[11px] font-bold text-[#0B5D2E]">
                          Pilihan Anda
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-display text-xl font-extrabold text-[#063B1C]">
                    {candidate.votes}
                  </span>
                  <span className="ml-1 text-xs font-semibold text-[#0D2115]/60">
                    suara ({percentage.toFixed(1)}%)
                  </span>
                </div>
              </div>

              <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#0B5D2E]/10">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isLeader
                      ? 'bg-gradient-to-r from-[#0B5D2E] via-[#15803D] to-[#EAB308]'
                      : 'bg-gradient-to-r from-[#0B5D2E] to-[#16A34A]'
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
