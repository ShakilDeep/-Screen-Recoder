/**
 * Schema validation helper for the IPC boundary. Wraps zod safeParse and raises
 * a structured IpcValidationError carrying the channel and the offending issues,
 * so invalid requests or responses fail loudly instead of reaching a handler.
 */
export class IpcValidationError extends Error {
  constructor(channel, issues) {
    super(`Invalid IPC payload for "${channel}"`);
    this.name = 'IpcValidationError';
    this.channel = channel;
    this.issues = issues;
  }
}

export function parseOrThrow(channel, schema, payload) {
  const result = schema.safeParse(payload);
  if (!result.success) {
    throw new IpcValidationError(channel, result.error.issues);
  }
  return result.data;
}
