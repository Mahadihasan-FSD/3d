import { type RefObject } from 'react';
import { CHAPTERS } from '../data/maisonNoir';

interface RitualStageProps {
  trackRef: RefObject<HTMLElement | null>;
  videoRef: RefObject<HTMLVideoElement | null>;
  videoLayerRef: RefObject<HTMLDivElement | null>;
  progressBarRef: RefObject<HTMLDivElement | null>;
  hintRef: RefObject<HTMLDivElement | null>;
  activeChapter: number;
  sceneReady: boolean;
  videoFailed: boolean;
  onSelectChapter: (scrollStop: number) => void;
  onStartScroll: () => void;
}

export function RitualStage({
  trackRef,
  videoRef,
  videoLayerRef,
  progressBarRef,
  hintRef,
  activeChapter,
  sceneReady,
  videoFailed,
  onSelectChapter,
  onStartScroll,
}: RitualStageProps) {
  const currentChap = CHAPTERS[activeChapter] || CHAPTERS[0];

  return (
    <section
      ref={trackRef}
      id="ritual"
      aria-label="Bean to perfect cup interactive brewing story"
      className="relative h-[620svh] md:h-[760svh]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#111011]">
        {/* Scroll-Scrubbed Cinematic Video Stage */}
        <div
          ref={videoLayerRef}
          className={`absolute inset-0 will-change-transform transition-opacity duration-700 ${
            videoFailed ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <video
            ref={videoRef}
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            poster="/assets/aistudio/ritual_poster.jpg"
            aria-label="Cinematic coffee brewing sequence controlled by scrolling"
            className="block h-full w-full object-cover object-center"
          />
        </div>

        {/* Graceful Photographic Fallback if video fails to load */}
        {videoFailed && (
          <div className="absolute inset-0">
            {CHAPTERS.map((chap, idx) => (
              <img
                key={chap.id}
                src={chap.fallbackImage}
                alt={chap.fallbackAlt}
                referrerPolicy="no-referrer"
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  idx === activeChapter ? 'opacity-90' : 'opacity-0'
                }`}
              />
            ))}
          </div>
        )}

        {/* Editorial left and bottom scrims for crisp serif legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#080605]/74 via-[#080605]/22 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080605]/75 via-transparent to-transparent"
        />

        {/* Cinematic vignette, warm amber glow, and organic film grain */}
        <div className="mn-shade pointer-events-none absolute inset-0" />
        <div className="mn-glow pointer-events-none absolute inset-0" />
        <div className="mn-grain pointer-events-none absolute inset-0" />

        {/* Entrance curtain veil (fades out once video first frame is ready) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#080605] transition-opacity duration-700 ${
            sceneReady ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <span className="font-serif-display text-3xl md:text-4xl tracking-[0.06em] text-[#f5ece0]">
            Maison Noir
          </span>
          <span className="mt-4 h-px w-20 bg-gradient-to-r from-transparent via-[#f0b265] to-transparent" />
        </div>

        {/* Top Scroll Progress Bar */}
        <div
          ref={progressBarRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-40 h-[2px] w-full origin-left bg-gradient-to-r from-[#f0b265] to-[#ff8a3c]"
          style={{
            transform: 'scaleX(0)',
            boxShadow: '0 0 18px rgba(240, 178, 101, 0.72)',
          }}
        />

        {/* Bottom-Left Storytelling Chapter Copy */}
        <div className="pointer-events-none absolute bottom-[clamp(76px,13vh,138px)] left-[clamp(24px,6vw,96px)] z-10 w-[min(560px,82vw)] min-h-[220px] sm:min-h-[260px]">
          {CHAPTERS.map((chap, idx) => {
            const isActive = idx === activeChapter;
            const HeadingTag = idx === 0 ? 'h1' : 'h2';
            return (
              <div
                key={chap.id}
                aria-hidden={!isActive}
                className={`mn-chap absolute bottom-0 left-0 w-full ${
                  isActive ? 'is-active' : ''
                }`}
              >
                <span className="mn-chap-eyebrow mb-3 sm:mb-4 inline-block text-[11px] font-medium uppercase tracking-[0.28em] text-[#f0b265]">
                  {chap.eyebrow}
                </span>

                <HeadingTag
                  className="mn-chap-title font-serif-display m-0 font-medium text-[#f5ece0] leading-[0.92] tracking-[-0.018em]"
                  style={{
                    fontSize: 'clamp(42px, 7.6vw, 118px)',
                    textShadow:
                      '0 4px 40px rgba(0, 0, 0, 0.85), 0 1px 2px rgba(0, 0, 0, 0.92)',
                  }}
                >
                  {chap.titleLine1}
                  <br />
                  {chap.italicLine2 ? (
                    <em className="italic text-[#f0b265]">{chap.titleLine2}</em>
                  ) : (
                    chap.titleLine2
                  )}
                </HeadingTag>

                <p
                  className="mn-chap-desc mt-4 max-w-[35ch] text-[clamp(14px,1.5vw,18px)] leading-[1.65] text-[#b0a190]"
                  style={{ textShadow: '0 2px 16px rgba(0, 0, 0, 0.92)' }}
                >
                  {chap.description}
                </p>

                <div className="mn-chap-meta mt-4 tabular-nums text-[12px] tracking-[0.12em] text-[#b0a190]/85">
                  {chap.spec}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right-Side Interactive Chapter Rail */}
        <nav
          aria-label="Brewing chapters"
          className="absolute right-[clamp(14px,3vw,44px)] top-1/2 z-20 flex -translate-y-1/2 flex-col items-end gap-1"
        >
          {CHAPTERS.map((chap, idx) => {
            const isActive = idx === activeChapter;
            return (
              <button
                key={chap.id}
                type="button"
                aria-label={`Jump to ${chap.eyebrow}`}
                aria-current={isActive ? 'step' : undefined}
                onClick={() => onSelectChapter(chap.scrollStop)}
                className="group flex min-h-[40px] items-center gap-3.5 py-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f0b265] focus-visible:outline-offset-4 rounded-sm"
              >
                <span
                  className={`hidden sm:inline-block tabular-nums text-[11px] uppercase tracking-[0.2em] transition-all duration-300 ${
                    isActive
                      ? 'opacity-100 translate-x-0 text-[#f5ece0]'
                      : 'opacity-0 translate-x-2 text-[#b0a190] group-hover:opacity-90 group-hover:translate-x-0'
                  }`}
                >
                  {chap.number} · {chap.navLabel}
                </span>
                <i
                  className={`block h-px transition-all duration-300 ${
                    isActive
                      ? 'w-11 sm:w-14 bg-[#f0b265]'
                      : 'w-5 bg-[rgba(245,236,224,0.22)] group-hover:w-8 group-hover:bg-[rgba(240,178,101,0.65)]'
                  }`}
                  style={
                    isActive
                      ? { boxShadow: '0 0 12px rgba(240, 178, 101, 0.65)' }
                      : undefined
                  }
                />
              </button>
            );
          })}
        </nav>

        {/* Compact Mobile Chapter Counter (Bottom Right) */}
        <div className="pointer-events-none sm:hidden absolute bottom-[clamp(22px,4vh,34px)] right-6 z-10 tabular-nums text-[11px] tracking-[0.22em] uppercase text-[#b0a190]">
          <span className="text-[#f0b265]">{currentChap.number}</span>
          <span className="mx-1.5 opacity-40">/</span>
          <span>05</span>
          <span className="mx-2 opacity-40">·</span>
          <span>{currentChap.navLabel}</span>
        </div>

        {/* Scroll Hint (Clickable to begin smoothly) */}
        <div
          ref={hintRef}
          className="absolute bottom-[clamp(18px,3.8vh,38px)] left-1/2 z-20 -translate-x-1/2 transition-opacity duration-500"
        >
          <button
            type="button"
            onClick={onStartScroll}
            className="flex flex-col items-center gap-3 text-[11px] uppercase tracking-[0.24em] text-[#b0a190] hover:text-[#f5ece0] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f0b265] focus-visible:outline-offset-4"
          >
            <span>Scroll to brew</span>
            <span className="mn-hint-line block h-10 w-px bg-gradient-to-b from-[#f0b265] to-transparent" />
          </button>
        </div>
      </div>
    </section>
  );
}
