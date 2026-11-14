"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface CoreMeshProps {
  signalColor: string;
  tileColor: string;
  isDarkTheme: boolean;
}

function SystemsLattice({ signalColor, tileColor, isDarkTheme }: CoreMeshProps) {
  const outerRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const pointsRef = useRef<THREE.Points>(null);

  // Generate satellite nodes in a spherical shell
  const particles = useMemo(() => {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 2.4 + Math.random() * 0.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    return positions;
  }, []);

  const signalThreeColor = useMemo(() => new THREE.Color(signalColor || "#4DF0B4"), [signalColor]);
  const tileThreeColor = useMemo(() => new THREE.Color(tileColor || "#242B34"), [tileColor]);

  useFrame((state, delta) => {
    // Delta clamping to avoid jumps after tab switch
    const dt = Math.min(delta, 0.05);

    if (outerRef.current) {
      // Gentle constant rotation
      outerRef.current.rotation.y += dt * 0.18;
      outerRef.current.rotation.x += dt * 0.08;

      // Smooth pointer parallax
      const targetX = state.pointer.x * 0.45;
      const targetY = state.pointer.y * 0.35;
      outerRef.current.position.x = THREE.MathUtils.lerp(outerRef.current.position.x, targetX, 0.05);
      outerRef.current.position.y = THREE.MathUtils.lerp(outerRef.current.position.y, targetY, 0.05);
    }

    if (innerRef.current) {
      innerRef.current.rotation.y -= dt * 0.28;
      innerRef.current.rotation.z += dt * 0.14;
    }

    if (pointsRef.current) {
      pointsRef.current.rotation.y += dt * 0.12;
    }
  });

  return (
    <group ref={outerRef}>
      {/* Outer geodesic data cage */}
      <mesh>
        <icosahedronGeometry args={[2.2, 1]} />
        <meshBasicMaterial
          color={signalThreeColor}
          wireframe
          transparent
          opacity={isDarkTheme ? 0.35 : 0.22}
        />
      </mesh>

      {/* Inner high-frequency core */}
      <mesh ref={innerRef}>
        <octahedronGeometry args={[1.3, 0]} />
        <meshBasicMaterial
          color={tileThreeColor}
          wireframe
          transparent
          opacity={isDarkTheme ? 0.5 : 0.3}
        />
      </mesh>

      {/* Distributed satellite nodes */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particles, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.065}
          color={signalThreeColor}
          transparent
          opacity={isDarkTheme ? 0.75 : 0.55}
          sizeAttenuation
        />
      </points>
    </group>
  );
}

export default function SystemsCoreScene() {
  const [signalColor, setSignalColor] = useState("#4DF0B4");
  const [tileColor, setTileColor] = useState("#242B34");
  const [isDarkTheme, setIsDarkTheme] = useState(true);

  useEffect(() => {
    const updateColors = () => {
      const computed = getComputedStyle(document.documentElement);
      const sig = computed.getPropertyValue("--signal").trim();
      const til = computed.getPropertyValue("--tile").trim();
      const theme = document.documentElement.getAttribute("data-theme") || "rams";
      
      if (sig) setSignalColor(sig);
      if (til) setTileColor(til);
      setIsDarkTheme(theme !== "rams");
    };

    updateColors();

    const observer = new MutationObserver(() => {
      updateColors();
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 0,
        opacity: 0.85,
        maskImage: "radial-gradient(ellipse 65% 65% at 50% 46%, black 25%, transparent 72%)",
        WebkitMaskImage: "radial-gradient(ellipse 65% 65% at 50% 46%, black 25%, transparent 72%)",
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 5.5], fov: 45 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        dpr={[1, 1.75]}
      >
        <ambientLight intensity={0.5} />
        <SystemsLattice
          signalColor={signalColor}
          tileColor={tileColor}
          isDarkTheme={isDarkTheme}
        />
      </Canvas>
    </div>
  );
}
