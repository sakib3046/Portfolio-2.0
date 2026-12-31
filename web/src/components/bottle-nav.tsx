"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";

const LINKS = [
  ["Home", "/"],
  ["Work", "/work"],
  ["About", "/#about"],
  ["Experience", "/#experience"],
  ["Certificates", "/certificates"],
  ["Blog", "/blog"],
];

/**
 * The menu is a bottle on its side: your name is the label, the links sit in the
 * glass and Contact is the cap. The drink rises as the page is scrolled (CSS only).
 */
export function BottleNav({ name }: { name: string }) {
  const path = usePathname();
  const menu = useRef<HTMLDivElement>(null);
  const links = LINKS.map(([label, href]) => (
    <li key={href}>
      <Link href={href} onClick={() => menu.current?.hidePopover()}
        aria-current={path === href ? "page" : href !== "/" && path.startsWith(`${href}/`) ? "true" : undefined}>
        {label}
      </Link>
    </li>
  ));

  return (
    <div className="site-nav">
      <nav className="bottle" aria-label="Main">
        <div className="glass">
          <Link href="/" className="label">{name}</Link>
          <ul>{links}</ul>
          <button type="button" className="menu-button" popoverTarget="menu">Menu</button>
          <svg className="neck" viewBox="0 0 72 56" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 1C30 1 34 11 72 11M0 55C30 55 34 45 72 45" />
          </svg>
        </div>
        <a href="#contact" className="cap">Contact</a>
      </nav>
      <div className="menu" id="menu" popover="auto" ref={menu}>
        <nav aria-label="Menu"><ul>{links}</ul></nav>
      </div>
    </div>
  );
}
