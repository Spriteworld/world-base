import { CONE_GLSL } from './cone.js';

/**
 * Darkness post-FX pipeline.
 *
 * Per-pixel metaball field: each light contributes (r² / d²) to a summed
 * "field" value; pixels where the field exceeds a threshold are rendered as
 * the source scene, pixels below are pulled to black, and a `smoothstep`
 * around the threshold gives the liquid edge. When two lights' radii overlap,
 * their fields add and produce a connected, bulbous blob — the gooey
 * Pokémon-cave look without compositing tricks.
 *
 * Light data is packed as `vec3(x_world_px, y_world_px, radius_px)` in WORLD
 * pixel coordinates. The shader subtracts `uScroll` (camera scroll) per-pixel
 * so registered lights stay anchored in world space without the controller
 * having to recompute screen-local positions every frame.
 *
 * One light may be a cone (the bike's lamp): it lights its own shape and stays
 * out of the field, so it doesn't swell the circles it crosses.
 */

const MAX_LIGHTS = 16;

const frag = `
#define SHADER_NAME DARKNESS_LIQUID_POST_FX
#define MAX_LIGHTS ${MAX_LIGHTS}

#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float; // squared world distances overflow a phone's mediump
#else
precision mediump float;
#endif

uniform sampler2D uMainSampler;
uniform sampler2D uZoneMask;
uniform vec2  uResolution;
uniform vec2  uScroll;
uniform vec2  uMapSize;
uniform vec3  uLights[MAX_LIGHTS];
uniform int   uLightCount;
uniform vec3  uCone;        // (worldX_px, worldY_px, length_px); length 0 = no cone
uniform vec4  uConeShape;   // (dirX, dirY, spread, start)
uniform float uThreshold;
uniform float uSoftness;
uniform float uHasZoneMask;

varying vec2 outTexCoord;

${CONE_GLSL}

void main() {
  // Phaser's post-FX outTexCoord is Y-flipped (OpenGL framebuffer: Y=0 at
  // bottom, Y=1 at top). World Y in the game goes top-to-bottom, so without
  // flipping outTexCoord.y the metaball field drifts vertically as the camera
  // scrolls — making world-anchored lights appear to track the player on Y.
  vec2 uv = vec2(outTexCoord.x, 1.0 - outTexCoord.y);
  vec2 worldPx = uv * uResolution + uScroll;

  float field = 0.0;
  for (int i = 0; i < MAX_LIGHTS; i++) {
    if (i >= uLightCount) break;
    vec3 l = uLights[i];
    vec2 d = worldPx - l.xy;
    float distSq = dot(d, d) + 1.0;
    float r = l.z;
    field += (r * r) / distSq;
  }

  float lo  = uThreshold * (1.0 - uSoftness);
  float hi  = uThreshold * (1.0 + uSoftness);
  float lit = smoothstep(lo, hi, field);
  if (uCone.z > 0.0) {
    lit = max(lit, coneLight(worldPx - uCone.xy, uConeShape.xy, uCone.z, uConeShape.z, uConeShape.w));
  }

  float zoneFactor = 1.0;
  if (uHasZoneMask > 0.5) {
    vec2 maskUv = worldPx / uMapSize;
    zoneFactor = 0.0;
    if (maskUv.x >= 0.0 && maskUv.x <= 1.0 && maskUv.y >= 0.0 && maskUv.y <= 1.0) {
      zoneFactor = texture2D(uZoneMask, maskUv).r;
    }
  }

  vec4 src = texture2D(uMainSampler, outTexCoord);
  float finalLit = mix(1.0, lit, zoneFactor);
  gl_FragColor = vec4(src.rgb * finalLit, 1.0);
}
`;

/** A light's `cone`: the way it shines (a unit vector) and its shape, as in cone.js. */
type Cone = { dx: number; dy: number; spread: number; start: number };
type ConeLight = { x: number; y: number; radius: number; cone: Cone };

export class DarknessPostFxPipeline extends Phaser.Renderer.WebGL.Pipelines.PostFXPipeline {
  static readonly MAX_LIGHTS = MAX_LIGHTS;

  private _lightData: Float32Array;
  private _lightCount: number;
  private _cone: ConeLight | null;
  private _threshold: number;
  private _softness: number;
  private _resW: number;
  private _resH: number;
  private _scrollX: number;
  private _scrollY: number;
  private _cam: Phaser.Cameras.Scene2D.Camera | null;
  private _source: (() => void) | null;
  private _zoneMaskTex: any;
  private _mapW: number;
  private _mapH: number;

  constructor(game: Phaser.Game) {
    super({ game, fragShader: frag });
    this._lightData  = new Float32Array(MAX_LIGHTS * 3);
    this._lightCount = 0;
    this._cone       = null;
    this._threshold  = 1.0;
    this._softness   = 0.35;
    this._resW       = game.scale.width;
    this._resH       = game.scale.height;
    this._scrollX    = 0;
    this._scrollY    = 0;
    this._cam        = null;
    this._source     = null;
    this._zoneMaskTex = null;
    this._mapW       = 1;
    this._mapH       = 1;
  }

  setCamera(cam: Phaser.Cameras.Scene2D.Camera | null) {
    this._cam = cam;
  }

  /** Called before every frame is drawn, to set the lights and the resolution. */
  setSource(source: (() => void) | null) {
    this._source = source;
  }

  setLights(lights: ReadonlyArray<{ x: number; y: number; radius: number }>) {
    const count = Math.min(lights.length, MAX_LIGHTS);
    for (let i = 0; i < count; i++) {
      this._lightData[i * 3 + 0] = lights[i].x;
      this._lightData[i * 3 + 1] = lights[i].y;
      this._lightData[i * 3 + 2] = lights[i].radius;
    }
    this._lightCount = count;
  }

  /** The one light that is a cone, or null. */
  setCone(cone: ConeLight | null) {
    this._cone = cone;
  }

  setThreshold(t: number) {
    this._threshold = t;
  }

  setSoftness(s: number) {
    this._softness = s;
  }

  setResolution(w: number, h: number) {
    this._resW = w;
    this._resH = h;
  }

  setScroll(x: number, y: number) {
    this._scrollX = x;
    this._scrollY = y;
  }

  setZoneMask(key: string, mapW: number, mapH: number) {
    this._mapW = Math.max(1, mapW);
    this._mapH = Math.max(1, mapH);
    if (!this.game.textures.exists(key)) { this._zoneMaskTex = null; return; }
    const frame = this.game.textures.getFrame(key);
    this._zoneMaskTex = frame?.glTexture ?? null;
  }

  clearZoneMask() {
    this._zoneMaskTex = null;
  }

  onPreRender(): void {
    this._source?.();
    // Read scroll directly from the bound camera at render time rather than
    // from values cached during scene UPDATE — Phaser updates camera scroll
    // during its render phase, so any cached value set in UPDATE lags the
    // camera by one frame (worse under smooth follow). A one-pixel lag
    // manifests as the metaball field drifting out of sync with the rendered
    // tiles, making world-anchored lights appear to swim toward the player.
    // Use camera.worldView (the world-pixel rect of the visible viewport) for
    // scroll. camera.scrollX/Y is `midPoint - canvas.width/2` and is NOT zoom-
    // aware (Phaser's own comment in Camera.js: "Values are in pixels and not
    // impacted by zooming the Camera"). At zoom != 1 they differ by half the
    // un-zoomed extra view width, and lights/world-anchored effects shift.
    const cam = this._cam;
    const sx = cam ? cam.worldView.x : this._scrollX;
    const sy = cam ? cam.worldView.y : this._scrollY;

    // uResolution is the WORLD-pixel size of the visible camera area. The FX
    // class is expected to call setResolution(camera.width / zoom, camera.height / zoom)
    // every frame so that `worldPx = uv * uResolution + uScroll` (where uScroll
    // is in world pixels) gives correct world-pixel coords. The renderer/RT
    // fallback below is in screen pixels — only used if the FX class never set
    // a resolution.
    const rw = this._resW || this.renderTargets?.[0]?.width  || this.renderer.width;
    const rh = this._resH || this.renderTargets?.[0]?.height || this.renderer.height;

    this.set3fv('uLights', this._lightData);
    this.set1i('uLightCount', this._lightCount);
    const c = this._cone;
    this.set3f('uCone', c?.x ?? 0, c?.y ?? 0, c?.radius ?? 0);
    this.set4f('uConeShape', c?.cone.dx ?? 0, c?.cone.dy ?? 0, c?.cone.spread ?? 0, c?.cone.start ?? 1);
    this.set1f('uThreshold', this._threshold);
    this.set1f('uSoftness',  this._softness);
    this.set2f('uResolution', rw, rh);
    this.set2f('uScroll',     sx, sy);
    this.set2f('uMapSize',    this._mapW, this._mapH);
    this.set1f('uHasZoneMask', this._zoneMaskTex ? 1.0 : 0.0);
    this.set1i('uZoneMask',   1);
  }

  onDraw(renderTarget: Phaser.Renderer.WebGL.RenderTarget) {
    if (this._zoneMaskTex) this.bindTexture(this._zoneMaskTex, 1);
    this.bindAndDraw(renderTarget);
  }
}
