import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';

export interface CartItem {
  key: string;
  id: string;
  title: string;
  option: string;
  price: number;
  image: string;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [pickupWindow, setPickupWindow] = useState('ASAP (10–15 min)');
  const [customerName, setCustomerName] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    name: string;
    pickup: string;
    total: number;
    count: number;
  } | null>(null);
  const [nameError, setNameError] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.08875;
  const total = subtotal + tax;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setNameError(true);
      return;
    }
    setNameError(false);
    const code = `MN-${Math.floor(100 + Math.random() * 899)}`;
    setConfirmedOrder({
      orderNumber: code,
      name: customerName.trim(),
      pickup: pickupWindow,
      total,
      count: itemCount,
    });
    onClearCart();
  };

  const handleStartNewOrder = () => {
    setConfirmedOrder(null);
    setCustomerName('');
    setOrderNote('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-bag-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75"
          />

          {/* Slide-over drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.38, ease: LUXURY_EASE }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[rgba(245,236,224,0.14)] bg-[#0d0a08] text-[#f5ece0]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[rgba(245,236,224,0.12)] px-6 py-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.24em] text-[#f0b265]">
                  Counter Pickup
                </p>
                <h2
                  id="order-bag-title"
                  className="font-serif-display mt-0.5 text-2xl font-medium text-[#f5ece0]"
                >
                  Your Order Bag
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close order bag"
                onClick={onClose}
                className="inline-flex h-10 w-10 items-center justify-center border border-[rgba(245,236,224,0.16)] text-[#f5ece0] hover:border-[#f0b265] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {confirmedOrder ? (
                <div className="border border-[rgba(240,178,101,0.35)] bg-[#140f0b] p-6">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#f0b265]">
                    <Check className="h-4 w-4" />
                    <span>Order Confirmed</span>
                  </div>
                  <h3 className="font-serif-display mt-3 text-3xl text-[#f5ece0]">
                    #{confirmedOrder.orderNumber}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#b0a190]">
                    Thank you, {confirmedOrder.name}. Your {confirmedOrder.count}{' '}
                    {confirmedOrder.count === 1 ? 'item is' : 'items are'} now
                    queued at our SoHo espresso bar.
                  </p>

                  <div className="mt-6 space-y-2.5 border-t border-[rgba(245,236,224,0.1)] pt-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#b0a190]">Pickup Window</span>
                      <span className="text-[#f5ece0]">{confirmedOrder.pickup}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#b0a190]">Bar Location</span>
                      <span className="text-[#f5ece0]">428 Mercer St, SoHo</span>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span className="text-[#b0a190]">Total Due at Bar</span>
                      <span className="tabular-nums text-[#f0b265]">
                        ${confirmedOrder.total.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleStartNewOrder}
                    className="mt-6 w-full border border-[rgba(240,178,101,0.45)] bg-[#1b140e] px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#f5ece0] hover:border-[#f0b265] transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <ShoppingBag className="h-8 w-8 text-[#f0b265]/55" />
                  <h3 className="font-serif-display mt-4 text-2xl text-[#f5ece0]">
                    Your bag is empty
                  </h3>
                  <p className="mt-2 max-w-[28ch] text-sm leading-relaxed text-[#b0a190]">
                    Add freshly pulled espresso, cold brew, or house-roasted
                    beans from our menu to place a counter pickup order.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 border border-[rgba(240,178,101,0.4)] px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-[#f5ece0] hover:border-[#f0b265] transition-colors cursor-pointer"
                  >
                    Browse Menu
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="flex gap-4 border-b border-[rgba(245,236,224,0.1)] pb-5"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="h-20 w-24 shrink-0 border border-[rgba(245,236,224,0.1)] object-cover"
                      />
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-serif-display text-lg font-medium text-[#f5ece0]">
                              {item.title}
                            </h3>
                            <p className="text-xs text-[#b0a190]">{item.option}</p>
                          </div>
                          <span className="tabular-nums text-sm text-[#f5ece0]">
                            ${(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[rgba(245,236,224,0.16)] bg-[#140f0b]">
                            <button
                              type="button"
                              aria-label={`Decrease ${item.title} quantity`}
                              onClick={() => onUpdateQty(item.key, -1)}
                              className="flex h-7 w-7 items-center justify-center text-[#b0a190] hover:text-[#f5ece0] cursor-pointer"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="tabular-nums px-2.5 text-xs text-[#f5ece0]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase ${item.title} quantity`}
                              onClick={() => onUpdateQty(item.key, 1)}
                              className="flex h-7 w-7 items-center justify-center text-[#b0a190] hover:text-[#f5ece0] cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            aria-label={`Remove ${item.title}`}
                            onClick={() => onRemoveItem(item.key)}
                            className="inline-flex items-center gap-1 text-xs text-[#b0a190] hover:text-[#f0b265] transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer Checkout Form */}
            {items.length > 0 && !confirmedOrder && (
              <form
                onSubmit={handleCheckout}
                className="border-t border-[rgba(245,236,224,0.12)] bg-[#110d0a] px-6 py-5"
              >
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="pickup-window"
                      className="block text-[11px] uppercase tracking-[0.2em] text-[#b0a190]"
                    >
                      Pickup Time
                    </label>
                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                      {['ASAP (10–15 min)', 'In 30 min', 'In 1 hour'].map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setPickupWindow(slot)}
                          className={`border px-2 py-2 text-[11px] tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap truncate ${
                            pickupWindow === slot
                              ? 'border-[#f0b265] bg-[#f0b265] text-[#080605] font-medium'
                              : 'border-[rgba(245,236,224,0.14)] text-[#b0a190] hover:text-[#f5ece0]'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="pickup-name"
                        className="block text-[11px] uppercase tracking-[0.2em] text-[#b0a190]"
                      >
                        Name for Cup
                      </label>
                      <input
                        id="pickup-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => {
                          setCustomerName(e.target.value);
                          if (nameError) setNameError(false);
                        }}
                        placeholder="e.g. Nadia"
                        className={`mt-1 w-full border bg-[#080605] px-3 py-2 text-sm text-[#f5ece0] placeholder:text-[#b0a190]/45 focus:outline-none ${
                          nameError
                            ? 'border-[#ff8a3c]'
                            : 'border-[rgba(245,236,224,0.16)] focus:border-[#f0b265]'
                        }`}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="pickup-note"
                        className="block text-[11px] uppercase tracking-[0.2em] text-[#b0a190]"
                      >
                        Barista Note
                      </label>
                      <input
                        id="pickup-note"
                        type="text"
                        value={orderNote}
                        onChange={(e) => setOrderNote(e.target.value)}
                        placeholder="Extra hot, sugar on side"
                        className="mt-1 w-full border border-[rgba(245,236,224,0.16)] bg-[#080605] px-3 py-2 text-sm text-[#f5ece0] placeholder:text-[#b0a190]/45 focus:border-[#f0b265] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 border-t border-[rgba(245,236,224,0.1)] pt-4 text-sm">
                  <div className="flex justify-between text-[#b0a190]">
                    <span>Subtotal</span>
                    <span className="tabular-nums">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[#b0a190]">
                    <span>Tax</span>
                    <span className="tabular-nums">${tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between pt-1 text-base font-medium text-[#f5ece0]">
                    <span>Total</span>
                    <span className="tabular-nums text-[#f0b265]">
                      ${total.toFixed(2)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-4 w-full bg-[#f0b265] px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#080605] hover:bg-[#f5c07d] transition-colors cursor-pointer"
                >
                  Place Pickup Order · ${total.toFixed(2)}
                </button>
              </form>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
