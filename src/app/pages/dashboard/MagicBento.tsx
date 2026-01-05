import React, { ReactNode, useEffect, useRef, useState } from 'react';
import './MagicBento.css';

interface MagicBentoProps {
  children: ReactNode;
  enableStars?: boolean;
  enableSpotlight?: boolean;
  enableTilt?: boolean;
  enableMagnetism?: boolean;
  className?: string;
}

const MagicBento: React.FC<MagicBentoProps> = ({
  children,
  enableStars = false,
  enableSpotlight = false,
  enableTilt = false,
  enableMagnetism = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enableMagnetism) return;

    const cards = containerRef.current?.querySelectorAll('.magic-bento-card');
    if (!cards) return;

    const handleCardMouseMove = (e: MouseEvent, card: Element) => {
      const rect = (card as HTMLElement).getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;

      // Update CSS variables for glow effect on individual card
      (card as HTMLElement).style.setProperty('--glow-x', `${x}%`);
      (card as HTMLElement).style.setProperty('--glow-y', `${y}%`);
      (card as HTMLElement).style.setProperty('--glow-intensity', '1');
    };

    const handleCardMouseLeave = (card: Element) => {
      (card as HTMLElement).style.setProperty('--glow-intensity', '0');
    };

    cards.forEach((card) => {
      card.addEventListener('mousemove', (e) => handleCardMouseMove(e as MouseEvent, card));
      card.addEventListener('mouseleave', () => handleCardMouseLeave(card));
    });

    return () => {
      cards.forEach((card) => {
        card.removeEventListener('mousemove', () => {});
        card.removeEventListener('mouseleave', () => {});
      });
    };
  }, [enableMagnetism]);

  useEffect(() => {
    if (!enableSpotlight) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (spotlightRef.current) {
        spotlightRef.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
        spotlightRef.current.style.opacity = '1';
      }
    };

    const handleMouseLeave = () => {
      if (spotlightRef.current) {
        spotlightRef.current.style.opacity = '0';
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [enableSpotlight]);

  useEffect(() => {
    if (!enableTilt) return;

    const cards = containerRef.current?.querySelectorAll('.magic-bento-card');
    if (!cards) return;

    const handleTilt = (e: MouseEvent, card: Element) => {
      const rect = (card as HTMLElement).getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -10;
      const rotateY = ((x - centerX) / centerX) * 10;

      (card as HTMLElement).style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
    };

    const handleTiltLeave = (card: Element) => {
      (card as HTMLElement).style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
    };

    cards.forEach((card) => {
      card.addEventListener('mousemove', (e) => handleTilt(e as MouseEvent, card));
      card.addEventListener('mouseleave', () => handleTiltLeave(card));
    });

    return () => {
      cards.forEach((card) => {
        card.removeEventListener('mousemove', () => {});
        card.removeEventListener('mouseleave', () => {});
      });
    };
  }, [enableTilt, children]);

  return (
    <>
      {enableSpotlight && (
        <div
          ref={spotlightRef}
          className="global-spotlight"
          style={{
            position: 'fixed',
            width: '600px',
            height: '600px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(132, 0, 255, 0.15) 0%, transparent 70%)',
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
            transition: 'opacity 0.3s ease',
            willChange: 'transform',
          }}
        />
      )}
      <div
        ref={containerRef}
        className={`bento-section ${className}`}
        style={{
          '--glow-intensity': '0',
          '--glow-x': '50%',
          '--glow-y': '50%',
          width: '100%',
          position: 'relative',
        } as React.CSSProperties}
      >
        {children}
      </div>
    </>
  );
};

export default MagicBento;

