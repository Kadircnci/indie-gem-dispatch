import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface GlowCardProps {
  children?: ReactNode;
  className?: string;
  glowColor?: 'blue' | 'purple' | 'green' | 'red' | 'orange';
  size?: 'sm' | 'md' | 'lg';
  width?: string | number;
  height?: string | number;
  customSize?: boolean;
}
const glowColorMap = { blue: { base: 220, spread: 200 }, purple: { base: 280, spread: 300 }, green: { base: 120, spread: 200 }, red: { base: 355, spread: 12 }, orange: { base: 30, spread: 200 } };
const sizeMap = { sm: 'w-48 h-64', md: 'w-64 h-80', lg: 'w-80 h-96' };

// One frame and one document listener shared by every card; no React state per move.
const cards = new Set<HTMLDivElement>();
let stopPointer: (() => void) | undefined;
function trackCard(card: HTMLDivElement) {
  cards.add(card);
  if (!stopPointer) {
    let frame = 0;
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        for (const node of cards) {
          node.style.setProperty('--x', event.clientX.toFixed(2));
          node.style.setProperty('--y', event.clientY.toFixed(2));
          node.style.setProperty('--xp', (event.clientX / window.innerWidth).toFixed(2));
          node.style.setProperty('--pointer-active', '1');
        }
      });
    };
    const leave = () => { cancelAnimationFrame(frame); for (const node of cards) node.style.removeProperty('--pointer-active'); };
    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    stopPointer = () => { leave(); document.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave); };
  }
  return () => { cards.delete(card); if (!cards.size) { stopPointer?.(); stopPointer = undefined; } };
}

export function GlowCard({ children, className = '', glowColor = 'blue', size = 'md', width, height, customSize = false }: GlowCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const card = cardRef.current;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const fine = matchMedia('(any-pointer: fine)');
    let clean: (() => void) | undefined;
    const sync = () => { clean?.(); clean = undefined; if (card && fine.matches && !motion.matches) clean = trackCard(card); };
    sync(); motion.addEventListener('change', sync); fine.addEventListener('change', sync);
    return () => { clean?.(); motion.removeEventListener('change', sync); fine.removeEventListener('change', sync); };
  }, []);
  const { base, spread } = glowColorMap[glowColor];
  const style: CSSProperties & Record<`--${string}`, string | number> = {
    '--base': base, '--spread': spread, '--radius': '20px', '--spotlight-size': '280px', width, height,
  };
  return <div ref={cardRef} data-glow="" style={style} className={cn('glow-card relative rounded-2xl', !customSize && [sizeMap[size], 'aspect-[3/4]'], className)}>
    <div data-glow-halo="" aria-hidden="true" />
    {children}
  </div>;
}
