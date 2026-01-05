import { useEffect, useRef } from 'react';

export const useDashboardAnimations = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cards = document.querySelectorAll('.magic-bento-card');
    if (!cards.length) return;

    // Tilt animation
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

    // Magnetism/Glow animation
    const handleCardMouseMove = (e: MouseEvent, card: Element) => {
      const rect = (card as HTMLElement).getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;

      (card as HTMLElement).style.setProperty('--glow-x', `${x}%`);
      (card as HTMLElement).style.setProperty('--glow-y', `${y}%`);
      (card as HTMLElement).style.setProperty('--glow-intensity', '1');
    };

    const handleCardMouseLeave = (card: Element) => {
      (card as HTMLElement).style.setProperty('--glow-intensity', '0');
    };

    cards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        handleTilt(e as MouseEvent, card);
        handleCardMouseMove(e as MouseEvent, card);
      });
      card.addEventListener('mouseleave', () => {
        handleTiltLeave(card);
        handleCardMouseLeave(card);
      });
    });

    return () => {
      cards.forEach((card) => {
        card.removeEventListener('mousemove', () => {});
        card.removeEventListener('mouseleave', () => {});
      });
    };
  }, []);

  return containerRef;
};

