import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, KeyRound, Mail, User, Vote, X } from 'lucide-react';
import { validateEmailFormat } from '../store/useElectionStore';
import type { Candidate, VoteReceipt, VoterMetadata } from '../types/election';

interface VoteConfirmModalProps {
  candidate: Candidate | null;
  deviceToken: string;
  onCancel: () => void;
  onConfirm: (candidateId: number, meta: VoterMetadata) => Promise<{ receipt: VoteReceipt | null; error?: string }>;
}

export function VoteConfirmModal({
  candidate,
  deviceToken,
  onCancel,
  onConfirm,
}: VoteConfirmModalProps) {
  const [voterName, setVoterName] = useState('');
  const [voterEmail, setVoterEmail] = useState('');
  const [voterRt, setVoterRt] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setVoterName('');
    setVoterEmail('');
    setVoterRt('');
    setErrorMsg('');
    setIsSubmitting(false);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanedName = voterName.trim();
    const cleanedEmail = voterEmail.trim();

    if (cleanedName.length < 2) {
      setErrorMsg('Nama lengkap wajib diisi (minimal 2 karakter).');
      return;
    }

    if (!validateEmailFormat(cleanedEmail)) {
      setErrorMsg('Masukkan alamat email yang valid (contoh: nama@gmail.com).');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const outcome = await onConfirm(candidate.id, {
        voterName: cleanedName,
        voterEmail: cleanedEmail,
        voterRt,
      });

      if (outcome.error) {
        setErrorMsg(outcome.error);
        setIsSubmitting(false);
      }
    } catch {
      setErrorMsg('Suara belum terkirim. Silakan coba lagi.');
      setIsSubmitting(false);
    }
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
        noValidate
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#0B5D2E]/10 bg-[#063B1C] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <Vote className="h-5 w-5 text-[#FACC15]" />
            <h3 id="vote-confirm-title" className="font-display text-lg font-bold">
              Konfirmasi Pilihan & Identitas Pemilih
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

        <div className="space-y-4 p-6">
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

          <div className="flex items-center justify-between rounded-xl border border-[#0B5D2E]/15 bg-[#E8F5ED]/60 px-3.5 py-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#063B1C]">
              <KeyRound className="h-3.5 w-3.5 text-[#0B5D2E]" />
              Token Unik Perangkat
            </span>
            <code className="rounded-md bg-white px-2 py-0.5 font-mono font-bold text-[#0B5D2E] ring-1 ring-[#0B5D2E]/15">
              {deviceToken}
            </code>
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="voter-name" className="block text-xs font-semibold text-[#063B1C]">
                Nama Lengkap <span className="text-red-600">*</span>
              </label>
              <div className="relative mt-1">
                <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#0B5D2E]/55" />
                <input
                  id="voter-name"
                  type="text"
                  required
                  value={voterName}
                  onChange={(e) => {
                    setVoterName(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Masukkan nama lengkap Anda"
                  maxLength={60}
                  className="w-full rounded-xl border border-[#0B5D2E]/20 bg-white py-2.5 pr-3 pl-9 text-sm text-[#063B1C] outline-none focus:border-[#0B5D2E] focus:ring-2 focus:ring-[#0B5D2E]/15"
                />
              </div>
            </div>

            <div>
              <label htmlFor="voter-email" className="block text-xs font-semibold text-[#063B1C]">
                Alamat Email Aktif <span className="text-red-600">*</span>
              </label>
              <div className="relative mt-1">
                <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#0B5D2E]/55" />
                <input
                  id="voter-email"
                  type="email"
                  required
                  value={voterEmail}
                  onChange={(e) => {
                    setVoterEmail(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="contoh: warga@gmail.com"
                  maxLength={90}
                  className="w-full rounded-xl border border-[#0B5D2E]/20 bg-white py-2.5 pr-3 pl-9 text-sm text-[#063B1C] outline-none focus:border-[#0B5D2E] focus:ring-2 focus:ring-[#0B5D2E]/15"
                />
              </div>
              <p className="mt-1 text-[11px] text-[#0D2115]/60">
                1 alamat email &amp; 1 token perangkat hanya berlaku untuk 1 kali memilih.
              </p>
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

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300/60 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>
              Suara akan dikunci ke email dan token perangkat ini dan <strong>tidak dapat diubah atau diulang</strong> setelah dikonfirmasi.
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
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B5D2E] px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-[#063B1C] disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4 text-[#FACC15]" />
            Sah! Kirim Pilihan Saya
          </button>
        </div>
      </form>
    </div>
  );
}
