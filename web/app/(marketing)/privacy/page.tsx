import type { Metadata } from "next";
import Link from "next/link";
import { AdOptOut } from "./opt-out";

export const metadata: Metadata = {
  title: { absolute: "Privacy · Lagoon" },
  description:
    "What the Lagoon app stores and who sees it, what lagoonucsb.com and the app measure, what they share with Google and Meta, and how to opt out.",
  alternates: { canonical: "https://www.lagoonucsb.com/privacy" },
  robots: { index: true, follow: true },
};

/**
 * Privacy notice for the app and the website.
 *
 * "In the app" mirrors PrivacyPolicyView in the iOS repo; keep the two in
 * step, since this is the public URL App Store review reads.
 *
 * The app includes Meta's SDK for ad measurement: install and app-open events
 * only, no advertising identifier, no tracking prompt (see MetaAdMeasurement
 * in the iOS repo). The App Store privacy label declares no tracking.
 * PrivacyPolicyView, this page and the label say the same thing; change all
 * three together. The Meta Pixel runs here, on the marketing site, and nowhere
 * in the app.
 */
export default function PrivacyPage() {
  return (
    <div className="article-shell">
      <header className="page-hero">
        <h1>Privacy</h1>
        <p>For the Lagoon app and lagoonucsb.com. Last updated 28 December 2026.</p>
      </header>

      <article className="article-card">
        <h2>The short version</h2>
        <ul>
          <li>The Lagoon <strong>app</strong> tells Meta when it&apos;s installed or opened, so we can see which ads work. Nothing you put into the app goes to Meta.</li>
          <li>This <strong>website</strong> uses Google Analytics to count visits, and may use the Meta Pixel to measure Instagram ads.</li>
          <li>We never sell your information for money. You can switch off the Meta Pixel below, and your browser&apos;s Global Privacy Control signal does it automatically.</li>
        </ul>

        <h2>In the app</h2>
        <p>
          Your account needs an email address. Everything else is something you choose to add, and each
          piece is seen only by the people listed here.
        </p>
        <ul>
          <li><strong>Your schedule</strong> is stored on your phone and synced to your account so friends can see shared classes and free time.</li>
          <li><strong>Friends, study groups and messages</strong> are seen by the people in them.</li>
          <li><strong>A profile photo</strong> (optional) is shown with your name.</li>
          <li><strong>Your location</strong>, only if you turn on sharing in the live map. It&apos;s off until you do, sent only while Lagoon is open, and rounded to about 25 meters. Friends see you by name; other signed-in students see a pin with no name. We keep only your latest spot, never a history, and it&apos;s deleted when you turn sharing off, or within a day if you just stop using the app. Walking times come from Apple Maps; Lagoon&apos;s servers never see the location used for them.</li>
          <li><strong>Your phone number</strong> (optional) is never shown to anyone. It lets friends who already have your number find you on Lagoon.</li>
          <li><strong>Your contacts</strong>, if you let Lagoon check them: the phone numbers and email addresses in them are compared with Lagoon accounts to show you who&apos;s here. Lagoon never stores your contacts, and their names never leave your phone. Invites you text go through Messages.</li>
          <li><strong>Chapters.</strong> The chapter you say you&apos;re in is shown only to your friends, and you can hide it from them too. Everyone else sees a member count from five members; that count is public on the <Link href="/cup">Chapter Cup</Link>. Officers see the name and year of people who RSVP to their events.</li>
          <li><strong>Your hall</strong> (optional): the residence hall or apartment you pick. If you show up there, friends who live there see you, and so do other students who live there and show up too. If you don&apos;t, nobody sees your name. The hall&apos;s count appears once three people have joined.</li>
          <li><strong>&ldquo;I&apos;m going&rdquo;</strong> on a campus event: your friends see your first name; everyone else sees only a count, once three people are going.</li>
          <li><strong>Level rankings</strong> (only if you join them): your level toward graduation. Your friends see it with your first name and last initial, and so do other students on the rankings unless you&apos;ve turned off being found in search. The units you enter stay on your phone, and leaving deletes your level from the rankings. When you set your level, it&apos;s also recorded in the usage reports below, even if you don&apos;t join, and leaving doesn&apos;t remove it there.</li>
          <li><strong>&ldquo;When are we free?&rdquo; groups.</strong> Anyone with a group&apos;s link sees members&apos; first names and last initials and when everyone is free, never anyone&apos;s classes. You can add yourself on this website without an account: we store only the name you type and the times you mark as busy. The person who made the group can remove you, you can remove yourself from the same browser, and both are erased when the quarter ends.</li>
          <li><strong>Secret Santa</strong>, if you join one: that you&apos;re in it, and the wishlist you write. Anyone with the exchange&apos;s link sees its name and members&apos; first names and last initials. Only you can see who you&apos;re buying for, and only the person who drew you can read your wishlist. The organizer can&apos;t see either.</li>
          <li><strong>Officers</strong> who ask for access or report money raised share their name, UCSB email, note and any proof with the Lagoon team only, to verify it. A verified total is public on the Chapter Cup.</li>
          <li><strong>Canvas, office hours and homework check-offs stay on your phone.</strong> The Canvas link you paste is kept in the iOS Keychain, and assignments download from Canvas straight to your device. None of it reaches our servers.</li>
          <li><strong>Usage and crash reports:</strong> which screens you open, for how long, and what you share, plus app version, iOS version and device model, linked to your account so we can see what&apos;s working and fix what breaks. Once a day this includes a few settings: whether you have a schedule, whether notifications are on, which Lagoon widgets you&apos;ve added and your text size.</li>
        </ul>
        <p>
          Data you add is stored with Supabase, with row-level security on every table. You can delete your
          account in the app at any time. That removes your profile, friends, reviews, groups, chapter
          memberships, RSVPs, officer roles, your hall, your &ldquo;going&rdquo; RSVPs, and your Secret Santa wishlists and memberships
          (and any exchange you organized) from our servers.
        </p>

        <h2>Web planning tools</h2>
        <p>
          Your weekly schedule, GPA calculator entries and exam plan stay in this tab unless
          you choose to save them in this browser. Uncheck the save option to remove the stored copy.
          Avoid saving on a shared computer. These entries do not sync to Lagoon on iPhone.
        </p>
        <h2>What this website measures</h2>
        <p>
          <strong>Google Analytics</strong> records pages viewed, how far you scroll, whether you tapped a
          &ldquo;Get the app&rdquo; button, and the device, browser and rough location (city-level) that Google
          infers from your connection. We use it to see which pages help students find Lagoon.
        </p>
        <p>
          <strong>Meta Pixel</strong> (when enabled) tells Meta that a browser visited a page here, and whether it
          tapped through to the App Store. Meta may match that to an Instagram or Facebook account. We use it to
          show Lagoon ads to people who have already visited, and to measure whether our ads work. Under
          California law this counts as &ldquo;sharing&rdquo; personal information for cross-context behavioral
          advertising, which is why you can opt out below.
        </p>
        <p>
          When you arrive from an ad, we also add a campaign label (like <code>instagram-fall_launch</code>) to the
          App Store link so Apple can tell us how many installs a campaign produced. Apple reports those as totals,
          not per person.
        </p>

        <h2>What the app shares with Meta</h2>
        <p>
          The Lagoon app includes Meta&apos;s SDK. It tells Meta when the app is installed or
          opened, with device information such as model, iOS version, language, time zone and an app-generated
          identifier, so we can see which Instagram and Facebook ads led to installs.
        </p>
        <p>
          That is all it sends. Your name, email, classes, friends and messages never go to Meta or any other
          advertiser. The app never reads your device&apos;s advertising identifier and never shows the iOS
          &ldquo;Allow tracking&rdquo; prompt, so Meta measures our ads through Apple&apos;s privacy-preserving
          attribution rather than by following you across apps. There are no ads inside Lagoon.
        </p>

        <h2>Opt out</h2>
        <AdOptOut />
        <p>
          This is saved in a cookie on this browser, so repeat it on other devices. To limit Google Analytics
          too, use Google&apos;s{" "}
          <a href="https://tools.google.com/dlpage/gaoptout" rel="noopener">browser opt-out add-on</a>.
        </p>

        <h2>Signing in on the website</h2>
        <p>
          Signing in to the web hub uses your Lagoon account, stored with our database provider, Supabase. The
          same account rules as the app apply, including deleting your account from the app at any time.
        </p>

        <h2>Contact</h2>
        <p>
          Questions or requests: <a href="mailto:ucsblagoon@gmail.com">ucsblagoon@gmail.com</a>. Lagoon is an
          independent student project and is not affiliated with the UC Santa Barbara administration.
        </p>
      </article>
    </div>
  );
}
