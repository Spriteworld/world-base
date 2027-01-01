/**
 * GLSL for a cone of light, 0 (dark) to 1. Shared by the lamp that draws one (character's `objects/LightCone.js`) and
 * the time-of-day tint, which lifts under it, so both have the same shape.
 *
 * `d` is the offset from the lamp and `dir` the way it shines (a unit vector); `len` is how far it reaches. `spread` is
 * how much wider each side gets per pixel ahead, and `start` half its width at the lamp.
 */
export const CONE_GLSL = `
float coneLight(vec2 d, vec2 dir, float len, float spread, float start) {
  float ahead = dot(d, dir);
  if (ahead <= 0.0) return 0.0;
  float side = abs(dot(d, vec2(-dir.y, dir.x))) / (start + ahead * spread);
  float far = length(d / len);
  return (1.0 - smoothstep(0.5, 1.0, side)) * (1.0 - smoothstep(0.2, 1.0, far)) * smoothstep(0.0, 6.0, ahead);
}
`;
