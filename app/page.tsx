import { Articles } from "@/components/articles";
import { Career } from "@/components/career";
import { Certifications } from "@/components/certifications";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { Projects } from "@/components/projects";
import { Skills } from "@/components/skills";
import { profile } from "@/lib/profile";

export default function Home() {
  return (
    <>
      <Header />
      <main className="w-full flex-1">
        <Hero />
        <div className="mx-auto w-full max-w-4xl px-6">
          <Skills />
          <Career />
          <Projects />
          <Certifications />
          <Articles />
        </div>
      </main>
      <footer className="border-border border-t py-8 text-center font-mono text-muted text-xs">
        © {profile.name}
      </footer>
    </>
  );
}
