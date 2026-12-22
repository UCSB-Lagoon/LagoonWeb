import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HallMenu } from "@/components/dining/hall-menu";
import { DINING_HALLS } from "@/lib/dining";
import { getHallDays } from "@/lib/dining-source";
import "../dining.css";

type Props = { params: Promise<{ hall: string }> };

const ORIGIN = "https://www.lagoonucsb.com";

/**
 * Four static pages, rebuilt at most every half hour. Keep dates and
 * `searchParams` out of here: either one turns four cached pages into a
 * render per request, which is what paused the site in 2026.
 */
export const revalidate = 1800;
export const dynamicParams = false;
export function generateStaticParams() { return DINING_HALLS.map(({ slug }) => ({ hall: slug })); }

const findHall = (slug: string) => DINING_HALLS.find((h) => h.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { hall: slug } = await params;
  const hall = findHall(slug);
  if (!hall) return {};
  const title = `${hall.name} Dining Menu Today & Hours | UCSB | Lagoon`;
  const description = `What ${hall.name} is serving today and tomorrow at UCSB, with each meal’s hours and vegan and vegetarian labels. Free, no login.`;
  const url = `${ORIGIN}/dining/${slug}`;
  return {
    title: { absolute: title }, description, alternates: { canonical: url },
    openGraph: { type: "website", title, description, url, images: [{ url: "/og-card.png", width: 1200, height: 630, alt: "Lagoon" }] },
    twitter: { card: "summary_large_image", title, description, images: ["/og-card.png"] },
  };
}

export default async function DiningHallPage({ params }: Props) {
  const { hall: slug } = await params;
  const hall = findHall(slug);
  if (!hall) notFound();
  const days = await getHallDays(hall.slug);
  const breadcrumb = {
    "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "UCSB dining menus", item: `${ORIGIN}/ucsb-dining-menu` },
      { "@type": "ListItem", position: 2, name: hall.name, item: `${ORIGIN}/dining/${slug}` },
    ],
  };
  return (
    <div className="dining-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c") }} />
      <header className="dining-hero">
        <p className="dining-kicker">UCSB dining commons{hall.slug === "ortega" ? " · Take-out" : ""}</p>
        <h1>{hall.name}</h1>
        <nav className="dining-halls" aria-label="Dining commons">
          {DINING_HALLS.map((h) => (
            <Link key={h.slug} href={`/dining/${h.slug}`} prefetch={false} aria-current={h.slug === hall.slug ? "page" : undefined}>{h.name}</Link>
          ))}
        </nav>
      </header>
      <HallMenu key={hall.slug} hall={hall.slug} hallName={hall.name} days={days} />
      <aside className="dining-cta">
        <div>
          <h2>Lunch, next to your next class.</h2>
          <p>Lagoon puts dining menus and your GOLD schedule in one iPhone app. Free for UCSB students.</p>
        </div>
        <a href="https://apps.apple.com/us/app/lagoon-ucsb-campus/id6760681142" data-lagoon-cta={`dining-${hall.slug}`}>Get Lagoon free</a>
      </aside>
      <p className="dining-source">
        Menus and hours come from <a href="https://apps.dining.ucsb.edu/menu/day">UCSB Campus Dining</a> and can change during the day. V is vegetarian, VGN is vegan, Nuts means UCSB marks it as containing nuts. A missing label isn’t an allergy guarantee: ask the dining staff. Lagoon is student-built and not affiliated with UCSB.
      </p>
    </div>
  );
}
