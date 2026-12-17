import { externalLinkProps } from "@/lib/link";
import { links, profile } from "@/lib/profile";

export function Hero() {
  return (
    // 外側の枠を画面幅いっぱいにして overflow-hidden で装飾のはみ出しを切る。
    // (はみ出しがあると、スマホのブラウザがページ全体を横に広げてしまうため)
    <div id="top" className="relative overflow-hidden">
      {/* 最初の画面いっぱいの高さにして、画面下の山並み(MountainBackdrop)と雷鳥が見える余白を取る */}
      <div className="relative mx-auto min-h-[calc(100svh-3.5rem)] max-w-4xl px-6 pt-24 pb-44 sm:pt-32 sm:pb-52">
        <p className="mb-6 font-mono text-muted text-sm">
          <span className="text-accent">$</span> whoami
        </p>
        <h1 className="font-bold text-4xl text-foreground tracking-tight sm:text-6xl">
          {profile.name}
        </h1>
        {profile.nameJa && (
          <p className="mt-2 text-lg text-muted">{profile.nameJa}</p>
        )}
        <p className="mt-6 font-mono text-accent">{profile.role}</p>
        <ul className="relative z-10 mt-10 flex flex-wrap gap-3 font-mono text-sm">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                {...externalLinkProps(link.href)}
                className="inline-block rounded border border-border bg-surface px-4 py-2 text-foreground transition-colors hover:border-muted"
              >
                {link.label} ↗
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
