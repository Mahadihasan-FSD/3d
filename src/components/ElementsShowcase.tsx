import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUp, ArrowUpRight, Coffee, X } from 'lucide-react';
import {
  BREW_PROFILES,
  CHAPTERS,
  ELEMENTS,
  type ElementItem,
} from '../data/maisonNoir';

interface ElementsShowcaseProps {
  onReplayRitual: () => void;
  onJumpToChapter: (scrollStop: number) => void;
}

const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;

function ResilientElementImage({
  src,
  alt,
  title,
  className,
}: {
  src: string;
  alt: string;
  title: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#19120c] via-[#0e0a07] to-[#080605] p-6 text-center ${
          className ?? ''
        }`}
      >
        <Coffee className="mb-3 h-6 w-6 text-[#f0b265]/70" />
        <span className="font-serif-display text-xl text-[#f5ece0]">
          {title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function ElementsShowcase({
  onReplayRitual,
  onJumpToChapter,
}: ElementsShowcaseProps) {
  const [selectedProfileId, setSelectedProfileId] = useState<string>('maison');
  const [inspectedElement, setInspectedElement] = useState<ElementItem | null>(
    null,
  );

  useEffect(() => {
    if (!inspectedElement) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInspectedElement(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectedElement]);

  const activeProfile =
    BREW_PROFILES.find((p) => p.id === selectedProfileId) || BREW_PROFILES[1];

  return (
    <div className="relative bg-[#080605] text-[#f5ece0]">
      {/* Section 1: Post-Ritual Epilogue */}
      <section
        id="epilogue"
        className="relative grid min-h-[62svh] place-items-center px-6 py-24 md:py-32 text-center"
      >
        <div
          aria-hidden="true"
          className="absolute top-0 left-1/2 h-16 w-px -translate-x-1/2 bg-gradient-to-b from-[#f0b265] to-transparent"
        />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.8, ease: LUXURY_EASE }}
          className="mx-auto max-w-2xl"
        >
          <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.28em] text-[#f0b265]">
            End of Extraction
          </p>
          <h2
            className="font-serif-display m-0 font-normal leading-[1.04] tracking-[-0.015em] text-[#f5ece0]"
            style={{
              fontSize: 'clamp(36px, 5.4vw, 72px)',
              textWrap: 'balance',
            }}
          >
            That is how every <em className="italic text-[#f0b265]">cup</em>{' '}
            starts.
          </h2>
          <p className="mx-auto mt-5 max-w-[42ch] text-base leading-relaxed text-[#b0a190]">
            Scroll back up to watch the entire ritual reverse from steaming cup
            to floating roast, or inspect the six physical elements below.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={onReplayRitual}
              className="inline-flex items-center gap-2.5 border border-[rgba(240,178,101,0.45)] bg-[#140f0b] px-6 py-3 text-[12px] font-medium uppercase tracking-[0.18em] text-[#f5ece0] hover:border-[#f0b265] hover:bg-[#1c140e] transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#f0b265]"
            >
              <ArrowUp className="h-3.5 w-3.5 text-[#f0b265]" />
              Replay in Reverse
            </button>

            <a
              href="#elements"
              className="inline-flex items-center gap-2 px-5 py-3 text-[12px] font-medium uppercase tracking-[0.18em] text-[#b0a190] hover:text-[#f5ece0] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#f0b265]"
            >
              Inspect the Elements
              <ArrowUpRight className="h-3.5 w-3.5 text-[#f0b265]" />
            </a>
          </div>
        </motion.div>
      </section>

      {/* Section 2: The Six Elements */}
      <section
        id="elements"
        className="mx-auto max-w-[1360px] border-t border-[rgba(245,236,224,0.12)] px-6 py-24 md:px-12 md:py-32 lg:px-16"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75, ease: LUXURY_EASE }}
          className="mb-14 flex flex-col justify-between gap-6 md:mb-20 md:flex-row md:items-end"
        >
          <div className="max-w-xl">
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.28em] text-[#f0b265]">
              Anatomy of the Ritual
            </p>
            <h2
              className="font-serif-display text-4xl font-normal leading-[1.02] tracking-[-0.015em] text-[#f5ece0] md:text-6xl"
              style={{ textWrap: 'balance' }}
            >
              The Six Elements
            </h2>
          </div>
          <p className="max-w-[38ch] text-[15px] leading-relaxed text-[#b0a190]">
            Every object in the Maison Noir sequence is tuned for thermal
            precision, tactile restraint, and unhurried crema formation. Select
            any study to inspect its specification.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12 lg:gap-7">
          {ELEMENTS.map((item, idx) => {
            // Asymmetric 12-column editorial rhythm: items 0 & 4 span 7 cols, others span 5 or 6
            const spanClass =
              idx === 0
                ? 'lg:col-span-7'
                : idx === 1
                  ? 'lg:col-span-5'
                  : idx === 2
                    ? 'lg:col-span-5'
                    : idx === 3
                      ? 'lg:col-span-7'
                      : idx === 4
                        ? 'lg:col-span-7'
                        : 'lg:col-span-5';

            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{
                  duration: 0.75,
                  delay: (idx % 2) * 0.08,
                  ease: LUXURY_EASE,
                }}
                className={spanClass}
              >
                <button
                  type="button"
                  onClick={() => setInspectedElement(item)}
                  className="group relative flex h-full w-full flex-col overflow-hidden border border-[rgba(245,236,224,0.12)] bg-[#110d0a] text-left transition-colors duration-300 hover:border-[rgba(240,178,101,0.45)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f0b265]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0b0806]">
                    <ResilientElementImage
                      src={item.image}
                      alt={item.alt}
                      title={item.title}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#110d0a] via-black/25 to-transparent"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6 md:p-8">
                    <div>
                      <div className="tabular-nums text-[12px] tracking-[0.18em] uppercase text-[#b0a190]">
                        <span className="text-[#f0b265]">{item.index}</span>
                        <span aria-hidden="true" className="mx-2 opacity-40">
                          ·
                        </span>
                        <span>{item.chapter}</span>
                      </div>

                      <h3 className="font-serif-display mt-2.5 text-2xl font-medium tracking-[-0.01em] text-[#f5ece0] md:text-3xl">
                        {item.title}
                      </h3>

                      <p className="mt-2.5 text-[14px] leading-relaxed text-[#b0a190] md:text-[15px]">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-4 border-t border-[rgba(245,236,224,0.08)] pt-4">
                      <span className="tabular-nums text-[12px] tracking-[0.06em] text-[#b0a190]">
                        {item.metric}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#f0b265] transition-transform duration-300 group-hover:translate-x-1 whitespace-nowrap shrink-0">
                        Inspect
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </button>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* Section 3: Extraction Calibration */}
      <section
        id="calibration"
        className="mx-auto max-w-[1360px] border-t border-[rgba(245,236,224,0.12)] px-6 py-24 md:px-12 md:py-32 lg:px-16"
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: LUXURY_EASE }}
            className="lg:col-span-5"
          >
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.28em] text-[#f0b265]">
              Extraction Calibration
            </p>
            <h2
              className="font-serif-display text-4xl font-normal leading-[1.04] tracking-[-0.015em] text-[#f5ece0] md:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              Dialed to the <em className="italic text-[#f0b265]">second.</em>
            </h2>
            <p className="mt-5 max-w-[40ch] text-[15px] leading-relaxed text-[#b0a190]">
              Select a service profile to examine how dose weight, boiler
              temperature, and hydraulic pressure shape the final cup.
            </p>

            {/* Functional Segmented Profile Selector */}
            <div
              role="tablist"
              aria-label="Espresso brew profiles"
              className="mt-8 inline-flex flex-wrap gap-1 border border-[rgba(245,236,224,0.14)] bg-[#110d0a] p-1"
            >
              {BREW_PROFILES.map((profile) => {
                const selected = profile.id === activeProfile.id;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setSelectedProfileId(profile.id)}
                    className={`px-4 py-2 text-[12px] font-medium tracking-[0.1em] uppercase transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f0b265] ${
                      selected
                        ? 'bg-[#f0b265] text-[#080605]'
                        : 'text-[#b0a190] hover:text-[#f5ece0]'
                    }`}
                  >
                    {profile.name}
                  </button>
                );
              })}
            </div>
          </motion.div>

          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeProfile.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: LUXURY_EASE }}
                className="border border-[rgba(245,236,224,0.12)] bg-[#110d0a] p-7 md:p-10"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[rgba(245,236,224,0.1)] pb-6">
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.24em] text-[#f0b265]">
                      Active Profile
                    </div>
                    <h3 className="font-serif-display mt-1 text-3xl font-medium text-[#f5ece0]">
                      {activeProfile.name}
                    </h3>
                  </div>
                  <div className="tabular-nums text-sm tracking-[0.14em] text-[#b0a190]">
                    Ratio {activeProfile.ratio}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 py-7 sm:grid-cols-3 md:grid-cols-5 border-b border-[rgba(245,236,224,0.1)]">
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.2em] text-[#b0a190]">
                      Dose
                    </div>
                    <div className="font-serif-display tabular-nums mt-1.5 text-2xl text-[#f5ece0]">
                      {activeProfile.dose}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.2em] text-[#b0a190]">
                      Yield
                    </div>
                    <div className="font-serif-display tabular-nums mt-1.5 text-2xl text-[#f5ece0]">
                      {activeProfile.yieldWeight}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.2em] text-[#b0a190]">
                      Pressure
                    </div>
                    <div className="font-serif-display tabular-nums mt-1.5 text-2xl text-[#f0b265]">
                      {activeProfile.pressure}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.2em] text-[#b0a190]">
                      Boiler
                    </div>
                    <div className="font-serif-display tabular-nums mt-1.5 text-2xl text-[#f5ece0]">
                      {activeProfile.temperature}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.2em] text-[#b0a190]">
                      Window
                    </div>
                    <div className="font-serif-display tabular-nums mt-1.5 text-2xl text-[#f5ece0]">
                      {activeProfile.timeWindow}
                    </div>
                  </div>
                </div>

                <p className="mt-6 text-[15px] leading-relaxed text-[#b0a190]">
                  {activeProfile.notes}
                </p>

                <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="border-t border-[rgba(245,236,224,0.1)] pt-3">
                    <div className="text-[11px] uppercase tracking-[0.18em] text-[#b0a190]">
                      Body
                    </div>
                    <div className="mt-1 text-sm text-[#f5ece0]">
                      {activeProfile.tasting.body}
                    </div>
                  </div>
                  <div className="border-t border-[rgba(245,236,224,0.1)] pt-3">
                    <div className="text-[11px] uppercase tracking-[0.18em] text-[#b0a190]">
                      Acidity
                    </div>
                    <div className="mt-1 text-sm text-[#f5ece0]">
                      {activeProfile.tasting.acidity}
                    </div>
                  </div>
                  <div className="border-t border-[rgba(245,236,224,0.1)] pt-3">
                    <div className="text-[11px] uppercase tracking-[0.18em] text-[#b0a190]">
                      Crema
                    </div>
                    <div className="mt-1 text-sm text-[#f5ece0]">
                      {activeProfile.tasting.crema}
                    </div>
                  </div>
                  <div className="border-t border-[rgba(245,236,224,0.1)] pt-3">
                    <div className="text-[11px] uppercase tracking-[0.18em] text-[#b0a190]">
                      Finish
                    </div>
                    <div className="mt-1 text-sm text-[#f5ece0]">
                      {activeProfile.tasting.finish}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Section 4: Quiet Editorial House Notes & Footer */}
      <footer
        id="tasting"
        className="border-t border-[rgba(245,236,224,0.12)] bg-[#060403]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="mx-auto max-w-[1360px] px-6 py-16 md:px-12 md:py-20 lg:px-16">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="font-serif-display text-2xl tracking-[0.04em] text-[#f5ece0]">
                Maison Noir
              </div>
              <p className="mt-3 max-w-[36ch] text-sm leading-relaxed text-[#b0a190]">
                Small-batch dark-roasted Arabica milled to order and pulled at
                nine bars into pre-warmed obsidian stoneware.
              </p>
            </div>

            <div className="md:col-span-4">
              <div className="text-[11px] uppercase tracking-[0.24em] text-[#f0b265]">
                Ritual Chapters
              </div>
              <ul className="mt-4 grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-[#b0a190]">
                {CHAPTERS.map((chap) => (
                  <li key={chap.id}>
                    <button
                      type="button"
                      onClick={() => onJumpToChapter(chap.scrollStop)}
                      className="tabular-nums hover:text-[#f5ece0] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f0b265]"
                    >
                      {chap.number} · {chap.navLabel}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3 md:text-right">
              <div className="text-[11px] uppercase tracking-[0.24em] text-[#f0b265]">
                Return
              </div>
              <button
                type="button"
                onClick={onReplayRitual}
                className="mt-4 inline-flex items-center gap-2 border border-[rgba(245,236,224,0.18)] px-4 py-2 text-[12px] uppercase tracking-[0.16em] text-[#f5ece0] hover:border-[#f0b265] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#f0b265]"
              >
                <ArrowUp className="h-3.5 w-3.5 text-[#f0b265]" />
                Back to Top
              </button>
            </div>
          </div>

          <div className="mt-12 flex flex-col justify-between gap-4 border-t border-[rgba(245,236,224,0.08)] pt-6 text-xs text-[#b0a190]/80 sm:flex-row sm:items-center">
            <span>© 2026 Maison Noir. All rights reserved.</span>
            <span>Single-Origin Espresso · Roasted &amp; Pulled to Order</span>
          </div>
        </div>
      </footer>

      {/* Element Inspection Modal */}
      <AnimatePresence>
        {inspectedElement && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setInspectedElement(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="element-dialog-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.35, ease: LUXURY_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl overflow-hidden border border-[rgba(245,236,224,0.18)] bg-[#110d0a]"
            >
              <button
                type="button"
                aria-label="Close element study"
                onClick={() => setInspectedElement(null)}
                className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center border border-[rgba(245,236,224,0.2)] bg-[#080605]/85 text-[#f5ece0] hover:border-[#f0b265] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f0b265]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="aspect-[16/9] w-full bg-[#080605]">
                <ResilientElementImage
                  src={inspectedElement.image}
                  alt={inspectedElement.alt}
                  title={inspectedElement.title}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="p-6 sm:p-8">
                <div className="tabular-nums text-[12px] uppercase tracking-[0.2em] text-[#b0a190]">
                  <span className="text-[#f0b265]">
                    {inspectedElement.index}
                  </span>
                  <span aria-hidden="true" className="mx-2 opacity-40">
                    ·
                  </span>
                  <span>{inspectedElement.chapter}</span>
                  <span aria-hidden="true" className="mx-2 opacity-40">
                    ·
                  </span>
                  <span>{inspectedElement.subtitle}</span>
                </div>

                <h3
                  id="element-dialog-title"
                  className="font-serif-display mt-2 text-3xl font-medium text-[#f5ece0] sm:text-4xl"
                >
                  {inspectedElement.title}
                </h3>

                <p className="mt-3 text-[15px] leading-relaxed text-[#b0a190]">
                  {inspectedElement.description}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(245,236,224,0.1)] pt-5">
                  <span className="tabular-nums text-xs tracking-[0.12em] uppercase text-[#f0b265]">
                    {inspectedElement.metric}
                  </span>
                  <button
                    type="button"
                    onClick={() => setInspectedElement(null)}
                    className="border border-[rgba(245,236,224,0.18)] px-4 py-2 text-xs uppercase tracking-[0.16em] text-[#f5ece0] hover:border-[#f0b265] transition-colors cursor-pointer"
                  >
                    Close Study
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
