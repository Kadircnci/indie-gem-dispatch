'use client';
import { useEffect, useState, type KeyboardEvent } from 'react';
import { m, LazyMotion, domAnimation, MotionConfig } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';

export interface DispatchSlide {
  id: string;
  title: string;
  description: string;
  url: string;
  image: string;
  imageAlt: string;
  category: string;
  published: string;
}
export interface FramerCarouselProps { items: DispatchSlide[] }

// Adapted from UI Layouts' Framer Carousel: editorial content, stacked cards,
// SSR links, labelled controls and user-controlled (never automatic) navigation.
export function FramerCarousel({ items }: FramerCarouselProps) {
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  // Button disabling is progressive enhancement: article links work without JS.
  useEffect(() => setReady(true), []);
  if (!items.length) return null;
  const change = (next: number) => setIndex(Math.max(0, Math.min(items.length - 1, next)));
  const keyboard = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault(); change(index + (event.key === 'ArrowRight' ? 1 : -1));
    }
  };
  return <MotionConfig reducedMotion="user"><LazyMotion features={domAnimation} strict><div className="dispatch-carousel" role="region" aria-roledescription="carousel" aria-label="Latest published stories" onKeyDown={keyboard}>
    <div className="carousel-heading"><p className="eyebrow mint">JUST PUBLISHED</p><span className="carousel-total">THE LATEST DISPATCHES</span></div>
    <div className="carousel-stack">
      <div className="stack-back stack-back-two" aria-hidden="true" /><div className="stack-back stack-back-one" aria-hidden="true" />
      {items.map((item, i) => <m.article key={item.id} className="dispatch-slide" data-slide={i} hidden={i !== index} aria-roledescription="slide" aria-label={`${i + 1} of ${items.length}`} initial={false} animate={{ opacity: i === index ? 1 : 0, x: i === index ? 0 : 12 }} transition={{ type:'spring', stiffness:300, damping:30 }}>
        <a className="carousel-image" href={item.url} tabIndex={i === index ? 0 : -1}><img src={item.image} alt={item.imageAlt} width="630" height="400" loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : 'auto'} /></a>
        <div className="carousel-copy"><p className="eyebrow mint">{item.category} <span> / </span><time dateTime={item.published}>{item.published.slice(0,10)}</time></p><h2><a href={item.url} tabIndex={i === index ? 0 : -1}>{item.title}</a></h2><p className="carousel-description">{item.description}</p><a className="text-link" href={item.url} aria-label={`Read story: ${item.title}`} tabIndex={i === index ? 0 : -1}>Read the dispatch <ArrowUpRight aria-hidden="true" size={16} /></a></div>
      </m.article>)}
    </div>
    <div className="carousel-controls"><p className="carousel-position" aria-live="polite" aria-atomic="true">{String(index+1).padStart(2,'0')} <span>/ {String(items.length).padStart(2,'0')}</span><span className="sr-only"> — {items[index].title}</span></p><div className="carousel-dots" aria-label="Choose a story">{items.map((item,i)=><button key={item.id} type="button" aria-label={`Show story ${i+1}: ${item.title}`} aria-current={i===index?'true':undefined} disabled={!ready} onClick={()=>change(i)}><span /></button>)}</div><div className="carousel-arrows"><button type="button" aria-label="Previous story" disabled={!ready || index===0} onClick={()=>change(index-1)}><ArrowLeft aria-hidden="true" size={19} /></button><button type="button" aria-label="Next story" disabled={!ready || index===items.length-1} onClick={()=>change(index+1)}><ArrowRight aria-hidden="true" size={19} /></button></div></div>
  </div></LazyMotion></MotionConfig>;
}
