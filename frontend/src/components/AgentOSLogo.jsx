import { useId } from "react";
import { motion } from "framer-motion";

export default function AgentOSLogo({
  size = 40,
  animated = true,
  active = false,
  className = "",
}) {
  const uid = useId().replace(/:/g, "");
  const gradId = `agentos-grad-${uid}`;
  const coreId = `agentos-core-${uid}`;
  const bgId = `agentos-bg-${uid}`;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Subtle GPU-only breathing halo */}
      {animated && (
        <motion.span
          aria-hidden="true"
          animate={
            active
              ? { scale: [1, 1.25, 1], opacity: [0.45, 0.75, 0.45] }
              : { scale: [1, 1.12, 1], opacity: [0.22, 0.38, 0.22] }
          }
          transition={{
            duration: active ? 2.2 : 4.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none absolute inset-0 rounded-2xl will-change-transform"
          style={{
            background:
              "radial-gradient(circle, rgba(99,102,241,0.5) 0%, rgba(56,189,248,0.18) 55%, transparent 75%)",
          }}
        />
      )}

      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 drop-shadow-[0_4px_18px_rgba(99,102,241,0.28)]"
      >
        <defs>
          <linearGradient
            id={bgId}
            x1="4"
            y1="4"
            x2="60"
            y2="60"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#18181F" />
            <stop offset="100%" stopColor="#09090B" />
          </linearGradient>

          <linearGradient
            id={gradId}
            x1="10"
            y1="10"
            x2="54"
            y2="54"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="52%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#34D399" />
          </linearGradient>

          <radialGradient
            id={coreId}
            cx="50%"
            cy="50%"
            r="50%"
          >
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#A5B4FC" />
            <stop offset="100%" stopColor="#38BDF8" />
          </radialGradient>
        </defs>

        {/* Squircle Obsidian Chassis */}
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="16"
          fill={`url(#${bgId})`}
          stroke={`url(#${gradId})`}
          strokeWidth="1.5"
          strokeOpacity="0.45"
        />

        {/* Chamfered Hexagonal Neural Frame */}
        <path
          d="M32 11.5L49.8 21.8V42.2L32 52.5L14.2 42.2V21.8L32 11.5Z"
          stroke={`url(#${gradId})`}
          strokeWidth="1.75"
          strokeLinejoin="round"
          strokeOpacity="0.9"
        />

        {/* Subtle Inner Corner Nodes */}
        <circle cx="32" cy="11.5" r="2" fill="#818CF8" />
        <circle cx="49.8" cy="42.2" r="2" fill="#34D399" />
        <circle cx="14.2" cy="42.2" r="2" fill="#38BDF8" />

        {/* Rotating Orbital Aperture Ring (GPU transform only) */}
        <motion.g
          style={{ originX: "32px", originY: "32px" }}
          animate={animated ? { rotate: 360 } : undefined}
          transition={{
            duration: active ? 6 : 22,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <circle
            cx="32"
            cy="32"
            r="11.5"
            stroke="#E4E4E7"
            strokeOpacity="0.32"
            strokeWidth="1.25"
            strokeDasharray="6 4"
          />
          <circle cx="32" cy="20.5" r="1.75" fill="#38BDF8" />
        </motion.g>

        {/* Central 4-Point AI Spark Core */}
        <path
          d="M32 22.5L34.7 29.3L41.5 32L34.7 34.7L32 41.5L29.3 34.7L22.5 32L29.3 29.3L32 22.5Z"
          fill={`url(#${coreId})`}
        />
      </svg>
    </div>
  );
}
