import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  Check,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Heart,
  Music2,
  AudioLines,
  Disc3,
  Download,
  Monitor,
  Smartphone,
  Apple,
  Infinity as InfinityIcon,
  ShieldCheck,
  Folder,
  Sparkles,
  SlidersHorizontal,
  MessageCircle,
  Flame,
  Users,
  Library,
  Timer,
  Zap,
  Gauge,
  Keyboard,
  MoreHorizontal,
  Github,
  Star,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { downloadCountQueryOptions } from "@/lib/downloads.functions";
import { Button } from "@/components/ui/button";
import { RecordExperience } from "@/components/record/record-experience";
import { Slider } from "@/components/ui/slider";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import art from "@/assets/supplied-album.webp";
import officialLogo from "@/assets/lerio-logo-official.png";
import officialSymbol from "@/assets/lerio-logo-symbol.png";
import shot0 from "@/assets/home.webp";
import shot1 from "@/assets/lyrics.webp";
import shot2 from "@/assets/fullscreen.webp";
import shot3 from "@/assets/artist.webp";
import shot4 from "@/assets/library.webp";
import shot5 from "@/assets/local-music.webp";
import shot6 from "@/assets/downloads.webp";
import shot7 from "@/assets/queue.webp";
import shot8 from "@/assets/replay.webp";
import shot9 from "@/assets/replay-card.webp";
import shot10 from "@/assets/search.webp";
import shot11 from "@/assets/miniplayer.webp";
import shot12 from "@/assets/settings.webp";
const screenshots = [
  shot0,
  shot1,
  shot2,
  shot3,
  shot4,
  shot5,
  shot6,
  shot7,
  shot8,
  shot9,
  shot10,
  shot11,
  shot12,
];
import {
  detectPlatform,
  androidPlatform,
  platforms,
  VERSION,
  presets,
  leveling,
  clampCrossfade,
  RELEASES_URL,
  downloadUrl,
} from "@/lib/lerio";

type Vars = CSSProperties & Record<`--${string}`, string | number>;
type DownloadPlatform = (typeof platforms)[number]["id"] | "macos" | "android";
function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={`motion-reveal ${className}`}
      initial={
        reduced ? false : { opacity: 0, y: 38, scale: 0.97, rotateX: 7, filter: "blur(8px)" }
      }
      whileInView={{ opacity: 1, y: 0, scale: 1, rotateX: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.12 }}
      transition={
        reduced ? { duration: 0 } : { type: "spring", stiffness: 75, damping: 17, mass: 0.9, delay }
      }
    >
      {children}
    </motion.div>
  );
}
export function Logo({ word = true }: { word?: boolean }) {
  return (
    <span className={word ? "logo" : "logo-mark"}>
      <img
        className={word ? "official-logo" : "official-symbol"}
        src={word ? officialLogo : officialSymbol}
        alt="Lerio"
      />
    </span>
  );
}
export function DownloadButton({ hero = false, nav = false }: { hero?: boolean; nav?: boolean }) {
  const [os, setOs] = useState<"Windows" | "macOS" | "Android">("Windows");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const recordDownload = async (platform: DownloadPlatform) => {
    const { error } = await supabase.from("download_events").insert({ platform });
    if (error) {
      console.error("Could not record the download", error);
      return;
    }
    window.__lovableEvents?.track?.("project.download_clicked", { platform });
    queryClient.setQueryData<number>(downloadCountQueryOptions.queryKey, (count) => (count ?? 0) + 1);
    await queryClient.invalidateQueries({ queryKey: downloadCountQueryOptions.queryKey });
  };
  useEffect(() => {
    setOs(detectPlatform(navigator.platform, navigator.userAgent));
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", key);
    };
  }, []);
  const downloadPlatforms = [platforms[0], androidPlatform, ...platforms.slice(1)];
  return (
    <div
      className={`split-download${nav ? " nav-download" : ""}${open ? " is-open" : ""}`}
      ref={ref}
    >
      <Button variant="mint" asChild>
        <a
          href={os === "Android" ? androidPlatform.url : "#download"}
          aria-label={
            nav ? (os === "Android" ? "Download Lerio for Android" : "View downloads") : undefined
          }
          onClick={() =>
            void recordDownload(os === "Android" ? "android" : os === "macOS" ? "macos" : "windows")
          }
        >
          <Download size={14} />
          {hero ? `Download for ${os}` : "Download"}
        </a>
      </Button>
      <Button
        variant="mint"
        className="download-chevron"
        aria-label="Choose download platform"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <ChevronDown />
      </Button>
      {open && (
        <div className="download-menu">
          {downloadPlatforms.map((p) => (
            <Button key={p.id} variant="ghost" asChild>
              <a
                href={downloadUrl(p)}
                onClick={() => {
                  setOpen(false);
                  void recordDownload(p.id);
                }}
              >
                {p.id === "windows" ? (
                  <Monitor />
                ) : p.id === "android" ? (
                  <Smartphone />
                ) : (
                  <Apple />
                )}
                {p.name}
                <span className="text-muted-foreground text-xs">
                  {p.id === "windows" ? ".exe" : p.id === "android" ? ".apk" : ".dmg"}
                </span>
              </a>
            </Button>
          ))}
          <a className="download-menu-all" href={RELEASES_URL}>
            All downloads <ArrowUpRight size={11} />
          </a>
        </div>
      )}
    </div>
  );
}
function EqIcon() {
  return (
    <span className="equalizer-icon" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}
function Nav() {
  const links = [
    ["Features", "player"],
    ["Inside", "inside"],
    ["Lyrics", "lyrics"],
    ["Playback", "playback"],
    ["Download", "download"],
    ["FAQ", "faq"],
  ];
  return (
    <header className="nav">
      <div className="container nav-inner">
        <a className="nav-brand" href="#" aria-label="Lerio home">
          <Logo />
        </a>
        <nav className="nav-links" aria-label="Main navigation">
          {links.map(([text, id]) => (
            <a key={id} href={`#${id}`}>
              {text}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <a
            className="nav-github"
            aria-label="Lerio on GitHub"
            href="https://github.com/Zyfanity/lerio-releases"
            target="_blank"
            rel="noreferrer"
          >
            <Github size={16} aria-hidden="true" />
            <span>GitHub</span>
            <Star size={12} aria-hidden="true" />
          </a>
          <DownloadButton nav />
        </div>
      </div>
    </header>
  );
}
function MiniPlayer() {
  const copy = { song: "Self Aware", artist: "Temper City", status: "NOW PLAYING" };
  const [playing, setPlaying] = useState(true);
  const [time, setTime] = useState(72);
  const [liked, setLiked] = useState(true);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!playing || reduced) return;
    const timer = setInterval(() => setTime((t) => (t + 1) % 224), 1000);
    return () => clearInterval(timer);
  }, [playing, reduced]);
  const format = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
  return (
    <div
      className="hero-art"
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== "mouse") return;
        const rect = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty(
          "--tilt-y",
          `${(e.clientX - rect.left - rect.width / 2) / 40}deg`,
        );
        e.currentTarget.style.setProperty(
          "--tilt-x",
          `${-(e.clientY - rect.top - rect.height / 2) / 50}deg`,
        );
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.setProperty("--tilt-x", "0deg");
        e.currentTarget.style.setProperty("--tilt-y", "0deg");
      }}
    >
      <div className="player-aura" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="player-float">
        <div className="hero-player">
          <div className="player-top">
            <span className="flex items-center gap-1.5">
              <Music2 size={11} />
              {copy.status}
            </span>
            <span className="playing-status">
              <EqIcon /> HIGH QUALITY
            </span>
            <MoreHorizontal size={14} />
          </div>
          <img
            src={art}
            className="album-cover"
            alt="Self Aware album artwork supplied in the Lerio screenshot"
          />
          <div className="track-info">
            <div>
              <h3>{copy.song}</h3>
              <p>{copy.artist}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label={liked ? "Unlike song" : "Like song"}
              onClick={() => setLiked(!liked)}
              className={liked ? "text-primary" : "text-muted-foreground"}
            >
              <Heart fill={liked ? "currentColor" : "none"} />
            </Button>
          </div>
          <div className="seek">
            <Slider
              min={0}
              max={223}
              value={[time]}
              onValueChange={(v) => setTime(v[0] ?? 0)}
              aria-label="Playback position"
            />
            <div className="seek-times">
              <span>{format(time)}</span>
              <span>3:43</span>
            </div>
          </div>
          <div className="transport">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Shuffle"
              aria-pressed={shuffle}
              onClick={() => setShuffle(!shuffle)}
              className={shuffle ? "text-primary" : "text-muted-foreground"}
            >
              <Shuffle />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Previous track"
              onClick={() => setTime(0)}
            >
              <SkipBack fill="currentColor" />
            </Button>
            <Button
              variant="mint"
              size="icon"
              className="play-button"
              aria-label={playing ? "Pause preview" : "Play preview"}
              onClick={() => setPlaying(!playing)}
            >
              {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
            </Button>
            <Button variant="ghost" size="icon" aria-label="Next track" onClick={() => setTime(0)}>
              <SkipForward fill="currentColor" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Repeat"
              aria-pressed={repeat}
              onClick={() => setRepeat(!repeat)}
              className={repeat ? "text-primary" : "text-muted-foreground"}
            >
              <Repeat />
            </Button>
          </div>
        </div>
      </div>
      <span className="feature-pills pill-stream">
        <InfinityIcon />
        Unlimited streaming
      </span>
      <span className="feature-pills pill-ads">
        <ShieldCheck />
        No ads. Just music.
      </span>
      <span className="feature-pills pill-custom">
        <Sparkles />
        Custom MP4 / GIF
      </span>
      <span className="feature-pills pill-local">
        <Folder />
        Local files too
      </span>
      <DownloadCount />
    </div>
  );
}
function DownloadCount() {
  const { data: count } = useSuspenseQuery(downloadCountQueryOptions);
  return (
    <div className="hero-note" aria-live="polite">
      <EqIcon />
      <span>
        {count === null ? (
          "Free forever. No ads. Just your music."
        ) : (
          <>
            <b>{count.toLocaleString("en-US")}</b> {count === 1 ? "download" : "downloads"} · Free
            forever. No ads.
          </>
        )}
      </span>
    </div>
  );
}
function Hero() {
  const copy = {
    title: "All your music.",
    accent: "One Space.",
    lede: "Your favorite streams. Your treasured local files. One beautiful desktop player. No ads, no compromises. Just press play.",
  };
  return (
    <section className="hero">
      <div className="hero-ambient" aria-hidden="true">
        <span className="ambient-orb orb-mint" />
        <span className="ambient-orb orb-sky" />
        <span className="ambient-orb orb-lilac" />
        <svg className="hero-soundwave" viewBox="0 0 1440 240" preserveAspectRatio="none">
          <path d="M-80 130 C120 20 240 225 440 112 S760 30 930 132 1250 220 1520 90" />
          <path d="M-80 155 C120 45 240 250 440 137 S760 55 930 157 1250 245 1520 115" />
        </svg>
      </div>
      <div className="container hero-grid">
        <div className="hero-copy">
          <a className="release-pill hero-enter" href="#new">
            <b>
              <span>●</span> NEW IN {VERSION}
            </b>{" "}
            A little more you. A lot more music. <ArrowUpRight size={11} />
          </a>
          <h1>
            <span className="hero-title-mask">
              <span>{copy.title}</span>
            </span>
            <span className="hero-title-mask">
              <span className="brand-text">{copy.accent}</span>
            </span>
          </h1>
          <p className="hero-lede hero-enter">{copy.lede}</p>
          <div className="hero-actions hero-enter">
            <DownloadButton hero />
            <Button variant="ghost" asChild>
              <a href="#player">
                See what it does <ArrowRight />
              </a>
            </Button>
          </div>
          <div className="platform-chips hero-enter">
            <span>
              <Monitor />
              Windows 10 / 11
            </span>
            <span>
              <Apple />
              macOS 13+
            </span>
            <a href={androidPlatform.url}>
              <Smartphone />
              Android · .apk
            </a>
            <span>
              <Check />
              100% free
            </span>
          </div>
        </div>
        <Reveal delay={0.18}>
          <MiniPlayer />
        </Reveal>
      </div>
      <a className="scroll-cue" href="#player" aria-label="Scroll to explore the player">
        <span>SCROLL TO FEEL IT</span>
        <i aria-hidden="true" />
      </a>
    </section>
  );
}
function Ticker() {
  const features = [
    "Word-synced lyrics",
    "10-band equalizer",
    "Crossfade",
    "Local FLAC",
    "Offline downloads",
    "Mini player",
    "Rooms",
    "Replay stats",
    "Custom backgrounds",
    "Skip silence",
    "Sleep timer",
    "Media keys",
  ];
  return (
    <div className="ticker" aria-label="Lerio features">
      <div className="ticker-track">
        {[...features, ...features].map((f, i) => (
          <span key={i} aria-hidden={i >= features.length}>
            {f}
            <i>✦</i>
          </span>
        ))}
      </div>
    </div>
  );
}
function Problem() {
  const lines = [
    "Streaming lives in one app.",
    "Your files live in another.",
    "Your lyrics live in a browser tab.",
    "One player should hold all of it.",
  ];
  const paragraphs = [
    "Music shouldn’t come with a dozen open tabs. Or a choice between the songs you stream and the ones you’ve collected over the years.",
    "Lerio brings it all home. One library, one queue, one space that feels like yours. Built for the desktop. Made for the way you listen.",
  ];
  return (
    <section className="section problem">
      <div className="container">
        <div className="eyebrow justify-center">LESS FRICTION. MORE FEELING.</div>
        <div className="problem-statement">
          {lines.map((line, i) => (
            <Reveal key={line} delay={i * 0.08}>
              <p>{line}</p>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <div className="problem-copy">
            {paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div className="values-strip">
            {[
              [ShieldCheck, "No ads"],
              [Music2, "Your music"],
              [Sparkles, "Your style"],
              [Monitor, "Your desktop"],
            ].map(([Icon, text]) => {
              const I = Icon as typeof Music2;
              return (
                <span key={String(text)}>
                  <I />
                  {String(text)}
                </span>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
function Spotlight({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={`feature-card ${className}`}
      whileHover={reduced ? {} : { y: -5 }}
      transition={{ duration: 0.25 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--spot-x", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--spot-y", `${e.clientY - r.top}px`);
        if (!reduced && e.pointerType === "mouse") {
          e.currentTarget.style.setProperty(
            "--card-rotate-x",
            `${(-(e.clientY - r.top - r.height / 2) / r.height) * 6}deg`,
          );
          e.currentTarget.style.setProperty(
            "--card-rotate-y",
            `${((e.clientX - r.left - r.width / 2) / r.width) * 6}deg`,
          );
        }
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.setProperty("--card-rotate-x", "0deg");
        e.currentTarget.style.setProperty("--card-rotate-y", "0deg");
      }}
    >
      {children}
    </motion.div>
  );
}
function Curves({ seconds = 6 }: { seconds?: number }) {
  const bend = 50 + seconds * 8;
  return (
    <svg
      className="blend-curves"
      viewBox="0 0 300 100"
      fill="none"
      aria-label={`Crossfade blend over ${seconds} seconds`}
    >
      <path className="curve-grid" d="M0 25h300M0 50h300M0 75h300M75 0v100M150 0v100M225 0v100" />
      <path
        className="curve-mint"
        d={`M0 15 C${bend} 15, ${300 - bend} 85, 300 85`}
        strokeWidth="2.5"
      />
      <path
        className="curve-sky"
        d={`M0 85 C${bend} 85, ${300 - bend} 15, 300 15`}
        strokeWidth="2.5"
      />
    </svg>
  );
}
function QueueRow({ local = false }: { local?: boolean }) {
  return (
    <div className="queue-row">
      <img src={art} alt="Album artwork" loading="lazy" />
      <div>
        {local ? "Golden Hour.flac" : "Self Aware"}
        <small>{local ? "From your local collection" : "Temper City"}</small>
      </div>
      <span className="source-tag">{local ? "LOCAL" : "STREAM"}</span>
    </div>
  );
}
function PlayerSection() {
  const cards = [
    {
      icon: Library,
      title: "Your music, together.",
      copy: "Stream something new. Play an old favorite. They belong in the same queue.",
    },
    {
      icon: AudioLines,
      title: "Every word. Every feeling.",
      copy: "Word-synced lyrics that glow with the music. Never miss the line that hits.",
    },
    {
      icon: Disc3,
      title: "Goodbye, awkward silence.",
      copy: "Crossfade and automix keep the feeling going, from one song to the next.",
    },
  ];
  return (
    <section id="player" className="section">
      <div className="container">
        <Reveal className="section-heading">
          <div>
            <div className="eyebrow">
              <Music2 /> THE PLAYER
            </div>
            <h2>
              Everything you love.
              <br />
              Nothing in the way.
            </h2>
          </div>
          <p className="section-copy">
            A thoughtful home for every kind of listener.
            <br />
            And every kind of music.
          </p>
        </Reveal>
        <div className="card-grid">
          {cards.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.08}>
              <Spotlight>
                <c.icon className="card-icon" />
                <h3>{c.title}</h3>
                <p>{c.copy}</p>
                <div className="card-visual">
                  {i === 0 ? (
                    <>
                      <QueueRow />
                      <QueueRow local />
                    </>
                  ) : i === 1 ? (
                    <div className="mini-lyrics">
                      Let the night unfold
                      <br />
                      <span className="lit">We’re right where</span> we belong
                      <br />
                      Let the world go quiet
                    </div>
                  ) : (
                    <Curves />
                  )}
                </div>
              </Spotlight>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
const slides = [
  [
    "Home",
    "A home for your music.",
    "Your favorites, fresh discoveries, and local gems. All together.",
  ],
  ["Lyrics", "Feel every word.", "Word-by-word lyrics, right alongside your music."],
  ["Fullscreen", "A little less world.", "Let the music take over your entire screen."],
  ["Artist", "Get closer to the artist.", "Explore the voices behind your favorite tracks."],
  ["Liked Songs", "All your favorites.", "Keep the songs you love in one place."],
  ["Local music", "Your collection belongs here.", "MP3, FLAC, WAV, M4A, OGG and Opus, together."],
  [
    "Downloads",
    "Take your music offline.",
    "Keep your favorites close, even without a connection.",
  ],
  [
    "Queue",
    "One queue. Endless possibilities.",
    "Mix streamed tracks and your own files seamlessly.",
  ],
  ["Replay", "Your year, in music.", "Rediscover the songs that shaped your days."],
  ["Replay card", "A snapshot of your sound.", "Your listening story, made personal."],
  ["Search", "Find your next favorite.", "Search the catalog and your own collection."],
  [
    "Mini player",
    "Small player. Big feeling.",
    "Keep your music close without taking over your desktop.",
  ],
  ["Settings", "Make it yours.", "Fine-tune your listening, your background, and your space."],
] as const;
function Gallery() {
  const copy = {
    eyebrow: "INSIDE LERIO",
    title: "Looks good. Feels even better.",
    description: "A closer look at your new favorite place.",
  };
  const [slide, setSlide] = useState(0);
  const [direction, setDirection] = useState<"next" | "previous">("next");
  const start = useRef(0);
  const colors = ["var(--primary)", "var(--sky)", "var(--lilac)", "var(--peach)"];
  const next = (n: number) => {
    setDirection(n < 0 ? "previous" : "next");
    setSlide((s) => (s + n + slides.length) % slides.length);
  };
  const choose = (index: number) => {
    setDirection(index < slide ? "previous" : "next");
    setSlide(index);
  };
  const current = slides[slide] ?? slides[0];
  return (
    <section id="inside" className="section gallery-section">
      <div className="container">
        <Reveal className="section-heading">
          <div>
            <div className="eyebrow">
              <Monitor />
              {copy.eyebrow}
            </div>
            <h2>{copy.title}</h2>
          </div>
          <p className="section-copy">{copy.description}</p>
        </Reveal>
        <Reveal>
          <div
            className="gallery-frame"
            tabIndex={0}
            role="group"
            aria-label={`${current[0]} interface preview`}
            style={{ "--gallery-color": colors[slide % 4] } as Vars}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault();
                next(e.key === "ArrowRight" ? 1 : -1);
              }
            }}
            onPointerDown={(e) => {
              start.current = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerUp={(e) => {
              const delta = e.clientX - start.current;
              if (Math.abs(delta) > 40) next(delta < 0 ? 1 : -1);
            }}
          >
            <img
              key={slide}
              className={`gallery-image gallery-${direction}`}
              src={screenshots[slide]}
              alt={`Lerio ${current[0]} screen`}
              loading="lazy"
              draggable={false}
            />
          </div>
          <div className="gallery-caption">
            <div className="gallery-caption-copy" key={slide}>
              <div className="eyebrow">{current[0]}</div>
              <h3>{current[1]}</h3>
              <p>{current[2]}</p>
            </div>
            <div className="gallery-controls">
              <Button
                variant="glass"
                size="icon"
                aria-label="Previous screenshot"
                onClick={() => next(-1)}
              >
                <ArrowLeft />
              </Button>
              <span>
                {String(slide + 1).padStart(2, "0")} / {slides.length}
              </span>
              <Button
                variant="glass"
                size="icon"
                aria-label="Next screenshot"
                onClick={() => next(1)}
              >
                <ArrowRight />
              </Button>
            </div>
          </div>
          <div className="dots">
            {slides.map((s, i) => (
              <Button
                key={s[0]}
                variant="ghost"
                aria-label={`Show ${s[0]}`}
                aria-current={i === slide}
                onClick={() => choose(i)}
              />
            ))}
          </div>
          <div className="gallery-progress" aria-hidden="true">
            <span key={slide} style={{ "--slide": slide + 1, "--total": slides.length } as Vars} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
function NewSection() {
  const cards = [
    {
      icon: Sparkles,
      title: "Your space, in motion.",
      copy: "Pictures, looping MP4, WebM and GIFs. Even a URL. Add a little blur, dim the lights, and make it yours.",
    },
    {
      icon: MessageCircle,
      title: "A song is better shared.",
      copy: "Find friends by @username. Send a message, share a discovery, start a conversation.",
    },
    {
      icon: Flame,
      title: "Keep your streak alive.",
      copy: "Climb the 3D leaderboards. Ten days of listening earns a flame. A little friendly competition.",
    },
    {
      icon: Users,
      title: "Different places. Same song.",
      copy: "Verified invites bring your people together. Listen in Rooms with up to 10 friends.",
    },
  ];
  return (
    <section id="new" className="section">
      <div className="container">
        <Reveal className="section-heading">
          <div>
            <div className="eyebrow">
              <Sparkles /> NEW IN {VERSION}
            </div>
            <h2>
              A little more personal.
              <br />A lot more connected.
            </h2>
          </div>
          <a href="#download" className="text-primary text-xs flex items-center gap-2 no-underline">
            Get the latest version <ArrowUpRight size={14} />
          </a>
        </Reveal>
        <div className="bento">
          {cards.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.05}>
              <Spotlight className="new-card">
                <div className="new-visual">
                  {i === 0 ? (
                    <>
                      <img
                        className="background-tile"
                        src={art}
                        alt="Album artwork from your screenshot"
                        loading="lazy"
                      />
                      <img
                        className="background-tile"
                        src={shot2}
                        alt="Your Lerio fullscreen background"
                        loading="lazy"
                      />
                    </>
                  ) : i === 1 ? (
                    <div className="chat-preview">
                      <span>Found a song that sounds like summer ✨</span>
                      <span>@milo　send it my way ♡</span>
                    </div>
                  ) : i === 2 ? (
                    <div className="podium">
                      <span>2</span>
                      <span>
                        <Flame size={17} /> 1
                      </span>
                      <span>3</span>
                    </div>
                  ) : (
                    <div className="avatars">
                      {["A", "M", "J", "S", "+6"].map((n) => (
                        <span key={n}>{n}</span>
                      ))}
                    </div>
                  )}
                </div>
                <c.icon className="card-icon" />
                <h3>{c.title}</h3>
                <p>{c.copy}</p>
              </Spotlight>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
function Lyrics() {
  const copy = {
    title: "Don’t just hear it.\nFeel every word.",
    description:
      "Lyrics that move with the music, word by word. The line you love, right when it matters.",
    checks: ["Word-by-word timing", "Click a line to seek", "Fine-tune the offset for any song"],
  };
  const lines = ["Let the night unfold", "We’re right where we belong", "Let the world go quiet"];
  const [word, setWord] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    const observer = new IntersectionObserver((e) => setVisible(e[0]?.isIntersecting ?? false));
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!visible || reduced) return;
    const id = setInterval(() => setWord((w) => (w + 1) % 15), 420);
    return () => clearInterval(id);
  }, [visible, reduced]);
  let index = 0;
  return (
    <section id="lyrics" className="section">
      <div className="container lyrics-layout">
        <Reveal>
          <div className="eyebrow">
            <AudioLines /> LYRICS, ALIVE
          </div>
          <h2>
            {copy.title.split("\n").map((s, i) => (
              <span key={s}>
                {i > 0 && <br />}
                {s}
              </span>
            ))}
          </h2>
          <p className="section-copy">{copy.description}</p>
          <div className="lyrics-checks">
            {copy.checks.map((c) => (
              <span key={c}>
                <Check />
                {c}
              </span>
            ))}
          </div>
        </Reveal>
        <Reveal>
          <div ref={ref} className="lyrics-panel">
            <div className="mini-label">
              <EqIcon /> ORIGINAL LYRIC PREVIEW
            </div>
            {lines.map((line, row) => (
              <button
                type="button"
                key={line}
                className="lyric-line"
                aria-label={`Seek to lyric: ${line}`}
                onClick={() => setWord(row === 0 ? 0 : row === 1 ? 4 : 10)}
              >
                {line.split(" ").map((w) => {
                  const n = index++;
                  return (
                    <span key={n} className={n <= word && n >= word - 5 ? "lit" : ""}>
                      {w}{" "}
                    </span>
                  );
                })}
              </button>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
function Playback() {
  const copy = {
    title: "Your sound. Your rules.",
    description: "A few small adjustments. A whole different feeling.",
  };
  const [fade, setFade] = useState(6);
  const [preset, setPreset] = useState<keyof typeof presets>("Bass");
  const [level, setLevel] = useState<keyof typeof leveling>("Normal");
  const frequencies = ["32", "64", "125", "250", "500", "1k", "2k", "4k", "8k", "16k"];
  return (
    <section id="playback" className="section">
      <div className="container">
        <Reveal className="section-heading">
          <div>
            <div className="eyebrow">
              <SlidersHorizontal /> FINE-TUNE THE FEELING
            </div>
            <h2>{copy.title}</h2>
          </div>
          <p className="section-copy">{copy.description}</p>
        </Reveal>
        <Reveal>
          <div className="playback-grid">
            <Spotlight className="crossfade-card">
              <h3>Let one song become the next.</h3>
              <p>A seamless blend. No hard stops.</p>
              <Curves seconds={fade} />
              <Slider
                aria-label="Crossfade seconds"
                value={[fade]}
                min={0}
                max={12}
                step={1}
                onValueChange={(v) => setFade(clampCrossfade(v[0] ?? 0))}
              />
              <div className="slider-label">
                <span>Crossfade</span>
                <strong>{fade} s</strong>
              </div>
            </Spotlight>
            <Spotlight>
              <h3>A little bass. A little brilliance.</h3>
              <p>10 bands. Find your sweet spot.</p>
              <div className="eq-bars">
                {frequencies.map((f, i) => (
                  <div className="eq-band" key={f}>
                    <div className="eq-track">
                      <span
                        className="eq-handle"
                        style={{ "--gain": presets[preset][i] ?? 0 } as Vars}
                      />
                    </div>
                    <small>
                      {f}
                      {i === 0 ? " Hz" : ""}
                    </small>
                  </div>
                ))}
              </div>
              <div className="preset-chips">
                {Object.keys(presets).map((p) => (
                  <Button
                    key={p}
                    variant="glass"
                    aria-pressed={p === preset}
                    onClick={() => setPreset(p as keyof typeof presets)}
                  >
                    {p}
                  </Button>
                ))}
              </div>
            </Spotlight>
            <Spotlight className="level-card">
              <div>
                <h3>Same volume. Different songs.</h3>
                <p>
                  Volume leveling ·{" "}
                  {leveling[level] === null ? "Original dynamics" : `${leveling[level]} LUFS`}
                </p>
              </div>
              <div className="segments" aria-label="Volume leveling">
                {Object.keys(leveling).map((l) => (
                  <Button
                    key={l}
                    variant="ghost"
                    aria-pressed={l === level}
                    onClick={() => setLevel(l as keyof typeof leveling)}
                  >
                    {l}
                  </Button>
                ))}
              </div>
            </Spotlight>
          </div>
          <div className="card-grid small-playback">
            {[
              [Zap, "Skip the silence.", "Straight to the good part."],
              [Gauge, "Your pace. Same pitch.", "Speed up, without the chipmunks."],
              [Timer, "Drift off to your favorites.", "A sleep timer for the last song."],
            ].map(([Icon, title, p]) => {
              const I = Icon as typeof Zap;
              return (
                <Spotlight key={String(title)}>
                  <I className="card-icon" />
                  <div>
                    <h3>{String(title)}</h3>
                    <p>{String(p)}</p>
                  </div>
                </Spotlight>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
function Desktop() {
  const copy = {
    title: "At home on your desktop.",
    description: "Your fingers know the way. Your music follows.",
  };
  const shortcuts = [
    ["Space", "Play / pause", " "],
    ["← →", "Seek 5 seconds", "ArrowLeft,ArrowRight"],
    ["↑ ↓", "Volume", "ArrowUp,ArrowDown"],
    ["S", "Shuffle", "s"],
    ["R", "Repeat", "r"],
    ["Q", "Queue", "q"],
    ["L", "Lyrics", "l"],
    ["/", "Search", "/"],
  ];
  const [pressed, setPressed] = useState("");
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLElement &&
        (["INPUT", "TEXTAREA", "BUTTON"].includes(e.target.tagName) ||
          e.target.isContentEditable ||
          e.target.getAttribute("role") === "slider")
      )
        return;
      if (
        shortcuts.some(
          (s) => s[2]?.split(",").includes(e.key.toLowerCase()) || s[2]?.split(",").includes(e.key),
        )
      ) {
        if (e.key === " " || e.key.startsWith("Arrow")) e.preventDefault();
        setPressed(e.key.toLowerCase());
      }
    };
    const up = () => setPressed("");
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", up);
    };
  }, []);
  return (
    <section id="desktop" className="section">
      <div className="container">
        <Reveal className="center">
          <div className="eyebrow">
            <Keyboard /> DESKTOP, BY DESIGN
          </div>
          <h2>{copy.title}</h2>
          <p className="section-copy mx-auto">{copy.description}</p>
        </Reveal>
        <Reveal>
          <div className="shortcuts">
            {shortcuts.map(([key, label, match]) => (
              <div
                key={key}
                className={`shortcut-card ${match?.toLowerCase().split(",").includes(pressed) && pressed ? "pressed" : ""}`}
              >
                <kbd>{key}</kbd>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
function Comparison() {
  const copy = { title: "More music. Less compromise." };
  const rows = [
    ["Price", "Free. Really.", "Monthly subscription"],
    ["Ads", "None. Ever.", "Between songs on free plans"],
    ["Local files", "Part of your library", "Limited or separate"],
    ["Lyrics", "Word-synced, adjustable", "Varies by platform"],
    ["Desktop feel", "Made for your desktop", "Often a web app in a window"],
  ];
  return (
    <section className="section">
      <div className="container">
        <Reveal className="center">
          <div className="eyebrow">A DIFFERENT KIND OF PLAYER</div>
          <h2>{copy.title}</h2>
        </Reveal>
        <Reveal>
          <div
            className="comparison-wrap"
            role="region"
            aria-label="Player comparison; scroll horizontally on small screens"
            tabIndex={0}
          >
            <table className="comparison">
              <thead>
                <tr>
                  <th scope="col">The little things</th>
                  <th scope="col">
                    Lerio <span>✦</span>
                  </th>
                  <th scope="col">Typical streaming apps</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row[0]}>
                    {row.map((cell, i) => (
                      <td key={i}>
                        {i === 1 && <Check size={11} className="inline mr-2" />}
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
function Downloads() {
  const copy = {
    title: `Download Lerio ${VERSION}`,
    description: "One download. All your music. A space that’s yours.",
    note: "Free forever. No ads. No compromises.",
    allDownloads: "All downloads",
  };
  const queryClient = useQueryClient();
  const recordDownload = async (platform: DownloadPlatform) => {
    const { error } = await supabase.from("download_events").insert({ platform });
    if (error) {
      console.error("Could not record the download", error);
      return;
    }
    window.__lovableEvents?.track?.("project.download_clicked", { platform });
    queryClient.setQueryData<number>(downloadCountQueryOptions.queryKey, (count) => (count ?? 0) + 1);
    await queryClient.invalidateQueries({ queryKey: downloadCountQueryOptions.queryKey });
  };
  return (
    <section id="download" className="section download-section">
      <div className="container">
        <Reveal className="center">
          <Logo word={false} />
          <h2>{copy.title}</h2>
          <p className="section-copy mx-auto">{copy.description}</p>
        </Reveal>
        <div className="card-grid download-grid">
          {[platforms[0], androidPlatform, ...platforms.slice(1)].map(
            (p) => (
            <Reveal key={p.id}>
              <Spotlight className="download-card">
                {p.id === "windows" ? (
                  <Monitor />
                ) : p.id === "android" ? (
                  <Smartphone />
                ) : (
                  <Apple />
                )}
                <h3>{p.name}</h3>
                <p>{p.detail}</p>
                <Button variant="mint" asChild>
                  <a href={downloadUrl(p)} onClick={() => void recordDownload(p.id)}>
                    <Download />
                    Download
                  </a>
                </Button>
                {p.archive ? (
                  <a
                    className="download-zip"
                    href={p.archive}
                    onClick={() => void recordDownload(p.id)}
                  >
                    or download the .zip
                  </a>
                ) : null}
              </Spotlight>
            </Reveal>
            ),
          )}
        </div>
        <p className="download-note center">
          {copy.note} ·{" "}
          <a className="all-downloads" href={RELEASES_URL}>
            {copy.allDownloads} <ArrowUpRight size={11} />
          </a>
        </p>
      </div>
    </section>
  );
}
function FAQ() {
  const copy = {
    title: "Good questions.\nClear answers.",
    description: "Good questions. Straight answers.",
  };
  const questions = [
    [
      "Is it free?",
      "Yes. Lerio is free, with no ads. Your music should be the only thing interrupting the silence.",
    ],
    [
      "Which platforms?",
      "Lerio supports Windows 10 and 11, macOS 13 or newer, and Android. Separate installers are available for Apple Silicon and Intel Macs, and Android uses a free .apk file.",
    ],
    [
      "Can I play my own files?",
      "Absolutely. Bring your MP3, FLAC, WAV, M4A, OGG and Opus files into the same library and queue as your streamed music.",
    ],
    [
      "Do lyrics sync perfectly?",
      "Lerio supports word-by-word synced lyrics. Timing can vary by song; per-song offset adjustments let you dial it in.",
    ],
    [
      "Do I need an account?",
      "Your local music stays yours. Connected features such as Rooms, Direct Messages and Leaderboards use an account.",
    ],
    [
      "Can I use an animated background?",
      "Yes. Use pictures, looping MP4 or WebM videos, GIFs, or URLs. Blur and dim controls help you find the right atmosphere.",
    ],
    [
      "How do invites get verified?",
      "Rooms use verified invites to bring your friends into a shared listening session. Exact verification steps will be included with the release details.",
    ],
    [
      "Can streamed songs and local files share a queue?",
      "Yes. Lerio brings catalog streaming and your own files into one library and one queue, so you don’t have to switch players.",
    ],
    [
      "Can I listen offline?",
      "Lerio includes offline downloads, and you can play your own local files without streaming them.",
    ],
    [
      "Can I adjust the sound?",
      "Yes. Use the 10-band equalizer, crossfade, and volume leveling to shape your listening. Crossfade can be adjusted from 0 to 12 seconds.",
    ],
    [
      "What are Rooms?",
      "Rooms let you listen together with up to 10 friends. Share the moment, even when you’re in different places.",
    ],
    [
      "What does Replay show?",
      "Replay brings together your listening stats, favorite tracks, and artists, with a personal listening card.",
    ],
    [
      "Does it have a mini player?",
      "Yes. A compact mini player keeps playback close while leaving room for the rest of your desktop.",
    ],
    [
      "Can I use keyboard shortcuts?",
      "Yes. Use Space to play or pause, arrow keys to seek or change volume, and S, R, Q, L, and / for shuffle, repeat, queue, lyrics, and search.",
    ],
  ];
  const categories = ["All questions", "Listening", "Your desktop", "Together"];
  const questionCategories = [
    "Your desktop",
    "Your desktop",
    "Listening",
    "Listening",
    "Together",
    "Your desktop",
    "Together",
    "Listening",
    "Listening",
    "Listening",
    "Together",
    "Listening",
    "Your desktop",
    "Your desktop",
  ];
  const [category, setCategory] = useState("All questions");
  return (
    <section id="faq" className="section">
      <div className="container faq-layout">
        <Reveal>
          <div className="eyebrow">GOOD TO KNOW</div>
          <h2>
            {copy.title.split("\n").map((s, i) => (
              <span key={s}>
                {i > 0 && <br />}
                {s}
              </span>
            ))}
          </h2>
          <p className="section-copy">{copy.description}</p>
          <div className="faq-categories" aria-label="FAQ categories">
            {categories.map((c) => (
              <Button
                key={c}
                variant="glass"
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
              >
                {c}
              </Button>
            ))}
          </div>
        </Reveal>
        <Reveal>
          <Accordion key={category} type="single" collapsible className="faq-list">
            {questions.map(
              ([q, a], i) =>
                (category === "All questions" || questionCategories[i] === category) && (
                  <AccordionItem key={q} value={`faq-${i}`}>
                    <AccordionTrigger>{q}</AccordionTrigger>
                    <AccordionContent className="faq-answer">{a}</AccordionContent>
                  </AccordionItem>
                ),
            )}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}
function ClosingDownload() {
  const copy = {
    title: "Ready when you",
    accent: "press play.",
    description: `Lerio ${VERSION} for Windows, macOS and Android. Free, ad-free, and made for your music.`,
    platforms: "Windows 10 / 11 · macOS 13+ · Android · Free",
  };
  return (
    <section className="closing-download" aria-labelledby="closing-title">
      <div className="closing-waves" aria-hidden="true">
        <svg viewBox="0 0 1440 220" preserveAspectRatio="none">
          <path d="M-100 90 Q200 10 460 90 T1000 90 T1540 90" />
          <path d="M-100 120 Q200 40 460 120 T1000 120 T1540 120" />
          <path d="M-100 150 Q200 70 460 150 T1000 150 T1540 150" />
        </svg>
      </div>
      <div className="container center">
        <Reveal>
          <div className="closing-logo">
            <Logo word={false} />
          </div>
          <h2 id="closing-title">
            {copy.title} <span className="brand-text">{copy.accent}</span>
          </h2>
          <p className="closing-description">{copy.description}</p>
          <div className="closing-actions">
            <DownloadButton hero />
            <Button variant="glass" asChild>
              <a href="#player">
                Explore the player <ArrowRight />
              </a>
            </Button>
          </div>
          <p className="closing-platforms">{copy.platforms}</p>
        </Reveal>
      </div>
    </section>
  );
}
export function LerioWebsite() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    let scrollFrame = 0;
    let targetX = -900;
    let targetY = -900;
    let currentX = -900;
    let currentY = -900;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      ref.current?.style.setProperty(
        "--progress",
        `${max > 0 ? (window.scrollY / max) * 100 : 0}%`,
      );
      ref.current?.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    let following = false;
    const follow = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      ref.current?.style.setProperty("--cursor-x", `${currentX}px`);
      ref.current?.style.setProperty("--cursor-y", `${currentY}px`);
      if (Math.abs(targetX - currentX) > 0.1 || Math.abs(targetY - currentY) > 0.1) {
        frame = requestAnimationFrame(follow);
      } else {
        following = false;
      }
    };
    const move = (e: PointerEvent) => {
      if (reduced) return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!following) {
        following = true;
        frame = requestAnimationFrame(follow);
      }
    };
    const onScroll = () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        scroll();
      });
    };
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches && !reduced;
    window.addEventListener("scroll", onScroll, { passive: true });
    if (finePointer) {
      window.addEventListener("pointermove", move, { passive: true });
    }
    scroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (finePointer) {
        window.removeEventListener("pointermove", move);
      }
      cancelAnimationFrame(frame);
      cancelAnimationFrame(scrollFrame);
    };
  }, []);
  return (
    <div className="site" ref={ref}>
      <div className="scroll-progress" />
      <div className="cursor-glow" />
      <Nav />
      <main>
        <Hero />
        <Ticker />
        <Problem />
        <PlayerSection />
        <RecordExperience />
        <Gallery />
        <NewSection />
        <Lyrics />
        <Playback />
        <Desktop />
        <Comparison />
        <Downloads />
        <FAQ />
        <ClosingDownload />
      </main>
      <footer>
        <div className="container footer-inner">
          <a href="#" aria-label="Back to top">
            <Logo />
          </a>
          <p>Music player for Windows, macOS & Android</p>
          <div className="footer-right">
            <span>© {new Date().getFullYear()} Lerio</span>
            <a href="#download">
              Made for the music. <ArrowUpRight className="inline" size={11} />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
