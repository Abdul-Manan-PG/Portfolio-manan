"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const SystemsCoreScene = dynamic(() => import("./SystemsCoreScene"), {
  ssr: false,
});

export default function SystemsCoreCanvas() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Check for prefers-reduced-motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return <SystemsCoreScene />;
}
