import { HiddenText } from "@/components/hidden-text";
import { Section } from "@/components/section";
import { articles } from "@/lib/profile";

export function Articles() {
  return (
    <Section id="articles" index="05" title="Articles">
      <ul className="grid gap-4">
        {articles.map((article) => (
          <li key={article.href}>
            <a
              href={article.href}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-5 rounded-lg border border-border bg-surface p-5 transition-colors hover:border-muted sm:p-6"
            >
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-muted text-xs">
                  <span className="rounded bg-background px-2 py-1 text-[10px] uppercase tracking-widest">
                    {article.type}
                  </span>
                  <span className="whitespace-nowrap">
                    {article.source} · {article.date}
                  </span>
                </span>
                <span className="mt-3 block font-medium text-foreground leading-relaxed sm:text-lg">
                  {article.title.map((part) =>
                    typeof part === "string" ? (
                      part
                    ) : (
                      <HiddenText key={part.hidden} encoded={part.hidden} />
                    ),
                  )}
                </span>
                <span className="mt-3 inline-block font-mono text-accent text-sm underline-offset-4 group-hover:underline">
                  記事を読む ↗
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
