import type { CSSProperties } from "react";
import { CompassRose, Eye, Hourglass, Intersect, PuzzlePiece } from "@phosphor-icons/react";
import type { Mechanic } from "@/lib/contracts/index";
import type { CaseSummary } from "@/lib/game/investigation";

const covers: Record<string, { art: string; wash: string }> = {
  "blue-hour-crossing": { art: "halftone", wash: "#e5e9ff" },
  "light-above-the-roofs": { art: "cutout", wash: "#fff0c7" },
  "arches-after-dark": { art: "blockprint", wash: "#ffe4da" },
  "loop-in-motion": { art: "overprint", wash: "#ffe2e7" },
  "three-views-of-the-thames": { art: "registry", wash: "#e1f8b9" },
};

const glyphs = {
  "connect-the-dots": Intersect, "eagle-eye": Eye, "odd-one-out": PuzzlePiece,
  "time-warp": Hourglass, "where-in-the-world": CompassRose,
};

const genre: Record<Mechanic, string> = {
  "connect-the-dots": "Association", "eagle-eye": "Observation", "odd-one-out": "Contrast",
  "time-warp": "Chronology", "where-in-the-world": "Location",
};

export function caseLight(entry?: CaseSummary): CSSProperties {
  const wash = entry && (covers[entry.id]?.wash ?? `color-mix(in srgb, ${entry.theme.palette.light} 35%, #fff9f0)`);
  return { "--case-wash": wash ?? "#fff9f0" } as CSSProperties;
}

export function Poster({ entry, landing = false }: { entry?: CaseSummary; landing?: boolean }) {
  const cover = entry && covers[entry.id];
  const mechanic = entry?.mechanic ?? "connect-the-dots";
  const Glyph = glyphs[mechanic];
  const art = landing || !entry ? "club" : cover?.art ?? "edition";
  return <div className="v2-poster" data-art={art} aria-hidden="true" style={{
    "--cover-light": entry?.theme.palette.light ?? "#f5aaa6",
    "--cover-dark": entry?.theme.palette.dark ?? "#76506d",
  } as CSSProperties}>
    {art === "club" && <>
      <span className="v2-art-label">CASEFILE / VIDEO CLUB</span>
      <svg className="v2-art-svg" viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice">
        <path d="M-20 360 620 30M-20 398 620 68M-20 436 620 106" stroke="#fffbeb" strokeWidth="2" opacity=".65" />
        <path d="M420 26 482 174 636 192 520 284 564 434 430 352 297 439 332 289 213 199 368 175Z" transform="translate(219 0) scale(.78 1)" fill="#fbe687" stroke="#211c28" strokeWidth="5" />
      </svg>
      <span className="v2-club-title">Find the<br/><em>clue.</em></span>
      <span className="v2-art-index">C/F<br />VOL. 02</span>
    </>}
    {art === "halftone" && <>
      <span className="v2-art-label">FIELD NOTES / AFTER HOURS</span>
      <svg className="v2-art-svg" viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice">
        <circle cx="504" cy="197" r="147" fill="#f6ef9c" />
        <path d="M218 440 620 100V440Z" fill="#23256f" />
        <path d="M247 436 626 114M281 438 626 150M326 437 625 186M372 439 625 222" stroke="#99a9fb" strokeWidth="2" />
        <path d="M435 197h135m-66-66v132" stroke="#262467" strokeWidth="2" />
      </svg>
      <span className="v2-blue-type">BLUE<br />HOUR<span>.</span></span>
      <span className="v2-art-index">CF–01</span>
    </>}
    {art === "cutout" && <>
      <span className="v2-art-label">LIGHT STUDY · CF–02</span>
      <svg className="v2-art-svg" viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice">
        <path d="m541-10-37 124 103-31-51 115 105 13-91 56 61 72-120-3 18 88-91-54L403 443l-41-110-111 50 45-104-108-32 92-60-58-95 119 21-6-124 95 90Z" fill="#f38e62" />
        <circle cx="435" cy="219" r="85" fill="#fceaa5" />
        <path d="M461 185v67m-34-34h68" stroke="#7a3a38" strokeWidth="3" />
      </svg>
      <span className="v2-cutout-type">Light<br />study</span>
      <span className="v2-art-index">NO. 02 / FIELD SERIES</span>
    </>}
    {art === "blockprint" && <>
      <span className="v2-art-label">CASEFILE THEATRE / LATE EDITION</span>
      <span className="v2-marquee"><span>AFTER</span><span>DARK</span></span>
      <span className="v2-art-index">ADMIT ONE • CF–03</span>
    </>}
    {art === "overprint" && <>
      <span className="v2-art-label">CF–04 / MOTION STUDY</span>
      <svg className="v2-art-svg" viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice">
        <path d="M-40 83 217-35l49 75L25 161zM321 375l190-153 111 50-49 140-181 44zM431-47l168 52 32 84-133 10z" fill="#2e399f" />
        <path d="M-8 100 227-7M359 381l194-145M456 10l162 51" stroke="#fff1dd" strokeWidth="2" strokeDasharray="4 9" />
      </svg>
      <span className="v2-loop-type">In<br />motion</span>
      <span className="v2-art-index">CONTACT PRINT 04</span>
    </>}
    {art === "registry" && <>
      <span className="v2-art-label">TRANSMISSION LOG / CF–05</span>
      <svg className="v2-art-svg" viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice">
        <path d="M350 15h220v120H350zm16 137h202v113H366zm-18 130h235v120H348z" fill="#dffc80" stroke="#263f39" strokeWidth="2" />
        <path d="M368 38h185m-185 71h185m-169 65h166m-166 69h166m-184 61h199m-199 76h199" stroke="#263f39" strokeWidth="2" strokeDasharray="4 7" />
        <path d="M460 56v39m-20-20h40m-15 116v39m-20-20h40m-25 111v39m-20-20h40" stroke="#263f39" strokeWidth="3" />
      </svg>
      <span className="v2-time-type">Time<br />files<span>{"///"}</span></span>
      <span className="v2-art-index">RECORD / SHIFT / REPLAY</span>
    </>}
    {art === "edition" && <>
      <span className="v2-art-label">CASEFILE / FIELD EDITION</span>
      <span className="v2-edition-glyph"><Glyph weight="duotone" /></span>
      <span className="v2-edition-type">{genre[mechanic]}</span>
      <span className="v2-art-index">{entry?.releaseDate.slice(0, 10)}</span>
    </>}
  </div>;
}
