"use client";

import { useState, type CSSProperties } from "react";
import { slices } from "./bottle-art";

const OPEN_WIDTH = 48;

export function SlicedBottle() {
  const [open, setOpen] = useState<number | null>(null);
  const widths = slices.map((_, index) =>
    open === null ? 100 / slices.length : index === open ? OPEN_WIDTH : (100 - OPEN_WIDTH) / (slices.length - 1),
  );
  const span = (index: number) => {
    const from = widths.slice(0, index).reduce((sum, width) => sum + width, 0);
    return { "--a": `${from}%`, "--b": `${from + widths[index]}%` } as CSSProperties;
  };

  return (
    <>
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          {slices.map(({ name, art }) => (
            <g key={name} id={`bottle-${name}`} dangerouslySetInnerHTML={{ __html: art }} />
          ))}
        </defs>
      </svg>
      <div className="slices" role="group" aria-label="One campaign shown as six kinds of work">
        {slices.map(({ name, background }, index) => (
          <div key={name} className="slice" style={{ ...span(index), background }} aria-hidden="true">
            <svg className="lying" viewBox="-720 -240 1440 480"><use href={`#bottle-${name}`} /></svg>
            <svg className="standing" viewBox="-250 -640 500 1420"><use href={`#bottle-${name}`} transform="rotate(90)" /></svg>
          </div>
        ))}
        {slices.map(({ name }, index) => (
          <button key={name} type="button" className="slice-pick" style={span(index)} aria-pressed={open === index}
            onClick={() => setOpen(open === index ? null : index)}>
            <span>{name}</span>
          </button>
        ))}
      </div>
      <div className="slice-caption">
        <p aria-live="polite">
          {open === null
            ? "One sample campaign, six kinds of work and one person doing them. Pick a strip to open it."
            : slices[open].caption}
        </p>
        {open !== null && <button type="button" onClick={() => setOpen(null)}>Show all six</button>}
      </div>
    </>
  );
}
