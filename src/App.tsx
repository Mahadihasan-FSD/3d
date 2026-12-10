import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { RitualStage } from './components/RitualStage';
import { ElementsShowcase } from './components/ElementsShowcase';
import {
  createCoffeeRitualScene,
  type RitualSceneController,
} from './scene/CoffeeRitualScene';

export default function App() {
  const trackRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const hintRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<RitualSceneController | null>(null);

  const [activeChapter, setActiveChapter] = useState(0);
  const [pastHero, setPastHero] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const prefersReducedMotion = useCallback(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const track = trackRef.current;
    if (!canvas || !track) return;

    const reduce = prefersReducedMotion();
    let lastChapter = -1;
    let lastPast = false;

    const readScroll = () => {
      const max = Math.max(1, track.offsetHeight - window.innerHeight);
      const raw = (window.scrollY - track.offsetTop) / max;
      const clamped = raw < 0 ? 0 : raw > 1 ? 1 : raw;

      controllerRef.current?.setTargetProgress(clamped);

      const isPast = window.scrollY > track.offsetTop + max * 0.96;
      if (isPast !== lastPast) {
        lastPast = isPast;
        setPastHero(isPast);
      }

      // Keep fallback chapter in sync even if WebGL isn't running
      if (!controllerRef.current) {
        const idx =
          clamped < 0.16
            ? 0
            : clamped < 0.4
              ? 1
              : clamped < 0.6
                ? 2
                : clamped < 0.81
                  ? 3
                  : 4;
        if (idx !== lastChapter) {
          lastChapter = idx;
          setActiveChapter(idx);
        }
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${clamped})`;
        }
        if (hintRef.current) {
          hintRef.current.style.opacity = clamped > 0.012 ? '0' : '1';
        }
      }
    };

    const controller = createCoffeeRitualScene(canvas, reduce, {
      onReady: () => {
        setSceneReady(true);
      },
      onWebGLError: () => {
        setWebglFailed(true);
        setSceneReady(true);
      },
      onFrame: (progress, chapterIndex) => {
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${progress})`;
        }
        if (hintRef.current) {
          const hidden = progress > 0.012;
          hintRef.current.style.opacity = hidden ? '0' : '1';
          hintRef.current.style.pointerEvents = hidden ? 'none' : 'auto';
        }
        if (chapterIndex !== lastChapter) {
          lastChapter = chapterIndex;
          setActiveChapter(chapterIndex);
        }
      },
    });

    controllerRef.current = controller;

    if (!controller) {
      setWebglFailed(true);
      setSceneReady(true);
    }

    // Safety fallback to ensure entrance veil never hangs
    const safetyTimer = window.setTimeout(() => {
      setSceneReady(true);
    }, 850);

    const onResize = () => {
      controllerRef.current?.resize();
      readScroll();
    };

    window.addEventListener('scroll', readScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    readScroll();

    return () => {
      window.clearTimeout(safetyTimer);
      window.removeEventListener('scroll', readScroll);
      window.removeEventListener('resize', onResize);
      controllerRef.current?.dispose();
      controllerRef.current = null;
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

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#080605] text-[#f5ece0]">
        <Navbar
          pastHero={pastHero}
          onJumpToChapter={scrollToStop}
          onJumpToSection={scrollToSection}
          onReplayRitual={replayRitual}
        />

        <main>
          <RitualStage
            trackRef={trackRef}
            canvasRef={canvasRef}
            progressBarRef={progressBarRef}
            hintRef={hintRef}
            activeChapter={activeChapter}
            sceneReady={sceneReady}
            webglFailed={webglFailed}
            onSelectChapter={scrollToStop}
            onStartScroll={() => scrollToStop(0.29)}
          />

          <ElementsShowcase
            onReplayRitual={replayRitual}
            onJumpToChapter={scrollToStop}
          />
        </main>
      </div>
    </MotionConfig>
  );
}
