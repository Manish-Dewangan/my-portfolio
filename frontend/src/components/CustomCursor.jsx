import React, { useEffect, useRef } from "react";

const CustomCursor = () => {
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    const isFine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFine || reduced) return;

    document.body.classList.add("has-custom-cursor");

    const mouse = { x: -100, y: -100 };
    const ring = { x: -100, y: -100 };
    let mode = "default"; // default | link | label
    let visible = false;
    let rafId = null;

    const handleMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      visible = true;

      if (dotRef.current) {
        dotRef.current.style.opacity = mode === "label" ? "0" : "1";
        dotRef.current.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0) translate(-50%, -50%)`;
      }

      const labeledEl = e.target?.closest?.("[data-cursor]");
      const linkEl = e.target?.closest?.("a, button, input, textarea, select");

      if (labeledEl) {
        const text = labeledEl.getAttribute("data-cursor");
        if (text && text !== "pointer") {
          mode = "label";
          if (labelRef.current) labelRef.current.textContent = text;
        } else {
          mode = "link";
        }
      } else if (linkEl) {
        mode = "link";
      } else {
        mode = "default";
      }

      if (ringRef.current) ringRef.current.dataset.mode = mode;
    };

    const handleLeave = () => {
      visible = false;
      if (ringRef.current) ringRef.current.style.opacity = "0";
      if (dotRef.current) dotRef.current.style.opacity = "0";
    };

    const tick = () => {
      ring.x += (mouse.x - ring.x) * 0.16;
      ring.y += (mouse.y - ring.y) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.opacity = visible ? "1" : "0";
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove("has-custom-cursor");
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <div
        ref={ringRef}
        data-mode="default"
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[9998] hidden md:flex items-center justify-center w-9 h-9 rounded-full border border-[#F2EFE9]/55 opacity-0 transition-[width,height,background-color,border-color,opacity] duration-200 ease-out data-[mode=link]:w-14 data-[mode=link]:h-14 data-[mode=link]:border-[#FF4D1C] data-[mode=link]:bg-[#FF4D1C]/12 data-[mode=label]:w-20 data-[mode=label]:h-20 data-[mode=label]:bg-[#FF4D1C] data-[mode=label]:border-[#FF4D1C] will-change-transform group"
      >
        <span
          ref={labelRef}
          className="font-mono-tech text-[10px] font-semibold tracking-[0.18em] text-[#070708] uppercase opacity-0 transition-opacity duration-150 group-data-[mode=label]:opacity-100"
        />
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[9999] hidden md:block w-1.5 h-1.5 rounded-full bg-[#FF4D1C] opacity-0 transition-opacity duration-150 will-change-transform"
      />
    </>
  );
};

export default CustomCursor;
