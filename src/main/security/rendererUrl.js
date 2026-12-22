/**
 * Pure check that a file URL stays inside the built renderer folder, so in-app
 * navigation can never wander to arbitrary local files.
 */
export function isRendererFile(url, rendererRoot) {
  try {
    return new URL(url).href.toLowerCase().startsWith(rendererRoot.toLowerCase());
  } catch {
    return false;
  }
}
