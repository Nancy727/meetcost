// Shared check for the 3D scenes. Three.js needs WebGL 2.
// The test context is released at once, because browsers allow only a few.
export function hasWebGL2() {
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}
