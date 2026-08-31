import React from "react";

interface PertaminaLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
}

export const PertaminaLogo: React.FC<PertaminaLogoProps> = ({
  className = "",
  size = "md",
  showText = false,
}) => {
  const sizeMap = {
    sm: "w-6 h-6",
    md: "w-8 h-8",
    lg: "w-10 h-10",
    xl: "w-14 h-14",
  };

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* Official Pertamina Emblem (3 Parallelogram curves: Blue, Green, Red) */}
      <svg
        viewBox="0 0 120 120"
        className={`${sizeMap[size]} flex-shrink-0 drop-shadow-md`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Top-Right Red Parallelogram */}
        <path
          d="M62 10 L108 10 C114 10 118 15 116 21 L96 66 C94 71 89 74 84 74 L48 74 C42 74 38 69 40 63 L55 20 C57 14 62 10 68 10 Z"
          fill="#ED1C24"
        />
        {/* Middle-Right Green Parallelogram */}
        <path
          d="M38 42 L80 42 C86 42 90 47 88 53 L70 94 C68 99 63 102 58 102 L24 102 C18 102 14 97 16 91 L31 51 C33 46 38 42 43 42 Z"
          fill="#94C83D"
        />
        {/* Left Blue Curved Blade */}
        <path
          d="M38 12 L14 62 C10 70 12 80 18 86 L50 116 C55 120 62 118 64 112 L72 88 C74 82 72 76 67 72 L42 50 C38 46 38 38 42 34 L52 18 C54 14 51 10 46 10 L38 12 Z"
          fill="#005BAA"
        />
      </svg>

      {showText && (
        <div className="flex flex-col">
          <span className="text-sm font-black tracking-widest text-white uppercase font-sans">
            PERTAMINA
          </span>
          <span className="text-[9px] font-bold text-red-400 tracking-wider uppercase -mt-0.5">
            EP CEPU • JTB FIELD
          </span>
        </div>
      )}
    </div>
  );
};
