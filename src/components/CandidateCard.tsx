import { CheckCircle2, Eye, Lock, Vote } from 'lucide-react';
import type { Candidate } from '../types/election';

interface CandidateCardProps {
  candidate: Candidate;
  hasVoted: boolean;
  isSelectedByUser: boolean;
  onInspect: (candidate: Candidate) => void;
  onVoteClick: (candidate: Candidate) => void;
}

export function CandidateCard({
  candidate,
  hasVoted,
  isSelectedByUser,
  onInspect,
  onVoteClick,
}: CandidateCardProps) {
  return (
    <article
      className={`kt-card-shadow kt-card-shadow-hover group relative flex flex-col overflow-hidden rounded-3xl border bg-white transition-all duration-300 ${
        isSelectedByUser
          ? 'border-[#15803D] ring-2 ring-[#EAB308]'
          : 'border-[#0B5D2E]/12 hover:-translate-y-1 hover:border-[#0B5D2E]/30'
      }`}
    >
      {/* Top Emerald-Gold Accent Ribbon */}
      <div className="h-2 w-full bg-gradient-to-r from-[#063B1C] via-[#0B5D2E] to-[#EAB308]" />

      {/* Header with Order Number Badge */}
      <div className="flex items-center justify-between px-5 pt-4">
        <div className="inline-flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B5D2E] to-[#063B1C] font-display text-lg font-extrabold text-[#FACC15] shadow-sm ring-2 ring-[#EAB308]/50">
            {candidate.orderNumber}
          </span>
          <span className="text-xs font-bold tracking-wider text-[#0B5D2E]/70 uppercase">
            Calon Ketua
          </span>
        </div>

        {isSelectedByUser && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F5ED] px-2.5 py-1 text-xs font-bold text-[#0B5D2E]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" />
            Pilihan Anda
          </span>
        )}
      </div>

      {/* Original Red-Background Portrait in Modern Frame */}
      <div className="px-5 pt-3">
        <button
          type="button"
          onClick={() => onInspect(candidate)}
          className="relative block w-full overflow-hidden rounded-2xl border-2 border-[#0B5D2E]/10 bg-red-600 shadow-inner transition group-hover:border-[#EAB308]/80"
          aria-label={`Lihat detail ${candidate.name}`}
        >
          <div className="aspect-[3/4] w-full overflow-hidden">
            <img
              src={candidate.photoUrl}
              alt={`Foto ${candidate.name} - Calon Ketua No. ${candidate.orderNumber}`}
              className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
              loading="lazy"
            />
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/35 to-transparent opacity-0 transition group-hover:opacity-100" />
        </button>
      </div>

      {/* Name, Tagline, and Actions */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="inline-block rounded-xl bg-gradient-to-r from-[#FACC15] to-[#EAB308] px-3.5 py-1 shadow-sm">
            <h3 className="font-display text-lg font-extrabold text-[#063B1C]">
              {candidate.name}
            </h3>
          </div>
          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[#0D2115]/75">
            {candidate.tagline}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onInspect(candidate)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#0B5D2E]/20 bg-[#F6FAF7] px-3 py-2.5 text-sm font-semibold text-[#0B5D2E] transition hover:border-[#0B5D2E]/40 hover:bg-[#E8F5ED]"
          >
            <Eye className="h-4 w-4" />
            Visi & Misi
          </button>

          {hasVoted ? (
            <button
              type="button"
              disabled
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                isSelectedByUser
                  ? 'bg-[#15803D] text-white'
                  : 'cursor-not-allowed bg-slate-100 text-slate-400'
              }`}
            >
              {isSelectedByUser ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Terpilih
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Terkunci
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onVoteClick(candidate)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B5D2E] px-3 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#063B1C]"
            >
              <Vote className="h-4 w-4 text-[#FACC15]" />
              Pilih
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
