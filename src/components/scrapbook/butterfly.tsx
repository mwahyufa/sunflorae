/** A pressed-paper butterfly, with ink veins and gently folding wings. */
export function Butterfly({
  className = "",
  tone = "rose",
}: {
  className?: string;
  tone?: "rose" | "sage" | "gold";
}) {
  return (
    <svg
      className={`butterfly butterfly-${tone} ${className}`}
      viewBox="0 0 120 100"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <g className="butterfly-wings">
        <g className="butterfly-wing-left">
          <path
            className="butterfly-upper"
            d="M59 51C45 29 23 4 10 12C-1 19 8 43 17 49C6 58 29 65 59 51Z"
          />
          <path
            className="butterfly-lower"
            d="M58 52C40 50 20 53 19 66C17 83 33 91 43 79C49 71 55 66 58 52Z"
          />
          <path
            className="butterfly-veins"
            d="M58 51Q29 25 14 17M56 52Q29 40 13 39M55 55Q34 64 28 77M36 33L25 18M35 43L21 49M43 61L43 76"
          />
          <path
            className="butterfly-markings"
            d="M16 22L19 27M21 32L25 37M16 43L21 45M25 64L27 68M32 77L36 75"
          />
        </g>
        <g className="butterfly-wing-right">
          <path
            className="butterfly-upper"
            d="M61 51C75 29 97 4 110 12C121 19 112 43 103 49C114 58 91 65 61 51Z"
          />
          <path
            className="butterfly-lower"
            d="M62 52C80 50 100 53 101 66C103 83 87 91 77 79C71 71 65 66 62 52Z"
          />
          <path
            className="butterfly-veins"
            d="M62 51Q91 25 106 17M64 52Q91 40 107 39M65 55Q86 64 92 77M84 33L95 18M85 43L99 49M77 61L77 76"
          />
          <path
            className="butterfly-markings"
            d="M104 22L101 27M99 32L95 37M104 43L99 45M95 64L93 68M88 77L84 75"
          />
        </g>
      </g>
      <path className="butterfly-body" d="M60 40C56 47 57 64 60 73C63 64 64 47 60 40Z" />
      <path className="butterfly-antennae" d="M59 43Q55 29 50 29M61 43Q65 29 70 29" />
    </svg>
  );
}
