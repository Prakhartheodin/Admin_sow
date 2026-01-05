import React, { useState, useEffect, useRef, ReactNode } from 'react';
import './AnimatedList.css';

interface AnimatedListProps {
  items: string[] | ReactNode[];
  onItemSelect?: (item: string | ReactNode, index: number) => void;
  showGradients?: boolean;
  enableArrowNavigation?: boolean;
  displayScrollbar?: boolean;
  renderItem?: (item: string | ReactNode, index: number, isSelected: boolean) => ReactNode;
}

const AnimatedList: React.FC<AnimatedListProps> = ({
  items,
  onItemSelect,
  showGradients = true,
  enableArrowNavigation = true,
  displayScrollbar = true,
  renderItem,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [showTopGradient, setShowTopGradient] = useState(false);
  const [showBottomGradient, setShowBottomGradient] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const selectedItemRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!scrollContainerRef.current) return;
      const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
      setShowTopGradient(scrollTop > 0);
      setShowBottomGradient(scrollTop < scrollHeight - clientHeight - 10);
    };
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      handleScroll();
    }
    return () => {
      if (container) {
        container.removeEventListener('scroll', handleScroll);
      }
    };
  }, []);

  useEffect(() => {
    if (selectedItemRef.current && scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const item = selectedItemRef.current;
      const containerRect = container.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();
      if (itemRect.top < containerRect.top) {
        item.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (itemRect.bottom > containerRect.bottom) {
        item.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }
    }
  }, [selectedIndex]);

  useEffect(() => {
    if (!enableArrowNavigation) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => {
          const newIndex = prev < items.length - 1 ? prev + 1 : prev;
          if (onItemSelect && newIndex !== prev) {
            onItemSelect(items[newIndex], newIndex);
          }
          return newIndex;
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => {
          const newIndex = prev > 0 ? prev - 1 : 0;
          if (onItemSelect && newIndex !== prev) {
            onItemSelect(items[newIndex], newIndex);
          }
          return newIndex;
        });
      } else if (e.key === 'Enter' && selectedIndex >= 0) {
        if (onItemSelect) {
          onItemSelect(items[selectedIndex], selectedIndex);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [enableArrowNavigation, items, selectedIndex, onItemSelect]);

  const handleItemClick = (index: number) => {
    setSelectedIndex(index);
    if (onItemSelect) {
      onItemSelect(items[index], index);
    }
  };

  return (
    <div className="scroll-list-container">
      {showGradients && showTopGradient && (
        <div className="top-gradient" style={{ opacity: showTopGradient ? 1 : 0 }} />
      )}
      <div
        ref={scrollContainerRef}
        className={`scroll-list ${!displayScrollbar ? 'no-scrollbar' : ''}`}
      >
        {items.map((item, index) => {
          const isSelected = index === selectedIndex;
          return (
            <div
              key={index}
              ref={index === selectedIndex ? selectedItemRef : null}
              className={`item ${isSelected ? 'selected' : ''}`}
              onClick={() => handleItemClick(index)}
              style={{ cursor: 'pointer' }}
            >
              {renderItem ? (
                renderItem(item, index, isSelected)
              ) : (
                <p className="item-text">{typeof item === 'string' ? item : String(item)}</p>
              )}
            </div>
          );
        })}
      </div>
      {showGradients && showBottomGradient && (
        <div className="bottom-gradient" style={{ opacity: showBottomGradient ? 1 : 0 }} />
      )}
    </div>
  );
};

export default AnimatedList;

