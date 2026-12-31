"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import type { Timeline, TimelineItem } from "@/lib/timeline";

function Logo({ item }: { item: TimelineItem }) {
  return (
    <span className="logo" data-letter={!item.logo || undefined} aria-hidden="true">
      {item.logo ? <Image src={item.logo} alt="" width={64} height={64} /> : item.organisation[0]}
    </span>
  );
}

function Details({ item }: { item: TimelineItem }) {
  return (
    <>
      <div className="timeline-company">
        <Logo item={item} />
        <div>
          <h3>{item.organisation}</h3>
          <p>{item.role}</p>
        </div>
      </div>
      <div>
        <p className="font-semibold">{item.dates}</p>
        <p>{item.place ? `${item.engagement}, ${item.place.toLowerCase()}` : item.engagement}</p>
      </div>
      <div>
        {item.summary && <p className="whitespace-pre-line">{item.summary}</p>}
        {item.alongside.length > 0 && <p>Alongside {new Intl.ListFormat("en").format(item.alongside)}.</p>}
        {item.url && <a href={item.url}>Visit website</a>}
      </div>
    </>
  );
}

export function ExperienceTimeline({ timeline }: { timeline: Timeline }) {
  const [selectedId, setSelectedId] = useState(timeline.defaultId);
  const selected = timeline.groups.flatMap((group) => group.items).find((item) => item.id === selectedId)!;

  return (
    <div className="timeline">
      <div className="timeline-axis" aria-hidden="true">
        {timeline.ticks.map(({ year, at }) => (
          <span key={year} style={{ left: `${at}%` }}>{year}</span>
        ))}
        <span className="now">Now</span>
      </div>
      {timeline.groups.map((group) => (
        <section key={group.name} className="timeline-group" data-kind={group.name}>
          <h3>{group.name.replace("/", "/\u200b")}</h3>
          <ul style={{ "--lanes": group.lanes } as CSSProperties}>
            {timeline.ticks.map(({ year, at }) => (
              <li key={year} className="timeline-line" style={{ left: `${at}%` }} aria-hidden="true" />
            ))}
            {group.items.map((item) => (
              <li key={item.id} className="timeline-item" data-label={item.label}
                style={{
                  "--lane": item.lane, "--left": `${item.left}%`, "--width": `${item.width}%`,
                  "--bar-left": `${item.barLeft}%`, "--bar-width": `${item.barWidth}%`,
                  "--bar-in-left": `${((item.barLeft - item.left) / item.width) * 100}%`,
                  "--bar-in-width": `${(item.barWidth / item.width) * 100}%`,
                } as CSSProperties}>
                <button type="button" aria-pressed={item.id === selectedId} onClick={() => setSelectedId(item.id)}>
                  <span className="timeline-bar" data-ongoing={item.ongoing || undefined} aria-hidden="true" />
                  <span className="timeline-label">
                    <Logo item={item} />
                    <span className="timeline-text">
                      <strong>{item.organisation}</strong>
                      <span>{item.place ? `${item.role}, ${item.place.toLowerCase()}` : item.role}</span>
                      <span className="sr-only">. {item.dates}</span>
                    </span>
                  </span>
                </button>
                {item.id === selectedId && <div className="timeline-inline"><Details item={item} /></div>}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <div className="timeline-details" aria-live="polite"><Details item={selected} /></div>
    </div>
  );
}
