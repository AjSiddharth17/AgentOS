import { useState } from "react";
import { motion } from "framer-motion";

export default function AmbientBackdrop({ intense = false }) {
  const [imgLoaded, setImgLoaded] = useState(false);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#09090B]"
    >
      {/* Softly Blurred AI Neural Wallpaper */}
      <img
        src="/agentos-bg.jpg"
        alt=""
        onLoad={() => setImgLoaded(true)}
        onError={() => setImgLoaded(false)}
        className={`h-full w-full object-cover object-center blur-2xl scale-110 transition-opacity duration-700 ${
          imgLoaded ? (intense ? "opacity-35" : "opacity-25") : "opacity-0"
        }`}
      />

      {/* Slow GPU-Composited Aura Overlay */}
      <motion.div
        animate={{
          scale: [1, 1.07, 1],
          opacity: intense ? [0.45, 0.65, 0.45] : [0.3, 0.45, 0.3],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute inset-0 will-change-transform"
        style={{
          background:
            "radial-gradient(ellipse 65% 50% at 50% 15%, rgba(99, 102, 241, 0.22), transparent 70%), radial-gradient(ellipse 45% 45% at 85% 85%, rgba(16, 185, 129, 0.14), transparent 65%)",
        }}
      />

      {/* Architectural Dot Grid */}
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255, 255, 255, 0.22) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage:
            "radial-gradient(ellipse 75% 70% at 50% 40%, black 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 70% at 50% 40%, black 35%, transparent 100%)",
        }}
      />

      {/* Deep Obsidian Vignette for High Text Contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 40%, rgba(9, 9, 11, 0.25) 0%, rgba(9, 9, 11, 0.88) 85%, #09090B 100%)",
        }}
      />
    </div>
  );
}
