/** Latar tetap: langit sore, motif kawung, lalu Merapi, pendopo, dan Tugu yang samar di kanan atas. */
export const cermin = (t: [number, number][]) => `M${t.map(([x, y]) => `${-x},${y}`).join("L")}L${[...t].reverse().map(([x, y]) => `${x},${y}`).join("L")}Z`;
const TUGU: [number, number][] = [[0.8, 0], [3, 16], [13, 112], [20, 114], [20, 124], [28, 129], [28, 142], [22, 149], [19, 152], [30, 318], [41, 323], [41, 336], [35, 342], [35, 418], [47, 423], [47, 436], [60, 440], [60, 454], [76, 458], [76, 520]];
export const PENDOPO: [number, number][] = [[34, 0], [38, 6], [52, 52], [58, 58], [104, 84], [150, 98], [158, 108], [146, 110], [140, 112], [140, 118], [134, 118], [134, 190], [126, 190], [126, 118], [64, 118], [64, 190], [56, 190], [56, 118], [4, 118]];

export default function Latar() {
  return (
    <div className="dinding" aria-hidden>
      <svg viewBox="0 0 1100 700" preserveAspectRatio="xMaxYMin meet">
        <defs>
          <linearGradient id="kabut" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <mask id="pudar"><rect width="1100" height="640" fill="url(#kabut)" /></mask>
        </defs>
        <g mask="url(#pudar)" fill="#262a5c">
          <path className="merapi" d="M60,420C210,380 300,280 384,206C414,180 428,158 446,154C458,151 464,161 476,159C490,157 496,170 512,184C600,268 760,360 1100,410V700H60Z" />
          <path className="merapi dekat" d="M620,440C740,400 830,322 906,260C926,244 944,242 962,256C1016,300 1060,330 1100,344V700H620Z" />
          <g className="pendopo"><path d={cermin(PENDOPO)} transform="translate(590,196) scale(.96)" /><path d={cermin(PENDOPO)} transform="translate(965,214) scale(.84)" /></g>
          <path className="tugu" d={cermin(TUGU)} transform="translate(782,34) scale(.98)" />
        </g>
      </svg>
    </div>
  );
}
