import { ChatCompletionsCompatibleProvider } from '@future-agi/omega-core';

export function localModel() {
  return new ChatCompletionsCompatibleProvider({
    id: 'local-qwen', model: 'qwen3', baseUrl: 'http://127.0.0.1:9932/v1',
    totalTimeoutMs: 240000
  });
}
