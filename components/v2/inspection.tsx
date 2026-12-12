"use client";

import Image from "next/image";
import { Check, Crosshair, MagnifyingGlassPlus, PushPin } from "@phosphor-icons/react";
import { useState } from "react";
import { exhibitLabel, type InvestigationCase } from "@/lib/game/investigation";
import { Press } from "./press";

const regions = [
  ["Center", "center"], ["Top left", "left top"], ["Top", "center top"], ["Top right", "right top"],
  ["Left", "left center"], ["Right", "right center"],
  ["Bottom left", "left bottom"], ["Bottom", "center bottom"], ["Bottom right", "right bottom"],
] as const;

type Exhibit = InvestigationCase["evidence"][number];

export function InspectionFrame({ item, label }: { item: Exhibit; label: string }) {
  const [zoomed, setZoomed] = useState(false);
  const [region, setRegion] = useState<string>("center");
  const [failed, setFailed] = useState(false);
  const available = item.thumbnailUrl && !failed;
  return <div className="v2-lens">
    <div className="v2-media v2-lens-media" data-zoomed={zoomed && !!available}>
      {available ? <Image src={item.thumbnailUrl!} alt={`Reviewed still for ${label}; description in field notes.`}
        width={800} height={490} unoptimized style={{ transformOrigin: region }} onError={() => setFailed(true)} /> :
        <p>Still unavailable. Use the field note.</p>}
    </div>
    {available && <div className="v2-lens-controls">
      <Press className="v2-button subtle" aria-pressed={zoomed} onClick={() => setZoomed(!zoomed)}>
        <MagnifyingGlassPlus size={19} aria-hidden /> Magnify 2×
      </Press>
      <label>Region
        <select disabled={!zoomed} value={region} onChange={(event) => setRegion(event.target.value)}>
          {regions.map(([name, value]) => <option key={name} value={value}>{name}</option>)}
        </select>
      </label>
    </div>}
  </div>;
}

function ComparisonStill({ item }: { item: Exhibit }) {
  const [failed, setFailed] = useState(false);
  return <div className="v2-media">
    {item.thumbnailUrl && !failed ? <Image src={item.thumbnailUrl} alt="" width={470} height={295}
      unoptimized onError={() => setFailed(true)} /> : <p>Use the field note.</p>}
  </div>;
}

export function ComparisonBoard({ entry, choice, pins, choose, togglePin }: {
  entry: InvestigationCase; choice: string; pins: readonly string[];
  choose: (choice: string) => void; togglePin: (key: string) => void;
}) {
  const casewide = entry.options.filter((option) => !entry.evidence.some((_, index) => option === exhibitLabel(index)));
  return <section aria-label="Exhibit comparison" className="v2-comparison">
    <div className="v2-contact-heading">
      <p><Crosshair size={19} aria-hidden /> Contact sheet · {entry.evidence.length} exhibits</p>
      <p>Compare the frames, then flag the exhibit that breaks the pattern.</p>
    </div>
    <ul className="v2-contact-grid">
      {entry.evidence.map((item, index) => {
        const label = exhibitLabel(index);
        const selected = choice === label;
        const pinned = pins.includes(item.key);
        return <li key={item.key} data-selected={selected}>
          <ComparisonStill item={item} />
          <div className="v2-contact-copy">
            <div className="v2-contact-title"><h2>{label}</h2>
              <Press className="v2-contact-pin" aria-label={`Pin ${label}`} aria-pressed={pinned} onClick={() => togglePin(item.key)}>
                <PushPin size={19} weight={pinned ? "fill" : "regular"} aria-hidden />
              </Press>
            </div>
            <p>{item.clue ?? "This clue is sealed until the reveal."}</p>
            {entry.options.includes(label) && <Press className="v2-button subtle" aria-pressed={selected} onClick={() => choose(label)}>
              {selected && <Check size={18} aria-hidden />} {selected ? "Flagged" : "Flag as odd"}
              <span className="v2-sr">: {label}</span>
            </Press>}
          </div>
        </li>;
      })}
    </ul>
    {casewide.length > 0 && <div className="v2-comparison-alternatives">
      {casewide.map((option) => <Press className="v2-button subtle" key={option}
        aria-pressed={choice === option} onClick={() => choose(option)}>{option}</Press>)}
    </div>}
  </section>;
}
