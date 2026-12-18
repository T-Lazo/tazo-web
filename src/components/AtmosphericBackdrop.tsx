export default function AtmosphericBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      style={{
        maskImage:
          "linear-gradient(to bottom, transparent 0px, rgba(0,0,0,0.22) 80px, rgba(0,0,0,0.72) 180px, black 280px, black 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0px, rgba(0,0,0,0.22) 80px, rgba(0,0,0,0.72) 180px, black 280px, black 100%)",
      }}
    >
      {/* Wide, deeply diffused ambient light centered softly behind the main content */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            "radial-gradient(ellipse 64% 520px at 50% 420px, rgba(31, 102, 70, 0.10) 0%, rgba(25, 82, 56, 0.055) 36%, rgba(19, 58, 40, 0.02) 64%, transparent 86%)",
            "radial-gradient(ellipse 56% 480px at 50% 72%, rgba(29, 97, 66, 0.07) 0%, rgba(20, 62, 43, 0.03) 45%, transparent 78%)",
          ].join(", "),
        }}
      />

      {/* Gentle lateral vignette to frame the wide side margins without creating a top shelf */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(4, 10, 7, 0.55) 0%, rgba(5, 11, 8, 0.30) 14%, rgba(6, 13, 10, 0.08) 28%, transparent 40%, transparent 60%, rgba(6, 13, 10, 0.08) 72%, rgba(5, 11, 8, 0.30) 86%, rgba(4, 10, 7, 0.55) 100%)",
        }}
      />

      {/* Subtle bottom depth fade */}
      <div
        className="absolute inset-x-0 bottom-0 h-72"
        style={{
          backgroundImage:
            "linear-gradient(to bottom, transparent 0%, rgba(4, 10, 7, 0.36) 100%)",
        }}
      />

      {/* Fine monochrome film grain overlay (also smooths dark gradient transitions) */}
      <div className="bg-film-grain absolute inset-0 opacity-[0.032]" />
    </div>
  );
}
