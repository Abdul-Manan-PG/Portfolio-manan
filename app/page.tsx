import Background from "@/components/Background";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import SocialDock from "@/components/SocialDock";

export default function Page() {
  return (
    <>
      <Background />
      <Navbar />
      <Hero />
      <section className="next" id="skills">
        <div>
          <h2>Skills, and what I built with them</h2>
          <p>Next section: every technology above, paired with the project it powers.</p>
        </div>
      </section>
      <SocialDock />
    </>
  );
}
