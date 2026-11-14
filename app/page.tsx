import Background from "@/components/Background";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import RouteSpine from "@/components/story/RouteSpine";
import HomeProjects from "@/components/projects/HomeProjects";
import SkillMarquee from "@/components/skills/SkillMarquee";
import Finale from "@/components/Finale";
import SocialDock from "@/components/SocialDock";

export default function Page() {
  return (
    <>
      <Background />
      <Navbar />
      <Hero />
      <RouteSpine />
      <HomeProjects />
      <SkillMarquee />
      <Finale />
      <SocialDock />
    </>
  );
}
