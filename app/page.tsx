import { Articles } from "@/components/articles";
import { Career } from "@/components/career";
import { Certifications } from "@/components/certifications";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { MountainBackdrop } from "@/components/mountain-backdrop";
import { Projects } from "@/components/projects";
import { Raicho } from "@/components/raicho";
import { Skills } from "@/components/skills";
import { profile } from "@/lib/profile";

export default function Home() {
  return (
    <>
      {/* 背景(山並み)→ 雷鳥 → 本文 の順に重ねる */}
      <MountainBackdrop />
      <Raicho />
      <Header />
      <main className="relative z-[1] w-full flex-1">
        <Hero />
        <div className="mx-auto w-full max-w-4xl px-6">
          <Skills />
          <Career />
          <Projects />
          <Certifications />
          <Articles />
        </div>
      </main>
      <footer className="relative z-[1] border-border border-t py-8 text-center font-mono text-muted text-xs">
        © {profile.name}
      </footer>
    </>
  );
}
