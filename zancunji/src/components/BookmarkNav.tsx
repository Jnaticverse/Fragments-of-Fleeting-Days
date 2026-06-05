import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import type { Work } from "@/data/works";

interface BookmarkNavProps {
  works: Work[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

export default function BookmarkNav({ works, activeIndex, onSelect }: BookmarkNavProps) {
  const navRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        navRef.current,
        { x: -240, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.8, ease: "power3.out", delay: 0.3 }
      );
      gsap.fromTo(
        itemsRef.current.filter(Boolean),
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power2.out", delay: 0.6 }
      );
    });
    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* Desktop Sidebar */}
      <nav
        ref={navRef}
        className="fixed left-0 top-0 h-screen w-[240px] flex-col z-50 opacity-0 hidden md:flex"
        style={{ background: "transparent" }}
      >
        {/* Title Area */}
        <div className="pt-10 px-8 pb-4 flex-shrink-0">
          <h1 className="font-title text-lg tracking-wide" style={{ color: "#5C4D3D" }}>
            暂存集
          </h1>
          <p
            className="font-mono text-[10px] mt-1"
            style={{ color: "#A89B8C", letterSpacing: "0.15em" }}
          >
            Fragments of Fleeting Days
          </p>
          <div className="mt-4 h-px w-full" style={{ backgroundColor: "#E8DFD3" }} />
        </div>

        {/* Bookmark List */}
        <div className="flex-1 flex flex-col justify-center px-6 gap-2 overflow-hidden">
          {works.map((work, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={work.id}
                ref={(el) => { itemsRef.current[index] = el; }}
                onClick={() => onSelect(index)}
                className="relative text-left w-[180px] h-[58px] flex-shrink-0 rounded-sm overflow-hidden group"
                style={{
                  borderRight: isActive ? "4px solid #9B5044" : "3px solid #E8DFD3",
                  backgroundColor: isActive ? "rgba(155, 80, 68, 0.06)" : "transparent",
                  transition: "border-right-color 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.borderRightColor = "#C9A96E";
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.borderRightColor = "#E8DFD3";
                }}
              >
                <div className="flex items-center gap-3 px-3 h-full">
                  <span
                    className="font-title text-xl flex-shrink-0"
                    style={{ color: isActive ? "#2C2421" : "#A89B8C", width: "28px" }}
                  >
                    {work.numeral}
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span
                      className="font-body text-[12px] leading-tight truncate"
                      style={{ color: isActive ? "#2C2421" : "#5C4D3D" }}
                    >
                      {work.title}
                    </span>
                    {work.englishTitle && (
                      <span
                        className="font-mono text-[8px] mt-0.5 truncate"
                        style={{ color: "#A89B8C", letterSpacing: "0.03em" }}
                      >
                        {work.englishTitle}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Decoration */}
        <div className="pb-8 px-8 flex justify-center flex-shrink-0">
          <svg width="20" height="28" viewBox="0 0 20 28" fill="none" style={{ opacity: 0.4 }}>
            <path d="M2 2L2 24C2 24 5 26 10 26C15 26 18 24 18 24L18 2" stroke="#E8DFD3" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M6 8L14 8" stroke="#E8DFD3" strokeWidth="1" strokeLinecap="round" />
            <path d="M6 13L12 13" stroke="#E8DFD3" strokeWidth="1" strokeLinecap="round" />
            <path d="M6 18L14 18" stroke="#E8DFD3" strokeWidth="1" strokeLinecap="round" />
          </svg>
        </div>
      </nav>

      {/* Mobile Top Bar */}
      <nav
        className="fixed top-0 left-0 right-0 h-[56px] z-50 flex md:hidden items-center px-4"
        style={{
          background: "linear-gradient(to bottom, rgba(250,246,240,0.95) 0%, rgba(250,246,240,0.9) 100%)",
          backdropFilter: "blur(8px)",
          borderBottom: "1px solid #E8DFD3",
        }}
      >
        <div className="flex items-center gap-3 mr-4 flex-shrink-0">
          <span className="font-title text-base" style={{ color: "#5C4D3D" }}>暂存集</span>
          <span className="font-mono text-[8px]" style={{ color: "#A89B8C" }}>
            {String(activeIndex + 1)}/{works.length}
          </span>
        </div>
        <div className="flex-1 flex items-center gap-1 overflow-x-auto no-scrollbar">
          {works.map((work, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={work.id}
                onClick={() => onSelect(index)}
                className="flex-shrink-0 px-3 py-1.5 rounded-sm font-title text-sm"
                style={{
                  color: isActive ? "#2C2421" : "#A89B8C",
                  backgroundColor: isActive ? "rgba(155, 80, 68, 0.06)" : "transparent",
                  borderBottom: isActive ? "2px solid #9B5044" : "2px solid transparent",
                  transition: "all 0.2s ease",
                }}
              >
                {work.numeral}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
