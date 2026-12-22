import type { Metadata } from "next";
import Link from "next/link";
import { FreeGroupLive } from "@/components/share/free-group-live";
import { ShareCTA } from "@/components/share/share-cta";
import { logShareClick } from "@/lib/share-click";
import { fetchFreeGroup, headline, membersLine } from "@/lib/share";

/**
 * /f/{id} — a "When are we free?" group. Readable by anyone with the link,
 * no account: who's in, the times everyone is free, and a heatmap of the week.
 * Joining works here too (iOS migration 110): a first name and the times
 * you're busy. Until Dec 2026 it took the app, and no one who opened a group
 * link ever joined.
 */

type Params = { params: Promise<{ id: string }>; searchParams: Promise<{ r?: string; s?: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const group = await fetchFreeGroup(id);
  if (!group) return { title: "When are we free?", robots: { index: false } };
  const h = headline(group);
  const title = group.title ? `${group.title} · When are we free?` : `When are we free? · ${group.created_by_name}`;
  const ask = group.guest_slots_left === undefined ? "Add your schedule in Lagoon" : "Add your times, no app needed,";
  const description = h.mark
    ? `${h.lead} ${h.mark}. ${membersLine(group)}. ${ask} to count.`
    : `${membersLine(group)}. ${ask} and it finds when you're all free.`;
  return {
    title: { absolute: title },
    description,
    robots: { index: false, follow: false },
    alternates: { canonical: `https://www.lagoonucsb.com/f/${group.id}` },
    openGraph: { type: "website", siteName: "Lagoon", title, description, url: `https://www.lagoonucsb.com/f/${group.id}` },
    twitter: { card: "summary_large_image", title, description },
    other: { "apple-itunes-app": `app-id=6760681142, app-argument=https://lagoonucsb.com/f/${group.id}` },
  };
}

export default async function FreeGroupPage({ params, searchParams }: Params) {
  const { id } = await params;
  const { r, s } = await searchParams;
  const group = await fetchFreeGroup(id);
  await logShareClick(`/f/${id}`, r, s || "free_group");

  if (!group) {
    return (
      <div className="max-w-xl mx-auto px-5 py-24">
        <h1 className="font-display text-4xl font-bold tracking-tight text-ink-900">This link has expired.</h1>
        <p className="mt-4 text-lg text-ink-500">
          Groups last a quarter. Ask whoever sent it for a new one, or make your own in Lagoon.
        </p>
        <ShareCTA kind="free_group" appPath="friends" label="Get Lagoon free" />
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-5 pt-14 pb-24">
      <FreeGroupLive initial={group} />
      <p className="mt-10 text-xs text-ink-400">
        Free times come from everyone&apos;s classes in Lagoon and the times people add here, Monday to Friday, 8 AM to
        8 PM. <Link href="/privacy" className="underline underline-offset-2">Privacy</Link>{" · "}
        <Link href="/" className="underline underline-offset-2">What&apos;s Lagoon?</Link>
      </p>
    </div>
  );
}
