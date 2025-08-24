import { NextRequest, NextResponse } from 'next/server';

// In-memory rate limiting maps (reset on redeploy): per-IP timestamps
const ipHits: Record<string, number[]> = {};
// Global cap to avoid memory bloat
const MAX_TRACKED_IPS = 500;

// Sliding window config
const WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const MAX_REQUESTS_WINDOW = 5;    // 5 messages / window
const MIN_INTERVAL_MS = 8000;     // at least 8s between messages per IP

function extractIp(req: NextRequest) {
  const hdr = req.headers.get('x-forwarded-for');
  if (hdr) return hdr.split(',')[0].trim();
  // next.js edge/runtime may expose ip in request.ip in future; fallback:
  return 'unknown';
}

function rateLimit(ip: string) {
  const now = Date.now();
  if (!ipHits[ip]) ipHits[ip] = [];
  // prune old
  ipHits[ip] = ipHits[ip].filter(ts => now - ts < WINDOW_MS);
  const hits = ipHits[ip];
  const last = hits[hits.length - 1];
  if (hits.length >= MAX_REQUESTS_WINDOW) {
    return { allowed: false, reason: 'Too many messages, try later.' };
  }
  if (last && now - last < MIN_INTERVAL_MS) {
    return { allowed: false, reason: 'Please wait a few seconds before sending again.' };
  }
  hits.push(now);
  // memory safety: trim map if huge
  const keys = Object.keys(ipHits);
  if (keys.length > MAX_TRACKED_IPS) {
    for (const k of keys.slice(0, Math.floor(keys.length / 3))) delete ipHits[k];
  }
  return { allowed: true };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, subject, message, captchaAnswer, captchaExpected } = body || {};
    if (!name || !email || !message || typeof captchaAnswer === 'undefined' || typeof captchaExpected === 'undefined') {
      return NextResponse.json({ ok: false, error: 'Missing required fields' }, { status: 400 });
    }
    // Basic email pattern
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return NextResponse.json({ ok: false, error: 'Invalid email' }, { status: 400 });
    }

    // Captcha check (simple arithmetic match)
    if (Number(captchaAnswer) !== Number(captchaExpected)) {
      return NextResponse.json({ ok: false, error: 'Captcha incorrect' }, { status: 400 });
    }

    const ip = extractIp(req);
    const limit = rateLimit(ip);
    if (!limit.allowed) {
      return NextResponse.json({ ok: false, error: limit.reason }, { status: 429 });
    }

    // Placeholder: integrate with email provider or queue
    console.log('CONTACT_FORM_SUBMISSION', { ip, name, email, subject, message });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 });
  }
}
