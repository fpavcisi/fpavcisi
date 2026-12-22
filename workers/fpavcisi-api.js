/**
 * fpavcisi.com — Kendi Sunucusuz Altyapımız (Cloudflare Worker)
 * Aracı form firması olmadan doğrudan kendi altyapınızda çalışır.
 *
 * Özellikler:
 * 1) POST /contact    -> İletişim formu mesajlarını doğrular ve doğrudan kendi Telegram/E-posta hattınıza iletir
 * 2) POST /admin-sync -> Admin panelinden XML ve Affiliate kayıtlarını otomatik GitHub'a işler
 *
 * Cloudflare Worker Ortam Değişkenleri (Secrets):
 * - ADMIN_PIN          : erhan5454
 * - GITHUB_TOKEN       : fpavcisi/fpavcisi reposu için token (admin-sync için)
 * - TELEGRAM_BOT_TOKEN : @fpavcisi_bot token (anlık iletişim bildirimi için)
 * - OWNER_CHAT_ID      : Kendi kişisel Telegram chat ID'niz (iletişim mesajlarının düşeceği özel sohbet)
 */

const ALLOWED_ORIGIN = 'https://fpavcisi.com';
const REPO = 'fpavcisi/fpavcisi';

function corsHeaders(origin) {
  const allow =
    origin === ALLOWED_ORIGIN || origin?.startsWith('http://localhost')
      ? origin
      : ALLOWED_ORIGIN;
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function handleContact(request, env, origin) {
  const body = await request.json().catch(() => null);
  if (!body) {
    return new Response(JSON.stringify({ error: 'Geçersiz istek.' }), {
      status: 400,
      headers: corsHeaders(origin),
    });
  }

  // Bot tuzağı (honeypot)
  if (body._gotcha) {
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: corsHeaders(origin),
    });
  }

  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim();
  const subject = String(body.subject || 'Genel').trim();
  const message = String(body.message || '').trim();

  if (name.length < 2 || !email.includes('@') || message.length < 10) {
    return new Response(
      JSON.stringify({ error: 'Lütfen ad, geçerli e-posta ve en az 10 karakterlik mesaj girin.' }),
      { status: 400, headers: corsHeaders(origin) }
    );
  }

  let delivered = false;

  // 1) Doğrudan kendi Google Apps Script hattımızla fpavcisicom@gmail.com gelen kutusuna mail at
  if (env.GMAIL_SCRIPT_URL) {
    const mailRes = await fetch(env.GMAIL_SCRIPT_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, subject, message }),
    });
    if (mailRes.ok) delivered = true;
  }

  // 2) İsteğe bağlı: Doğrudan kendi Telegram botumuzla size özel mesaj olarak da ilet
  if (env.TELEGRAM_BOT_TOKEN && env.OWNER_CHAT_ID) {
    const tgText = [
      `📩 <b>fpavcisi.com Yeni İletişim Mesajı</b>`,
      ``,
      `👤 <b>Gönderen:</b> ${escapeHtml(name)}`,
      `📧 <b>E-Posta:</b> ${escapeHtml(email)}`,
      `📌 <b>Konu:</b> ${escapeHtml(subject)}`,
      ``,
      `💬 <b>Mesaj:</b>`,
      escapeHtml(message),
    ].join('\n');

    const tgRes = await fetch(
      `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: env.OWNER_CHAT_ID,
          text: tgText,
          parse_mode: 'HTML',
        }),
      }
    );
    if (tgRes.ok) delivered = true;
  }

  // 2) Cloudflare Email Routing (env.CONTACT_EMAIL binding tanımlıysa doğrudan fpavcisicom@gmail.com'a mail at)
  if (env.CONTACT_EMAIL && typeof env.CONTACT_EMAIL.send === 'function') {
    const rawMime = [
      `From: "fpavcisi.com İletişim" <iletisim@fpavcisi.com>`,
      `To: fpavcisicom@gmail.com`,
      `Reply-To: ${email}`,
      `Subject: =?UTF-8?B?${btoa(unescape(encodeURIComponent(`[fpavcisi.com] ${subject} - ${name}`)))}?=`,
      `Content-Type: text/plain; charset=UTF-8`,
      ``,
      `Ad Soyad: ${name}`,
      `E-Posta: ${email}`,
      `Konu: ${subject}`,
      ``,
      `Mesaj:`,
      message,
    ].join('\r\n');

    await env.CONTACT_EMAIL.send({
      from: 'iletisim@fpavcisi.com',
      to: 'fpavcisicom@gmail.com',
      raw: rawMime,
    });
    delivered = true;
  }

  if (!delivered) {
    return new Response(
      JSON.stringify({ error: 'Sunucu bildirim kanalı henüz yapılandırılmamış.' }),
      { status: 500, headers: corsHeaders(origin) }
    );
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: corsHeaders(origin),
  });
}

async function handleAdminSync(request, env, origin) {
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
    'User-Agent': 'fpavcisi-api-worker',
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
    await fetch(
      `https://api.github.com/repos/${REPO}/actions/workflows/update-prices.yml/dispatches`,
      {
        method: 'POST',
        headers: ghHeaders,
        body: JSON.stringify({ ref: 'main' }),
      }
    );
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: corsHeaders(origin),
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const url = new URL(request.url);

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
      if (url.pathname === '/contact') {
        return await handleContact(request, env, origin);
      }
      if (url.pathname === '/admin-sync') {
        return await handleAdminSync(request, env, origin);
      }
      return new Response(JSON.stringify({ error: 'Not found' }), {
        status: 404,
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
