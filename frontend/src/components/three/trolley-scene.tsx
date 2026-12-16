"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls, PerformanceMonitor } from "@react-three/drei";
import { useEffect } from "react";
import * as THREE from "three";

const COLORS = {
  forest: "#1f503d",
  forestDark: "#143d2f",
  forestDeep: "#0d3025",
  leaf: "#3a7c60",
  tyre: "#1b201d",
  rim: "#2a634c",
  brass: "#a89668",
  brassLight: "#c4b48c",
  platform: "#eef0e8",
};

function Wheel({ x, z }: { x: number; z: number }) {
  const lugs = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2);
  return (
    <group position={[x, 0.52, z]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.52, 0.52, 0.24, 40]} />
        <meshStandardMaterial color={COLORS.tyre} roughness={0.92} metalness={0.04} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.3, 0.26, 32]} />
        <meshStandardMaterial color={COLORS.rim} roughness={0.45} metalness={0.3} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.3, 20]} />
        <meshStandardMaterial color={COLORS.brass} roughness={0.35} metalness={0.65} />
      </mesh>
      {lugs.map((angle, index) => (
        <mesh
          key={index}
          position={[Math.cos(angle) * 0.19, Math.sin(angle) * 0.19, Math.sign(z) * 0.135]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.022, 0.022, 0.02, 10]} />
          <meshStandardMaterial color={COLORS.brassLight} roughness={0.3} metalness={0.6} />
        </mesh>
      ))}
      {/* Fender arches */}
      {[-0.13, 0.13].map((offset) => (
        <mesh key={offset} position={[0, 0.02, offset]}>
          <torusGeometry args={[0.65, 0.035, 8, 28, Math.PI]} />
          <meshStandardMaterial color={COLORS.forestDark} roughness={0.5} metalness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 0.67, 0]} castShadow>
        <boxGeometry args={[0.72, 0.045, 0.32]} />
        <meshStandardMaterial color={COLORS.forestDark} roughness={0.5} metalness={0.35} />
      </mesh>
    </group>
  );
}

function TrolleyModel() {
  const bed = COLORS.forest;
  const dark = COLORS.forestDark;

  return (
    <group>
      {/* Chassis rails and cross-members */}
      {[-0.52, 0.52].map((z) => (
        <mesh key={z} position={[0, 0.47, z]} castShadow receiveShadow>
          <boxGeometry args={[3.45, 0.14, 0.14]} />
          <meshStandardMaterial color={dark} roughness={0.55} metalness={0.45} />
        </mesh>
      ))}
      {[-1.45, 0, 1.15].map((x) => (
        <mesh key={x} position={[x, 0.47, 0]} castShadow>
          <boxGeometry args={[0.14, 0.11, 1.05]} />
          <meshStandardMaterial color={dark} roughness={0.55} metalness={0.45} />
        </mesh>
      ))}
      {/* Axle */}
      <mesh position={[-0.85, 0.52, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 2.08, 20]} />
        <meshStandardMaterial color={dark} roughness={0.5} metalness={0.5} />
      </mesh>

      {/* Trolley bed */}
      <mesh position={[-0.15, 0.84, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.0, 0.08, 1.55]} />
        <meshStandardMaterial color={bed} roughness={0.55} metalness={0.25} />
      </mesh>
      {[-0.74, 0.74].map((z) => (
        <mesh key={z} position={[-0.15, 1.15, z]} castShadow receiveShadow>
          <boxGeometry args={[3.0, 0.56, 0.07]} />
          <meshStandardMaterial color={bed} roughness={0.52} metalness={0.28} />
        </mesh>
      ))}
      {[1.35, -1.65].map((x) => (
        <mesh key={x} position={[x, 1.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.07, 0.56, 1.55]} />
          <meshStandardMaterial color={bed} roughness={0.52} metalness={0.28} />
        </mesh>
      ))}
      {/* Side ribs */}
      {[-1.15, -0.5, 0.15, 0.8].map((x) =>
        [-0.775, 0.775].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 1.14, z]} castShadow>
            <boxGeometry args={[0.06, 0.46, 0.045]} />
            <meshStandardMaterial color={dark} roughness={0.55} metalness={0.35} />
          </mesh>
        )),
      )}
      {/* Top rails */}
      {[-0.74, 0.74].map((z) => (
        <mesh key={z} position={[-0.15, 1.46, z]} castShadow>
          <boxGeometry args={[3.08, 0.06, 0.085]} />
          <meshStandardMaterial color={dark} roughness={0.48} metalness={0.4} />
        </mesh>
      ))}
      {/* Tailgate accent and reflectors */}
      <mesh position={[-1.7, 1.24, 0]}>
        <boxGeometry args={[0.025, 0.055, 1.36]} />
        <meshStandardMaterial color={COLORS.brass} roughness={0.35} metalness={0.6} />
      </mesh>
      {[-0.58, 0.58].map((z) => (
        <mesh key={z} position={[-1.7, 1.02, z]}>
          <boxGeometry args={[0.03, 0.12, 0.09]} />
          <meshStandardMaterial color={COLORS.brass} roughness={0.35} metalness={0.45} />
        </mesh>
      ))}

      {/* Hydraulic tipping ram */}
      <group position={[1.02, 1.0, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.085, 0.085, 0.48, 20]} />
          <meshStandardMaterial color={COLORS.leaf} roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.34, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.3, 16]} />
          <meshStandardMaterial color={COLORS.brassLight} roughness={0.28} metalness={0.75} />
        </mesh>
      </group>

      {/* Drawbar / hitch */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[1.95, 0.5, side * 0.27]}
          rotation={[0, side * 0.25, 0]}
          castShadow
        >
          <boxGeometry args={[1.2, 0.09, 0.09]} />
          <meshStandardMaterial color={dark} roughness={0.5} metalness={0.45} />
        </mesh>
      ))}
      <mesh position={[2.58, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.11, 0.032, 10, 24]} />
        <meshStandardMaterial color={COLORS.brass} roughness={0.3} metalness={0.7} />
      </mesh>

      {/* Wheels */}
      <Wheel x={-0.85} z={-0.96} />
      <Wheel x={-0.85} z={0.96} />

      {/* Front support stand */}
      <mesh position={[1.55, 0.3, 0.36]} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 0.42, 12]} />
        <meshStandardMaterial color={COLORS.brass} roughness={0.4} metalness={0.6} />
      </mesh>
    </group>
  );
}

function CameraRig({ resetSignal }: { resetSignal: number }) {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as unknown as {
    target: THREE.Vector3;
    update: () => void;
  } | null;

  useEffect(() => {
    camera.position.set(5.6, 3.4, 5.9);
    if (controls) {
      controls.target.set(-0.05, 0.95, 0);
      controls.update();
    } else {
      camera.lookAt(-0.05, 0.95, 0);
    }
  }, [resetSignal, camera, controls]);

  return null;
}

function Scene({ autoRotate, resetSignal }: { autoRotate: boolean; resetSignal: number }) {
  const setDpr = useThree((state) => state.setDpr);

  return (
    <>
      <PerformanceMonitor
        onDecline={() => setDpr(0.75)}
        onIncline={() => setDpr(Math.min(1.25, window.devicePixelRatio || 1))}
      />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={["#f6f7f2", "#0d3025", 0.55]} />
      <directionalLight
        position={[6, 9, 5]}
        intensity={1.7}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-5, 4, -4]} intensity={0.45} color="#dcebe1" />

      <group position={[0, 0, 0]}>
        <TrolleyModel />
      </group>

      {/* Display platform */}
      <mesh position={[-0.05, -0.06, 0]} receiveShadow>
        <cylinderGeometry args={[3.35, 3.35, 0.08, 72]} />
        <meshStandardMaterial color={COLORS.platform} roughness={0.95} metalness={0} />
      </mesh>
      <mesh position={[-0.05, -0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.35, 0.012, 8, 96]} />
        <meshStandardMaterial color={COLORS.brass} roughness={0.45} metalness={0.5} />
      </mesh>
      <ContactShadows
        position={[-0.05, 0.005, 0]}
        opacity={0.38}
        scale={8.5}
        blur={2.6}
        far={4.2}
        resolution={512}
        color="#07231a"
      />

      <CameraRig resetSignal={resetSignal} />
      <OrbitControls
        makeDefault
        target={[-0.05, 0.95, 0]}
        enableDamping
        dampingFactor={0.08}
        enablePan
        enableZoom
        minDistance={3.8}
        maxDistance={11.5}
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI / 2 - 0.05}
        autoRotate={autoRotate}
        autoRotateSpeed={0.65}
        panSpeed={0.6}
        zoomSpeed={0.7}
      />
    </>
  );
}

export function TrolleyCanvas({
  autoRotate,
  resetSignal,
  onReady,
}: {
  autoRotate: boolean;
  resetSignal: number;
  onReady?: () => void;
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [5.6, 3.4, 5.9], fov: 36, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        onReady?.();
      }}
      style={{ touchAction: "none" }}
    >
      <Scene autoRotate={autoRotate} resetSignal={resetSignal} />
    </Canvas>
  );
}
