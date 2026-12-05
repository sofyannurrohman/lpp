import { BarChart3, CheckCircle2, ShieldCheck, Users } from 'lucide-react';
import { ORGANIZATION_INFO } from '../data/seedCandidates';
import type { AppTab } from '../types/election';

interface NavbarProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  hasVoted: boolean;
}

const NAV_ITEMS: { id: AppTab; label: string; icon: typeof Users }[] = [
  { id: 'candidates', label: 'Kandidat & Pilih', icon: Users },
  { id: 'results', label: 'Hasil Suara', icon: BarChart3 },
  { id: 'admin', label: 'Panel Panitia', icon: ShieldCheck },
];

export function Navbar({ activeTab, onTabChange, hasVoted }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#0B5D2E]/10 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onTabChange('candidates')}
          className="flex items-center gap-3 text-left transition-opacity hover:opacity-85"
        >
          <img
            src={ORGANIZATION_INFO.leftLogoUrl}
            alt="Logo LPP Kuncup Melati Jengglong"
            className="h-10 w-10 shrink-0 object-contain sm:h-11 sm:w-11"
          />
          <div>
            <p className="font-display text-sm font-bold leading-tight text-[#063B1C] sm:text-base">
              {ORGANIZATION_INFO.name}
            </p>
            <p className="text-[11px] font-medium text-[#0B5D2E]/75 sm:text-xs">
              {ORGANIZATION_INFO.location} • Periode {ORGANIZATION_INFO.period}
            </p>
          </div>
        </button>

        <nav
          aria-label="Navigasi utama"
          className="order-3 flex w-full items-center justify-center gap-1 rounded-2xl bg-[#F0F7F2] p-1 md:order-2 md:w-auto"
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all md:flex-initial sm:px-4 sm:text-sm ${
                  isActive
                    ? 'bg-[#0B5D2E] text-white shadow-sm'
                    : 'text-[#063B1C]/75 hover:bg-white/80 hover:text-[#063B1C]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="order-2 flex items-center gap-2.5 md:order-3">
          <span
            className={`hidden items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold sm:inline-flex ${
              hasVoted
                ? 'bg-[#E8F5ED] text-[#0B5D2E] ring-1 ring-[#0B5D2E]/20'
                : 'bg-amber-50 text-amber-800 ring-1 ring-amber-400/40'
            }`}
          >
            {hasVoted ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" />
                Sudah Memilih
              </>
            ) : (
              <>
                <span className="h-2 w-2 rounded-full bg-[#EAB308]" />
                Belum Memilih
              </>
            )}
          </span>
          <img
            src={ORGANIZATION_INFO.rightLogoUrl}
            alt="Logo Pemilihan Ketua 2027-2029"
            className="h-10 w-10 shrink-0 object-contain sm:h-11 sm:w-11"
          />
        </div>
      </div>
    </header>
  );
}
