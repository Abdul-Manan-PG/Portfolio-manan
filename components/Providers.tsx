"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

interface LoaderContextType {
  loaderDone: boolean;
  setLoaderDone: (done: boolean) => void;
}

const LoaderContext = createContext<LoaderContextType | undefined>(undefined);

export function Providers({ children }: { children: ReactNode }) {
  const [loaderDone, setLoaderDone] = useState(false);

  return (
    <LoaderContext.Provider value={{ loaderDone, setLoaderDone }}>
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

