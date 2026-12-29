import type { Metadata } from "next";
import Link from "next/link";
import { DateList } from "@/components/incoming/date-list";
import { DINING_HALLS } from "@/lib/dining";
import { ADMISSIONS_DATES_URL, CAMPUS_CALENDAR_URL, HOUSING_URL } from "@/lib/incoming";
import "./incoming.css";

const URL = "https://www.lagoonucsb.com/2027";
const TITLE = "UCSB Fall 2027: Dates & Checklist for New Students | Lagoon";
const DESCRIPTION = "Starting at UCSB in fall 2027? Classes begin September 23. See each deadline before then, tonight’s dining menus, and how dorms and GOLD work.";

export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESCRIPTION, alternates: { canonical: URL },
  openGraph: { type: "website", title: TITLE, description: DESCRIPTION, url: URL, images: [{ url: "/og-card.png", width: 1200, height: 630, alt: "Lagoon" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og-card.png"] },
};

const READS = [
  { title: "Where you’ll live", links: [
    { href: "/best-dorms-at-ucsb", label: "Picking a dorm" },
    { href: "/ucsb-dorm-faq", label: "Dorm questions, answered" },
    { href: "/what-to-bring-to-ucsb-dorm", label: "What to bring" },
  ] },
  { title: "Your classes", links: [
    { href: "/how-to-use-gold-at-ucsb", label: "How GOLD works" },
    { href: "/ucsb-pass-times-explained", label: "What a pass time is" },
    { href: "/courses", label: "Past grades for any course" },
  ] },
  { title: "Getting here", links: [
    { href: "/ucsb-orientation-checklist", label: "Before orientation" },
    { href: "/ucsb-move-in-checklist", label: "Move-in checklist" },
    { href: "/ucsb-first-week-guide", label: "Your first week" },
  ] },
];

/** For students starting in Fall 2027. Dates live in lib/incoming.ts. */
export default function IncomingPage() {
  const breadcrumb = {
    "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.lagoonucsb.com/" },
      { "@type": "ListItem", position: 2, name: "New students, Fall 2027", item: URL },
    ],
  };
  return (
    <div className="incoming-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c") }} />
      <header className="incoming-hero">
        <h1>New to UCSB, fall 2027</h1>
        <p>Classes start Thursday, September 23, 2027. Here’s what’s due before then, what you’ll be eating, and how signing up for classes works.</p>
      </header>

      <section aria-labelledby="dates">
        <h2 id="dates">What’s due, and when</h2>
        <DateList />
        <p className="incoming-source">
          From <a href={ADMISSIONS_DATES_URL}>UCSB Admissions</a> and the <a href={CAMPUS_CALENDAR_URL}>campus calendar</a>, checked December 28, 2026. Your applicant portal has the final word. UCSB hasn’t posted fall 2027 move-in days yet; <a href={HOUSING_URL}>UCSB Housing</a> will.
        </p>
      </section>

      <section aria-labelledby="eat">
        <h2 id="eat">See what they’re serving</h2>
        <p>UCSB has four dining commons. These are the real menus, today’s and tomorrow’s.</p>
        <ul className="incoming-halls">
          {DINING_HALLS.map((h) => <li key={h.slug}><Link href={`/dining/${h.slug}`} prefetch={false}>{h.name}</Link></li>)}
        </ul>
        <p className="incoming-more"><Link href="/ucsb-meal-plan-guide">How meal plans work</Link></p>
      </section>

      <section aria-labelledby="reads">
        <h2 id="reads">Read before you get here</h2>
        <div className="incoming-reads">
          {READS.map((group) => (
            <div key={group.title}>
              <h3>{group.title}</h3>
              <ul>{group.links.map((l) => <li key={l.href}><Link href={l.href} prefetch={false}>{l.label}</Link></li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <aside className="incoming-cta">
        <h2>Look around before you have classes.</h2>
        <p>Lagoon is a free iPhone app for UCSB. You don’t need a UCSB email yet: continue with Apple, skip the schedule step, and open the menus and campus map. Add your classes once they’re in GOLD.</p>
        <a href="https://apps.apple.com/us/app/lagoon-ucsb-campus/id6760681142" data-lagoon-cta="incoming-2027">Get Lagoon free</a>
      </aside>
      <p className="incoming-source">Lagoon is student-built and not affiliated with UCSB.</p>
    </div>
  );
}
