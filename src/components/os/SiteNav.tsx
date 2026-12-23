import Link from "next/link";
import { RESUME_PATH } from "@/lib/os/links";

const SECTIONS = [
  { href: "/#work", label: "Work" },
  { href: "/#experience", label: "Experience" },
  { href: "/#shell", label: "Shell" },
  { href: "/#contact", label: "Contact" },
];

export default function SiteNav() {
  return (
    <header className="site-nav">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="wrap">
        <Link className="me" href="/">
          Chris Prempeh
        </Link>
        <nav aria-label="Sections">
          {SECTIONS.map((section) => (
            <Link key={section.href} href={section.href}>
              {section.label}
            </Link>
          ))}
        </nav>
        <a className="btn primary" href={RESUME_PATH} target="_blank" rel="noopener noreferrer">
          Resume
        </a>
      </div>
    </header>
  );
}
