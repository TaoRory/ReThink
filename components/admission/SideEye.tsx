/**
 * The side eye of The Admission KV (../TheAdmission/KV/rethink-side-eye-left.svg),
 * inlined so its pupil can move. The pupil group follows the CSS variables
 * `--lx` / `--ly` (−1…1) set on the stage by HeroScene; the right eye is the
 * same drawing mirrored, so it reads `--lx-m` (the mirrored x) instead.
 */
export function SideEye({ mirrored = false, id }: { mirrored?: boolean; id: string }) {
  const lx = mirrored ? "var(--lx-m, 0)" : "var(--lx, 0)";
  return (
    <svg
      viewBox="0 0 894 895"
      aria-hidden="true"
      focusable="false"
      style={mirrored ? { transform: "scaleX(-1)" } : undefined}
      className="block h-auto w-full"
    >
      <ellipse cx="447" cy="447.5" rx="447" ry="447.5" fill={`url(#${id}-sphere)`} />
      <g filter={`url(#${id}-inner)`}>
        <path
          d="M356.37 248.846C203.591 231.045 126.107 315.069 82.2415 369.77C71.0533 383.722 69.5242 403.125 77.349 419.206C122.463 511.921 171.04 647.074 308.111 663.044C444.558 678.942 609.698 577.44 695.237 501.404C709.95 488.326 712.607 466.719 700.272 451.377C645.609 383.39 509.828 266.726 356.37 248.846Z"
          fill={`url(#${id}-white)`}
        />
      </g>
      {/* the pupil, clipped to the white of the eye so it never leaves it */}
      <g clipPath={`url(#${id}-clip)`}>
        <g
          style={{
            transform: `translate(calc(${lx} * 70px), calc(var(--ly, 0) * 46px))`,
            transition: "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <path
            d="M614 472.5C614 560.219 542.813 631.33 455 631.33C367.187 631.33 304 567.89 304 480.17C304 392.451 375.187 309 463 309C550.813 309 614 384.781 614 472.5Z"
            fill={`url(#${id}-pupil)`}
          />
          <path
            d="M590 490.362C590 560.302 533.28 617 463.313 617C393.346 617 343 566.418 343 496.478C343 426.537 399.72 360 469.687 360C539.654 360 590 420.422 590 490.362Z"
            fill="#170C56"
            opacity="0.65"
          />
        </g>
      </g>
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d="M356.37 248.846C203.591 231.045 126.107 315.069 82.2415 369.77C71.0533 383.722 69.5242 403.125 77.349 419.206C122.463 511.921 171.04 647.074 308.111 663.044C444.558 678.942 609.698 577.44 695.237 501.404C709.95 488.326 712.607 466.719 700.272 451.377C645.609 383.39 509.828 266.726 356.37 248.846Z" />
        </clipPath>
        <filter
          id={`${id}-inner`}
          x="72.4609"
          y="246.416"
          width="642.641"
          height="438.289"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
          <feOffset dx="7" dy="20" />
          <feGaussianBlur stdDeviation="18.8" />
          <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
          <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0.0155449 0 0 0 0 0.155449 0 0 0 0.25 0" />
          <feBlend mode="normal" in2="shape" result="effect1_innerShadow" />
        </filter>
        <radialGradient
          id={`${id}-sphere`}
          cx="0"
          cy="0"
          r="1"
          gradientTransform="matrix(408.5 505 -504.589 408.85 348 341.5)"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#C1F2FF" />
          <stop offset="0.310566" stopColor="#68DFFF" />
          <stop offset="0.769143" stopColor="#386FDD" />
          <stop offset="1" stopColor="#EDB0FF" />
        </radialGradient>
        <linearGradient id={`${id}-white`} x1="388.999" y1="528.5" x2="-131.001" y2="111.5" gradientUnits="userSpaceOnUse">
          <stop offset="0.298683" stopColor="#F2F2F2" />
          <stop offset="1" stopColor="#8C8C8C" />
        </linearGradient>
        <linearGradient id={`${id}-pupil`} x1="459.269" y1="284.549" x2="458.938" y2="631.33" gradientUnits="userSpaceOnUse">
          <stop stopColor="#261A69" />
          <stop offset="0.620192" stopColor="#4B34CF" />
          <stop offset="0.975962" stopColor="#AE5BB3" />
        </linearGradient>
      </defs>
    </svg>
  );
}
