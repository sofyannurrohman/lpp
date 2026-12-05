import { useEffect } from 'react';
import { Award, CheckCircle2, Compass, ListChecks, Lock, Vote, X } from 'lucide-react';
import type { Candidate } from '../types/election';

interface CandidateDetailModalProps {
  candidate: Candidate | null;
  hasVoted: boolean;
  isSelectedByUser: boolean;
  onClose: () => void;
  onVoteClick: (candidate: Candidate) => void;
}

export function CandidateDetailModal({
  candidate,
  hasVoted,
  isSelectedByUser,
  onClose,
  onVoteClick,
}: CandidateDetailModalProps) {
  useEffect(() => {
    if (!candidate) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [candidate, onClose]);

  if (!candidate) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#063B1C]/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="candidate-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#0B5D2E]/10 bg-white/95 px-6 py-4 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B5D2E] font-display text-base font-extrabold text-[#FACC15]">
              {candidate.orderNumber}
            </span>
            <div>
              <p className="text-[11px] font-bold tracking-wider text-[#0B5D2E]/70 uppercase">
                Profil & Gagasan Kandidat
              </p>
              <h3 id="candidate-modal-title" className="font-display text-lg font-extrabold text-[#063B1C]">
                {candidate.name}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup profil kandidat"
            className="rounded-xl p-2 text-[#063B1C]/60 transition hover:bg-[#F0F7F2] hover:text-[#063B1C]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="overflow-hidden rounded-2xl border-2 border-[#EAB308]/60 bg-red-600 shadow-md">
              <img
                src={candidate.photoUrl}
                alt={candidate.name}
                className="aspect-[3/4] w-full object-cover object-top"
              />
            </div>
            <div className="mt-3 rounded-2xl bg-[#F6FAF7] p-3.5 text-center ring-1 ring-[#0B5D2E]/10">
              <p className="text-xs font-semibold text-[#0B5D2E]">Slogan Kandidat</p>
              <p className="mt-1 text-sm font-medium italic text-[#063B1C]">
                &ldquo;{candidate.tagline}&rdquo;
              </p>
            </div>
          </div>

          <div className="space-y-5 md:col-span-7">
            <div className="rounded-2xl border border-[#0B5D2E]/12 bg-[#F6FAF7] p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0B5D2E]">
                <Compass className="h-4 w-4 text-[#EAB308]" />
                VISI
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#0D2115]/85">
                {candidate.vision}
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#0B5D2E]">
                <ListChecks className="h-4 w-4 text-[#EAB308]" />
                MISI
              </div>
              <ul className="mt-2.5 space-y-2">
                {candidate.missions.map((mission, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#0D2115]/85">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E8F5ED] text-xs font-bold text-[#0B5D2E]">
                      {idx + 1}
                    </span>
                    <span>{mission}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#0B5D2E]">
                <Award className="h-4 w-4 text-[#EAB308]" />
                PROGRAM UNGGULAN
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {candidate.programs.map((program, idx) => (
                  <span
                    key={idx}
                    className="rounded-xl border border-[#0B5D2E]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#063B1C] shadow-xs"
                  >
                    {program}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-3 border-t border-[#0B5D2E]/10 bg-[#F6FAF7] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#0B5D2E]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#063B1C] transition hover:bg-slate-50"
          >
            Tutup
          </button>

          {hasVoted ? (
            <span
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold ${
                isSelectedByUser
                  ? 'bg-[#15803D] text-white'
                  : 'bg-slate-200 text-slate-500'
              }`}
            >
              {isSelectedByUser ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Kandidat Pilihan Anda
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Hak Suara Sudah Digunakan
                </>
              )}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                onVoteClick(candidate);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B5D2E] px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-[#063B1C]"
            >
              <Vote className="h-4 w-4 text-[#FACC15]" />
              Pilih No. {candidate.orderNumber} — {candidate.name}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
