const OPENAI_TIMEOUT_MS = 15000;
const MAX_PROMPT_LENGTH = 200;
const MAX_ITEMS = 30;
const MAX_ITEM_LENGTH = 40;

const SYSTEM_PROMPT =
  'You generate items for a spinner wheel. Given the user\'s request, return ONLY a JSON array of 4 to 12 short strings (each under 25 characters), nothing else. No markdown, no explanation. Example: ["Pizza","Sushi","Tacos"]. The items must be appropriate for a general audience.';

// Model output → validated string[] (or null). Tolerates markdown fences and
// junk entries; never throws.
function parseItems(text) {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (_) {
    return null;
  }
  if (!Array.isArray(parsed)) return null;

  const items = parsed
    .filter((item) => typeof item === 'string' && item.trim())
    .map((item) => item.trim().slice(0, MAX_ITEM_LENGTH))
    .slice(0, MAX_ITEMS);

  return items.length >= 2 ? items : null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required.' });
  }
  if (prompt.length > MAX_PROMPT_LENGTH) {
    return res.status(400).json({ error: `Prompt must be ${MAX_PROMPT_LENGTH} characters or fewer.` });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Wheel generation is not configured on the server.' });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), OPENAI_TIMEOUT_MS);

  try {
    const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0.8,
        max_tokens: 300,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: prompt },
        ],
      }),
    });

    if (!openaiRes.ok) {
      const message = openaiRes.status === 429
        ? 'Too many requests right now. Please try again in a moment.'
        : 'The AI service returned an error. Please try again.';
      return res.status(500).json({ error: message });
    }

    const data = await openaiRes.json();
    const items = parseItems(data?.choices?.[0]?.message?.content ?? '');
    if (!items) {
      return res.status(500).json({ error: 'Could not generate wheel items. Try rephrasing your prompt.' });
    }

    return res.status(200).json({ items });
  } catch (err) {
    const message = err?.name === 'AbortError'
      ? 'The AI request timed out. Please try again.'
      : 'Failed to generate wheel items. Please try again.';
    return res.status(500).json({ error: message });
  } finally {
    clearTimeout(timeout);
  }
}
