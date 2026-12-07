"use client";

/** The header itself broke, so nothing of the site can be used here */
export default function GlobalError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const wipe = () => {
    for (const box of [localStorage, sessionStorage])
      Object.keys(box)
        .filter((k) => k.startsWith("ofform-"))
        .forEach((k) => box.removeItem(k));
    window.location.reload();
  };
  const button = { minHeight: 50, padding: "0 22px", border: "2px solid #0a0a0a", font: "inherit", fontWeight: 700, cursor: "pointer" };
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100dvh", display: "grid", alignContent: "center", gap: 20, padding: "6vw", background: "#b8f400", color: "#0a0a0a", font: "18px/1.45 Arial, sans-serif" }}>
        <title>Something broke | OFFORM</title>
        <h1 style={{ margin: 0, fontWeight: 900, fontSize: "clamp(2.5rem, 6vw, 6rem)", lineHeight: 0.95, textTransform: "uppercase" }}>A seam came apart</h1>
        <p style={{ margin: 0, maxWidth: "48ch" }}>Something broke on this page. Try once more. If it keeps happening, the data this demo keeps in your browser may be damaged, wiping it helps.</p>
        <p style={{ margin: 0, display: "flex", flexWrap: "wrap", gap: 16 }}>
          <button type="button" onClick={() => retry()} style={{ ...button, background: "#0a0a0a", color: "#fff" }}>
            Try again
          </button>
          <button type="button" onClick={wipe} style={{ ...button, background: "#fff", color: "#0a0a0a" }}>
            Wipe the demo
          </button>
        </p>
      </body>
    </html>
  );
}
