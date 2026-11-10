import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Music1 from "../assets/music/weeknd-starboy.m4a";

const MusicPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio?.pause();
    };
  }, []);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      const p = audioRef.current.play();
      if (p !== undefined) {
        p.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    }
  };

  return (
    <>
      <motion.button
        type="button"
        onClick={togglePlay}
        whileTap={{ scale: 0.94 }}
        data-cursor={isPlaying ? "MUTE" : "PLAY"}
        aria-label={isPlaying ? "Pause ambient music" : "Play ambient music"}
        className={`pointer-events-auto inline-flex items-center gap-2 px-3 sm:px-3.5 h-9 sm:h-10 rounded-full border backdrop-blur-md transition-colors cursor-pointer ${
          isPlaying
            ? "bg-[#FF4D1C] border-[#FF4D1C] text-[#070708]"
            : "bg-[#070708]/75 border-[#F2EFE9]/20 text-[#F2EFE9] hover:border-[#FF4D1C] hover:text-[#FF4D1C]"
        }`}
      >
        <div className="flex items-end gap-[2px] h-3.5 w-3.5 justify-center">
          {[0, 1, 2].map((b) => (
            <motion.span
              key={b}
              className="w-[2px] bg-current"
              animate={
                isPlaying
                  ? { height: ["3px", "12px", "5px", "10px", "3px"] }
                  : { height: b === 1 ? "9px" : "5px" }
              }
              transition={
                isPlaying
                  ? {
                      duration: 0.8 + b * 0.14,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: b * 0.1,
                    }
                  : { duration: 0.2 }
              }
            />
          ))}
        </div>
        <span className="hidden sm:inline font-mono-tech text-[10px] uppercase tracking-[0.2em] font-semibold">
          {isPlaying ? "On" : "Sound"}
        </span>
      </motion.button>
      <audio
        ref={audioRef}
        src={Music1}
        loop
        preload="none"
        onEnded={() => setIsPlaying(false)}
      />
    </>
  );
};

export default MusicPlayer;
