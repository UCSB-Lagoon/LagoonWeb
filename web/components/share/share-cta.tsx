import { appStoreURL } from "@/lib/share-format";

/**
 * Install first, then "already have it?". The custom-scheme link matters
 * because a universal link tapped on its own domain stays in Safari.
 *
 * `guestToken` goes along when someone who added their times here opens the
 * group in the app, so joining there replaces them instead of counting the
 * same person twice. It's attached on tap and never written into the page,
 * where the ad and analytics scripts could read it off the link.
 */
export function ShareCTA({ kind, appPath, label, note, guestToken }: {
  kind: string; appPath: string; label: string; note?: string; guestToken?: string | null;
}) {
  const appURL = new URL(`lagoon://${appPath}`);
  appURL.searchParams.set("s", kind);
  const openClass = "text-sm font-semibold text-ink-500 text-center underline underline-offset-4";

  return (
    <div className="mt-7 flex flex-col gap-3">
      <a
        href={appStoreURL(kind)}
        rel="noreferrer"
        data-lagoon-cta={`share-${kind}`}
        className="btn-primary w-full justify-center text-center"
      >
        {label}
      </a>
      {guestToken ? (
        <button
          type="button"
          className={openClass}
          onClick={() => {
            const url = new URL(appURL);
            url.searchParams.set("g", guestToken);
            window.location.href = url.toString();
          }}
        >
          Already have Lagoon? Open it there
        </button>
      ) : (
        <a href={appURL.toString()} className={openClass}>
          Already have Lagoon? Open it there
        </a>
      )}
      {note ? <p className="text-xs text-ink-400 text-center mt-1">{note}</p> : null}
    </div>
  );
}
