/**
 * Home dashboard card definitions, mirroring the product design: three large
 * capture modes and four smaller actions. Each card id matches a route so a
 * click navigates to that mode's page.
 */
import { Monitor, Webcam, Video, Mic, Crop, Camera, MoreHorizontal } from 'lucide-react';

export const HOME_CARDS = [
  { id: 'screen', title: 'Screen Only', subtitle: 'Record your screen', icon: Monitor, size: 'large' },
  { id: 'webcam', title: 'Webcam Only', subtitle: 'Record from camera', icon: Webcam, size: 'large' },
  { id: 'screen-webcam', title: 'Screen + Webcam', subtitle: 'Record with camera', icon: Video, size: 'large' },
  { id: 'audio', title: 'Audio Only', subtitle: 'Record audio', icon: Mic, size: 'small' },
  { id: 'region', title: 'Custom Region', subtitle: 'Select area to record', icon: Crop, size: 'small' },
  { id: 'screenshot', title: 'Screenshot', subtitle: 'Capture screen image', icon: Camera, size: 'small' },
  { id: 'more', title: 'More Options', subtitle: 'Advanced mode', icon: MoreHorizontal, size: 'small' },
];
