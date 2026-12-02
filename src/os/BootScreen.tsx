"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";

const STEPS = ["Preparing workspace…", "Loading case studies…", "Warming up the terminal…", "Ready"];

export function BootScreen({ onDone, active }: { onDone: () => void; active: boolean }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!active) return;
    const timers = [700, 1500, 2300].map((t, i) => setTimeout(() => setStep(i + 1), t));
    const done = setTimeout(onDone, 3100);
    const key = (e: KeyboardEvent) => (e.key === "Enter" || e.key === "Escape" || e.key === " ") && onDone();
    window.addEventListener("keydown", key);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(done);
      window.removeEventListener("keydown", key);
    };
  }, [active, onDone]);

  return (
    <motion.div
      className="boot-bg noise fixed inset-0 z-[1000] flex flex-col items-center justify-center overflow-hidden text-white"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04, filter: "blur(8px)" }}
      transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
      role="status"
      aria-label="Preparing the portfolio desktop"
    >
      <div className="absolute inset-0 backdrop-blur-3xl" />
      <div className="absolute top-8 left-8 flex items-center gap-3 sm:top-10 sm:left-12">
        <span className="grid size-7 place-items-center rounded-lg border border-white/40 bg-white/10 text-[11px] font-bold">AW</span>
        <span className="text-[11px] font-semibold tracking-[0.35em]">ARKAOS</span>
      </div>
      <button onClick={onDone} className="absolute top-8 right-8 text-[13px] text-white/80 transition hover:text-white sm:top-10 sm:right-12">
        Skip intro ↗
      </button>

      <div className="relative flex flex-col items-center">
        <motion.h1
          className="font-script text-[clamp(96px,17vw,240px)] leading-none tracking-tight drop-shadow-[0_10px_40px_rgba(0,0,0,.25)]"
          initial={{ clipPath: "inset(0 100% 0 0)", opacity: 0.4 }}
          animate={{ clipPath: "inset(0 0% 0 0)", opacity: 1 }}
          transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1], delay: 0.15 }}
        >
          hello.
        </motion.h1>
        <motion.p
          className="mt-4 text-[11px] font-semibold tracking-[0.32em] text-white/85 sm:text-[12px]"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.6 }}
        >
          A LITTLE SPACE TO BUILD SOMETHING USEFUL
        </motion.p>
      </div>

      <div className="absolute bottom-[9vh] flex flex-col items-center gap-3">
        <div className="h-[3px] w-40 overflow-hidden rounded-full bg-white/20">
          <motion.div className="h-full rounded-full bg-white" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 2.9, ease: "easeInOut" }} />
        </div>
        <div className="h-4 text-[12.5px] text-white/85">{STEPS[step]}</div>
      </div>
    </motion.div>
  );
}
