import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { RitualStage } from './components/RitualStage';
import { CoffeeShopSections } from './components/CoffeeShopSections';
import { CartDrawer, type CartItem } from './components/CartDrawer';
import type { ShopItem } from './data/maisonNoir';

const SCRUB_VIDEO_URL = '/assets/aistudio/maison_noir_ritual_scrub.mp4';
const FALLBACK_VIDEO_URL = '/assets/aistudio/Coffee_making_e81436c0.mp4';

const chapterForProgress = (p: number) =>
  p < 0.17 ? 0 : p < 0.43 ? 1 : p < 0.62 ? 2 : p < 0.78 ? 3 : 4;

export default function App() {
  const trackRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoLayerRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const hintRef = useRef<HTMLDivElement | null>(null);

  const [activeChapter, setActiveChapter] = useState(0);
  const [pastHero, setPastHero] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const prefersReducedMotion = useCallback(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  useEffect(() => {
    const video = videoRef.current;
    const track = trackRef.current;
    if (!video || !track) return;

    const reduce = prefersReducedMotion();
    let disposed = false;
    let targetProgress = 0;
    let curProgress = 0;
    let lastChapter = -1;
    let lastPast = false;
    let rafId = 0;
    let blobUrl: string | null = null;
    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let triedFallbackSrc = false;

    const abortController = new AbortController();

    const readScroll = () => {
      const max = Math.max(1, track.offsetHeight - window.innerHeight);
      const raw = (window.scrollY - track.offsetTop) / max;
      targetProgress = raw < 0 ? 0 : raw > 1 ? 1 : raw;

      const isPast = window.scrollY > track.offsetTop + max * 0.96;
      if (isPast !== lastPast) {
        lastPast = isPast;
        setPastHero(isPast);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reduce || e.pointerType !== 'mouse') return;
      pointerTargetX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerTargetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const markReady = () => {
      if (!disposed) {
        setSceneReady(true);
      }
    };

    const onLoadedData = () => {
      if (disposed) return;
      if (
        video.currentTime === 0 &&
        Number.isFinite(video.duration) &&
        video.duration > 0.1
      ) {
        try {
          video.currentTime = 0.001;
        } catch {
          // Ignore seek errors before ready
        }
      }
      markReady();
    };

    const onVideoError = () => {
      if (disposed) return;
      if (!triedFallbackSrc) {
        triedFallbackSrc = true;
        video.src = FALLBACK_VIDEO_URL;
        video.load();
        return;
      }
      setVideoFailed(true);
      markReady();
    };

    video.addEventListener('loadeddata', onLoadedData);
    video.addEventListener('canplay', markReady);
    video.addEventListener('error', onVideoError);

    // Paint frame 0 immediately via streaming URL, then swap seamlessly to RAM Blob while still near frame 0
    video.src = SCRUB_VIDEO_URL;
    video.load();

    fetch(SCRUB_VIDEO_URL, { signal: abortController.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Video fetch failed');
        return res.blob();
      })
      .then((blob) => {
        if (disposed || targetProgress > 0.025 || curProgress > 0.025) return;
        blobUrl = URL.createObjectURL(blob);
        video.src = blobUrl;
        video.load();
      })
      .catch(() => {
        // Already streaming directly via SCRUB_VIDEO_URL
      });

    // Safety fallback so entrance veil never hangs
    const safetyTimer = window.setTimeout(markReady, 2200);

    let prevTime = performance.now();
    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      if (reduce) {
        curProgress = targetProgress;
      } else {
        const factor = 1 - Math.exp(-11 * dt);
        curProgress += (targetProgress - curProgress) * factor;
        if (Math.abs(targetProgress - curProgress) < 0.0001) {
          curProgress = targetProgress;
        }
      }

      // Sync 60fps keyframe-dense video playhead smoothly
      const duration = video.duration;
      if (
        Number.isFinite(duration) &&
        duration > 0.2 &&
        video.readyState >= 2 &&
        !video.seeking
      ) {
        const maxT = Math.max(0.05, duration - 0.03);
        const targetTime = Math.min(maxT, Math.max(0.001, curProgress * maxT));
        if (Math.abs(video.currentTime - targetTime) > 0.005) {
          video.currentTime = targetTime;
        }
      }

      // Subtle damped pointer micro-parallax on video container (desktop only)
      if (!reduce && videoLayerRef.current) {
        const pf = 1 - Math.exp(-4.5 * dt);
        pointerX += (pointerTargetX - pointerX) * pf;
        pointerY += (pointerTargetY - pointerY) * pf;
        const tx = -pointerX * 7;
        const ty = -pointerY * 5;
        videoLayerRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(1.028)`;
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${curProgress})`;
      }

      if (hintRef.current) {
        const hidden = curProgress > 0.012;
        hintRef.current.style.opacity = hidden ? '0' : '1';
        hintRef.current.style.pointerEvents = hidden ? 'none' : 'auto';
      }

      const idx = chapterForProgress(curProgress);
      if (idx !== lastChapter) {
        lastChapter = idx;
        setActiveChapter(idx);
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', readScroll, { passive: true });
    window.addEventListener('resize', readScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    readScroll();
    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      abortController.abort();
      window.clearTimeout(safetyTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', readScroll);
      window.removeEventListener('resize', readScroll);
      window.removeEventListener('pointermove', onPointerMove);
      video.removeEventListener('loadeddata', onLoadedData);
      video.removeEventListener('canplay', markReady);
      video.removeEventListener('error', onVideoError);
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [prefersReducedMotion]);

  const scrollToStop = useCallback(
    (scrollStop: number) => {
      const track = trackRef.current;
      if (!track) return;
      const max = Math.max(1, track.offsetHeight - window.innerHeight);
      const top = track.offsetTop + max * scrollStop;
      window.scrollTo({
        top,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    },
    [prefersReducedMotion],
  );

  const scrollToSection = useCallback(
    (sectionId: string) => {
      const el = document.getElementById(sectionId);
      if (!el) return;
      el.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    },
    [prefersReducedMotion],
  );

  const replayRitual = useCallback(() => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, [prefersReducedMotion]);

  const handleAddToBag = useCallback(
    (item: ShopItem, chosenOption: string, qty = 1) => {
      const key = `${item.id}::${chosenOption}`;
      setCartItems((prev) => {
        const existing = prev.find((ci) => ci.key === key);
        if (existing) {
          return prev.map((ci) =>
            ci.key === key ? { ...ci, quantity: ci.quantity + qty } : ci,
          );
        }
        return [
          ...prev,
          {
            key,
            id: item.id,
            title: item.title,
            option: chosenOption,
            price: item.price,
            image: item.image,
            quantity: qty,
          },
        ];
      });
    },
    [],
  );

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const bagCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#080605] text-[#f5ece0]">
        <Navbar
          pastHero={pastHero}
          bagCount={bagCount}
          onJumpToChapter={scrollToStop}
          onJumpToSection={scrollToSection}
          onReplayRitual={replayRitual}
          onOpenBag={() => setBagOpen(true)}
        />

        <main>
          <RitualStage
            trackRef={trackRef}
            videoRef={videoRef}
            videoLayerRef={videoLayerRef}
            progressBarRef={progressBarRef}
            hintRef={hintRef}
            activeChapter={activeChapter}
            sceneReady={sceneReady}
            videoFailed={videoFailed}
            onSelectChapter={scrollToStop}
            onStartScroll={() => scrollToStop(0.28)}
          />

          <CoffeeShopSections
            onReplayRitual={replayRitual}
            onJumpToChapter={scrollToStop}
            onAddToBag={handleAddToBag}
          />
        </main>

        <CartDrawer
          open={bagOpen}
          items={cartItems}
          onClose={() => setBagOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onClearCart={handleClearCart}
        />
      </div>
    </MotionConfig>
  );
}
