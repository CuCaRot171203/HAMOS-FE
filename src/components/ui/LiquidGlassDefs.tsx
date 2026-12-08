/** Shared optical treatment. Applied only to the backdrop, never to readable content. */
export function LiquidGlassDefs() {
  return (
    <svg className="glass-filter-defs" aria-hidden="true" focusable="false">
      <defs>
        <filter
          id="liquid-refraction"
          x="-20%"
          y="-30%"
          width="140%"
          height="160%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.012 0.02"
            numOctaves="2"
            seed="8"
            result="glass-noise"
          />
          <feGaussianBlur in="glass-noise" stdDeviation="2" result="glass-flow" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="glass-flow"
            scale="28"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  )
}
