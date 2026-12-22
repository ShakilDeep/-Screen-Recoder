/**
 * Registers every IPC handler on ipcMain with request/response validation. Each
 * channel is bound once; inbound payloads are validated against the contract
 * before the handler runs, and handler output is validated before it is
 * returned, guaranteeing a strict, versioned contract in both directions.
 */
import { ipcMain } from 'electron';
import { IPC_CONTRACTS } from '../../shared/schemas/ipcContracts.js';
import { IPC_HANDLERS } from './handlers.js';
import { parseOrThrow } from './validate.js';

export function registerIpcHandlers() {
  for (const [channel, handler] of Object.entries(IPC_HANDLERS)) {
    const contract = IPC_CONTRACTS[channel];
    if (!contract) {
      throw new Error(`Missing IPC contract for channel "${channel}"`);
    }
    ipcMain.handle(channel, (_event, payload) => invoke(channel, contract, handler, payload));
  }
}

async function invoke(channel, contract, handler, payload) {
  const request = parseOrThrow(channel, contract.request, payload);
  const response = await handler(request);
  return parseOrThrow(channel, contract.response, response);
}
