import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play, RotateCcw, Disc3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import art from "@/assets/supplied-album.webp";
const RecordScene = lazy(() => import("./record-scene"));
class SceneBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
export function RecordExperience() {
  const copy = {
    eyebrow: "THE FEELING OF MUSIC",
    title: "A different kind of spin.",
    song: "Self Aware",
    artist: "Temper City",
  };
  const ref = useRef<HTMLElement>(null);
  const orientation = useRef({ x: -0.16, y: -0.25 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [lowPower, setLowPower] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [spinning, setSpinning] = useState(true);
  const [rpm, setRpm] = useState(33);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const lowPowerMedia = matchMedia("(max-width: 768px), (pointer: coarse)");
    const change = () => setReduced(media.matches);
    const updateLowPower = () => setLowPower(lowPowerMedia.matches);
    change();
    updateLowPower();
    media.addEventListener("change", change);
    lowPowerMedia.addEventListener("change", updateLowPower);
    const observer = new IntersectionObserver(
      (entries) => setVisible(entries[0]?.isIntersecting ?? false),
      { rootMargin: "200px" },
    );
    if (ref.current) observer.observe(ref.current);
    return () => {
      media.removeEventListener("change", change);
      lowPowerMedia.removeEventListener("change", updateLowPower);
      observer.disconnect();
    };
  }, []);
  const fallback = (
    <div className="record-fallback">
      <img src={art} alt="Self Aware album artwork" loading="lazy" />
    </div>
  );
  return (
    <section
      id="record"
      ref={ref}
      className="record-experience"
      aria-label="Interactive record"
      data-low-power={lowPower || undefined}
      data-scene-ready={ready ? "true" : undefined}
    >
      <div className="container record-heading">
        <div className="eyebrow">
          <Disc3 />
          {copy.eyebrow}
        </div>
        <h2>{copy.title}</h2>
      </div>
      <div
        className="record-stage"
        tabIndex={lowPower ? -1 : 0}
        role={lowPower ? undefined : "group"}
        aria-label={lowPower ? undefined : "Rotate record"}
        onKeyDown={(e) => {
          if (e.key.startsWith("Arrow")) {
            e.preventDefault();
            orientation.current = {
              x: Math.max(
                -0.65,
                Math.min(
                  0.65,
                  orientation.current.x +
                    (e.key === "ArrowUp" ? -0.15 : e.key === "ArrowDown" ? 0.15 : 0),
                ),
              ),
              y:
                orientation.current.y +
                (e.key === "ArrowLeft" ? -0.15 : e.key === "ArrowRight" ? 0.15 : 0),
            };
          }
        }}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          orientation.current = {
            x: Math.max(
              -0.65,
              Math.min(0.65, orientation.current.x + (e.clientY - drag.current.y) * 0.006),
            ),
            y: Math.max(
              -1,
              Math.min(1, orientation.current.y + (e.clientX - drag.current.x) * 0.008),
            ),
          };
          drag.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      >
        {visible && !lowPower ? (
          <SceneBoundary fallback={fallback}>
            <Suspense fallback={fallback}>
              <RecordScene
                spinning={spinning}
                reduced={reduced}
                rpm={rpm}
                orientation={orientation}
                onReady={() => setReady(true)}
              />
            </Suspense>
          </SceneBoundary>
        ) : (
          fallback
        )}
      </div>
      <div className="container record-bottom">
        <div>
          <strong>{copy.song}</strong>
          <span>{copy.artist}</span>
        </div>
        <div className="record-controls">
          <div className="record-speeds" aria-label="Record speed">
            {[33, 45].map((speed) => (
              <Button
                variant="ghost"
                key={speed}
                aria-pressed={rpm === speed}
                onClick={() => setRpm(speed)}
              >
                {speed}
                <small>RPM</small>
              </Button>
            ))}
          </div>
          <Button
            variant="mint"
            size="icon"
            aria-label={spinning ? "Pause record rotation" : "Start record rotation"}
            title={spinning ? "Pause rotation" : "Start rotation"}
            aria-pressed={spinning}
            onClick={() => setSpinning(!spinning)}
          >
            {spinning ? <Pause /> : <Play />}
          </Button>
          <Button
            variant="glass"
            size="icon"
            aria-label="Reset record view"
            title="Reset view"
            onClick={() => {
              orientation.current = { x: -0.16, y: -0.25 };
            }}
          >
            <RotateCcw />
          </Button>
        </div>
      </div>
    </section>
  );
}
