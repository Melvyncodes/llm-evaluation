import { parseArgs } from 'node:util';

export const MODEL_URL = 'http://127.0.0.1:11434/api/chat';

export function args(options) {
  return parseArgs({ options, allowPositionals: true, strict: true });
}

export function modelName(value) {
  if (typeof value !== 'string' || !/^[\w./:-]{1,160}$/.test(value)) throw new Error('Supply an installed model tag with --model.');
  return value;
}

export async function localChat(model, messages, fetcher = fetch) {
  const response = await fetcher(MODEL_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    redirect: 'error',
    body: JSON.stringify({ model: modelName(model), messages, stream: false, format: 'json',
      options: { temperature: 0, seed: 23, num_predict: 256 } }),
    signal: AbortSignal.timeout(120_000)
  });
  if (!response.ok) throw new Error('Local model HTTP ' + response.status + '. Verify the model is installed.');
  const data = await response.json();
  if (data.done !== true || (data.done_reason && data.done_reason !== 'stop') ||
      typeof data.message?.content !== 'string' || !data.message.content.trim() || data.message.content.length > 8192) {
    throw new Error('The local model did not return a complete response.');
  }
  return data.message.content;
}

