import Image from "next/image";
import type { Case } from "@/lib/contracts";

export function CasePhoto({ entry, className, priority = false }: { entry?: Case; className: string; priority?: boolean }) {
  const source = entry?.evidence.find((item) => item.thumbnailUrl)?.thumbnailUrl;
  return <div className={className} aria-hidden="true">
    {source && <Image src={source} alt="" fill unoptimized loading={priority ? "eager" : "lazy"} referrerPolicy="no-referrer" />}
  </div>;
}

export function PhotoTheme({ entry }: { entry?: Case }) {
  return entry ? <CasePhoto entry={entry} className="photo-theme" priority /> : null;
}
