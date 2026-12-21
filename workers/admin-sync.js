/**
 * fpavcisi.com — Ücretsiz Cloudflare Worker Admin Senkronizasyon Köprüsü
 *
 * Cloudflare Worker Secrets (Sunucu tarafında güvenli, tarayıcıda görünmez):
 * - ADMIN_PIN     : erhan5454
 * - GITHUB_TOKEN  : fpavcisi reposu için Contents (Read/Write) + Actions (Read/Write) yetkili token
 */

const ALLOWED_ORIGIN = 'https://fpavcisi.com';
const REPO = 'fpavcisi/fpavcisi';

function corsHeaders(origin) {
  const allow = origin === ALLOWED_ORIGIN || origin?.startsWith('http://localhost') ? origin : ALLOWED_ORIGIN;
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: corsHeaders(origin),
      });
    }

    try {
      const { pin, type, data } = await request.json();
      if (!env.ADMIN_PIN || pin !== env.ADMIN_PIN) {
        return new Response(JSON.stringify({ error: 'Yetkisiz erişim' }), {
          status: 401,
          headers: corsHeaders(origin),
        });
      }

      const filePath = type === 'xml' ? 'src/data/xml-feeds.json' : 'src/data/affiliate-links.json';
      const ghHeaders = {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'fpavcisi-admin-worker',
        'Content-Type': 'application/json',
      };

      const getRes = await fetch(`https://api.github.com/repos/${REPO}/contents/${filePath}`, {
        headers: ghHeaders,
      });
      const existing = getRes.ok ? await getRes.json() : null;

      const jsonText = JSON.stringify(data, null, 2) + '\n';
      const bytes = new TextEncoder().encode(jsonText);
      let binary = '';
      for (const b of bytes) binary += String.fromCharCode(b);

      const putRes = await fetch(`https://api.github.com/repos/${REPO}/contents/${filePath}`, {
        method: 'PUT',
        headers: ghHeaders,
        body: JSON.stringify({
          message: `chore(${type}): auto-sync from fpavcisi admin panel`,
          content: btoa(binary),
          ...(existing?.sha ? { sha: existing.sha } : {}),
        }),
      });

      if (!putRes.ok) {
        const err = await putRes.text();
        return new Response(JSON.stringify({ error: err }), {
          status: 500,
          headers: corsHeaders(origin),
        });
      }

      if (type === 'xml') {
        await fetch(`https://api.github.com/repos/${REPO}/actions/workflows/update-prices.yml/dispatches`, {
          method: 'POST',
          headers: ghHeaders,
          body: JSON.stringify({ ref: 'main' }),
        });
      }

      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: corsHeaders(origin),
      });
    } catch (e) {
      return new Response(JSON.stringify({ error: e.message }), {
        status: 500,
        headers: corsHeaders(origin),
      });
    }
  },
};
