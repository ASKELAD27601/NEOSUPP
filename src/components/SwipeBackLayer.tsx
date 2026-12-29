import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft } from 'lucide-react';

interface SwipeBackLayerProps {
  canGoBack: boolean;
  isBlocked?: boolean;
  onGoBack: () => void;
  children: React.ReactNode;
}

const EDGE_START_PX = 84;
const TRIGGER_DISTANCE_PX = 76;
const MAX_PULL_PX = 132;

function isInsideHorizontalScroller(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.closest('input, textarea, select, [data-no-swipe-back="true"]')) {
    return true;
  }
  let el: HTMLElement | null = target;
  while (el && el !== document.body) {
    const style = window.getComputedStyle(el);
    const overflowX = style.overflowX;
    if (
      (overflowX === 'auto' || overflowX === 'scroll') &&
      el.scrollWidth > el.clientWidth + 4
    ) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

export const SwipeBackLayer: React.FC<SwipeBackLayerProps> = ({
  canGoBack,
  isBlocked = false,
  onGoBack,
  children,
}) => {
  const [dragDistance, setDragDistance] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const trackingRef = useRef<{
    active: boolean;
    locked: boolean;
    startX: number;
    startY: number;
    startTime: number;
    distance: number;
  }>({
    active: false,
    locked: false,
    startX: 0,
    startY: 0,
    startTime: 0,
    distance: 0,
  });

  const onGoBackRef = useRef(onGoBack);
  onGoBackRef.current = onGoBack;

  useEffect(() => {
    const resetGesture = () => {
      trackingRef.current.active = false;
      trackingRef.current.locked = false;
      trackingRef.current.distance = 0;
      setIsDragging(false);
      setDragDistance(0);
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (!canGoBack || isBlocked || e.touches.length !== 1) return;
      const touch = e.touches[0];
      if (touch.clientX > EDGE_START_PX) return;
      if (isInsideHorizontalScroller(e.target)) return;

      trackingRef.current = {
        active: true,
        locked: false,
        startX: touch.clientX,
        startY: touch.clientY,
        startTime: performance.now(),
        distance: 0,
      };
    };

    const handleTouchMove = (e: TouchEvent) => {
      const state = trackingRef.current;
      if (!state.active || e.touches.length !== 1) return;

      const touch = e.touches[0];
      const dx = touch.clientX - state.startX;
      const dy = touch.clientY - state.startY;

      if (!state.locked) {
        if (Math.abs(dy) > 14 && Math.abs(dy) >= Math.abs(dx)) {
          resetGesture();
          return;
        }
        if (dx < -8) {
          resetGesture();
          return;
        }
        if (dx > 12 && dx > Math.abs(dy) * 1.35) {
          state.locked = true;
          setIsDragging(true);
        } else {
          return;
        }
      }

      if (dx <= 0) {
        state.distance = 0;
        setDragDistance(0);
        return;
      }

      // Rubber-band resistance curve past MAX_PULL_PX
      const damped =
        dx <= MAX_PULL_PX
          ? dx
          : MAX_PULL_PX + (dx - MAX_PULL_PX) * 0.25;
      state.distance = damped;
      setDragDistance(damped);
    };

    const handleTouchEnd = () => {
      const state = trackingRef.current;
      if (!state.active) return;

      const elapsed = Math.max(1, performance.now() - state.startTime);
      const velocity = state.distance / elapsed;
      const shouldCommit =
        state.locked && (state.distance >= TRIGGER_DISTANCE_PX || (velocity > 0.45 && state.distance > 36));

      resetGesture();
      if (shouldCommit) {
        onGoBackRef.current();
      }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', resetGesture, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', resetGesture);
    };
  }, [canGoBack, isBlocked]);

  const progress = Math.min(1, dragDistance / TRIGGER_DISTANCE_PX);
  const isReady = dragDistance >= TRIGGER_DISTANCE_PX;

  return (
    <div className="relative flex-1 flex flex-col">
      {/* Liquid Glass Edge-Swipe Back Indicator */}
      {isDragging && dragDistance > 4 && (
        <div
          aria-hidden="true"
          style={{
            transform: `translate3d(${Math.min(dragDistance * 0.52, 46) - 18}px, -50%, 0) scale(${
              0.78 + progress * 0.28
            })`,
            opacity: Math.min(1, progress * 1.25),
          }}
          className={`fixed left-3 top-1/2 z-50 pointer-events-none flex items-center gap-1.5 h-11 rounded-full px-3 transition-colors duration-150 ${
            isReady
              ? 'bg-[#3B82F6] text-white shadow-[0_12px_28px_rgba(59,130,246,0.45)]'
              : 'liquid-glass-pill text-[#111111] dark:text-[#F5F5F7]'
          }`}
        >
          <ChevronLeft className="w-5 h-5" strokeWidth={2.2} />
        </div>
      )}

      {/* Content yields smoothly with horizontal finger drag */}
      <div
        style={{
          transform:
            isDragging && dragDistance > 0
              ? `translate3d(${Math.min(dragDistance * 0.24, 34)}px, 0, 0)`
              : 'translate3d(0, 0, 0)',
          transition: isDragging
            ? 'none'
            : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="flex-1 flex flex-col will-change-transform"
      >
        {children}
      </div>
    </div>
  );
};
