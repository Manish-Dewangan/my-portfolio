import React, { Suspense, lazy, useEffect, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CustomCursor from "../components/CustomCursor";
import ScrollProgress from "../components/ui/ScrollProgress";
import Navbar from "../components/Navbar";
import IntroAnimation from "../components/IntroAnimation";
import WebGLErrorBoundary from "../components/three/WebGLErrorBoundary";
import Home from "../sections/Home";
import About from "../sections/About";
import Skills from "../sections/Skills";
import Projects from "../sections/Projects";
import Education from "../sections/Education";
import Certificates from "../sections/Certificates";
import Achievements from "../sections/Achievements";
import Contact from "../sections/Contact";
import Footer from "../sections/Footer";

gsap.registerPlugin(ScrollTrigger);

const StudioWorld = lazy(() => import("../components/three/StudioWorld"));

const PortfolioPage = () => {
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    lenis.on("scroll", ScrollTrigger.update);
    const tickerCb = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tickerCb);
    gsap.ticker.lagSmoothing(0);

    const onAnchor = (e) => {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.querySelector(hash);
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: 0, duration: 1.15 });
      }
    };
    document.addEventListener("click", onAnchor);

    return () => {
      document.removeEventListener("click", onAnchor);
      gsap.ticker.remove(tickerCb);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-[#070708] text-[#F2EFE9]">
      {/* Subtle analog cinema film grain overlay */}
      <div className="film-grain" aria-hidden="true" />

      {/* Persistent full-viewport custom GLSL 3D sculpture spanning entire scroll narrative */}
      <WebGLErrorBoundary fallback={null}>
        <Suspense fallback={null}>
          <StudioWorld entered={!showIntro} />
        </Suspense>
      </WebGLErrorBoundary>

      <CustomCursor />
      <ScrollProgress />
      <Navbar />

      <main className="relative z-10">
        <Home />
        <About />
        <Skills />
        <Projects />
        <Education />
        <Certificates />
        <Achievements />
        <Contact />
      </main>

      <Footer />

      {showIntro && <IntroAnimation onFinish={() => setShowIntro(false)} />}
    </div>
  );
};

export default PortfolioPage;
