import Background from "@/components/Background";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import ProjectsSection from "@/components/projects/ProjectsSection";
import SkillsSection from "@/components/skills/SkillsSection";
import SocialDock from "@/components/SocialDock";

export default function Page() {
  return (
    <>
      <Background />
      <Navbar />
      <Hero />
      <ProjectsSection />
      <SkillsSection />
      <SocialDock />
    </>
  );
}
