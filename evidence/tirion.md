# Tirion CLI / sess_218cb7955fe4921c / 2026-12-17T14:56:14.904000+00:00

```javascript
import { runAgent } from "@future-agi/omega-core";

export async function analyse(provider, name, data) {
  const instructions = {
    name: name,
    model: provider.id,
    tools: []
  };

  const result = await runAgent({
    name: name,
    instructions: instructions,
    model: provider.id,
    tools: [],
    data: JSON.stringify(data),
    providers: [provider],
    maxOutputTokens: 100
  });

  return result.content;
}
```
