/**
 * Page-facing view of the live recording: the controller's actions plus the
 * countdown value. Holds no recording state of its own.
 */
import { useRecordingStore } from '../../store/recordingStore.js';
import { startRecording } from './recorderStart.js';
import { stopRecording, togglePause, toggleMic, toggleCamera } from './recorderController.js';

export function useRecorder() {
  const countdown = useRecordingStore((s) => s.countdown);
  return { start: startRecording, stop: stopRecording, togglePause, toggleMic, toggleCamera, countdown };
}
