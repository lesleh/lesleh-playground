// The Kitty composer's player bundle, which tools/composer/player.sh in the Kitty repository builds and copies
// into public/kitty-composer. These types describe what the bundle exports.

export interface Camera {
  x: number;
  zoom: number;
  feet: number;
  below: number;
  middle: number | null;
}

export interface Layer {
  type: string;
  depth: string;
  [field: string]: unknown;
}

export interface Shot {
  camera: Camera;
  layers: Layer[];
  [field: string]: unknown;
}

export interface Visibility {
  hiddenLayers?: ReadonlySet<string>;
  desktop?: boolean;
  cat?: boolean;
  cursor?: boolean;
  captions?: boolean;
  grade?: boolean;
  camera?: (camera: Camera) => Camera;
}

export interface OpenVideo {
  name: string;
  frames: number;
  sound: string;
  shot(t: number): Shot;
  draw(ctx: CanvasRenderingContext2D, t: number, visible?: Visibility): Shot;
  view(t: number, change?: Partial<Camera>): { scale: number; centre: { x: number; y: number } };
}

export interface Composer {
  fps: number;
  width: number;
  height: number;
  layerKind(layer: Layer): string;
  showWorkings(show: boolean): void;
  openVideo(name: string): Promise<OpenVideo>;
}

const bundle = "/kitty-composer/player.js";

export function loadComposer(): Promise<Composer> {
  // A full URL, so the bundler leaves it alone: the bundle is a file in public, not part of this app.
  const url = new URL(bundle, window.location.href).href;
  return import(/* webpackIgnore: true */ /* turbopackIgnore: true */ url);
}
