"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { PROJECTS_QUERY_RESULT } from "../../sanity.types";
import { Filters } from "./filters";

type Props = { projects: Omit<PROJECTS_QUERY_RESULT[number], "featured">[]; filterable?: boolean };

export function ProjectGrid({ projects, filterable }: Props) {
  const [category, setCategory] = useState("All");
  const categories = [...new Set(projects.flatMap((project) => project.category ?? []))];
  const shown = projects.filter((project) => category === "All" || project.category === category);

  return (
    <>
      {filterable && <Filters label="Filter projects by type" options={categories} value={category} onChange={setCategory} />}
      <ul className="projects">
        {shown.map((project) => (
          <li key={project._id}>
            <Link href={`/work/${project.slug}`}>
              <div className="project-cover" data-kind={project.category}>
                {project.cover?.url
                  ? <Image src={project.cover.url} alt={project.cover.alt ?? ""} fill sizes="(max-width: 700px) 100vw, 720px" />
                  : <span aria-hidden="true">{project.title}</span>}
              </div>
              <p className="tag" data-kind={project.category}>{project.category}</p>
              <h3>{project.title}</h3>
              {project.summary && <p>{project.summary}</p>}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
