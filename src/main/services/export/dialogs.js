/**
 * Native file dialogs and source probing for the Tools export flow. Picks one
 * or more source media files, picks a destination path with the chosen
 * extension, and returns lightweight probe info (duration, dimensions, audio
 * presence) so the UI can offer sensible defaults such as the trim end time.
 */
import { dialog, BrowserWindow } from 'electron';
import { probeFile } from '../ffmpeg/ffprobe.js';

const MEDIA_EXTS = ['mp4', 'mkv', 'webm', 'mov', 'avi', 'm4a', 'mp3', 'wav', 'aac'];

export async function pickSources(multi) {
  const result = await dialog.showOpenDialog(BrowserWindow.getFocusedWindow(), {
    properties: multi ? ['openFile', 'multiSelections'] : ['openFile'],
    filters: [{ name: 'Media files', extensions: MEDIA_EXTS }],
  });
  return { canceled: result.canceled, paths: result.filePaths ?? [] };
}

export async function pickDestination(defaultPath, extension) {
  const result = await dialog.showSaveDialog(BrowserWindow.getFocusedWindow(), {
    defaultPath,
    filters: [{ name: extension.toUpperCase(), extensions: [extension] }],
  });
  return { canceled: result.canceled, path: result.filePath ?? '' };
}

export async function probeSource(path) {
  const meta = await probeFile(path);
  return {
    durationMs: meta.durationMs ?? 0,
    width: meta.width ?? 0,
    height: meta.height ?? 0,
    hasAudio: Boolean(meta.hasAudio),
    hasVideo: Boolean(meta.hasVideo),
  };
}
