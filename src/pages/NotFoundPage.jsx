export default function NotFoundPage({ onNavigate }) {
  return (
    <main
      style={{
        minHeight: "100%",
        display: "grid",
        placeItems: "center",
        padding: "96px var(--page-gutter)",
        textAlign: "center",
      }}
    >
      <div style={{ display: "grid", gap: "16px", justifyItems: "center" }}>
        <h1
          style={{
            margin: 0,
            fontFamily: "var(--font-site-highlight)",
            fontStyle: "italic",
            fontWeight: 400,
            fontSize: "48px",
          }}
        >
          Page not found
        </h1>
        <p style={{ margin: 0, color: "var(--palette-b60)" }}>
          This path doesn&apos;t exist on the map.
        </p>
        <a
          href="/"
          onClick={(e) => {
            if (onNavigate) {
              e.preventDefault();
              onNavigate("/");
            }
          }}
          style={{
            padding: "10px 20px",
            borderRadius: "999px",
            background: "var(--palette-b100)",
            color: "var(--palette-b0)",
            textDecoration: "none",
            fontWeight: 500,
          }}
        >
          Return home
        </a>
      </div>
    </main>
  );
}
