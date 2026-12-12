import type { Chapter } from "@/lib/contracts/index";

export function ChapterArt({ chapter }: { chapter: Chapter }) {
  return <svg aria-hidden="true" viewBox="0 0 240 170" className="academy-cover-art">
    {chapter.theme.poster ? <image href={chapter.theme.poster.url} width="240" height="170" preserveAspectRatio="xMidYMid slice" /> :
      chapter.id === "field-training" ? <>
        <path d="M143 16c-39 10-67 62-46 96s76 44 106 21 34-72 8-100-91-15-111 17 0 69 27 79 60-2 69-26-7-58-37-57-45 25-39 44 33 21 44 11 6-28-6-28" />
        <path d="M32 146 203 15M62 164 233 33M56 112l-19 18m156 13 22 12" />
        <circle cx="59" cy="47" r="22" /><path d="M59 37v20m-10-10h20" />
      </> : <path d="M40 147V24h162v123Zm17-31 44-42 37 26 47-49M57 128h128M66 39h25" />}
  </svg>;
}

export function TrailVignettes() {
  return <div className="academy-vignettes" aria-hidden="true">
    <svg viewBox="0 0 120 100">
      <path d="m72 61 25 24q7 7 0 12t-13-2L61 69" fill="#b64966" stroke="#752646" strokeWidth="2" />
      <circle cx="47" cy="44" r="30" fill="#eedfd5" stroke="#752646" strokeWidth="3" />
      <circle cx="47" cy="44" r="23" fill="#fae8b0" stroke="#752646" strokeWidth="1.5" />
      <path d="M35 42q1-8 10-10m11 13H40m8-8v16M90 23h16m-8-8v16" fill="none" stroke="#752646" strokeLinecap="round" strokeWidth="2" />
    </svg>
    <svg viewBox="0 0 120 100">
      <path d="m20 20 32-5 11 9 32-4 9 57-78 14Z" fill="#f4d58e" stroke="#765336" strokeWidth="2" />
      <path d="m16 36 91-13-4 52-77 14Z" fill="#f5b994" stroke="#765336" strokeWidth="2" />
      <path d="m47 49 32-4 3 18-32 4Z" fill="#fff9f0" stroke="#765336" strokeWidth="1.5" />
      <path d="m55 55 18-2m-17 7 12-1M18 10h12m-6-6v12" stroke="#765336" strokeWidth="2" strokeLinecap="round" />
    </svg>
    <svg viewBox="0 0 120 100">
      <g transform="rotate(13 60 52)">
        <rect x="19" y="23" width="84" height="55" rx="5" fill="#abcbc4" stroke="#355651" strokeWidth="2" />
        <path d="M20 34h82M20 67h82M48 34v33m27-33v33M27 28h7m9 0h7m9 0h7m9 0h7m9 0h7M27 73h7m9 0h7m9 0h7m9 0h7m9 0h7" stroke="#355651" strokeWidth="2" />
        <path d="m57 43 12 8-12 8Z" fill="#fff2bf" stroke="#355651" strokeWidth="1.5" />
      </g>
      <path d="M12 77h14m-7-7v14" stroke="#355651" strokeWidth="2" strokeLinecap="round" />
    </svg>
  </div>;
}
