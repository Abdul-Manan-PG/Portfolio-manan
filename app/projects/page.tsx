import type { Metadata } from "next";
import Background from "@/components/Background";
import Navbar from "@/components/Navbar";
import SocialDock from "@/components/SocialDock";
import ProjectsSection from "@/components/projects/ProjectsSection";

export const metadata: Metadata = {
  title: "Featured Systems & Projects — Abdul Manan",
  description: "Production platforms and low-level algorithmic engines built by Abdul Manan.",
};

export default function ProjectsPage() {
  return (
    <>
      <Background />
      <Navbar />
      <main style={{ minHeight: "100vh", paddingTop: "24px" }}>
        <ProjectsSection />
      </main>
      <SocialDock />
    </>
  );
}

