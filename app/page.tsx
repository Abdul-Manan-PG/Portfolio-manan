import CursorTrail from "@/components/CursorTrail";
import Background from "@/components/Background";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";

export default function Page() {
  return (
    <>
      <CursorTrail />
      <Background />
      <Navbar />
      <Hero />
      <section className="next" id="skills">
        <div>
          <h2>Skills, and what I built with them</h2>
          <p>Next section: every technology above, paired with the project it powers.</p>
        </div>
      </section>
    </>
  );
}
