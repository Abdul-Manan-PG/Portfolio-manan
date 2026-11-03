import type { Metadata } from "next";
import Background from "@/components/Background";
import Navbar from "@/components/Navbar";
import SocialDock from "@/components/SocialDock";
import StorySection from "@/components/story/StorySection";

export const metadata: Metadata = {
  title: "The Journey: From Zero to System Architecture — Abdul Manan",
  description:
    "The complete chronological engineering journey of Abdul Manan: stepping through pointers, algorithms, networks, and production scale over 30 months.",
};

export default function JourneyPage() {
  return (
    <>
      <Background />
      <Navbar />
      <main style={{ minHeight: "100vh", paddingTop: "24px" }}>
        <StorySection />
      </main>
      <SocialDock />
    </>
  );
}

