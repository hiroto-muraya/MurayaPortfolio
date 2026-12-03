import type { ReactNode } from "react";

type Props = {
  id: string;
  index: string;
  title: string;
  children: ReactNode;
  // 上の区切り線を消す(直前が山並みなど、区切りが不要なとき)
  noBorder?: boolean;
};

export function Section({ id, index, title, children, noBorder }: Props) {
  return (
    <section
      id={id}
      className={`py-20 ${noBorder ? "" : "border-border border-t"}`}
    >
      <h2 className="mb-10 flex items-baseline gap-3 font-mono">
        <span className="text-muted text-sm">{index}.</span>
        <span className="font-semibold text-2xl text-foreground tracking-tight">
          {title}
        </span>
      </h2>
      {children}
    </section>
  );
}
