import { useRef, useEffect, useState, useCallback } from "react";
import { gsap } from "gsap";
import type { Work } from "@/data/works";

interface ArticlePanelProps {
  work: Work;
  isActive: boolean;
  index: number;
  total: number;
}

const IS_MOBILE = () => window.innerWidth < 768;
const ARTICLE_DURATION = 0.8;

export default function ArticlePanel({ work, isActive, index, total }: ArticlePanelProps) {
  const paragraphsRef = useRef<(HTMLDivElement | null)[]>([]);
  const [visibleCount, setVisibleCount] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const isAnimating = useRef(false);
  const [mobile, setMobile] = useState(IS_MOBILE);

  // Track mobile state
  useEffect(() => {
    const handleResize = () => setMobile(IS_MOBILE());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const showNextParagraph = useCallback(() => {
    if (isAnimating.current) return;
    if (visibleCount >= work.content.length) {
      setIsComplete(true);
      return;
    }
    isAnimating.current = true;
    const nextIdx = visibleCount;
    const el = paragraphsRef.current[nextIdx];

    if (el) {
      gsap.fromTo(el, { opacity: 0, y: 20 }, {
        opacity: 1, y: 0, duration: ARTICLE_DURATION, ease: "power2.out",
        onComplete: () => {
          isAnimating.current = false;
          setVisibleCount(nextIdx + 1);
          if (nextIdx + 1 >= work.content.length) setIsComplete(true);
        },
      });
    } else {
      isAnimating.current = false;
      setVisibleCount(nextIdx + 1);
    }
  }, [visibleCount, work.content.length]);

  // Reset
  useEffect(() => {
    if (!isActive) {
      setVisibleCount(0);
      setIsComplete(false);
      isAnimating.current = false;
      paragraphsRef.current.forEach((el) => {
        if (el) gsap.set(el, { opacity: 0, y: 20 });
      });
    }
  }, [isActive]);

  // Auto-show first
  useEffect(() => {
    if (isActive && visibleCount === 0 && !isAnimating.current) {
      const timer = setTimeout(() => showNextParagraph(), 400);
      return () => clearTimeout(timer);
    }
  }, [isActive, visibleCount, showNextParagraph]);

  // Keyboard
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!isActive) return;
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        showNextParagraph();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isActive, showNextParagraph]);

  // Dynamic sizing
  const paraCount = work.content.length;
  const fontSize = paraCount > 6 ? "0.85rem" : "0.95rem";
  const lineHeight = paraCount > 6 ? 1.75 : 1.95;

  return (
    <div
      className="relative w-full h-full flex flex-col items-center paper-texture"
      style={{ cursor: !isComplete ? "pointer" : "default" }}
      onClick={() => { if (!isComplete) showNextParagraph(); }}
    >
      {/* Decorative number */}
      <div className="absolute font-title pointer-events-none select-none z-10"
        style={{
          top: mobile ? "72px" : "24px",
          right: mobile ? "16px" : "44px",
          fontSize: mobile ? "48px" : "56px",
          color: "#E8DFD3",
          lineHeight: 1,
        }}>
        {work.numeral}
      </div>

      {/* Title */}
      <div className="text-center flex-shrink-0 z-10" style={{ marginTop: mobile ? "68px" : "64px", marginBottom: "14px" }}>
        <h2 className="font-title" style={{ color: "#2C2421", fontSize: mobile ? "18px" : "20px" }}>{work.title}</h2>
        {work.englishTitle && (
          <p className="font-mono mt-1" style={{ color: "#A89B8C", fontSize: "9px", letterSpacing: "0.08em" }}>
            {work.englishTitle}
          </p>
        )}
        <div className="mx-auto mt-3" style={{ width: "40px", height: "1px", backgroundColor: "#C9A96E" }} />
      </div>

      {/* Article Content — scrollable */}
      <div
        className="flex-1 overflow-y-auto overflow-x-hidden px-5 md:px-10 py-4 w-full custom-scrollbar z-10"
        style={{ maxWidth: "720px" }}
      >
        <div className="flex flex-col" style={{ gap: paraCount > 6 ? "12px" : "16px" }}>
          {work.content.map((paragraph, i) => (
            <div
              key={i}
              ref={(el) => { paragraphsRef.current[i] = el; }}
              className="font-body"
              style={{
                color: "#2C2421",
                opacity: 0,
                transform: "translateY(20px)",
                textIndent: "2em",
                fontSize,
                lineHeight: `${lineHeight}`,
              }}
            >
              {paragraph}
            </div>
          ))}
        </div>
        {isComplete && (
          <div className="text-center mt-8 mb-4 font-mono text-xs" style={{ color: "#A89B8C" }}>— 完 —</div>
        )}
      </div>

      {/* Desktop click zone */}
      {!mobile && !isComplete && (
        <div className="click-zone" onClick={(e) => { e.stopPropagation(); showNextParagraph(); }}>
          <span className="click-zone-hint">点击</span>
          <svg className="click-zone-arrow" width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M3 7H11M11 7L7.5 3.5M11 7L7.5 10.5" stroke="#A89B8C" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      )}

      {/* Page number */}
      <div className="fixed bottom-4 right-7 font-mono flex items-center gap-2 z-40" style={{ color: "#A89B8C", fontSize: "10px" }}>
        <div className="rounded-full" style={{ width: "3px", height: "3px", backgroundColor: "#C9A96E" }} />
        <span>{String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
      </div>
    </div>
  );
}
