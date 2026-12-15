import { useEffect, useMemo, useState } from 'react';
import styles from './HeroPosterCarousel.module.css';

export type HeroPosterSlide = {
  id: string;
  image: string;
  fallbackImage?: string;
  imageWebpSrcSet?: string;
  sizes?: string;
  width?: number;
  height?: number;
  alt: string;
  objectPosition?: string;
};

type HeroPosterCarouselProps = {
  slides: readonly HeroPosterSlide[];
  intervalMs?: number;
};

export function HeroPosterCarousel({ slides, intervalMs = 3000 }: HeroPosterCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const progressWidth = useMemo(() => `${100 / Math.max(slides.length, 1)}%`, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1) {
      return;
    }

    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let timer: number | undefined;
    const syncPlayback = () => {
      window.clearInterval(timer);
      if (motion?.matches || document.hidden) return;
      timer = window.setInterval(() => {
        setActiveIndex((current) => (current + 1) % slides.length);
      }, intervalMs);
    };

    syncPlayback();
    motion?.addEventListener?.('change', syncPlayback);
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      window.clearInterval(timer);
      motion?.removeEventListener?.('change', syncPlayback);
      document.removeEventListener('visibilitychange', syncPlayback);
    };
  }, [intervalMs, slides.length]);

  return (
    <div className={styles.carousel} data-testid="hero-poster-carousel" data-active-index={activeIndex}>
      <div className={styles.frame} data-testid="hero-poster-frame">
        <div className={styles.viewport}>
          <div className={styles.track} style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}>
            {slides.map((slide, index) => (
              <figure
                key={slide.id}
                className={styles.slide}
                data-visible={index === activeIndex ? 'true' : 'false'}
                aria-hidden={index === activeIndex ? undefined : true}
              >
                <picture className={styles.posterMedia}>
                  {slide.imageWebpSrcSet ? (
                    <source
                      data-testid="hero-poster-source-webp"
                      type="image/webp"
                      srcSet={slide.imageWebpSrcSet}
                      sizes={slide.sizes}
                    />
                  ) : null}
                  <img
                    className={styles.poster}
                    src={slide.fallbackImage ?? slide.image}
                    alt={slide.alt}
                    loading={index === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                    fetchPriority={index === 0 ? 'high' : 'low'}
                    width={slide.width}
                    height={slide.height}
                    sizes={slide.sizes}
                    style={{ objectPosition: slide.objectPosition }}
                  />
                </picture>
              </figure>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.progress} aria-hidden="true">
        <span
          className={styles.progressBar}
          style={{
            width: progressWidth,
            transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
          }}
        />
      </div>
    </div>
  );
}
