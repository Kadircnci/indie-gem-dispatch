import { hydrateRoot } from 'react-dom/client';
import { FramerCarousel, type DispatchSlide } from '@/components/ui/framer-carousel';
const root = document.querySelector<HTMLElement>('[data-carousel-island]');
const data = document.querySelector<HTMLScriptElement>('#carousel-stories');
if (root && data?.textContent) {
  const items: DispatchSlide[] = JSON.parse(data.textContent);
  hydrateRoot(root, <FramerCarousel items={items} />);
}
