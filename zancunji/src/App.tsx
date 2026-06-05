import { useRef, useState, useCallback, useEffect } from "react";
import { gsap } from "gsap";
import { works } from "@/data/works";
import BookmarkNav from "@/components/BookmarkNav";
import PoetryPanel from "@/components/PoetryPanel";
import ArticlePanel from "@/components/ArticlePanel";

// Detect mobile
const isMobile = () => window.innerWidth < 768;

export default function App() {
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const isAnimating = useRef(false);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const [mobile, setMobile] = useState(isMobile());

  const sidebarWidth = mobile ? 0 : 240;
  const topBarHeight = mobile ? 56 : 0;

  // Track mobile state
  useEffect(() => {
    const handleResize = () => {
      setMobile(isMobile());
      if (containerRef.current) {
        gsap.set(containerRef.current, {
          x: -activeIndex * (window.innerWidth - sidebarWidth),
        });
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [activeIndex, sidebarWidth]);

  const goToWork = useCallback(
    (index: number) => {
      if (index < 0 || index >= works.length) return;
      if (index === activeIndex) return;
      if (isAnimating.current) return;

      isAnimating.current = true;
      const newIndex = index;
      const slideWidth = window.innerWidth - sidebarWidth;

      gsap.to(containerRef.current, {
        x: -newIndex * slideWidth,
        duration: 0.7,
        ease: "power3.inOut",
        onComplete: () => {
          isAnimating.current = false;
          setActiveIndex(newIndex);
        },
      });
    },
    [activeIndex, sidebarWidth]
  );

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isAnimating.current) return;
      switch (e.key) {
        case "ArrowUp":
        case "ArrowLeft":
          e.preventDefault();
          goToWork(activeIndex - 1);
          break;
        case "ArrowDown":
        case "ArrowRight":
          e.preventDefault();
          goToWork(activeIndex + 1);
          break;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, goToWork]);

  // Touch/swipe navigation for mobile
  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      touchStartX.current = e.touches[0].clientX;
      touchEndX.current = e.touches[0].clientX;
    };

    const handleTouchMove = (e: TouchEvent) => {
      touchEndX.current = e.touches[0].clientX;
    };

    const handleTouchEnd = () => {
      const diff = touchStartX.current - touchEndX.current;
      const threshold = 60; // minimum swipe distance

      if (Math.abs(diff) > threshold) {
        if (diff > 0) {
          // Swiped left -> next
          goToWork(activeIndex + 1);
        } else {
          // Swiped right -> previous
          goToWork(activeIndex - 1);
        }
      }
    };

    const el = containerRef.current;
    if (el) {
      el.addEventListener("touchstart", handleTouchStart, { passive: true });
      el.addEventListener("touchmove", handleTouchMove, { passive: true });
      el.addEventListener("touchend", handleTouchEnd, { passive: true });
    }

    return () => {
      if (el) {
        el.removeEventListener("touchstart", handleTouchStart);
        el.removeEventListener("touchmove", handleTouchMove);
        el.removeEventListener("touchend", handleTouchEnd);
      }
    };
  }, [activeIndex, goToWork]);

  // Initial load animation
  useEffect(() => {
    const slideWidth = window.innerWidth - sidebarWidth;
    gsap.set(containerRef.current, {
      x: -activeIndex * slideWidth,
    });
    gsap.fromTo(
      containerRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.6, delay: 0.6, ease: "power2.out" }
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden paper-texture">
      {/* Bookmark Navigation */}
      <BookmarkNav
        works={works}
        activeIndex={activeIndex}
        onSelect={goToWork}
      />

      {/* Content Container - Horizontal Slider */}
      <div
        ref={containerRef}
        className="absolute h-full flex"
        style={{
          top: `${topBarHeight}px`,
          left: `${sidebarWidth}px`,
          width: `${works.length * (window.innerWidth - sidebarWidth)}px`,
          height: `calc(100% - ${topBarHeight}px)`,
          opacity: 0,
        }}
      >
        {works.map((work, i) => (
          <div
            key={work.id}
            className="h-full flex-shrink-0"
            style={{ width: `${window.innerWidth - sidebarWidth}px` }}
          >
            {work.type === "poetry" ? (
              <PoetryPanel
                work={work}
                isActive={i === activeIndex}
                index={i}
                total={works.length}
              />
            ) : (
              <ArticlePanel
                work={work}
                isActive={i === activeIndex}
                index={i}
                total={works.length}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
