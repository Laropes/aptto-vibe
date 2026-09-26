export function LegalPage({ title, sections }: { title: string; sections: { h: string; p: string }[] }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 font-display text-3xl font-bold">{title}</h1>
      <div className="space-y-6 rounded-2xl border bg-card p-6 shadow-sm">
        {sections.map((s) => (
          <section key={s.h}>
            <h2 className="mb-2 font-display text-lg font-semibold">{s.h}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">{s.p}</p>
          </section>
        ))}
      </div>
    </div>
  );
}

export function legalHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} — Appto` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} — Appto` },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
