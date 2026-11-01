import { hydrateRoot } from 'react-dom/client';
import { GlowCard, type GlowCardProps } from '@/components/ui/spotlight-card';
for (const island of document.querySelectorAll<HTMLElement>('[data-glow-island]')) {
  const html = island.querySelector('[data-card-content]')?.innerHTML;
  if (html === undefined) continue;
  const props: GlowCardProps = JSON.parse(island.dataset.glowProps || '{}');
  hydrateRoot(island, <GlowCard {...props} customSize><div data-card-content="" dangerouslySetInnerHTML={{ __html: html }} /></GlowCard>);
}
