import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUp,
  CalendarCheck,
  Check,
  Clock,
  Coffee,
  MapPin,
  Plus,
  X,
} from 'lucide-react';
import {
  CAFE_INFO,
  CHAPTERS,
  MENU_CATEGORIES,
  MENU_ITEMS,
  ROASTERY_GOODS,
  type MenuCategory,
  type ShopItem,
} from '../data/maisonNoir';

interface CoffeeShopSectionsProps {
  onReplayRitual: () => void;
  onJumpToChapter: (scrollStop: number) => void;
  onAddToBag: (item: ShopItem, chosenOption: string, qty?: number) => void;
}

const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;

function ResilientShopImage({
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

export function CoffeeShopSections({
  onReplayRitual,
  onJumpToChapter,
  onAddToBag,
}: CoffeeShopSectionsProps) {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('all');
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [inspectedItem, setInspectedItem] = useState<ShopItem | null>(null);
  const [modalQty, setModalQty] = useState(1);

  // Seat reservation state
  const [guestName, setGuestName] = useState('');
  const [partySize, setPartySize] = useState('2 Guests');
  const [visitDate, setVisitDate] = useState('Tomorrow');
  const [visitTime, setVisitTime] = useState('10:30 AM');
  const [reservationCode, setReservationCode] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState(false);

  useEffect(() => {
    if (!inspectedItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInspectedItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectedItem]);

  const getOption = (item: ShopItem) =>
    selectedOptions[item.id] || item.options[0];

  const handleQuickAdd = (item: ShopItem) => {
    const opt = getOption(item);
    onAddToBag(item, opt, 1);
    setJustAddedId(item.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === item.id ? null : curr));
    }, 1100);
  };

  const openProductDetail = (item: ShopItem) => {
    setModalQty(1);
    setInspectedItem(item);
  };

  const handleReserveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) {
      setBookingError(true);
      return;
    }
    setBookingError(false);
    setReservationCode(`MN-${Math.floor(200 + Math.random() * 799)}`);
  };

  const visibleMenu =
    activeCategory === 'all'
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <div className="relative bg-[#080605] text-[#f5ece0]">
      {/* Section 1: Espresso Bar & Bakery Menu */}
      <section
        id="menu"
        className="mx-auto max-w-[1360px] border-t border-[rgba(245,236,224,0.12)] px-6 py-24 md:px-12 md:py-28 lg:px-16"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-14 h-12 w-px bg-gradient-to-b from-[#f0b265] to-transparent"
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: LUXURY_EASE }}
          className="mb-12 flex flex-col justify-between gap-8 lg:flex-row lg:items-end"
        >
          <div className="max-w-xl">
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.28em] text-[#f0b265]">
              Daily Counter Menu
            </p>
            <h2
              className="font-serif-display text-4xl font-normal leading-[1.03] tracking-[-0.015em] text-[#f5ece0] md:text-6xl"
              style={{ textWrap: 'balance' }}
            >
              Pulled fresh <em className="italic text-[#f0b265]">to order.</em>
            </h2>
          </div>

          {/* Segmented Category Filter */}
          <div
            role="tablist"
            aria-label="Coffee menu categories"
            className="inline-flex flex-wrap gap-1 border border-[rgba(245,236,224,0.14)] bg-[#110d0a] p-1 self-start lg:self-auto"
          >
            {MENU_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 text-[12px] font-medium uppercase tracking-[0.12em] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f0b265] ${
                    active
                      ? 'bg-[#f0b265] text-[#080605]'
                      : 'text-[#b0a190] hover:text-[#f5ece0]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {visibleMenu.map((item, idx) => {
            const added = justAddedId === item.id;
            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.65,
                  delay: (idx % 3) * 0.06,
                  ease: LUXURY_EASE,
                }}
                className="group flex flex-col border border-[rgba(245,236,224,0.12)] bg-[#110d0a] transition-all duration-300 hover:-translate-y-0.5 hover:border-[rgba(240,178,101,0.42)]"
              >
                <button
                  type="button"
                  onClick={() => openProductDetail(item)}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#0b0806] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f0b265]"
                >
                  <ResilientShopImage
                    src={item.image}
                    alt={item.alt}
                    title={item.title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#110d0a]/80 via-transparent to-transparent"
                  />
                </button>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="tabular-nums text-[12px] uppercase tracking-[0.16em] text-[#b0a190]">
                      <span className="text-[#f0b265]">{item.categoryLabel}</span>
                      <span aria-hidden="true" className="mx-2 opacity-40">
                        ·
                      </span>
                      <span>{item.meta}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openProductDetail(item)}
                      className="mt-2 block text-left cursor-pointer"
                    >
                      <h3 className="font-serif-display text-2xl font-medium tracking-[-0.01em] text-[#f5ece0] group-hover:text-[#f0b265] transition-colors">
                        {item.title}
                      </h3>
                    </button>

                    <p className="mt-2 text-[14px] leading-relaxed text-[#b0a190]">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-4 border-t border-[rgba(245,236,224,0.08)] pt-4">
                    <span className="tabular-nums text-[16px] font-medium text-[#f5ece0]">
                      ${item.price.toFixed(2)}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openProductDetail(item)}
                        className="px-3 py-2 text-[11px] uppercase tracking-[0.16em] text-[#b0a190] hover:text-[#f5ece0] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Customize
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(item)}
                        className={`inline-flex items-center gap-1.5 border px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#f0b265] ${
                          added
                            ? 'border-[#f0b265] bg-[#f0b265] text-[#080605]'
                            : 'border-[rgba(240,178,101,0.42)] bg-[#17120e] text-[#f5ece0] hover:border-[#f0b265] hover:bg-[#211912]'
                        }`}
                      >
                        {added ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5 text-[#f0b265]" />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* Section 2: Roastery Beans & Stoneware Pantry */}
      <section
        id="roastery"
        className="mx-auto max-w-[1360px] border-t border-[rgba(245,236,224,0.12)] px-6 py-24 md:px-12 md:py-28 lg:px-16"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: LUXURY_EASE }}
          className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div className="max-w-xl">
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.28em] text-[#f0b265]">
              Roastery &amp; Vessels
            </p>
            <h2
              className="font-serif-display text-4xl font-normal leading-[1.03] tracking-[-0.015em] text-[#f5ece0] md:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              Take the ritual <em className="italic text-[#f0b265]">home.</em>
            </h2>
          </div>
          <p className="max-w-[38ch] text-[15px] leading-relaxed text-[#b0a190]">
            Small-batch drum-roasted Arabica sealed at peak rest alongside the
            exact matte stoneware poured at our SoHo bar.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
          {ROASTERY_GOODS.map((item) => {
            const currentOpt = getOption(item);
            const added = justAddedId === item.id;
            return (
              <div
                key={item.id}
                className="flex flex-col border border-[rgba(245,236,224,0.12)] bg-[#110d0a]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0b0806]">
                  <ResilientShopImage
                    src={item.image}
                    alt={item.alt}
                    title={item.title}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="tabular-nums text-[12px] uppercase tracking-[0.16em] text-[#b0a190]">
                      <span className="text-[#f0b265]">{item.categoryLabel}</span>
                      <span aria-hidden="true" className="mx-2 opacity-40">
                        ·
                      </span>
                      <span>{item.meta}</span>
                    </div>
                    <h3 className="font-serif-display mt-2 text-2xl font-medium text-[#f5ece0]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[#b0a190]">
                      {item.description}
                    </p>

                    {/* Option Selector */}
                    <div className="mt-4">
                      <span className="block text-[11px] uppercase tracking-[0.18em] text-[#b0a190]">
                        {item.optionLabel}
                      </span>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {item.options.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setSelectedOptions((prev) => ({
                                ...prev,
                                [item.id]: opt,
                              }))
                            }
                            className={`border px-2.5 py-1 text-[11px] tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                              currentOpt === opt
                                ? 'border-[#f0b265] bg-[#f0b265] text-[#080605] font-medium'
                                : 'border-[rgba(245,236,224,0.14)] text-[#b0a190] hover:text-[#f5ece0]'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[rgba(245,236,224,0.08)] pt-4">
                    <span className="tabular-nums text-[16px] font-medium text-[#f5ece0]">
                      ${item.price.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(item)}
                      className={`inline-flex items-center gap-1.5 border px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        added
                          ? 'border-[#f0b265] bg-[#f0b265] text-[#080605]'
                          : 'border-[rgba(240,178,101,0.42)] bg-[#17120e] text-[#f5ece0] hover:border-[#f0b265]'
                      }`}
                    >
                      {added ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5 text-[#f0b265]" />
                          <span>Add to Bag</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Visit the Espresso Bar & Seat Reservation */}
      <section
        id="visit"
        className="mx-auto max-w-[1360px] border-t border-[rgba(245,236,224,0.12)] px-6 py-24 md:px-12 md:py-28 lg:px-16"
      >
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.28em] text-[#f0b265]">
                SoHo Tasting Bar
              </p>
              <h2
                className="font-serif-display text-4xl font-normal leading-[1.04] tracking-[-0.015em] text-[#f5ece0] md:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                Pull up a seat at <em className="italic text-[#f0b265]">the bar.</em>
              </h2>
              <p className="mt-4 max-w-[44ch] text-[15px] leading-relaxed text-[#b0a190]">
                Walk in for daily counter service or reserve seats at our
                eight-seat tasting bar for guided single-origin espresso flights.
              </p>

              <div className="mt-7 grid grid-cols-1 gap-5 border-y border-[rgba(245,236,224,0.12)] py-5 sm:grid-cols-2">
                <div>
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#f0b265]">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>Location</span>
                  </div>
                  <p className="mt-2 text-sm text-[#f5ece0]">
                    {CAFE_INFO.addressLine1}
                  </p>
                  <p className="text-sm text-[#b0a190]">{CAFE_INFO.addressLine2}</p>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#f0b265]">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Hours</span>
                  </div>
                  <p className="mt-2 tabular-nums text-sm text-[#f5ece0]">
                    {CAFE_INFO.hoursWeekday}
                  </p>
                  <p className="tabular-nums text-sm text-[#b0a190]">
                    {CAFE_INFO.hoursWeekend}
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Seat Reservation Form */}
            <div className="mt-7 border border-[rgba(245,236,224,0.12)] bg-[#110d0a] p-6">
              {reservationCode ? (
                <div>
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#f0b265]">
                    <CalendarCheck className="h-4 w-4" />
                    <span>Table Reserved · #{reservationCode}</span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#f5ece0]">
                    We look forward to hosting {guestName} ({partySize}) on{' '}
                    {visitDate} at {visitTime}.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setReservationCode(null);
                      setGuestName('');
                    }}
                    className="mt-4 border border-[rgba(245,236,224,0.2)] px-4 py-2 text-xs uppercase tracking-[0.16em] text-[#b0a190] hover:border-[#f0b265] hover:text-[#f5ece0] transition-colors cursor-pointer"
                  >
                    Modify Reservation
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReserveSubmit}>
                  <div className="mb-4 text-xs uppercase tracking-[0.22em] text-[#f0b265]">
                    Reserve Tasting Seats
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="reserve-name"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#b0a190]"
                      >
                        Guest Name
                      </label>
                      <input
                        id="reserve-name"
                        type="text"
                        value={guestName}
                        onChange={(e) => {
                          setGuestName(e.target.value);
                          if (bookingError) setBookingError(false);
                        }}
                        placeholder="Full name"
                        className={`mt-1 w-full border bg-[#080605] px-3 py-2 text-sm text-[#f5ece0] placeholder:text-[#b0a190]/45 focus:outline-none ${
                          bookingError
                            ? 'border-[#ff8a3c]'
                            : 'border-[rgba(245,236,224,0.16)] focus:border-[#f0b265]'
                        }`}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="reserve-guests"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#b0a190]"
                      >
                        Guests
                      </label>
                      <select
                        id="reserve-guests"
                        value={partySize}
                        onChange={(e) => setPartySize(e.target.value)}
                        className="mt-1 w-full border border-[rgba(245,236,224,0.16)] bg-[#080605] px-3 py-2 text-sm text-[#f5ece0] focus:border-[#f0b265] focus:outline-none"
                      >
                        <option value="1 Guest">1 Guest</option>
                        <option value="2 Guests">2 Guests</option>
                        <option value="4 Guests">4 Guests</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="reserve-day"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#b0a190]"
                      >
                        Day
                      </label>
                      <select
                        id="reserve-day"
                        value={visitDate}
                        onChange={(e) => setVisitDate(e.target.value)}
                        className="mt-1 w-full border border-[rgba(245,236,224,0.16)] bg-[#080605] px-3 py-2 text-sm text-[#f5ece0] focus:border-[#f0b265] focus:outline-none"
                      >
                        <option value="Today">Today</option>
                        <option value="Tomorrow">Tomorrow</option>
                        <option value="This Saturday">This Saturday</option>
                        <option value="This Sunday">This Sunday</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="reserve-time"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#b0a190]"
                      >
                        Seating
                      </label>
                      <select
                        id="reserve-time"
                        value={visitTime}
                        onChange={(e) => setVisitTime(e.target.value)}
                        className="mt-1 w-full border border-[rgba(245,236,224,0.16)] bg-[#080605] px-3 py-2 text-sm text-[#f5ece0] focus:border-[#f0b265] focus:outline-none"
                      >
                        <option value="09:00 AM">09:00 AM</option>
                        <option value="10:30 AM">10:30 AM</option>
                        <option value="02:00 PM">02:00 PM</option>
                        <option value="04:30 PM">04:30 PM</option>
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="mt-4 w-full border border-[rgba(240,178,101,0.45)] bg-[#1a130d] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#f5ece0] hover:border-[#f0b265] hover:bg-[#f0b265] hover:text-[#080605] transition-colors cursor-pointer"
                  >
                    Reserve Seat
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="relative min-h-[320px] overflow-hidden border border-[rgba(245,236,224,0.12)] bg-[#110d0a] lg:col-span-6">
            <ResilientShopImage
              src="/assets/aistudio/771509892_1796934050661153_3b4ddbd7.jpg"
              alt="Maison Noir dual-boiler commercial espresso bar in SoHo"
              title="Maison Noir Espresso Bar"
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080605]/70 via-transparent to-transparent"
            />
          </div>
        </div>
      </section>

      {/* Quiet Coffee Shop Footer */}
      <footer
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
                Specialty espresso bar and micro-roastery pouring small-batch
                dark-roasted Arabica into pre-warmed obsidian stoneware.
              </p>
              <p className="mt-3 text-xs tracking-[0.08em] text-[#b0a190]/80">
                {CAFE_INFO.addressLine1} · {CAFE_INFO.phone}
              </p>
            </div>

            <div className="md:col-span-4">
              <div className="text-[11px] uppercase tracking-[0.24em] text-[#f0b265]">
                Ritual &amp; Menu
              </div>
              <ul className="mt-4 grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-[#b0a190]">
                {CHAPTERS.map((chap) => (
                  <li key={chap.id}>
                    <button
                      type="button"
                      onClick={() => onJumpToChapter(chap.scrollStop)}
                      className="tabular-nums hover:text-[#f5ece0] transition-colors cursor-pointer"
                    >
                      {chap.number} · {chap.navLabel}
                    </button>
                  </li>
                ))}
                <li>
                  <a href="#menu" className="hover:text-[#f5ece0] transition-colors">
                    Espresso Menu
                  </a>
                </li>
                <li>
                  <a
                    href="#roastery"
                    className="hover:text-[#f5ece0] transition-colors"
                  >
                    House Roasts
                  </a>
                </li>
                <li>
                  <a href="#visit" className="hover:text-[#f5ece0] transition-colors">
                    Visit SoHo Bar
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 md:text-right">
              <div className="text-[11px] uppercase tracking-[0.24em] text-[#f0b265]">
                Replay Hero
              </div>
              <button
                type="button"
                onClick={onReplayRitual}
                className="mt-4 inline-flex items-center gap-2 border border-[rgba(245,236,224,0.18)] px-4 py-2 text-[12px] uppercase tracking-[0.16em] text-[#f5ece0] hover:border-[#f0b265] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowUp className="h-3.5 w-3.5 text-[#f0b265]" />
                Back to Top
              </button>
            </div>
          </div>

          <div className="mt-12 flex flex-col justify-between gap-4 border-t border-[rgba(245,236,224,0.08)] pt-6 text-xs text-[#b0a190]/80 sm:flex-row sm:items-center">
            <span>© 2026 Maison Noir Coffee Co. All rights reserved.</span>
            <span>{CAFE_INFO.email} · Roasted &amp; Pulled to Order</span>
          </div>
        </div>
      </footer>

      {/* Quick Customize & Order Modal */}
      <AnimatePresence>
        {inspectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setInspectedItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="item-dialog-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.3, ease: LUXURY_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative grid w-full max-w-3xl grid-cols-1 overflow-hidden border border-[rgba(245,236,224,0.18)] bg-[#110d0a] md:grid-cols-12"
            >
              <button
                type="button"
                aria-label="Close item customization"
                onClick={() => setInspectedItem(null)}
                className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center border border-[rgba(245,236,224,0.2)] bg-[#080605]/85 text-[#f5ece0] hover:border-[#f0b265] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="aspect-[4/3] w-full bg-[#080605] md:col-span-6 md:aspect-auto">
                <ResilientShopImage
                  src={inspectedItem.image}
                  alt={inspectedItem.alt}
                  title={inspectedItem.title}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
                <div>
                  <div className="tabular-nums text-[12px] uppercase tracking-[0.18em] text-[#b0a190]">
                    <span className="text-[#f0b265]">
                      {inspectedItem.categoryLabel}
                    </span>
                    <span aria-hidden="true" className="mx-2 opacity-40">
                      ·
                    </span>
                    <span>{inspectedItem.meta}</span>
                  </div>

                  <h3
                    id="item-dialog-title"
                    className="font-serif-display mt-2 text-3xl font-medium text-[#f5ece0]"
                  >
                    {inspectedItem.title}
                  </h3>

                  <p className="mt-3 text-[14px] leading-relaxed text-[#b0a190]">
                    {inspectedItem.description}
                  </p>

                  <div className="mt-6">
                    <span className="block text-[11px] uppercase tracking-[0.2em] text-[#b0a190]">
                      Select {inspectedItem.optionLabel}
                    </span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {inspectedItem.options.map((opt) => {
                        const selected = getOption(inspectedItem) === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setSelectedOptions((prev) => ({
                                ...prev,
                                [inspectedItem.id]: opt,
                              }))
                            }
                            className={`border px-3 py-1.5 text-xs tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                              selected
                                ? 'border-[#f0b265] bg-[#f0b265] text-[#080605] font-medium'
                                : 'border-[rgba(245,236,224,0.16)] text-[#b0a190] hover:text-[#f5ece0]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-8 border-t border-[rgba(245,236,224,0.1)] pt-5">
                  <div className="flex items-center justify-between gap-4">
                    <div className="inline-flex items-center border border-[rgba(245,236,224,0.16)] bg-[#080605]">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                        className="px-3 py-2 text-sm text-[#b0a190] hover:text-[#f5ece0] cursor-pointer"
                      >
                        -
                      </button>
                      <span className="tabular-nums px-3 text-sm text-[#f5ece0]">
                        {modalQty}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => setModalQty((q) => Math.min(12, q + 1))}
                        className="px-3 py-2 text-sm text-[#b0a190] hover:text-[#f5ece0] cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onAddToBag(
                          inspectedItem,
                          getOption(inspectedItem),
                          modalQty,
                        );
                        setInspectedItem(null);
                      }}
                      className="flex-1 bg-[#f0b265] px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#080605] hover:bg-[#f5c07d] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Add · ${(inspectedItem.price * modalQty).toFixed(2)}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
