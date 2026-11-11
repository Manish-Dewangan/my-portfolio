import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SKILLS, SKILL_CATEGORIES } from "../data/portfolioData";

// Fibonacci sphere projection points for balanced 3D constellation
function buildSphereNodes(items) {
  const n = items.length;
  const golden = Math.PI * (3 - Math.sqrt(5));
  return items.map((item, i) => {
    const y = 1 - (i / Math.max(n - 1, 1)) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    return {
      ...item,
      x: Math.cos(theta) * radius,
      y: y * 0.85,
      z: Math.sin(theta) * radius,
    };
  });
}

const Skills = () => {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeSkill, setActiveSkill] = useState(SKILLS[5]); // React default highlight
  const stateRef = useRef({
    rotX: 0.25,
    rotY: 0,
    velX: 0.0025,
    velY: 0.0045,
    dragging: false,
    lastX: 0,
    lastY: 0,
    pointerX: -999,
    pointerY: -999,
    projected: [],
    activeCategory: "All",
    activeName: SKILLS[5].name,
  });

  const nodes = useMemo(() => buildSphereNodes(SKILLS), []);

  useEffect(() => {
    stateRef.current.activeCategory = activeCategory;
  }, [activeCategory]);

  useEffect(() => {
    stateRef.current.activeName = activeSkill?.name || "";
  }, [activeSkill]);

  // Interactive 3D Fibonacci-sphere Constellation Canvas (60fps, drag-to-spin, hover lines!)
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = stageRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const onPointerDown = (e) => {
      stateRef.current.dragging = true;
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
    };

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      stateRef.current.pointerX = e.clientX - rect.left;
      stateRef.current.pointerY = e.clientY - rect.top;

      if (stateRef.current.dragging) {
        const dx = e.clientX - stateRef.current.lastX;
        const dy = e.clientY - stateRef.current.lastY;
        stateRef.current.velY = dx * 0.008;
        stateRef.current.velX = dy * 0.008;
        stateRef.current.rotY += stateRef.current.velY;
        stateRef.current.rotX += stateRef.current.velX;
        stateRef.current.lastX = e.clientX;
        stateRef.current.lastY = e.clientY;
      } else {
        // Detect hovered node
        const hit = stateRef.current.projected.find(
          (p) =>
            Math.hypot(p.sx - stateRef.current.pointerX, p.sy - stateRef.current.pointerY) <
            Math.max(26, p.scale * 28),
        );
        if (hit && hit.name !== stateRef.current.activeName) {
          setActiveSkill(SKILLS.find((s) => s.name === hit.name) || SKILLS[0]);
        }
      }
    };

    const onPointerUp = () => {
      stateRef.current.dragging = false;
    };

    const onPointerLeave = () => {
      stateRef.current.dragging = false;
      stateRef.current.pointerX = -999;
      stateRef.current.pointerY = -999;
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointerleave", onPointerLeave);

    const draw = () => {
      const st = stateRef.current;
      if (!st.dragging) {
        st.rotY += st.velY;
        st.rotX += st.velX * 0.25;
        st.velY = st.velY * 0.965 + 0.0038 * 0.035;
        st.velX = st.velX * 0.95;
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const sphereR = Math.min(width, height) * 0.36;

      // Subtle equatorial orbital rings
      ctx.save();
      ctx.strokeStyle = "rgba(242, 239, 233, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, sphereR * 1.15, sphereR * 0.36, -0.18, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 77, 28, 0.14)";
      ctx.beginPath();
      ctx.ellipse(cx, cy, sphereR * 1.05, sphereR * 0.42, 0.32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const cosY = Math.cos(st.rotY);
      const sinY = Math.sin(st.rotY);
      const cosX = Math.cos(st.rotX);
      const sinX = Math.sin(st.rotX);

      // Rotate & project all 3D points
      const projected = nodes.map((node) => {
        const x1 = node.x * cosY - node.z * sinY;
        const z1 = node.z * cosY + node.x * sinY;
        const y2 = node.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + node.y * sinX;

        const fov = 3.1;
        const scale = fov / (fov - z2);
        const sx = cx + x1 * sphereR * scale;
        const sy = cy + y2 * sphereR * scale;
        const matchesFilter =
          st.activeCategory === "All" || node.category === st.activeCategory;
        const isActive = node.name === st.activeName;

        return { ...node, sx, sy, z2, scale, matchesFilter, isActive };
      });

      st.projected = projected;

      // Draw animated constellation edges between nearby 3D neighbors
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const a = projected[i];
          const b = projected[j];
          const dist = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          const maxDist = sphereR * 1.32;
          if (dist < maxDist) {
            const alphaBase = (1 - dist / maxDist) * 0.28;
            const highlight = a.isActive || b.isActive;
            const filterDim = a.matchesFilter && b.matchesFilter ? 1 : 0.15;
            ctx.strokeStyle = highlight
              ? `rgba(255, 77, 28, ${Math.min(0.85, alphaBase * 3.1)})`
              : `rgba(242, 239, 233, ${alphaBase * filterDim})`;
            ctx.lineWidth = highlight ? 1.4 : 0.8;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      // Draw back-to-front sorted nodes
      const sorted = [...projected].sort((a, b) => a.z2 - b.z2);
      sorted.forEach((p) => {
        const depthAlpha = THREE_CLAMP(0.28 + (p.z2 + 1) * 0.36, 0.22, 1);
        const alpha = p.matchesFilter ? depthAlpha : 0.16;
        const nodeR = p.isActive ? 7.5 * p.scale : 4.2 * p.scale;

        ctx.save();
        ctx.globalAlpha = alpha;

        // Halo ring on active node
        if (p.isActive) {
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, nodeR + 11, 0, Math.PI * 2);
          ctx.strokeStyle = "#FF4D1C";
          ctx.lineWidth = 1.4;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(p.sx, p.sy, nodeR + 22, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(255, 77, 28, 0.28)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Core dot
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, nodeR, 0, Math.PI * 2);
        ctx.fillStyle = p.isActive ? "#FF4D1C" : "#F2EFE9";
        ctx.fill();

        // Crisp label orbiting node
        const fontSize = Math.round(Math.max(11, Math.min(20, 13 * p.scale)));
        ctx.font = `${p.isActive ? "700" : "500"} ${fontSize}px "IBM Plex Mono", monospace`;
        ctx.textAlign = "center";
        ctx.fillStyle = p.isActive ? "#FF4D1C" : "#F2EFE9";
        ctx.fillText(p.name.toUpperCase(), p.sx, p.sy - nodeR - 10);

        ctx.restore();
      });

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [nodes]);

  const ActiveIcon = activeSkill?.icon;
  const activeIndex = String(
    SKILLS.findIndex((s) => s.name === activeSkill?.name) + 1,
  ).padStart(2, "0");

  return (
    <section
      id="skills"
      className="relative z-10 w-full py-24 md:py-36 border-t border-[#F2EFE9]/12 overflow-hidden bg-[#070708]/86 backdrop-blur-sm"
    >
      <div className="max-w-[1600px] mx-auto px-5 sm:px-10">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#F2EFE9]/15 pb-8 mb-10">
          <div>
            <div className="flex items-center gap-4 mb-3">
              <span className="font-mono-tech text-xs text-[#FF4D1C]">02</span>
              <span className="font-mono-tech text-xs uppercase tracking-[0.26em] text-[#8A8780]">
                Technical Universe
              </span>
            </div>
            <h2 className="font-hero text-[clamp(2.8rem,7vw,6.2rem)] leading-[0.88] text-[#F2EFE9]">
              STACK{" "}
              <span className="font-serif-editorial italic font-normal normal-case text-[#FF4D1C]">
                constellation
              </span>
            </h2>
          </div>

          {/* Minimal Hairline Category Filter */}
          <div className="flex flex-wrap items-center gap-2">
            {SKILL_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setActiveCategory(category);
                    if (category !== "All") {
                      const firstMatch = SKILLS.find((s) => s.category === category);
                      if (firstMatch) setActiveSkill(firstMatch);
                    }
                  }}
                  className={`px-4 py-2 rounded-full font-mono-tech text-[11px] uppercase tracking-[0.16em] border transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#FF4D1C] border-[#FF4D1C] text-[#070708] font-semibold"
                      : "border-[#F2EFE9]/15 text-[#F2EFE9]/75 hover:border-[#FF4D1C] hover:text-[#F2EFE9]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Constellation Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Interactive 3D Canvas Universe */}
          <div
            ref={stageRef}
            data-cursor="DRAG"
            className="lg:col-span-8 relative h-[420px] sm:h-[520px] lg:h-[580px] border border-[#F2EFE9]/10 bg-[#0A0A0D]/60 backdrop-blur-sm overflow-hidden select-none"
          >
            <div className="pointer-events-none absolute inset-0 bg-grid-architectural opacity-25" />
            <canvas ref={canvasRef} className="w-full h-full touch-none" />
            <div className="pointer-events-none absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-2 font-mono-tech text-[9px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.22em] text-[#8A8780]">
              <span className="whitespace-nowrap">Drag to rotate 3D</span>
              <span className="whitespace-nowrap">{SKILLS.length} Technologies</span>
            </div>
          </div>

          {/* Live Selected Node Readout + Hairline Index */}
          <div className="lg:col-span-4 flex flex-col justify-center gap-9">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSkill?.name}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="border-b border-[#F2EFE9]/15 pb-7"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono-tech text-xs text-[#FF4D1C]">
                    NODE {activeIndex} / {SKILLS.length}
                  </span>
                  <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#8A8780]">
                    {activeSkill?.category}
                  </span>
                </div>
                <div className="flex items-center gap-5">
                  {ActiveIcon && (
                    <div
                      className="w-16 h-16 rounded-full border border-[#F2EFE9]/20 flex items-center justify-center shrink-0"
                      style={{ color: activeSkill.color }}
                    >
                      <ActiveIcon className="text-3xl" />
                    </div>
                  )}
                  <h3 className="font-hero text-5xl sm:text-6xl leading-none text-[#F2EFE9]">
                    {activeSkill?.name}
                  </h3>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Interactive Hairline Skill Index */}
            <div className="flex flex-wrap gap-2">
              {SKILLS.map((skill) => {
                const isSelected = activeSkill?.name === skill.name;
                const dimmed =
                  activeCategory !== "All" && skill.category !== activeCategory;
                return (
                  <button
                    key={skill.name}
                    type="button"
                    onClick={() => setActiveSkill(skill)}
                    onMouseEnter={() => setActiveSkill(skill)}
                    className={`px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-wider border transition-all cursor-pointer ${
                      isSelected
                        ? "border-[#FF4D1C] bg-[#FF4D1C]/15 text-[#FF4D1C]"
                        : dimmed
                          ? "border-[#F2EFE9]/8 text-[#F2EFE9]/25"
                          : "border-[#F2EFE9]/15 text-[#F2EFE9]/80 hover:border-[#F2EFE9]/50 hover:text-[#F2EFE9]"
                    }`}
                  >
                    {skill.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

function THREE_CLAMP(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export default Skills;
