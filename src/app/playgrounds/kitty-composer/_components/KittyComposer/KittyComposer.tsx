"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { loadComposer, type Camera, type Composer, type OpenVideo, type Visibility } from "../../_lib/composer";

// The parts every video has, by the names the composer's visibility options use.
const PARTS = [
  ["desktop", "Desktop"],
  ["cat", "Cat"],
  ["cursor", "Cursor"],
  ["grade", "Night, vignette and flash"],
  ["captions", "Captions"],
] as const;

type Part = (typeof PARTS)[number][0];

const MIN_ZOOM = 1;
const MAX_ZOOM = 12;

const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high);

const format = (value: unknown): string =>
  typeof value === "number"
    ? Number.isInteger(value)
      ? String(value)
      : value.toFixed(3).replace(/\.?0+$/, "")
    : String(value);

const isPlain = (value: unknown) => value === null || typeof value !== "object";

// One value of a shot. Small records such as a point fit on one line.
function Value({ value }: { value: unknown }): ReactNode {
  if (value === null) return <span className="text-neutral-500">none</span>;
  if (typeof value === "function") return <span className="text-neutral-500">code</span>;
  if (typeof value !== "object") return format(value);
  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-neutral-500">none</span>;
    if (value.every(isPlain)) return value.map(format).join(", ");
    return value.map((item, i) => (
      <div key={i}>
        <Value value={item} />
      </div>
    ));
  }
  const entries = Object.entries(value);
  if (entries.length <= 4 && entries.every(([, item]) => isPlain(item))) {
    return entries.map(([key, item]) => `${key} ${format(item)}`).join(", ");
  }
  return <Fields entries={entries} />;
}

function Fields({ entries }: { entries: [string, unknown][] }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-3">
      {entries.map(([key, value]) => (
        <Fragment key={key}>
          <dt className="text-neutral-400">{key}</dt>
          <dd className="min-w-0 break-words">
            <Value value={value} />
          </dd>
        </Fragment>
      ))}
    </dl>
  );
}

function Toggle({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2">
      <input
        type="checkbox"
        className="size-4 accent-red-500"
        checked={checked}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      {children}
    </label>
  );
}

interface Loaded {
  composer: Composer;
  video: OpenVideo;
  kinds: string[];
}

const button =
  "cursor-pointer rounded border border-neutral-500 px-3 py-1 hover:bg-neutral-800 disabled:cursor-default disabled:opacity-50";

// A Kitty video drawn live from its composition, with an inspector beside it.
export function KittyComposer({ video: name }: { video: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sound = useRef<HTMLAudioElement | null>(null);
  // When playing with no sound: the time the video's first frame would have played.
  const clock = useRef<number | null>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [workings, setWorkings] = useState(true);
  const [hiddenParts, setHiddenParts] = useState<ReadonlySet<Part>>(() => new Set());
  const [hiddenLayers, setHiddenLayers] = useState<ReadonlySet<string>>(() => new Set());
  // The camera the viewer moved, or null to follow the video's own.
  const [camera, setCamera] = useState<Pick<Camera, "x" | "middle" | "zoom"> | null>(null);

  useEffect(() => {
    let live = true;
    loadComposer()
      .then(async (composer) => {
        const video = await composer.openVideo(name);
        const kinds = new Set<string>();
        for (let n = 0; n < video.frames; n++) {
          for (const layer of video.shot(n / composer.fps).layers) kinds.add(composer.layerKind(layer));
        }
        if (!live) return;
        const audio = new Audio(video.sound);
        audio.loop = true;
        audio.preload = "auto";
        sound.current = audio;
        setLoaded({ composer, video, kinds: [...kinds].sort() });
      })
      .catch((reason: unknown) => {
        if (live) setError(reason instanceof Error ? reason.message : String(reason));
      });
    return () => {
      live = false;
      sound.current?.pause();
    };
  }, [name]);

  const fps = loaded?.composer.fps ?? 30;
  const seconds = frame / fps;

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!loaded || !ctx) return;
    const visible: Visibility = {
      hiddenLayers,
      ...Object.fromEntries(PARTS.map(([part]) => [part, !hiddenParts.has(part)])),
      camera: camera ? (own) => ({ ...own, ...camera }) : undefined,
    };
    loaded.composer.showWorkings(workings);
    loaded.video.draw(ctx, seconds, visible);
  }, [loaded, seconds, workings, hiddenParts, hiddenLayers, camera]);

  useEffect(() => {
    if (!playing || !loaded) return undefined;
    let id = 0;
    const tick = () => {
      const time =
        clock.current === null ? (sound.current?.currentTime ?? 0) : (performance.now() - clock.current) / 1000;
      setFrame(Math.floor(time * loaded.composer.fps) % loaded.video.frames);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, loaded]);

  const play = () => {
    const audio = sound.current;
    if (!audio) return;
    clock.current = null;
    audio.currentTime = seconds;
    // Without sound, such as when the browser refuses it, the video keeps time by the clock.
    audio.play().catch(() => {
      clock.current = performance.now() - seconds * 1000;
    });
    setPlaying(true);
  };

  const pause = () => {
    sound.current?.pause();
    setPlaying(false);
  };

  const seek = (n: number) => {
    setFrame(n);
    if (sound.current) sound.current.currentTime = n / fps;
    if (clock.current !== null) clock.current = performance.now() - (n / fps) * 1000;
  };

  // Moves the camera by video pixels and zooms it, staying inside the desktop as the video's camera does.
  const moveCamera = (dx: number, dy: number, zoomBy: number) => {
    if (!loaded) return;
    const { video } = loaded;
    setCamera((current) => {
      const start = current ?? {
        x: video.view(seconds).centre.x,
        middle: video.view(seconds).centre.y,
        zoom: video.shot(seconds).camera.zoom,
      };
      const zoom = clamp(start.zoom * zoomBy, MIN_ZOOM, MAX_ZOOM);
      const { scale } = video.view(seconds, { ...start, zoom });
      const { centre } = video.view(seconds, {
        x: start.x - dx / scale,
        middle: (start.middle ?? 0) - dy / scale,
        zoom,
      });
      return { x: centre.x, middle: centre.y, zoom };
    });
  };

  // The wheel listener must not be passive, so it can stop the page scrolling while it zooms.
  const zoomRef = useRef(moveCamera);
  useEffect(() => {
    zoomRef.current = moveCamera;
  });
  const moving = camera !== null;
  useEffect(() => {
    const element = canvas.current;
    if (!element || !moving) return undefined;
    const zoom = (event: WheelEvent) => {
      event.preventDefault();
      zoomRef.current(0, 0, Math.exp(-event.deltaY * 0.002));
    };
    element.addEventListener("wheel", zoom, { passive: false });
    return () => element.removeEventListener("wheel", zoom);
  }, [moving]);

  const toggle = <T,>(set: ReadonlySet<T>, setter: (next: ReadonlySet<T>) => void, key: T, on: boolean) => {
    const next = new Set(set);
    if (on) next.delete(key);
    else next.add(key);
    setter(next);
  };

  if (error) {
    return <p className="p-4">The player could not load: {error}</p>;
  }

  const shot = loaded?.video.shot(seconds);

  return (
    <div className="min-h-full bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-5xl px-4 py-6">
        <h1 className="mb-2 text-3xl font-bold">Kitty Composer</h1>
        <p className="mb-6 max-w-2xl text-neutral-300">
          A TikTok video for Kitty, my Mac app with cats in the Dock. It isn&apos;t a video file: your browser
          draws every frame live from the same scene code that made the video. The red boxes show each sprite as
          it&apos;s drawn.
        </p>

        <div className="grid gap-6 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
          <div className="flex flex-col gap-2">
            <canvas
              ref={canvas}
              width={loaded?.composer.width ?? 1080}
              height={loaded?.composer.height ?? 1920}
              role="img"
              aria-label={`Frame ${frame} of the ${name} video, drawn live`}
              className={`aspect-[9/16] h-auto w-full rounded-lg bg-black ${moving ? "cursor-move touch-none" : ""}`}
              onPointerDown={(event) => {
                if (!moving) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                drag.current = { x: event.clientX, y: event.clientY };
              }}
              onPointerMove={(event) => {
                if (!drag.current || !loaded) return;
                const k = loaded.composer.width / event.currentTarget.clientWidth;
                moveCamera((event.clientX - drag.current.x) * k, (event.clientY - drag.current.y) * k, 1);
                drag.current = { x: event.clientX, y: event.clientY };
              }}
              onPointerUp={() => {
                drag.current = null;
              }}
            />
            <div className="flex items-center gap-3">
              <button type="button" className={button} disabled={!loaded} onClick={playing ? pause : play}>
                {playing ? "Pause" : "Play"}
              </button>
              <span className="font-mono text-sm tabular-nums">
                {loaded ? `Frame ${frame}, ${seconds.toFixed(2)} s` : "Loading the sprites..."}
              </span>
            </div>
            <input
              type="range"
              aria-label="Frame"
              className="w-full accent-red-500"
              min={0}
              max={(loaded?.video.frames ?? 1) - 1}
              value={frame}
              disabled={!loaded}
              onChange={(event) => seek(Number(event.currentTarget.value))}
            />
          </div>

          <div className="flex min-w-0 flex-col gap-5 text-sm">
            <section className="flex flex-col gap-1.5">
              <h2 className="text-base font-semibold">Drawing</h2>
              <Toggle checked={workings} onChange={setWorkings}>
                Outline every sprite as it is drawn
              </Toggle>
              <Toggle checked={moving} onChange={(on) => (on ? moveCamera(0, 0, 1) : setCamera(null))}>
                Move the camera: drag the frame, scroll to zoom
              </Toggle>
              {moving && (
                <div className="flex gap-2">
                  <button type="button" className={button} onClick={() => moveCamera(0, 0, 1.25)}>
                    Zoom in
                  </button>
                  <button type="button" className={button} onClick={() => moveCamera(0, 0, 0.8)}>
                    Zoom out
                  </button>
                </div>
              )}
            </section>

            <section className="flex flex-col gap-1.5">
              <h2 className="text-base font-semibold">Layers</h2>
              {PARTS.map(([part, label]) => (
                <Toggle
                  key={part}
                  checked={!hiddenParts.has(part)}
                  onChange={(on) => toggle(hiddenParts, setHiddenParts, part, on)}
                >
                  {label}
                </Toggle>
              ))}
              {loaded?.kinds.map((kind) => (
                <Toggle
                  key={kind}
                  checked={!hiddenLayers.has(kind)}
                  onChange={(on) => toggle(hiddenLayers, setHiddenLayers, kind, on)}
                >
                  {kind}
                </Toggle>
              ))}
            </section>

            {loaded && shot && (
              <section className="flex min-w-0 flex-col gap-1.5">
                <h2 className="text-base font-semibold">This frame&apos;s shot</h2>
                <div className="font-mono text-xs">
                  <Fields entries={Object.entries(shot).filter(([key]) => key !== "layers" && key !== "look")} />
                  <h3 className="mt-3 mb-1 font-sans text-sm font-semibold">Its layers</h3>
                  {shot.layers.length === 0 && <p className="text-neutral-500">none</p>}
                  <ol className="flex flex-col gap-2">
                    {shot.layers.map((layer, i) => (
                      <li key={i}>
                        <span className="font-semibold">{loaded.composer.layerKind(layer)}</span>, depth{" "}
                        {layer.depth}
                        <Fields
                          entries={Object.entries(layer).filter(
                            ([key]) => !["type", "depth", "name", "body"].includes(key),
                          )}
                        />
                      </li>
                    ))}
                  </ol>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
