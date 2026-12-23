import Link from "next/link";
import { EMAIL, SITE_REPO_URL } from "@/lib/os/links";

export default function Footer() {
  return (
    <footer className="site-foot">
      <div className="wrap">
        <span>Chris Prempeh, Dallas–Fort Worth</span>
        <a className="link" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        <a className="link" href={SITE_REPO_URL} target="_blank" rel="noopener noreferrer">
          Source for this site
        </a>
        <Link className="link" href="/v1" prefetch={false}>
          Version 1
        </Link>
      </div>
    </footer>
  );
}
