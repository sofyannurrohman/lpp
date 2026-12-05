import { ArrowDown, CheckCircle2, FileDown, KeyRound, ShieldCheck, Sparkles, Vote } from 'lucide-react';
import { ORGANIZATION_INFO } from '../data/seedCandidates';

interface HeroSectionProps {
  candidateCount: number;
  hasVoted: boolean;
  deviceToken: string;
  onExploreCandidates: () => void;
}

export function HeroSection({
  candidateCount,
  hasVoted,
  deviceToken,
  onExploreCandidates,
}: HeroSectionProps) {
  return (
    <section className="kt-hero-pattern relative overflow-hidden border-b-4 border-[#EAB308] text-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="flex flex-col items-center gap-6 lg:flex-row lg:justify-between lg:gap-8">
          <div className="flex items-center gap-5 lg:contents">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-white/95 p-2 shadow-xl ring-4 ring-[#FACC15]/50 sm:h-28 sm:w-28 lg:order-1 lg:h-32 lg:w-32">
              <img
                src={ORGANIZATION_INFO.leftLogoUrl}
                alt="Logo LPP Kuncup Melati Jengglong"
                className="h-full w-full object-contain"
              />
            </div>

            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-white/95 p-1.5 shadow-xl ring-4 ring-[#FACC15]/50 sm:h-28 sm:w-28 lg:order-3 lg:h-32 lg:w-32">
              <img
                src={ORGANIZATION_INFO.rightLogoUrl}
                alt="Logo Pemilihan Ketua 2027-2029"
                className="h-full w-full object-contain"
              />
            </div>
          </div>

          <div className="text-center lg:order-2 lg:max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#FACC15]/40 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wider text-[#FACC15] uppercase backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Pemilihan Ketua • Periode {ORGANIZATION_INFO.period}
            </div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {ORGANIZATION_INFO.name}
            </h1>
            <p className="mt-2 text-base font-medium text-emerald-100 sm:text-lg">
              {ORGANIZATION_INFO.shortName}
            </p>
            <p className="mt-3 inline-block rounded-xl bg-[#EAB308] px-4 py-1.5 font-display text-sm font-bold tracking-wide text-[#063B1C] uppercase shadow-md sm:text-base">
              &ldquo;{ORGANIZATION_INFO.tagline}&rdquo;
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onExploreCandidates}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#063B1C] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#FACC15]"
              >
                <Vote className="h-4 w-4 text-[#0B5D2E]" />
                {hasVoted ? 'Lihat Daftar Kandidat' : 'Mulai Memilih Kandidat'}
                <ArrowDown className="h-4 w-4" />
              </button>
              <a
                href="/panduan-tata-cara-voting.pdf"
                download="Panduan-Voting-Kuncup-Melati-2027-2029.pdf"
                className="inline-flex items-center gap-2 rounded-xl border border-[#FACC15]/45 bg-[#0B5D2E]/60 px-4 py-3 text-sm font-semibold text-[#FACC15] backdrop-blur-sm transition hover:bg-[#0B5D2E]"
              >
                <FileDown className="h-4 w-4" />
                Panduan Voting (PDF)
              </a>
            </div>
          </div>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
            <p className="text-xs font-medium text-emerald-100/80">Kandidat Resmi</p>
            <p className="mt-0.5 font-display text-xl font-bold text-white">
              {candidateCount} Calon Ketua
            </p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
            <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-100/80">
              <ShieldCheck className="h-3.5 w-3.5 text-[#FACC15]" />
              Keamanan Pemilihan
            </p>
            <p className="mt-0.5 font-display text-xl font-bold text-[#FACC15]">
              Anti-Double Email &amp; Token
            </p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
            <p className="flex items-center justify-between text-xs font-medium text-emerald-100/80">
              <span>Status Perangkat</span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#FACC15]">
                <KeyRound className="h-3 w-3" />
                {deviceToken}
              </span>
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 font-display text-xl font-bold text-white">
              {hasVoted ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-[#FACC15]" />
                  Perangkat Terkunci (1x)
                </>
              ) : (
                'Siap Memilih (1x)'
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
