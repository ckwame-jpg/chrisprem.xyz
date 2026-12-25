"use client";
import { useRef, useState, useEffect } from "react";
import { Icon, Mark, roles } from "./Kit";
import { RESUME_PATH } from "@/lib/os/links";

const sections = [
  ["experience", "Experience"],
  ["work", "Projects"],
  ["skills", "Skills"],
  ["shell", "Playground"],
  ["contact", "Contact"],
];
export default function Header() {
  const [open, setOpen] = useState<"nav" | "pdf" | null>(null);
  const header = useRef<HTMLElement>(null);
  const navButton = useRef<HTMLButtonElement>(null);
  const pdfButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function outside(e: Event) {
      if (!header.current?.contains(e.target as Node)) setOpen(null);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        (open === "pdf" ? pdfButton : navButton).current?.focus();
        setOpen(null);
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  const close = () => setOpen(null);
  return (
    <header className="site-nav game-nav" ref={header}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="wrap">
        <a href="#main" className="me" onClick={close}>
          <Mark />
          Chris Prempeh
        </a>
        <div className="nav-links">
          <button
            className="menu-trigger"
            onClick={() => setOpen(open === "nav" ? null : "nav")}
            ref={navButton}
            aria-label="Navigation"
            aria-controls="sections"
            aria-expanded={open === "nav"}
          >
            <Icon name={open === "nav" ? "close" : "menu"} size={24} />
          </button>
          <nav onClick={close} id="sections" data-active={open === "nav"} aria-label="Sections">
            {sections.map(([id, label]) => (
              <a key={id} href={"#" + id}>
                {label}
              </a>
            ))}
          </nav>
        </div>
        <noscript>
          <a className="btn" href={RESUME_PATH}>
            Resume
          </a>
        </noscript>
        <div className="resumes">
          <button
            className="btn"
            ref={pdfButton}
            aria-expanded={open === "pdf"}
            aria-controls="versions"
            onClick={() => setOpen(open === "pdf" ? null : "pdf")}
          >
            <Icon name="file" />
            Resume
            <Icon name="chevron" size={15} />
          </button>
          <div id="versions" className="version-list" hidden={open !== "pdf"}>
            <p className="meta">Resumes / PDF</p>
            {[{ name: "Full resume", id: "" }, ...roles].map(({ name, id }) => (
              <a
                href={id ? "/resumes/" + id + ".pdf" : RESUME_PATH}
                target="_blank"
                rel="noopener noreferrer"
                key={name}
                onClick={close}
              >
                {name}
                <Icon name="out" size={16} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
