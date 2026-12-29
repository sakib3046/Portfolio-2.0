"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { HOME_QUERY_RESULT } from "../../sanity.types";

export function CaseStudies({ projects }: { projects: HOME_QUERY_RESULT["projects"] }) {
  const [filter, setFilter] = useState("All");
  const categories = [...new Set(projects.flatMap(({ category }) => category ?? []))];
  const shown = projects.filter(({ category }) => filter === "All" || category === filter);

  return (
    <>
      {categories.length > 1 && (
        <div className="filters" role="group" aria-label="Filter case studies">
          {["All", ...categories].map((name) => (
            <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}>{name}</button>
          ))}
        </div>
      )}
      <ul className="cases">
        {shown.map((project) => (
          <li key={project._id}>
            <Link href={`/work/${project.slug}`}>
              <div className="case-cover" data-category={project.category}>
                {project.cover?.url
                  ? <Image src={project.cover.url} alt={project.cover.alt ?? ""} fill sizes="(max-width: 700px) 100vw, 620px" />
                  : <span aria-hidden="true">{project.title}</span>}
              </div>
              <h3>{project.title}</h3>
              {project.summary && <p>{project.summary}</p>}
              {project.role && <p className="soft">My part: {project.role}</p>}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
