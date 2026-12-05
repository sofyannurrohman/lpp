import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Vote, X } from 'lucide-react';
import type { Candidate, VoterMetadata } from '../types/election';

interface VoteConfirmModalProps {
  candidate: Candidate | null;
  onCancel: () => void;
  onConfirm: (candidateId: number, meta?: VoterMetadata) => void;
}

export function VoteConfirmModal({ candidate, onCancel, onConfirm }: VoteConfirmModalProps) {
  const [voterName, setVoterName] = useState('');
  const [voterRt, setVoterRt] = useState('');

  useEffect(() => {
    setVoterName('');
    setVoterRt('');
  }, [candidate?.id]);

  useEffect(() => {
    if (!candidate) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [candidate, onCancel]);

  if (!candidate) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(candidate.id, { voterName, voterRt });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#063B1C]/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vote-confirm-title"
      onClick={onCancel}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#0B5D2E]/10 bg-[#063B1C] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <Vote className="h-5 w-5 text-[#FACC15]" />
            <h3 id="vote-confirm-title" className="font-display text-lg font-bold">
              Konfirmasi Pilihan Anda
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Batal"
            className="rounded-xl p-1.5 text-white/75 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="flex items-center gap-4 rounded-2xl border border-[#0B5D2E]/15 bg-[#F6FAF7] p-4">
            <img
              src={candidate.photoUrl}
              alt={candidate.name}
              className="h-24 w-18 shrink-0 rounded-xl border-2 border-[#EAB308] bg-red-600 object-cover object-top shadow-sm"
            />
            <div>
              <span className="inline-block rounded-lg bg-[#0B5D2E] px-2.5 py-0.5 text-xs font-bold text-[#FACC15]">
                NOMOR URUT {candidate.orderNumber}
              </span>
              <h4 className="mt-1.5 font-display text-xl font-extrabold text-[#063B1C]">
                {candidate.name}
              </h4>
              <p className="mt-0.5 text-xs text-[#0D2115]/70">{candidate.tagline}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="voter-name" className="block text-xs font-semibold text-[#063B1C]">
                Nama Pemilih <span className="font-normal text-slate-400">(Opsional)</span>
              </label>
              <input
                id="voter-name"
                type="text"
                value={voterName}
                onChange={(e) => setVoterName(e.target.value)}
                placeholder="Untuk bukti partisipasi"
                maxLength={60}
                className="mt-1 w-full rounded-xl border border-[#0B5D2E]/20 bg-white px-3 py-2 text-sm text-[#063B1C] outline-none focus:border-[#0B5D2E] focus:ring-2 focus:ring-[#0B5D2E]/15"
              />
            </div>

            <div>
              <label htmlFor="voter-rt" className="block text-xs font-semibold text-[#063B1C]">
                RT / Wilayah <span className="font-normal text-slate-400">(Opsional)</span>
              </label>
              <input
                id="voter-rt"
                type="text"
                value={voterRt}
                onChange={(e) => setVoterRt(e.target.value)}
                placeholder="Contoh: RT 02 Jengglong"
                maxLength={40}
                className="mt-1 w-full rounded-xl border border-[#0B5D2E]/20 bg-white px-3 py-2 text-sm text-[#063B1C] outline-none focus:border-[#0B5D2E] focus:ring-2 focus:ring-[#0B5D2E]/15"
              />
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300/60 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>
              Suara akan disimpan secara lokal di browser ini dan <strong>tidak dapat diubah</strong> setelah dikonfirmasi (1 browser = 1 kali memilih).
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#0B5D2E]/10 bg-[#F6FAF7] px-6 py-4">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[#0B5D2E]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#063B1C] transition hover:bg-slate-50"
          >
            Periksa Kembali
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B5D2E] px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-[#063B1C]"
          >
            <CheckCircle2 className="h-4 w-4 text-[#FACC15]" />
            Sah! Kirim Pilihan Saya
          </button>
        </div>
      </form>
    </div>
  );
}
