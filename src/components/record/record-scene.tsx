import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, useTexture } from "@react-three/drei";
import { CanvasTexture, Color, SRGBColorSpace, type Group } from "three";
import art from "@/assets/supplied-album.webp";

export interface RecordSceneProps {
  spinning: boolean;
  reduced: boolean;
  rpm: number;
  orientation: MutableRefObject<{ x: number; y: number }>;
  onReady: () => void;
}
function cssColor(name: string) {
  const c = document.createElement("canvas");
  c.width = 1;
  c.height = 1;
  const ctx = c.getContext("2d");
  if (!ctx) return new Color();
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  ctx.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0] = ctx.getImageData(0, 0, 1, 1).data;
  return new Color(`rgb(${r},${g},${b})`);
}
function Vinyl({ spinning, reduced, rpm, orientation, onReady }: RecordSceneProps) {
  const tilt = useRef<Group>(null);
  const disc = useRef<Group>(null);
  const ready = useRef(false);
  const album = useTexture(art);
  const palette = useMemo(
    () => ({
      mint: cssColor("--primary"),
      sky: cssColor("--sky"),
      edge: cssColor("--record-edge"),
      groove: cssColor("--record-groove"),
      surface: cssColor("--record-surface"),
    }),
    [],
  );
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = palette.surface.getStyle();
      ctx.fillRect(0, 0, 1024, 1024);
      for (let r = 175; r < 510; r += 3) {
        ctx.beginPath();
        ctx.arc(512, 512, r, 0, Math.PI * 2);
        ctx.strokeStyle = palette.groove.getStyle();
        ctx.lineWidth = r % 9 === 0 ? 1.5 : 0.6;
        ctx.stroke();
      }
    }
    const result = new CanvasTexture(canvas);
    result.colorSpace = SRGBColorSpace;
    return result;
  }, [palette]);
  useEffect(() => () => texture.dispose(), [texture]);
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (tilt.current) {
      const damping = 1 - Math.exp(-7 * dt);
      tilt.current.rotation.x += (orientation.current.x - tilt.current.rotation.x) * damping;
      tilt.current.rotation.y += (orientation.current.y - tilt.current.rotation.y) * damping;
    }
    if (disc.current && spinning && !reduced) disc.current.rotation.z -= (dt * rpm * Math.PI) / 30;
    if (!ready.current) {
      ready.current = true;
      requestAnimationFrame(onReady);
    }
    if (tilt.current) {
      state.gl.domElement.dataset["rotation"] = String(disc.current?.rotation.z ?? 0);
      state.gl.domElement.dataset["tilt"] = String(tilt.current.rotation.y);
    }
  });
  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 4, 5]} intensity={3.5} color={palette.sky} />
      <directionalLight position={[-4, 2, 3]} intensity={2} color={palette.mint} />
      <Environment resolution={64}>
        <Lightformer intensity={3} position={[0, 4, 4]} scale={[6, 3, 1]} />
        <Lightformer intensity={2} color={palette.sky} position={[-4, 0, 3]} scale={[2, 6, 1]} />
      </Environment>
      <group ref={tilt} rotation={[-0.16, -0.25, 0]}>
        <mesh position={[-0.75, 0.35, -0.22]} rotation={[0, 0, 0.08]}>
          <planeGeometry args={[3.25, 3.25]} />
          <meshBasicMaterial map={album} toneMapped={false} />
        </mesh>
        <group ref={disc} position={[0.48, -0.12, 0.22]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[1.82, 1.82, 0.09, 96]} />
            <meshStandardMaterial color={palette.edge} metalness={0.7} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0, 0.047]}>
            <circleGeometry args={[1.8, 96]} />
            <meshStandardMaterial map={texture} metalness={0.4} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0, 0.052]}>
            <circleGeometry args={[0.61, 64]} />
            <meshBasicMaterial map={album} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0, 0.058]}>
            <ringGeometry args={[0.045, 0.068, 32]} />
            <meshStandardMaterial color={palette.edge} metalness={1} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0, 0.06]}>
            <circleGeometry args={[0.042, 24]} />
            <meshBasicMaterial color={palette.surface} />
          </mesh>
        </group>
      </group>
    </>
  );
}
export default function RecordScene(props: RecordSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 7.8], fov: 38 }}
      dpr={[1, 1.3]}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      frameloop="always"
    >
      <Suspense fallback={null}>
        <Vinyl {...props} />
      </Suspense>
    </Canvas>
  );
}
