import Background from "@/components/Background";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import StorySection from "@/components/story/StorySection";
import SkillsSection from "@/components/skills/SkillsSection";
import SocialDock from "@/components/SocialDock";

export default function Page() {
  return (
    <>
      <Background />
      <Navbar />
      <Hero />
      <StorySection />
      <SkillsSection />
      <SocialDock />
    </>
  );
}
