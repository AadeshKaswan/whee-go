import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Simple per-instance sliding window rate limiter
const rateMap = new Map<string, number[]>();
const RATE_LIMIT = 15;
const WINDOW_MS = 60_000;

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const timestamps = (rateMap.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT) return true;
  timestamps.push(now);
  rateMap.set(key, timestamps);
  return false;
}

const SYSTEM_PROMPT = `You are Whee-Go Assistant (Drift), the helpful guide for Whee-Go — the JECRC University Student & Faculty Ride Connect Platform.
Rules:
- Explain how to post rides, discover routes, complete mandatory ID verification, manage interests/withdrawals, use private post-acceptance messaging, and report issues.
- Clarify that Whee-Go is NOT a taxi booking app, does not assign drivers, calculate fares, or track live GPS.
- Never claim to execute admin actions or expose private user data.
- Keep replies concise, warm, and accurate.`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: 'Invalid session' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (isRateLimited(userData.user.id)) {
      return new Response(
        JSON.stringify({ error: 'Rate limit exceeded. Please wait a minute before asking again.' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { message } = (await req.json()) as { message?: string };
    if (!message || message.trim().length === 0 || message.length > 800) {
      return new Response(JSON.stringify({ error: 'Please provide a valid question under 800 characters.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const geminiKey = Deno.env.get('GEMINI_API_KEY');
    if (!geminiKey) {
      return new Response(
        JSON.stringify({
          mode: 'faq-fallback',
          reply:
            'AI credentials are not configured on the server; please use the built-in FAQ guide in Whee-Go Assistant.',
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const aiResp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            { role: 'user', parts: [{ text: `${SYSTEM_PROMPT}\n\nUser question: ${message}` }] },
          ],
        }),
      }
    );

    if (!aiResp.ok) {
      return new Response(JSON.stringify({ mode: 'faq-fallback', error: 'AI provider unavailable' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const payload = await aiResp.json();
    const reply =
      payload?.candidates?.[0]?.content?.parts?.[0]?.text ??
      'I could not generate a response right now. Try one of the quick FAQ topics below.';

    return new Response(JSON.stringify({ mode: 'ai', reply }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
