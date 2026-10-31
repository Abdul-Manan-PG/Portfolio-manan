"use client";

import React, { createContext, useContext, useState, ReactNode, useSyncExternalStore } from "react";

interface LoaderContextType {
  loaderDone: boolean;
  setLoaderDone: (done: boolean) => void;
}

const LoaderContext = createContext<LoaderContextType | undefined>(undefined);

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return sessionStorage.getItem("portfolio_loader_shown") === "true";
  } catch {
    return false;
  }
}

function getServerSnapshot(): boolean {
  return false;
}

export function Providers({ children }: { children: ReactNode }) {
  const [loaderDone, setLoaderDone] = useState(false);
  const isSessionShown = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const effectiveLoaderDone = loaderDone || isSessionShown;

  return (
    <LoaderContext.Provider value={{ loaderDone: effectiveLoaderDone, setLoaderDone }}>
      {children}
    </LoaderContext.Provider>
  );
}

export function useLoader(): LoaderContextType {
  const context = useContext(LoaderContext);
  if (!context) {
    throw new Error("useLoader must be used within a Providers component");
  }
  return context;
}
