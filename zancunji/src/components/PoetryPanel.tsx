import { useRef, useEffect, useState, useCallback, useMemo } from "react";
import { gsap } from "gsap";
import type { Work } from "@/data/works";

interface PoetryPanelProps {
  work: Work;
  isActive: boolean;
  index: number;
  total: number;
}

interface PoemLine {
  text: string;
  type: "text" | "empty" | "subtitle" | "separator";
}

const IS_MOBILE = () => window.innerWidth < 768;

// Per-work precise configuration
const getWorkConfig = (id: number, isMobile: boolean) => {
  // Mobile: always single column, slightly larger font for readability
  if (isMobile) {
    switch (id) {
      case 0: return { mode: "auto" as const, duration: 1.0, stagger: 0.18, columns: 1, fontSize: "0.82rem", lineHeight: 1.65, gap: "0px", maxWidth: "100%" };
      case 1: return { mode: "click" as const, duration: 0.8, columns: 1, fontSize: "1.05rem", lineHeight: 1.95, gap: "0px", maxWidth: "100%" };
      case 4: return { mode: "auto" as const, duration: 1.0, stagger: 0.18, columns: 1, fontSize: "0.92rem", lineHeight: 1.8, gap: "0px", maxWidth: "100%" };
      case 5: return { mode: "auto" as const, duration: 1.0, stagger: 0.18, columns: 1, fontSize: "1.3rem", lineHeight: 2.1, gap: "0px", maxWidth: "100%" };
      case 6: return { mode: "auto" as const, duration: 1.0, stagger: 0.18, columns: 1, fontSize: "0.88rem", lineHeight: 1.7, gap: "0px", maxWidth: "100%" };
      case 7: return { mode: "click" as const, duration: 0.8, columns: 1, fontSize: "1.05rem", lineHeight: 1.95, gap: "0px", maxWidth: "100%" };
      default: return { mode: "auto" as const, duration: 1.0, stagger: 0.18, columns: 1, fontSize: "1.0rem", lineHeight: 1.9, gap: "0px", maxWidth: "100%" };
    }
  }

  // Desktop
  switch (id) {
    case 0: return { mode: "auto" as const, duration: 1.0, stagger: 0.18, columns: 3, fontSize: "0.76rem", lineHeight: 1.48, gap: "28px", maxWidth: "960px" };
    case 1: return { mode: "click" as const, duration: 0.8, columns: 1, fontSize: "1.1rem", lineHeight: 2.0, gap: "0px", maxWidth: "560px" };
    case 4: return { mode: "auto" as const, duration: 1.0, stagger: 0.18, columns: 2, fontSize: "0.88rem", lineHeight: 1.7, gap: "36px", maxWidth: "800px" };
    case 5: return { mode: "auto" as const, duration: 1.0, stagger: 0.18, columns: 1, fontSize: "1.35rem", lineHeight: 2.2, gap: "0px", maxWidth: "600px" };
    case 6: return { mode: "auto" as const, duration: 1.0, stagger: 0.18, columns: 3, fontSize: "0.82rem", lineHeight: 1.55, gap: "28px", maxWidth: "960px" };
    case 7: return { mode: "click" as const, duration: 0.8, columns: 1, fontSize: "1.1rem", lineHeight: 2.0, gap: "0px", maxWidth: "560px" };
    default: return { mode: "auto" as const, duration: 1.0, stagger: 0.18, columns: 1, fontSize: "1.0rem", lineHeight: 2.0, gap: "0px", maxWidth: "600px" };
  }
};

export default function PoetryPanel({ work, isActive, index, total }: PoetryPanelProps) {
  const linesRef = useRef<(HTMLDivElement | null)[]>([]);
  const [visibleCount, setVisibleCount] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const isAnimating = useRef(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [mobile, setMobile] = useState(IS_MOBILE);

  const config = useMemo(() => getWorkConfig(work.id, mobile), [work.id, mobile]);
  const isClickMode = config.mode === "click";
  const isGroupPoem = work.id === 6;

  // Track mobile state
  useEffect(() => {
    const handleResize = () => setMobile(IS_MOBILE());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Parse lines
  const parsedLines: PoemLine[] = useMemo(() =>
    work.content.map((line) => {
      if (line === "SEP") return { text: "", type: "separator" as const };
      if (line.trim() === "") return { text: "", type: "empty" as const };
      if (/《[一二三四五六七八].*》/.test(line)) return { text: line, type: "subtitle" as const };
      return { text: line, type: "text" as const };
    }), [work.content]);

  const lineCount = parsedLines.length;

  // ---- Click: show one line per click ----
  const showNextLine = useCallback(() => {
    if (isAnimating.current) return;
    if (visibleCount >= lineCount) { setIsComplete(true); return; }
    isAnimating.current = true;
    const nextIdx = visibleCount;
    const el = linesRef.current[nextIdx];
    if (el) {
      gsap.fromTo(el, { opacity: 0, y: 10 }, {
        opacity: 1, y: 0, duration: config.duration, ease: "power2.out",
        onComplete: () => {
          isAnimating.current = false;
          setVisibleCount(nextIdx + 1);
          if (nextIdx + 1 >= lineCount) setIsComplete(true);
        },
      });
    } else {
      isAnimating.current = false;
      setVisibleCount(nextIdx + 1);
    }
  }, [visibleCount, lineCount, config.duration]);

  // ---- Auto: stagger reveal ----
  const runAutoFade = useCallback(() => {
    const els = linesRef.current.filter(Boolean) as HTMLDivElement[];
    if (els.length === 0) return;
    if (tlRef.current) tlRef.current.kill();
    gsap.set(els, { opacity: 0, y: 8 });

    const tl = gsap.timeline();
    tlRef.current = tl;
    tl.to(els, {
      opacity: 1, y: 0,
      duration: config.duration,
      ease: "power2.out",
      stagger: { each: config.stagger, from: "start" },
    });
    setIsComplete(true);
  }, [config]);

  // Reset
  useEffect(() => {
    if (!isActive) {
      setVisibleCount(0);
      setIsComplete(false);
      isAnimating.current = false;
      if (tlRef.current) tlRef.current.kill();
      linesRef.current.forEach((el) => { if (el) gsap.set(el, { opacity: 0, y: 10 }); });
    }
  }, [isActive]);

  // Trigger on activate
  useEffect(() => {
    if (!isActive) return;
    if (isClickMode) {
      if (visibleCount === 0 && !isAnimating.current) {
        const t = setTimeout(() => showNextLine(), 400);
        return () => clearTimeout(t);
      }
    } else {
      const t = setTimeout(() => runAutoFade(), 300);
      return () => clearTimeout(t);
    }
  }, [isActive, isClickMode, runAutoFade, showNextLine, visibleCount]);

  // Keyboard for click mode
  useEffect(() => {
    if (!isClickMode) return;
    const handleKey = (e: KeyboardEvent) => {
      if (!isActive) return;
      if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); showNextLine(); }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isClickMode, isActive, showNextLine]);

  let subtitleIndex = 0;

  const renderLine = (line: PoemLine, i: number) => {
    const base = { opacity: 0 };
    let columnBreak = false;
    if (isGroupPoem && !mobile && line.type === "subtitle") {
      subtitleIndex++;
      if (subtitleIndex > 1) columnBreak = true;
    }

    if (line.type === "separator") {
      return (
        <div key={`s-${i}`} ref={(el) => { linesRef.current[i] = el; }}
          className="flex justify-center"
          style={{ ...base, margin: "4px 0", breakInside: "avoid" as const }}>
          <div style={{ width: "24px", height: "1px", backgroundColor: "rgba(201,169,110,0.25)" }} />
        </div>
      );
    }
    if (line.type === "empty") {
      return (
        <div key={`e-${i}`} ref={(el) => { linesRef.current[i] = el; }}
          style={{ ...base, height: `${Math.round(config.lineHeight * 5)}px`, breakInside: "avoid" as const }} />
      );
    }
    if (line.type === "subtitle") {
      return (
        <div key={`sub-${i}`} ref={(el) => { linesRef.current[i] = el; }}
          className="text-center"
          style={{
            ...base,
            marginTop: columnBreak ? "0" : "4px",
            marginBottom: "2px",
            breakInside: "avoid" as const,
            breakBefore: columnBreak ? "column" as const : "auto" as const,
          }}>
          <span className="font-title" style={{ color: "#5C4D3D", fontSize: `calc(${config.fontSize} * 1.04)` }}>
            {line.text}
          </span>
        </div>
      );
    }
    return (
      <div key={`t-${i}`} ref={(el) => { linesRef.current[i] = el; }}
        className="text-center"
        style={{ ...base, breakInside: "avoid" as const }}>
        <span className="font-body" style={{ color: "#2C2421", fontSize: config.fontSize, lineHeight: `${config.lineHeight}` }}>
          {line.text}
        </span>
      </div>
    );
  };

  // Mobile: enable scroll, single column. Desktop: no scroll, multi-column
  const contentStyle: React.CSSProperties = mobile
    ? {
        maxWidth: config.maxWidth,
        width: "100%",
        padding: "0 16px",
        columnCount: 1,
        overflowY: "auto",
        flex: 1,
      }
    : {
        maxWidth: config.maxWidth,
        width: "100%",
        padding: "0 20px",
        columnCount: config.columns,
        columnGap: config.gap,
        overflowY: "hidden",
      };

  return (
    <div
      className="relative w-full h-full flex flex-col items-center paper-texture"
      style={{ cursor: isClickMode && !isComplete ? "pointer" : "default" }}
      onClick={() => { if (isClickMode && !isComplete) showNextLine(); }}
    >
      {/* Decorative number */}
      <div className="absolute font-title pointer-events-none select-none z-10"
        style={{ top: mobile ? "72px" : "24px", right: mobile ? "16px" : "44px", fontSize: mobile ? "48px" : "56px", color: "#E8DFD3", lineHeight: 1 }}>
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

      {/* Poem content */}
      <div className={`z-10 ${mobile ? "custom-scrollbar" : ""}`} style={contentStyle}>
        {parsedLines.map((line, i) => renderLine(line, i))}
        {isComplete && config.columns > 1 && !mobile && (
          <div className="text-center font-mono text-xs" style={{ color: "#A89B8C", marginTop: "8px" }}>— 完 —</div>
        )}
      </div>

      {/* Desktop click zone */}
      {!mobile && isClickMode && !isComplete && (
        <div className="click-zone" onClick={(e) => { e.stopPropagation(); showNextLine(); }}>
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
