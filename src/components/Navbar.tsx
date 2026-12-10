import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { CHAPTERS } from '../data/maisonNoir';

interface NavbarProps {
  pastHero: boolean;
  onJumpToChapter: (scrollStop: number) => void;
  onJumpToSection: (sectionId: string) => void;
  onReplayRitual: () => void;
}

export function Navbar({
  pastHero,
  onJumpToChapter,
  onJumpToSection,
  onReplayRitual,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavClick = (sectionId: string) => {
    setMobileOpen(false);
    onJumpToSection(sectionId);
  };

  const handleChapterClick = (stop: number) => {
    setMobileOpen(false);
    onJumpToChapter(stop);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-30 transition-colors duration-300 ${
          pastHero
            ? 'bg-[#080605]/92 border-b border-[rgba(245,236,224,0.12)]'
            : 'bg-gradient-to-b from-[#080605]/80 via-[#080605]/35 to-transparent'
        }`}
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="mx-auto flex h-14 md:h-16 max-w-[1440px] items-center justify-between gap-8 px-6 md:px-12 lg:px-16">
          {/* Zone 1: Single clean wordmark */}
          <button
            type="button"
            onClick={onReplayRitual}
            className="font-serif-display text-[22px] md:text-[24px] font-medium tracking-[0.04em] text-[#f5ece0] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f0b265] focus-visible:outline-offset-4 rounded-sm"
          >
            Maison Noir
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 text-[13px] tracking-[0.14em] uppercase text-[#b0a190]"
          >
            <button
              type="button"
              onClick={() => handleChapterClick(0)}
              className="mn-nav-link hover:text-[#f5ece0] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f0b265] focus-visible:outline-offset-4"
            >
              The Ritual
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('elements')}
              className="mn-nav-link hover:text-[#f5ece0] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f0b265] focus-visible:outline-offset-4"
            >
              Elements
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('calibration')}
              className="mn-nav-link hover:text-[#f5ece0] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f0b265] focus-visible:outline-offset-4"
            >
              Calibration
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('tasting')}
              className="mn-nav-link hover:text-[#f5ece0] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f0b265] focus-visible:outline-offset-4"
            >
              House Notes
            </button>
          </nav>

          {/* Zone 3: Single primary action + mobile menu trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() =>
                pastHero ? onReplayRitual() : handleNavClick('elements')
              }
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-[12px] font-medium tracking-[0.16em] uppercase text-[#f5ece0] border border-[rgba(240,178,101,0.42)] bg-[#110d0a]/75 hover:border-[#f0b265] hover:bg-[#1a130d] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f0b265] focus-visible:outline-offset-2"
            >
              {pastHero ? 'Replay Ritual' : 'Six Elements'}
            </button>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden inline-flex h-10 w-10 items-center justify-center text-[#f5ece0] border border-[rgba(245,236,224,0.18)] bg-[#110d0a]/80 hover:border-[#f0b265] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f0b265]"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Navigation Drawer */}
      <div
        aria-hidden={!mobileOpen}
        className={`fixed inset-0 z-40 md:hidden bg-[#080605]/98 transition-opacity duration-300 ${
          mobileOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="flex h-full flex-col justify-between px-6 py-5">
          <div className="flex items-center justify-between">
            <span className="font-serif-display text-[22px] tracking-[0.04em] text-[#f5ece0]">
              Maison Noir
            </span>
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-11 w-11 items-center justify-center text-[#f5ece0] border border-[rgba(245,236,224,0.18)] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex flex-col gap-6 py-8">
            <div className="text-[11px] tracking-[0.26em] uppercase text-[#f0b265]">
              The Five Chapters
            </div>
            <div className="flex flex-col gap-3">
              {CHAPTERS.map((chap) => (
                <button
                  key={chap.id}
                  type="button"
                  onClick={() => handleChapterClick(chap.scrollStop)}
                  className="flex items-baseline justify-between py-2 text-left border-b border-[rgba(245,236,224,0.1)] cursor-pointer group"
                >
                  <span className="font-serif-display text-3xl text-[#f5ece0] group-hover:text-[#f0b265] transition-colors">
                    {chap.navLabel}
                  </span>
                  <span className="tabular-nums text-xs tracking-[0.2em] text-[#b0a190]">
                    {chap.number}
                  </span>
                </button>
              ))}
            </div>

            <div className="pt-4 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => handleNavClick('elements')}
                className="py-2 text-left text-sm tracking-[0.18em] uppercase text-[#b0a190] hover:text-[#f5ece0] cursor-pointer"
              >
                The Six Elements
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('calibration')}
                className="py-2 text-left text-sm tracking-[0.18em] uppercase text-[#b0a190] hover:text-[#f5ece0] cursor-pointer"
              >
                Brew Calibration
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('tasting')}
                className="py-2 text-left text-sm tracking-[0.18em] uppercase text-[#b0a190] hover:text-[#f5ece0] cursor-pointer"
              >
                House Notes
              </button>
            </div>
          </div>

          <div className="border-t border-[rgba(245,236,224,0.12)] pt-4 text-xs tracking-[0.14em] uppercase text-[#b0a190]">
            Dark-Roasted Arabica · Espresso Craft
          </div>
        </div>
      </div>
    </>
  );
}
