import { GlowCard } from '@/components/ui/spotlight-card';
export function SpotlightCardDemo() {
  return <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
    {(['purple', 'blue', 'green'] as const).map(color => <GlowCard key={color} glowColor={color} customSize className="p-6"><h2>{color} spotlight</h2><p>Move your pointer across the card.</p></GlowCard>)}
  </div>;
}
