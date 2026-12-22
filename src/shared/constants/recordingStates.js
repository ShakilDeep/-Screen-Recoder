/**
 * Recording session state machine definition shared by main and renderer. Lists
 * the explicit states (spec §6.1) and the allowed transition table, and exposes
 * pure helpers to test and apply a transition so invalid commands are rejected.
 */
export const STATES = Object.freeze({
  IDLE: 'idle',
  PREPARING: 'preparing',
  COUNTDOWN: 'countdown',
  RECORDING: 'recording',
  PAUSED: 'paused',
  STOPPING: 'stopping',
  FINALIZING: 'finalizing',
  COMPLETED: 'completed',
  FAILED: 'failed',
  RECOVERABLE: 'recoverable',
});

const TRANSITIONS = Object.freeze({
  idle: ['preparing'],
  preparing: ['countdown', 'recording', 'failed'],
  countdown: ['recording', 'failed', 'idle'],
  recording: ['paused', 'stopping', 'failed', 'recoverable'],
  paused: ['recording', 'stopping', 'failed', 'recoverable'],
  stopping: ['finalizing', 'failed'],
  finalizing: ['completed', 'failed', 'recoverable'],
  completed: ['idle'],
  failed: ['idle'],
  recoverable: ['finalizing', 'idle', 'failed'],
});

export function canTransition(from, to) {
  return Boolean(TRANSITIONS[from]?.includes(to));
}

export function allowedFrom(from) {
  return TRANSITIONS[from] ?? [];
}

export function isTerminal(state) {
  return state === STATES.COMPLETED || state === STATES.FAILED;
}
