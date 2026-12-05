import { Instagram, Music2 } from 'lucide-react';
import { ORGANIZATION_INFO } from '../data/seedCandidates';

export function Footer() {
  return (
    <footer className="border-t-4 border-[#EAB308] bg-[#063B1C] text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white p-1.5 shadow-sm">
            <img
              src={ORGANIZATION_INFO.leftLogoUrl}
              alt="Logo LPP Kuncup Melati Jengglong"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <p className="font-display text-lg font-extrabold tracking-wide text-[#FACC15] uppercase">
              {ORGANIZATION_INFO.tagline}
            </p>
            <p className="mt-0.5 text-sm text-emerald-100/90">
              {ORGANIZATION_INFO.name} • {ORGANIZATION_INFO.shortName} ({ORGANIZATION_INFO.period})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={ORGANIZATION_INFO.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            <Instagram className="h-4 w-4 text-[#FACC15]" />
            @{ORGANIZATION_INFO.instagramHandle}
          </a>
          <a
            href={ORGANIZATION_INFO.tiktokUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            <Music2 className="h-4 w-4 text-[#FACC15]" />
            @{ORGANIZATION_INFO.tiktokHandle}
          </a>
        </div>
      </div>
    </footer>
  );
}
