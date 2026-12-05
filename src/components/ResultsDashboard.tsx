import { Award, BarChart3, Trophy, Users, Vote } from 'lucide-react';
import type { Candidate } from '../types/election';

interface ResultsDashboardProps {
  candidates: Candidate[];
  totalVotes: number;
}

export function ResultsDashboard({ candidates, totalVotes }: ResultsDashboardProps) {
  const sorted = [...candidates].sort((a, b) => b.votes - a.votes || a.id - b.id);
  const topCandidate = totalVotes > 0 ? sorted[0] : null;
  const maxVotes = sorted[0]?.votes ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#E8F5ED] px-3 py-1 text-xs font-bold tracking-wider text-[#0B5D2E] uppercase">
          <BarChart3 className="h-3.5 w-3.5" />
          Rekapitulasi Khusus Admin
        </span>
        <h3 className="mt-1 font-display text-xl font-extrabold text-[#063B1C] sm:text-2xl">
          Perolehan Suara Sementara
        </h3>
        <p className="text-xs text-[#0D2115]/70 sm:text-sm">
          Halaman ini hanya dapat diakses oleh panitia setelah membuka PIN Panel Panitia.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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

      <div className="space-y-4 rounded-3xl border border-[#0B5D2E]/12 bg-white p-5 shadow-xs sm:p-6">
        {sorted.map((candidate, index) => {
          const percentage = totalVotes > 0 ? (candidate.votes / totalVotes) * 100 : 0;
          const isLeader = totalVotes > 0 && candidate.votes === maxVotes && maxVotes > 0;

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

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#0B5D2E] px-2 py-0.5 text-[11px] font-bold text-[#FACC15]">
                      No. {candidate.orderNumber}
                    </span>
                    <h4 className="font-display text-base font-bold text-[#063B1C] sm:text-lg">
                      {candidate.name}
                    </h4>
                    {isLeader && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EAB308]/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                        <Award className="h-3 w-3" />
                        Unggul Sementara
                      </span>
                    )}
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
    </div>
  );
}
