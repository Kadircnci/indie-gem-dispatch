import { renderToString } from 'react-dom/server';
import { GlowCard, type GlowCardProps } from '@/components/ui/spotlight-card';
export function renderGlow(html: string, props: GlowCardProps = {}) {
  return renderToString(<GlowCard {...props} customSize><div data-card-content="" dangerouslySetInnerHTML={{ __html: html }} /></GlowCard>);
}
