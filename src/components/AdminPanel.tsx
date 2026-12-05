import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileJson,
  KeyRound,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { formatResultsCsv } from '../store/useElectionStore';
import type { Candidate, CandidateEditableFields, ElectionState } from '../types/election';

interface AdminPanelProps {
  state: ElectionState;
  onUpdateCandidate: (id: number, updates: CandidateEditableFields) => void;
  onTogglePublicResults: () => void;
  onUpdatePin: (newPin: string) => boolean;
  onResetVotesOnly: () => void;
  onResetAllToSeed: () => void;
}

function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function AdminPanel({
  state,
  onUpdateCandidate,
  onTogglePublicResults,
  onUpdatePin,
  onResetVotesOnly,
  onResetAllToSeed,
}: AdminPanelProps) {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [selectedId, setSelectedId] = useState<number>(state.candidates[0]?.id ?? 1);
  const selectedCandidate: Candidate | undefined = state.candidates.find((c) => c.id === selectedId);

  const [tagline, setTagline] = useState('');
  const [vision, setVision] = useState('');
  const [missionsText, setMissionsText] = useState('');
  const [programsText, setProgramsText] = useState('');
  const [saveFeedback, setSaveFeedback] = useState('');

  const [newPin, setNewPin] = useState('');
  const [pinFeedback, setPinFeedback] = useState('');

  useEffect(() => {
    if (!selectedCandidate) return;
    setTagline(selectedCandidate.tagline);
    setVision(selectedCandidate.vision);
    setMissionsText(selectedCandidate.missions.join('\n'));
    setProgramsText(selectedCandidate.programs.join('\n'));
  }, [selectedId, selectedCandidate]);

  const handleSelectCandidate = (id: number) => {
    setSelectedId(id);
    setSaveFeedback('');
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === state.adminPin) {
      setIsUnlocked(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('PIN salah. Default awal untuk panitia adalah 2027.');
    }
  };

  const handleSaveCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCandidate) return;
    onUpdateCandidate(selectedCandidate.id, {
      tagline,
      vision,
      missions: missionsText.split('\n').map((s) => s.trim()).filter(Boolean),
      programs: programsText.split('\n').map((s) => s.trim()).filter(Boolean),
    });
    setSaveFeedback(`Data ${selectedCandidate.name} berhasil disimpan ke browser.`);
  };

  const handleExportCsv = () => {
    const csv = formatResultsCsv(state.candidates);
    downloadTextFile('rekap-suara-kuncup-melati.csv', csv, 'text/csv;charset=utf-8;');
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(state.candidates, null, 2);
    downloadTextFile('kandidat-kuncup-melati-seed.json', payload, 'application/json');
  };

  const handleChangePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdatePin(newPin)) {
      setPinFeedback('PIN Panitia berhasil diperbarui.');
      setNewPin('');
    } else {
      setPinFeedback('PIN minimal 4 karakter.');
    }
  };

  if (!isUnlocked) {
    return (
      <section className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <form
          onSubmit={handleUnlock}
          className="rounded-3xl border border-[#0B5D2E]/15 bg-white p-7 text-center shadow-sm"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F5ED] text-[#0B5D2E]">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-extrabold text-[#063B1C]">
            Panel Panitia Pemilihan
          </h2>
          <p className="mt-1.5 text-sm text-[#0D2115]/70">
            Masukkan PIN lokal untuk mengedit Visi & Misi kandidat, ekspor rekap, atau reset simulasi.
          </p>
          <p className="mt-2 inline-block rounded-lg bg-[#FEFCE8] px-3 py-1 text-xs font-semibold text-amber-900 ring-1 ring-amber-300/60">
            PIN default awal: <code className="font-bold">2027</code>
          </p>

          <div className="mt-5 text-left">
            <label htmlFor="admin-pin-input" className="block text-xs font-semibold text-[#063B1C]">
              PIN Panitia
            </label>
            <input
              id="admin-pin-input"
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Masukkan PIN (contoh: 2027)"
              className="mt-1 w-full rounded-xl border border-[#0B5D2E]/20 px-4 py-2.5 text-sm outline-none focus:border-[#0B5D2E] focus:ring-2 focus:ring-[#0B5D2E]/15"
            />
            {pinError && <p className="mt-1.5 text-xs font-medium text-red-600">{pinError}</p>}
          </div>

          <button
            type="submit"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B5D2E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#063B1C]"
          >
            <KeyRound className="h-4 w-4 text-[#FACC15]" />
            Buka Panel Panitia
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F5ED] px-3 py-1 text-xs font-bold tracking-wider text-[#0B5D2E] uppercase">
            <ShieldCheck className="h-3.5 w-3.5" />
            Mode Panitia Aktif
          </span>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-[#063B1C] sm:text-3xl">
            Pengaturan & Editor Kandidat
          </h2>
          <p className="mt-1 text-sm text-[#0D2115]/70">
            Perubahan disimpan di <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">localStorage</code> browser ini. Gunakan Ekspor JSON jika ingin menyalin teks final ke source code.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsUnlocked(false)}
          className="rounded-xl border border-[#0B5D2E]/20 bg-white px-4 py-2 text-sm font-semibold text-[#063B1C] transition hover:bg-slate-50"
        >
          Kunci Panel
        </button>
      </div>

      {/* Controls & Export Strip */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#0B5D2E]/12 bg-white p-5">
          <h3 className="font-display text-base font-bold text-[#063B1C]">Visibilitas Hasil Publik</h3>
          <p className="mt-1 text-xs text-[#0D2115]/70">
            Atur apakah pengunjung yang belum memilih bisa langsung melihat tab Hasil Suara.
          </p>
          <button
            type="button"
            onClick={onTogglePublicResults}
            className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
              state.showLiveResultsToPublic
                ? 'bg-[#E8F5ED] text-[#0B5D2E] ring-1 ring-[#0B5D2E]/25'
                : 'bg-amber-50 text-amber-900 ring-1 ring-amber-300'
            }`}
          >
            {state.showLiveResultsToPublic ? (
              <>
                <Eye className="h-4 w-4" />
                Terbuka Untuk Publik
              </>
            ) : (
              <>
                <EyeOff className="h-4 w-4" />
                Hanya Setelah Memilih
              </>
            )}
          </button>
        </div>

        <div className="rounded-2xl border border-[#0B5D2E]/12 bg-white p-5">
          <h3 className="font-display text-base font-bold text-[#063B1C]">Ekspor Data & Cadangan</h3>
          <p className="mt-1 text-xs text-[#0D2115]/70">
            Unduh rekap perolehan suara (.csv) atau konfigurasi Visi & Misi kandidat (.json).
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B5D2E] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#063B1C]"
            >
              <Download className="h-3.5 w-3.5 text-[#FACC15]" />
              Rekap CSV
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#0B5D2E]/20 bg-[#F6FAF7] px-3 py-2.5 text-xs font-bold text-[#0B5D2E] transition hover:bg-[#E8F5ED]"
            >
              <FileJson className="h-3.5 w-3.5" />
              Config JSON
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-[#0B5D2E]/12 bg-white p-5">
          <h3 className="font-display text-base font-bold text-[#063B1C]">Reset Simulasi Browser</h3>
          <p className="mt-1 text-xs text-[#0D2115]/70">
            Bersihkan suara & bukti pilihan pada browser ini untuk pengujian ulang.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onResetVotesOnly}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-xs font-bold text-amber-900 transition hover:bg-amber-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Suara
            </button>
            <button
              type="button"
              onClick={onResetAllToSeed}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Reset Default
            </button>
          </div>
        </div>
      </div>

      {/* Candidate Editor */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-4">
          <p className="text-xs font-bold tracking-wider text-[#0B5D2E] uppercase">
            Pilih Kandidat untuk Diedit
          </p>
          {state.candidates.map((cand) => {
            const active = cand.id === selectedId;
            return (
              <button
                key={cand.id}
                type="button"
                onClick={() => handleSelectCandidate(cand.id)}
                className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${
                  active
                    ? 'border-[#0B5D2E] bg-[#E8F5ED] shadow-xs'
                    : 'border-[#0B5D2E]/10 bg-white hover:bg-[#F6FAF7]'
                }`}
              >
                <img
                  src={cand.photoUrl}
                  alt={cand.name}
                  className="h-12 w-10 shrink-0 rounded-lg bg-red-600 object-cover object-top"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-bold text-[#0B5D2E]">
                    No. {cand.orderNumber}
                  </span>
                  <p className="truncate font-display text-sm font-bold text-[#063B1C]">
                    {cand.name}
                  </p>
                </div>
              </button>
            );
          })}

          <form
            onSubmit={handleChangePin}
            className="mt-4 rounded-2xl border border-[#0B5D2E]/12 bg-white p-4"
          >
            <label htmlFor="new-pin" className="block text-xs font-bold text-[#063B1C]">
              Ubah PIN Panitia Lokal
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id="new-pin"
                type="text"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="Min. 4 karakter"
                className="w-full rounded-xl border border-[#0B5D2E]/20 px-3 py-2 text-xs outline-none focus:border-[#0B5D2E]"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-[#0B5D2E] px-3 py-2 text-xs font-bold text-white hover:bg-[#063B1C]"
              >
                Simpan
              </button>
            </div>
            {pinFeedback && <p className="mt-1.5 text-xs text-[#0B5D2E]">{pinFeedback}</p>}
          </form>
        </div>

        <form
          onSubmit={handleSaveCandidate}
          className="space-y-4 rounded-3xl border border-[#0B5D2E]/12 bg-white p-6 shadow-xs lg:col-span-8"
        >
          {selectedCandidate && (
            <>
              <div className="flex items-center gap-3 border-b border-[#0B5D2E]/10 pb-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B5D2E] font-display text-base font-extrabold text-[#FACC15]">
                  {selectedCandidate.orderNumber}
                </span>
                <div>
                  <h3 className="font-display text-xl font-extrabold text-[#063B1C]">
                    Edit Data {selectedCandidate.name}
                  </h3>
                  <p className="text-xs text-[#0D2115]/65">
                    Pisahkan setiap poin Misi dan Program Unggulan dengan baris baru (Enter).
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor="edit-tagline" className="block text-xs font-bold text-[#063B1C]">
                  Tagline / Slogan Singkat
                </label>
                <input
                  id="edit-tagline"
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#0B5D2E]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B5D2E] focus:ring-2 focus:ring-[#0B5D2E]/15"
                />
              </div>

              <div>
                <label htmlFor="edit-vision" className="block text-xs font-bold text-[#063B1C]">
                  Visi Kandidat
                </label>
                <textarea
                  id="edit-vision"
                  rows={3}
                  value={vision}
                  onChange={(e) => setVision(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#0B5D2E]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B5D2E] focus:ring-2 focus:ring-[#0B5D2E]/15"
                />
              </div>

              <div>
                <label htmlFor="edit-missions" className="block text-xs font-bold text-[#063B1C]">
                  Misi (1 baris = 1 poin)
                </label>
                <textarea
                  id="edit-missions"
                  rows={4}
                  value={missionsText}
                  onChange={(e) => setMissionsText(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#0B5D2E]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B5D2E] focus:ring-2 focus:ring-[#0B5D2E]/15"
                />
              </div>

              <div>
                <label htmlFor="edit-programs" className="block text-xs font-bold text-[#063B1C]">
                  Program Unggulan (1 baris = 1 program)
                </label>
                <textarea
                  id="edit-programs"
                  rows={3}
                  value={programsText}
                  onChange={(e) => setProgramsText(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#0B5D2E]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B5D2E] focus:ring-2 focus:ring-[#0B5D2E]/15"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                {saveFeedback ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                    <CheckCircle2 className="h-4 w-4" />
                    {saveFeedback}
                  </span>
                ) : (
                  <span />
                )}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0B5D2E] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#063B1C]"
                >
                  <Save className="h-4 w-4 text-[#FACC15]" />
                  Simpan Perubahan
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </section>
  );
}
