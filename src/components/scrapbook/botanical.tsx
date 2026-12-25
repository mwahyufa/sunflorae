function SunflowerHead() {
  return (
    <g className="sunflower-head">
      {Array.from({ length: 16 }, (_, i) => (
        <path
          key={i}
          className="sunflower-petal"
          transform={`rotate(${i * 22.5})`}
          d="M-4-10C-10-19-7-28 0-35C7-28 10-19 4-10Z"
        />
      ))}
      <circle className="sunflower-center" r="13" />
      <circle className="sunflower-center-ring" r="10" />
      {Array.from({ length: 8 }, (_, i) => (
        <circle
          key={i}
          className="sunflower-seed"
          cx={7 * Math.cos((i * Math.PI) / 4)}
          cy={7 * Math.sin((i * Math.PI) / 4)}
          r="1.1"
        />
      ))}
      <circle className="sunflower-seed" r="1.5" />
    </g>
  );
}

export function Botanical({
  className = "",
  variety = 0,
}: {
  className?: string;
  variety?: number;
}) {
  return (
    <svg
      className={`botanical ${className} variety-${variety % 3}`}
      viewBox="0 0 240 360"
      fill="none"
      aria-hidden="true"
    >
      <g className="botanical-stems">
        <path d="M115 351C112 248 116 190 97 87M115 328C74 240 43 199 37 142M115 310C145 238 181 196 188 115M113 265C96 217 70 183 65 101M119 285C127 210 144 150 148 70M109 297C81 267 47 256 23 234" />
        <path
          d="M106 246C74 226 75 201 87 197C108 212 106 246 106 246ZM112 272C140 238 161 239 164 250C143 275 112 272 112 272ZM77 225C50 225 36 206 42 195C66 203 77 225 77 225ZM130 235C122 205 130 185 140 185C148 208 130 235 130 235ZM101 168C78 165 66 147 71 138C91 144 101 168 101 168ZM160 178C171 156 191 154 198 163C185 181 160 178 160 178ZM64 186C46 163 53 148 61 146C75 163 64 186 64 186ZM143 126C131 107 137 94 144 91C155 111 143 126 143 126Z"
          className="botanical-leaves"
        />
      </g>
      {[
        { x: 97, y: 82, s: 1 },
        { x: 37, y: 135, s: 0.73 },
        { x: 188, y: 108, s: 0.9 },
        { x: 65, y: 96, s: 0.6 },
        { x: 149, y: 62, s: 0.68 },
        { x: 23, y: 229, s: 0.55 },
      ].map((f, i) => (
        <g key={i} transform={`translate(${f.x} ${f.y}) scale(${f.s}) rotate(${i * 31})`}>
          <SunflowerHead />
        </g>
      ))}
    </svg>
  );
}

export function GardenFlower() {
  return (
    <svg className="garden-flower flower-sunflower" viewBox="0 0 120 200" aria-hidden="true">
      <path className="garden-stem" d="M60 195Q55 140 60 70" />
      <path
        className="garden-leaf"
        d="M59 151Q22 147 21 119Q55 122 59 151M58 175Q95 160 99 137Q65 140 58 175"
      />
      <g className="flower-head" transform="translate(60 65) scale(1.25)">
        <SunflowerHead />
      </g>
    </svg>
  );
}
