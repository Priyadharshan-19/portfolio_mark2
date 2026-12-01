'use client';

/**
 * Throw-deck for field photos. Physics adapted from kokonutui "Throw Deck"
 * (MIT): drag a card away, release with speed to throw it under the pile.
 * Tap the top card to open details. Arrow keys cycle.
 */

import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from 'motion/react';
import {
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { AboutPhotoItem } from '@/data/types';
import { cn } from '@/lib/cn';

interface FieldDeckProps {
  photos: readonly AboutPhotoItem[];
  /** Lamp state: unlit photos fall back to a dim, desaturated look. */
  lit: boolean;
  /** Called with the index (in `photos`) of the new top card. */
  onTopChange?: (index: number) => void;
}

// ---------------------------------------------------------------------------
// Physics
// ---------------------------------------------------------------------------

const TILTS = [0, -2, 1.5, -1];
const SLOT_Y = 9;
const SLOT_SCALE = 0.035;
const MAX_SLOT = TILTS.length - 1;

const MAX_DRAG_ROTATION = 18;
const THROW_VELOCITY = 0.5;
const THROW_DISTANCE = 0.35;
const TAP_SLOP = 5;
const VELOCITY_WINDOW = 90;

const HOME = { k: 420, c: 30 };
const FLIGHT = { k: 150, c: 15 };
const RETURN = { k: 240, c: 26 };

const TOP_Z = 1000;

type Phase = 'rest' | 'drag' | 'out' | 'return';

interface Pose {
  x: number;
  y: number;
  r: number;
  s: number;
}

interface Body extends Pose {
  vx: number;
  vy: number;
  vr: number;
  vs: number;
  phase: Phase;
  out: Pose;
  dx: number;
  dy: number;
  z: number | null;
  apexZ: number | null;
}

interface Drag {
  pointerId: number;
  index: number;
  startX: number;
  startY: number;
  baseX: number;
  baseY: number;
  width: number;
  lever: number;
  moved: boolean;
  samples: { t: number; x: number; y: number }[];
}

function slotPose(depth: number): Pose {
  const d = Math.min(depth, MAX_SLOT);
  return { x: 0, y: d * SLOT_Y, r: TILTS[d] ?? 0, s: 1 - d * SLOT_SCALE };
}

function lerpPose(a: Pose, b: Pose, t: number): Pose {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    r: a.r + (b.r - a.r) * t,
    s: a.s + (b.s - a.s) * t,
  };
}

function poseTransform({ x, y, r, s }: Pose) {
  return `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${r.toFixed(3)}deg) scale(${s.toFixed(4)})`;
}

function makeBody(depth: number): Body {
  const pose = slotPose(depth);
  return {
    ...pose,
    vx: 0,
    vy: 0,
    vr: 0,
    vs: 0,
    phase: 'rest',
    out: pose,
    dx: 1,
    dy: 0,
    z: null,
    apexZ: null,
  };
}

function springAxis(
  value: number,
  velocity: number,
  target: number,
  spring: { k: number; c: number },
  dt: number
) {
  const accel = -spring.k * (value - target) - spring.c * velocity;
  const v = velocity + accel * dt;
  return [value + v * dt, v] as const;
}

function stepBody(body: Body, target: Pose, dt: number) {
  let spring = HOME;
  if (body.phase === 'out') spring = FLIGHT;
  else if (body.phase === 'return') spring = RETURN;

  // Sub-step so a stiff spring stays stable on a slow frame.
  const steps = Math.max(1, Math.ceil(dt * 240));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    [body.x, body.vx] = springAxis(body.x, body.vx, target.x, spring, h);
    [body.y, body.vy] = springAxis(body.y, body.vy, target.y, spring, h);
    [body.r, body.vr] = springAxis(body.r, body.vr, target.r, spring, h);
    [body.s, body.vs] = springAxis(body.s, body.vs, target.s, spring, h);
  }
}

function isSettled(body: Body, target: Pose) {
  return (
    Math.abs(body.x - target.x) < 0.1 &&
    Math.abs(body.y - target.y) < 0.1 &&
    Math.abs(body.r - target.r) < 0.02 &&
    Math.abs(body.s - target.s) < 0.0005 &&
    Math.abs(body.vx) + Math.abs(body.vy) < 2 &&
    Math.abs(body.vr) < 1 &&
    Math.abs(body.vs) < 0.01
  );
}

function clearance(w: number, h: number, ux: number, uy: number) {
  const along = Math.min(
    ux === 0 ? Number.POSITIVE_INFINITY : w / Math.abs(ux),
    uy === 0 ? Number.POSITIVE_INFINITY : h / Math.abs(uy)
  );
  return along + 24;
}

function releaseVelocity(samples: Drag['samples']) {
  const last = samples.at(-1);
  const first = samples.find(
    (sample) => last && last.t - sample.t <= VELOCITY_WINDOW
  );
  if (!(first && last) || last.t - first.t < 8) return { vx: 0, vy: 0 };
  const dt = last.t - first.t;
  return { vx: (last.x - first.x) / dt, vy: (last.y - first.y) / dt };
}

function cardState(phase: Phase) {
  if (phase === 'drag') return 'drag';
  return phase === 'rest' ? 'rest' : 'fly';
}

// ---------------------------------------------------------------------------
// Shared bits
// ---------------------------------------------------------------------------

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const LAYOUT_SPRING = { type: 'spring', duration: 0.45, bounce: 0 } as const;

const pad = (n: number) => String(n).padStart(2, '0');

/** Shared by the pile and its controls so their edges line up. */
const DECK_WIDTH =
  'w-[calc(100%-1.5rem)] max-w-[22rem] sm:w-[calc(100%-9rem)]';

const CHIP =
  'rounded border border-[rgba(34,211,238,0.30)] bg-[rgba(34,211,238,0.12)] px-2 py-1 font-mono text-[11px] leading-none tracking-[0.08em] text-security';

const NAV_BUTTON =
  'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[rgba(250,250,250,0.08)] bg-surface text-accent transition-colors duration-150 hover:border-[rgba(229,229,229,0.24)] hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:translate-y-px';

/** The lamp's effect on a photo. Filter-only, so it stays on the GPU. */
function lightClass(lit: boolean) {
  return lit
    ? 'brightness-[0.95] contrast-[1.04] saturate-[0.9]'
    : 'brightness-[0.32] contrast-[1.05] saturate-[0.35]';
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function FieldDeck({ photos, lit, onTopChange }: FieldDeckProps) {
  const count = photos.length;
  const [order, setOrder] = useState(() => photos.map((_, i) => i));
  const [openId, setOpenId] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();

  const orderRef = useRef(order);
  const bodies = useRef<Body[]>(photos.map((_, i) => makeBody(i)));
  const nodes = useRef<(HTMLButtonElement | null)[]>([]);
  const drag = useRef<Drag | null>(null);
  const progress = useRef(0);
  const raf = useRef(0);
  const last = useRef(0);
  const reduced = useRef(false);
  const suppressClick = useRef(false);
  const focusTop = useRef(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onTopChangeRef = useRef(onTopChange);
  onTopChangeRef.current = onTopChange;
  reduced.current = reduceMotion === true;

  const write = useCallback((index: number, depth: number) => {
    const node = nodes.current[index];
    const body = bodies.current[index];
    if (!(node && body)) return;
    node.style.transform = poseTransform(body);
    node.style.zIndex = String(body.z ?? orderRef.current.length - depth);
    const state = cardState(body.phase);
    if (node.dataset.state !== state) node.dataset.state = state;
  }, []);

  const targetFor = useCallback((body: Body, depth: number): Pose => {
    if (body.phase === 'out') return body.out;
    const pose = slotPose(depth);
    if (depth > 0 && progress.current > 0) {
      return lerpPose(pose, slotPose(depth - 1), progress.current * 0.6);
    }
    return pose;
  }, []);

  const advance = useCallback(
    (index: number, depth: number, dt: number) => {
      const body = bodies.current[index];
      if (!body) return false;
      if (body.phase === 'drag') {
        write(index, depth);
        return true;
      }
      if (reduced.current && body.phase === 'out') {
        body.phase = 'rest';
        body.z = null;
      }
      const target = targetFor(body, depth);
      if (reduced.current) {
        Object.assign(body, target, { vx: 0, vy: 0, vr: 0, vs: 0 });
      } else {
        stepBody(body, target, dt);
      }
      // Top of the arc: stop travelling outward, swap layer, head home.
      if (body.phase === 'out' && body.vx * body.dx + body.vy * body.dy <= 0) {
        body.phase = 'return';
        body.z = body.apexZ;
      }
      const settled = isSettled(body, target);
      if (settled && body.phase !== 'out') {
        body.phase = 'rest';
        body.z = null;
      }
      write(index, depth);
      return !settled;
    },
    [targetFor, write]
  );

  const tick = useCallback(
    (now: number) => {
      const dt = Math.min((now - last.current) / 1000, 1 / 30);
      last.current = now;
      let active = false;
      orderRef.current.forEach((index, depth) => {
        if (advance(index, depth, dt)) active = true;
      });
      raf.current = active ? requestAnimationFrame(tick) : 0;
    },
    [advance]
  );

  // The loop sleeps when every card has settled; anything that moves a card
  // wakes it.
  const kick = useCallback(() => {
    if (raf.current) return;
    last.current = performance.now();
    raf.current = requestAnimationFrame(tick);
  }, [tick]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // A different number of photos starts a fresh, squared-up pile.
  useEffect(() => {
    if (orderRef.current.length === count) return;
    const next = Array.from({ length: count }, (_, i) => i);
    bodies.current = next.map((i) => makeBody(i));
    orderRef.current = next;
    setOrder(next);
    setOpenId(null);
    kick();
  }, [count, kick]);

  const commitOrder = useCallback(
    (next: number[]) => {
      orderRef.current = next;
      setOrder(next);
      onTopChangeRef.current?.(next[0] ?? 0);
      kick();
    },
    [kick]
  );

  const throwTop = useCallback(
    (vx: number, vy: number, fx: number, fy: number) => {
      const current = orderRef.current;
      const index = current[0];
      if (index === undefined || current.length < 2) return;
      const body = bodies.current[index];
      const node = nodes.current[index];
      if (!body) return;
      const speed = Math.hypot(vx, vy);
      const rawX = speed > 0.05 ? vx : fx;
      const rawY = speed > 0.05 ? vy : fy;
      const norm = Math.hypot(rawX, rawY) || 1;
      const ux = rawX / norm;
      const uy = rawY / norm;
      const w = node?.offsetWidth ?? 256;
      const h = node?.offsetHeight ?? 320;
      const distance = clearance(w, h, ux, uy) + Math.min(speed * 50, 90);
      const launch = Math.max(speed, 0.9) * 1000;
      body.phase = 'out';
      body.dx = ux;
      body.dy = uy;
      body.out = {
        x: ux * distance,
        y: uy * distance,
        r: Math.max(-40, Math.min(40, body.r + ux * 26)),
        s: 1,
      };
      body.vx = ux * launch;
      body.vy = uy * launch;
      body.vr += ux * launch * 0.05;
      body.z = TOP_Z;
      body.apexZ = null;
      commitOrder([...current.slice(1), index]);
    },
    [commitOrder]
  );

  const bringBack = useCallback(() => {
    const current = orderRef.current;
    const index = current.at(-1);
    if (index === undefined || current.length < 2) return;
    const body = bodies.current[index];
    const node = nodes.current[index];
    if (!body) return;
    const ux = -0.97;
    const uy = -0.24;
    const w = node?.offsetWidth ?? 256;
    const h = node?.offsetHeight ?? 320;
    const distance = clearance(w, h, ux, uy) + 20;
    body.phase = 'out';
    body.dx = ux;
    body.dy = uy;
    body.out = { x: ux * distance, y: uy * distance, r: -16, s: 1 };
    body.vx = ux * 1100;
    body.vy = uy * 1100;
    body.z = 0;
    body.apexZ = TOP_Z - 1;
    commitOrder([index, ...current.slice(0, -1)]);
  }, [commitOrder]);

  const cycle = useCallback(
    (direction: 1 | -1) => {
      if (direction === 1) throwTop(1.3, -0.35, 1, 0);
      else bringBack();
    },
    [throwTop, bringBack]
  );

  // Keep keyboard focus on whichever card is now on top.
  useEffect(() => {
    if (!focusTop.current || openId) return;
    focusTop.current = false;
    const topCard = order[0];
    if (topCard !== undefined) {
      nodes.current[topCard]?.focus({ preventScroll: true });
    }
  }, [order, openId]);

  const closeDetails = useCallback(() => {
    focusTop.current = true;
    setOpenId(null);
  }, []);

  // Details are modal: Escape closes, the page behind stops scrolling.
  useEffect(() => {
    if (!openId) return;
    closeRef.current?.focus({ preventScroll: true });
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDetails();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [openId, closeDetails]);

  const handlePointerDown = (
    event: PointerEvent<HTMLButtonElement>,
    index: number
  ) => {
    suppressClick.current = false;
    if (drag.current || orderRef.current[0] !== index) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const body = bodies.current[index];
    if (!body) return;
    const node = event.currentTarget;
    const rect = node.getBoundingClientRect();
    node.setPointerCapture(event.pointerId);
    drag.current = {
      pointerId: event.pointerId,
      index,
      startX: event.clientX,
      startY: event.clientY,
      baseX: body.x,
      baseY: body.y,
      width: node.offsetWidth,
      lever: event.clientY - rect.top < rect.height / 2 ? 1 : -1,
      moved: false,
      samples: [{ t: event.timeStamp, x: event.clientX, y: event.clientY }],
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    if (!current.moved) {
      if (Math.hypot(dx, dy) < TAP_SLOP) return;
      // Touch axis lock: a mostly vertical swipe is a page scroll.
      if (event.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx)) {
        drag.current = null;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
        return;
      }
    }
    const body = bodies.current[current.index];
    if (!body) return;
    current.moved = true;
    current.samples.push({
      t: event.timeStamp,
      x: event.clientX,
      y: event.clientY,
    });
    if (current.samples.length > 24) current.samples.shift();
    body.phase = 'drag';
    body.x = current.baseX + dx;
    body.y = current.baseY + dy;
    body.s = 1;
    body.r =
      Math.max(-1, Math.min(1, body.x / current.width)) *
      MAX_DRAG_ROTATION *
      current.lever;
    body.vx = 0;
    body.vy = 0;
    body.vr = 0;
    body.vs = 0;
    progress.current = Math.min(
      Math.hypot(body.x, body.y) / (current.width * THROW_DISTANCE),
      1
    );
    kick();
  };

  const handlePointerUp = (
    event: PointerEvent<HTMLButtonElement>,
    cancelled = false
  ) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    drag.current = null;
    progress.current = 0;
    const body = bodies.current[current.index];
    if (!(body && current.moved)) {
      kick();
      return;
    }
    if (cancelled) {
      body.phase = 'rest';
      kick();
      return;
    }
    suppressClick.current = true;
    const { vx, vy } = releaseVelocity(current.samples);
    const speed = Math.hypot(vx, vy);
    const distance = Math.hypot(body.x, body.y);
    const heading = distance > 0 ? (vx * body.x + vy * body.y) / distance : 0;
    const fast = speed > THROW_VELOCITY && heading > -0.2;
    const far = distance > current.width * THROW_DISTANCE && heading > -0.3;
    if (fast || far) {
      throwTop(vx, vy, body.x / (distance || 1), body.y / (distance || 1));
      return;
    }
    // Spring home, carrying the release velocity into the spring.
    body.phase = 'rest';
    body.vx = vx * 1000;
    body.vy = vy * 1000;
    body.vr = ((vx * 1000) / current.width) * MAX_DRAG_ROTATION * current.lever;
    kick();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    suppressClick.current = false;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      focusTop.current = true;
      cycle(1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      focusTop.current = true;
      cycle(-1);
    }
  };

  const topIndex = order[0] ?? 0;
  const top = photos[topIndex];
  const openIndex = openId ? photos.findIndex((p) => p.id === openId) : -1;
  const open = openIndex >= 0 ? photos[openIndex] : undefined;

  if (count === 0) return null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-w-0 flex-col items-center">
        <section
          aria-label="Field photos. Drag a card away or use the arrow keys to cycle."
          className={cn('relative mb-10 aspect-[10/9]', DECK_WIDTH)}
          inert={Boolean(open)}
        >
          {photos.map((photo, index) => {
            const depth = order.indexOf(index);
            const isTop = depth === 0;
            const isOpen = openId === photo.id;
            return (
              <button
                aria-label={`${photo.title}. Open details`}
                className={cn(
                  'absolute inset-0 origin-bottom touch-pan-y rounded-xl text-left outline-none select-none will-change-transform',
                  'shadow-[0_1px_2px_rgb(0_0_0/0.4),0_6px_16px_-6px_rgb(0_0_0/0.7)] transition-shadow duration-200 ease-out',
                  'data-[state=drag]:shadow-[0_2px_4px_rgb(0_0_0/0.4),0_28px_48px_-16px_rgb(0_0_0/0.8)] data-[state=fly]:shadow-[0_2px_4px_rgb(0_0_0/0.4),0_28px_48px_-16px_rgb(0_0_0/0.8)]',
                  'focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-bg',
                  isTop && 'cursor-grab data-[state=drag]:cursor-grabbing',
                  isOpen && 'shadow-none'
                )}
                data-state="rest"
                inert={!isTop}
                key={photo.id}
                onClick={() => {
                  if (suppressClick.current) {
                    suppressClick.current = false;
                    return;
                  }
                  if (orderRef.current[0] === index) setOpenId(photo.id);
                }}
                onKeyDown={handleKeyDown}
                onLostPointerCapture={(event) => handlePointerUp(event, true)}
                onPointerCancel={(event) => handlePointerUp(event, true)}
                onPointerDown={(event) => handlePointerDown(event, index)}
                onPointerMove={handlePointerMove}
                onPointerUp={(event) => handlePointerUp(event)}
                ref={(node) => {
                  nodes.current[index] = node;
                }}
                style={{
                  transform: poseTransform(slotPose(index)),
                  zIndex: count - index,
                }}
                tabIndex={isTop ? 0 : -1}
                type="button"
              >
                {!isOpen && (
                  <motion.span
                    className="flex h-full flex-col rounded-xl border border-[rgba(250,250,250,0.12)] bg-surface p-2"
                    layoutDependency={openId}
                    layoutId={`field-${photo.id}`}
                    transition={LAYOUT_SPRING}
                  >
                    <motion.span
                      className="relative block min-h-0 flex-1 overflow-hidden rounded-lg bg-bg"
                      layoutDependency={openId}
                      layoutId={`field-art-${photo.id}`}
                      transition={LAYOUT_SPRING}
                    >
                      <Image
                        alt=""
                        aria-hidden="true"
                        className={cn(
                          'pointer-events-none object-cover transition-[filter] duration-500 ease-out',
                          lightClass(lit)
                        )}
                        draggable={false}
                        fill
                        priority={index === 0}
                        sizes="(min-width: 1024px) 352px, 80vw"
                        src={photo.src}
                        style={{ objectPosition: photo.objectPosition }}
                      />
                    </motion.span>
                    <span className="flex items-start justify-between gap-3 px-2 pt-3 pb-1.5">
                      <span className="min-w-0">
                        <span className="block truncate font-display text-[15px] font-semibold leading-5 tracking-[-0.01em] text-text">
                          {photo.title}
                        </span>
                        <span className="mt-1 block truncate font-mono text-xs leading-4 tracking-[0.02em] text-muted">
                          {photo.context}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-xs leading-5 text-security tabular-nums">
                        {pad(index + 1)}
                      </span>
                    </span>
                  </motion.span>
                )}
              </button>
            );
          })}
        </section>

        <div
          className={cn('flex items-center justify-between gap-3', DECK_WIDTH)}
          inert={Boolean(open)}
        >
          <button
            aria-label="Previous photo"
            className={NAV_BUTTON}
            onClick={() => cycle(-1)}
            type="button"
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
          </button>
          <p
            aria-live="polite"
            className="min-w-0 truncate text-center font-mono text-xs tracking-[0.04em] text-muted"
          >
            Drag to throw · tap to open
            <span className="sr-only">: {top?.title}</span>
          </p>
          <button
            aria-label="Next photo"
            className={NAV_BUTTON}
            onClick={() => cycle(1)}
            type="button"
          >
            <ChevronRight aria-hidden="true" className="size-4" />
          </button>
        </div>

        <AnimatePresence>
          {open && (
            <FieldDetails
              closeRef={closeRef}
              index={openIndex}
              key="details"
              lit={lit}
              onClose={closeDetails}
              photo={open}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

function FieldDetails({
  photo,
  index,
  lit,
  onClose,
  closeRef,
}: {
  photo: AboutPhotoItem;
  index: number;
  lit: boolean;
  onClose: () => void;
  closeRef: RefObject<HTMLButtonElement | null>;
}) {
  return (
    <motion.div
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[rgba(10,10,10,0.82)] p-4"
      exit={{ opacity: 0 }}
      initial={{ opacity: 0 }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
    >
      <motion.div
        aria-label={photo.title}
        aria-modal="true"
        className="relative flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-[rgba(250,250,250,0.12)] bg-surface p-2 shadow-[0_24px_48px_-12px_rgb(0_0_0/0.7)]"
        layoutDependency={photo.id}
        layoutId={`field-${photo.id}`}
        role="dialog"
        transition={LAYOUT_SPRING}
      >
        <motion.div
          className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-lg bg-bg"
          layoutDependency={photo.id}
          layoutId={`field-art-${photo.id}`}
          transition={LAYOUT_SPRING}
        >
          <Image
            alt={photo.alt}
            className={cn(
              'object-cover transition-[filter] duration-500 ease-out',
              lightClass(lit)
            )}
            fill
            sizes="(min-width: 640px) 512px, 100vw"
            src={photo.src}
            style={{ objectPosition: photo.objectPosition }}
          />
        </motion.div>

        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="min-h-0 overflow-y-auto px-2.5 pt-3.5 pb-2"
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
          initial={{ opacity: 0, y: 6 }}
          transition={{ duration: 0.25, delay: 0.08, ease: EASE_OUT }}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] tracking-[0.12em] text-muted uppercase tabular-nums">
              Field log {pad(index + 1)}
            </span>
            <span className={cn('truncate uppercase', CHIP)}>{photo.tag}</span>
          </div>

          <h3 className="mt-3 font-display text-xl font-semibold leading-snug tracking-[-0.02em] text-text">
            {photo.title}
          </h3>
          <p className="mt-1 font-mono text-xs tracking-[0.02em] text-security">
            {photo.context}
          </p>
          <p className="mt-3 text-[15px] leading-[1.7] text-[#D4D4D4]">
            {photo.caption}
          </p>

          {photo.stack && photo.stack.length > 0 ? (
            <ul
              aria-label="Technologies and skills used"
              className="mt-3.5 flex flex-wrap gap-1.5"
            >
              {photo.stack.map((item) => (
                <li className={CHIP} key={item}>
                  {item}
                </li>
              ))}
            </ul>
          ) : null}
        </motion.div>

        <button
          aria-label="Close details"
          className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-full border border-[rgba(250,250,250,0.12)] bg-[rgba(10,10,10,0.7)] text-text transition-colors duration-150 hover:border-[rgba(229,229,229,0.32)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          onClick={onClose}
          ref={closeRef}
          type="button"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </motion.div>
    </motion.div>
  );
}