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
          {Array.from({ length: 8 }, (_, p) => (
            <path
              key={p}
              transform={`rotate(${p * 45})`}
              className={i % 2 === 0 ? "botanical-petal" : "botanical-petal rose-petal"}
              d="M0 0C-13-6-18-25-8-31C2-37 11-24 8-13C7-6 3-2 0 0Z"
            />
          ))}
          <circle className="flower-center" r="7" />
          <path className="flower-detail" d="M-3-3L3 3M-3 3L3-3M0-5V5M-5 0H5" />
        </g>
      ))}
    </svg>
  );
}

export function GardenFlower({ type = "daisy" }: { type?: string }) {
  return (
    <svg className={`garden-flower flower-${type}`} viewBox="0 0 120 200" aria-hidden="true">
      <path className="garden-stem" d="M60 195Q55 140 60 70" />
      <path
        className="garden-leaf"
        d="M59 151Q22 147 21 119Q55 122 59 151M58 175Q95 160 99 137Q65 140 58 175"
      />
      <g className="flower-head">
        {type === "tulip" ? (
          <path
            className="garden-petal rose-petal"
            d="M60 91C24 83 27 43 33 33L50 47L60 28L70 47L87 33C95 69 85 86 60 91Z"
          />
        ) : type === "lavender" ? (
          Array.from({ length: 7 }, (_, i) => (
            <ellipse
              className="garden-petal lavender-petal"
              key={i}
              cx={i % 2 ? 53 : 66}
              cy={30 + i * 8}
              rx="9"
              ry="6"
            />
          ))
        ) : (
          <>
            {Array.from({ length: type === "rose" ? 7 : 10 }, (_, i) => (
              <ellipse
                className={`garden-petal ${type === "rose" || type === "cosmos" ? "rose-petal" : ""}`}
                key={i}
                cx="60"
                cy="46"
                rx="10"
                ry="24"
                transform={`rotate(${i * (type === "rose" ? 51.4 : 36)} 60 65)`}
              />
            ))}
            <circle className="flower-center" cx="60" cy="65" r="11" />
          </>
        )}
      </g>
    </svg>
  );
}
