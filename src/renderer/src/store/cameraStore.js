/**
 * Camera-source UI store. Holds the real camera list fetched from the main
 * process, the selected camera, its resolution and frame-rate request, and the
 * picture-in-picture overlay position and size. Selection defaults to the first
 * real camera; it never invents a device the backend did not return.
 */
import { create } from 'zustand';

export const CAMERA_RESOLUTIONS = Object.freeze([
  { id: '640x480', width: 640, height: 480, label: '480p' },
  { id: '1280x720', width: 1280, height: 720, label: '720p' },
  { id: '1920x1080', width: 1920, height: 1080, label: '1080p' },
]);

export const CAMERA_FRAME_RATES = Object.freeze([15, 24, 30, 60]);

function pickCamera(list, current) {
  if (current && list.some((d) => d.deviceId === current)) return current;
  return list[0]?.deviceId ?? null;
}

const RES_BY_HEIGHT = { 480: '640x480', 720: '1280x720', 1080: '1920x1080' };

function defaultsFrom(settings) {
  if (!settings) return {};
  const out = {};
  const resId = RES_BY_HEIGHT[Number(settings.cameraResolution)];
  if (resId) out.resolutionId = resId;
  if (settings.cameraFrameRate) out.frameRate = Number(settings.cameraFrameRate) || 30;
  if (settings.overlayPosition) out.overlayPosition = settings.overlayPosition;
  if (settings.overlaySize) out.overlaySizePct = (Number(settings.overlaySize) || 25) / 100;
  return out;
}

export const useCameraStore = create((set, get) => ({
  cameras: [],
  selectedCameraId: null,
  resolutionId: '1280x720',
  frameRate: 30,
  overlayPosition: 'bottom-right',
  overlaySizePct: 0.25,
  loading: false,
  error: null,
  selectCamera: (selectedCameraId) => set({ selectedCameraId }),
  setResolution: (resolutionId) => set({ resolutionId }),
  setFrameRate: (frameRate) => set({ frameRate }),
  setOverlayPosition: (overlayPosition) => set({ overlayPosition }),
  setOverlaySizePct: (overlaySizePct) => set({ overlaySizePct }),
  cameraOptions: () => {
    const s = get();
    const res = CAMERA_RESOLUTIONS.find((r) => r.id === s.resolutionId) ?? CAMERA_RESOLUTIONS[1];
    return {
      deviceId: s.selectedCameraId || undefined,
      width: res.width,
      height: res.height,
      frameRate: s.frameRate,
    };
  },
  overlayOptions: () => ({ position: get().overlayPosition, sizePct: get().overlaySizePct }),
  load: async () => {
    set({ loading: true, error: null });
    try {
      const [{ cameras }, settings] = await Promise.all([
        window.shakil.camera.listDevices(),
        window.shakil.settings.getAll().catch(() => null),
      ]);
      const defaults = defaultsFrom(settings);
      const preferred = settings?.cameraDevice || null;
      set((s) => ({
        cameras,
        loading: false,
        ...defaults,
        selectedCameraId: pickCamera(cameras, s.selectedCameraId || preferred),
      }));
    } catch {
      set({ loading: false, error: 'Could not list cameras.' });
    }
  },
}));
