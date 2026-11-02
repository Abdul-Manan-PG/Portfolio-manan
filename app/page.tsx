import Background from "@/components/Background";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import SocialDock from "@/components/SocialDock";
import SkillsSection from "@/components/skills/SkillsSection";

export default function Page() {
  return (
    <>
      <Background />
      <Navbar />
      <Hero />
      <SkillsSection />
      <SocialDock />
    </>
  );
}
