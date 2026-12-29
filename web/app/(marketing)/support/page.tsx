import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: { absolute: "Lagoon Support" },
  description: "Get help with your UCSB schedule, dining menus or Lagoon account.",
  alternates: { canonical: "https://www.lagoonucsb.com/support" },
};

export default function SupportPage() {
  return (
    <div className="article-shell">
      <header className="page-hero">
        <h1>Lagoon Support</h1>
        <p>Need help with the iPhone app or website?</p>
      </header>
      <article className="article-card">
        <h2>Contact us</h2>
        <p>
          Email <a href="mailto:ucsblagoon@gmail.com">ucsblagoon@gmail.com</a> with
          what you tried, what happened and your app version. For a website issue,
          include the browser you used.
        </p>
        <p>
          Keep passwords, student IDs, private invitations and screenshots of your
          schedule out of your message.
        </p>
        <h2>Check the campus source</h2>
        <p>
          Confirm your official schedule in <a href="https://my.sa.ucsb.edu/gold/">GOLD</a>.
          For a menu change, check <a href="https://apps.dining.ucsb.edu/menu/day">UCSB Campus Dining</a>.
        </p>
        <h2>Account and privacy</h2>
        <p>
          Read our <Link href="/privacy">privacy policy</Link> for account deletion,
          data requests and choices about ad measurement.
        </p>
      </article>
    </div>
  );
}
