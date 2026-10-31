import { Loader } from "@/components/Loader";
import { Navbar } from "@/components/Navbar";
import { SkillsHero } from "@/components/SkillsHero/SkillsHero";
import { About } from "@/components/About";
import { Projects } from "@/components/Projects";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-background text-foreground flex flex-col selection:bg-accent-purple/30 selection:text-white overflow-x-hidden">
      <Loader />
      <Navbar />
      <main className="flex-1 flex flex-col">
        <SkillsHero />
        <About />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
