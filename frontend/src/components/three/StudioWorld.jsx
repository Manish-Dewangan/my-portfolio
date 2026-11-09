import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Custom GLSL Liquid-Obsidian Chrome Shader (tuned for luxury gallery contrast — zero blown-out hotspots)
const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;
  uniform float uDistort;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vNoise;

  float fluid(vec3 p, float t) {
    float a = sin(p.x * 2.1 + t * 0.85) * cos(p.y * 2.3 - t * 0.65) * sin(p.z * 2.0 + t * 0.55);
    float b = sin(p.x * 3.6 - t * 1.0 + p.z * 2.3) * cos(p.y * 3.2 + t * 0.8) * 0.36;
    float c = sin(length(p.xy - uPointer * 1.5) * 4.0 - t * 1.6) * 0.14;
    return a + b + c;
  }

  void main() {
    float n = fluid(position, uTime);
    float eps = 0.035;
    float nx = fluid(position + vec3(eps, 0.0, 0.0), uTime) - n;
    float ny = fluid(position + vec3(0.0, eps, 0.0), uTime) - n;
    float nz = fluid(position + vec3(0.0, 0.0, eps), uTime) - n;

    float amp = uDistort * (0.24 + sin(uScroll * 3.14159) * 0.1);
    vec3 displaced = position + normal * n * amp;

    float twist = uScroll * 1.2 * displaced.y;
    float s = sin(twist);
    float c = cos(twist);
    displaced.xz = mat2(c, -s, s, c) * displaced.xz;

    vec3 perturbedNormal = normalize(normal - vec3(nx, ny, nz) * (amp * 9.0));
    vNormal = normalize(normalMatrix * perturbedNormal);
    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPos.xyz;
    vNoise = n;

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vNoise;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);

    vec3 L1 = normalize(vec3(3.0, 3.8, 3.5) + vec3(uPointer.x * 2.0, uPointer.y * 1.8, 0.0));
    vec3 L2 = normalize(vec3(-4.0, -2.0, 2.0));
    vec3 H1 = normalize(L1 + V);

    float diff1 = max(dot(N, L1), 0.0);
    float diff2 = max(dot(N, L2), 0.0);
    float spec1 = pow(max(dot(N, H1), 0.0), 38.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);

    float stripe = smoothstep(0.36, 0.48, abs(fract(vNoise * 2.2 + uTime * 0.07 + N.y * 0.6) - 0.5));

    vec3 obsidian = vec3(0.045, 0.045, 0.055);
    vec3 silver = vec3(0.72, 0.70, 0.66);
    vec3 vermilion = vec3(0.95, 0.28, 0.10);
    vec3 amber = vec3(0.85, 0.42, 0.18);

    // Velvety dark liquid-chrome core with controlled highlights (never washes out typography)
    vec3 color = mix(obsidian, silver * 0.28, diff1 * 0.75 + stripe * 0.22);
    color += silver * spec1 * 0.55;
    color += vec3(0.55, 0.54, 0.58) * diff2 * 0.2;

    vec3 rim = mix(vermilion, amber, 0.5 + 0.5 * sin(uTime * 0.6 + vNoise * 2.8));
    color += rim * fresnel * 1.1;
    color += silver * fresnel * 0.18;

    float valley = smoothstep(-0.3, -0.82, vNoise);
    color += vermilion * valley * 0.36;

    // Gentle dim behind dense middle sections so content stays 100% legible
    float dimMid = 1.0 - smoothstep(0.08, 0.28, uScroll) * 0.58;
    float liftEnd = smoothstep(0.82, 1.0, uScroll) * 0.25;
    color *= clamp(dimMid + liftEnd, 0.38, 1.0);

    color = clamp(color, 0.0, 0.85);
    gl_FragColor = vec4(color, 1.0);
  }
`;

const seeded = (n) => {
  const x = Math.sin(n * 91.3458 + 47.153) * 43758.5453;
  return x - Math.floor(x);
};

const SculpturalMonolith = ({ scrollRef, entered, isMobile }) => {
  const groupRef = useRef(null);
  const ringARef = useRef(null);
  const ringBRef = useRef(null);
  const materialRef = useRef(null);
  const introScaleRef = useRef(0.55);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uDistort: { value: 1.0 },
    }),
    [],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const s = scrollRef.current;

    const targetIntro = entered ? 1.0 : 0.55;
    introScaleRef.current = THREE.MathUtils.lerp(
      introScaleRef.current,
      targetIntro,
      0.06,
    );

    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = t;
      materialRef.current.uniforms.uScroll.value = THREE.MathUtils.lerp(
        materialRef.current.uniforms.uScroll.value,
        s,
        0.08,
      );
      materialRef.current.uniforms.uPointer.value.lerp(state.pointer, 0.06);
    }

    if (groupRef.current) {
      const mobileFactor = isMobile ? 0.56 : 1.0;
      let tx = 0;
      let ty = 0;
      let tz = 0;
      let ts = 1.15;

      if (s < 0.18) {
        const k = s / 0.18;
        tx = THREE.MathUtils.lerp(isMobile ? 0 : 0.3, isMobile ? 0 : 2.5, k);
        ty = THREE.MathUtils.lerp(isMobile ? 0.05 : 0.02, 0.15, k);
        tz = THREE.MathUtils.lerp(-0.4, -2.2, k);
        ts = THREE.MathUtils.lerp(1.16, 0.92, k);
      } else if (s < 0.48) {
        const k = (s - 0.18) / 0.3;
        tx = THREE.MathUtils.lerp(isMobile ? 0 : 2.5, 0, k);
        ty = THREE.MathUtils.lerp(0.15, -0.2, k);
        tz = THREE.MathUtils.lerp(-2.2, -3.5, k);
        ts = THREE.MathUtils.lerp(0.92, 0.85, k);
      } else if (s < 0.78) {
        const k = (s - 0.48) / 0.3;
        tx = THREE.MathUtils.lerp(0, isMobile ? 0 : -2.2, k);
        ty = THREE.MathUtils.lerp(-0.2, 0.1, k);
        tz = THREE.MathUtils.lerp(-3.5, -3.0, k);
        ts = THREE.MathUtils.lerp(0.85, 0.96, k);
      } else {
        const k = (s - 0.78) / 0.22;
        tx = THREE.MathUtils.lerp(isMobile ? 0 : -2.2, isMobile ? 0 : 1.35, k);
        ty = THREE.MathUtils.lerp(0.1, -0.1, k);
        tz = THREE.MathUtils.lerp(-3.0, -1.6, k);
        ts = THREE.MathUtils.lerp(0.96, 1.05, k);
      }

      const finalScale = ts * mobileFactor * introScaleRef.current;
      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, tx, 0.055);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, ty, 0.055);
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, tz, 0.055);
      groupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(groupRef.current.scale.x, finalScale, 0.06),
      );
      groupRef.current.rotation.y += dt * 0.15;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -state.pointer.y * 0.3 + s * 0.85,
        0.045,
      );
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        state.pointer.x * 0.18,
        0.045,
      );
    }

    if (ringARef.current) {
      ringARef.current.rotation.z += dt * 0.22;
      ringARef.current.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.4) * 0.12;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z -= dt * 0.14;
      ringBRef.current.rotation.y = Math.cos(t * 0.32) * 0.22 + s * 1.5;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <icosahedronGeometry args={[1, 64]} />
        <shaderMaterial
          ref={materialRef}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
        />
      </mesh>

      <group ref={ringARef}>
        <mesh>
          <torusGeometry args={[1.48, 0.007, 12, 160]} />
          <meshBasicMaterial color="#F2EFE9" transparent opacity={0.28} />
        </mesh>
        <mesh position={[1.48, 0, 0]}>
          <octahedronGeometry args={[0.04, 0]} />
          <meshBasicMaterial color="#FF4D1C" />
        </mesh>
      </group>

      <group ref={ringBRef} rotation={[-Math.PI / 3.4, 0.35, 0]}>
        <mesh>
          <torusGeometry args={[1.72, 0.005, 12, 160]} />
          <meshBasicMaterial color="#FF4D1C" transparent opacity={0.38} />
        </mesh>
        <mesh position={[-1.72, 0, 0]}>
          <sphereGeometry args={[0.028, 12, 12]} />
          <meshBasicMaterial color="#F2EFE9" />
        </mesh>
      </group>
    </group>
  );
};

const DustField = ({ count = 180 }) => {
  const ref = useRef(null);
  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const bone = new THREE.Color("#F2EFE9");
    const ember = new THREE.Color("#FF4D1C");

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const r = 4.2 + seeded(i + 1) * 14;
      const th = seeded(i + 1000) * Math.PI * 2;
      const ph = Math.acos(2 * seeded(i + 2000) - 1);
      pos[i3] = r * Math.sin(ph) * Math.cos(th);
      pos[i3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.65;
      pos[i3 + 2] = r * Math.cos(ph) - 2.2;

      const c = seeded(i + 3000) < 0.16 ? ember : bone;
      col[i3] = c.r;
      col[i3 + 1] = c.g;
      col[i3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, [count]);

  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += Math.min(delta, 0.05) * 0.015;
    ref.current.rotation.x = THREE.MathUtils.lerp(
      ref.current.rotation.x,
      state.pointer.y * 0.05,
      0.03,
    );
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        vertexColors
        transparent
        opacity={0.45}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
};

const CameraDrift = () => {
  useFrame((state) => {
    const nx = THREE.MathUtils.lerp(state.camera.position.x, state.pointer.x * 0.35, 0.03);
    const ny = THREE.MathUtils.lerp(state.camera.position.y, state.pointer.y * 0.2, 0.03);
    state.camera.position.set(nx, ny, state.camera.position.z);
    state.camera.lookAt(0, 0, 0);
  });
  return null;
};

const StudioWorld = ({ entered = true }) => {
  const scrollRef = useRef(0);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false,
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    const onScroll = () => {
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      scrollRef.current = Math.min(Math.max(window.scrollY / max, 0), 1);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    >
      <Canvas
        dpr={isMobile ? [1, 1.2] : [1, 1.75]}
        camera={{ position: [0, 0, 6.4], fov: 42 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        <SculpturalMonolith
          scrollRef={scrollRef}
          entered={entered}
          isMobile={isMobile}
        />
        <DustField count={isMobile ? 75 : 180} />
        <CameraDrift />
      </Canvas>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_36%,rgba(7,7,8,0.82)_100%)]" />
    </div>
  );
};

export default StudioWorld;
