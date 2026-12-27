import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const ALLOWED_NEURAL_VOICES = new Set([
  'es-CO-SalomeNeural',
  'es-CO-GonzaloNeural',
  'es-MX-DaliaNeural',
  'es-MX-JorgeNeural',
  'es-ES-ElviraNeural',
  'es-ES-AlvaroNeural',
  'es-AR-ElenaNeural',
  'es-US-PalomaNeural',
]);

const DEFAULT_NEURAL_VOICE = 'es-CO-SalomeNeural';
const DEFAULT_ELEVENLABS_VOICE = 'EXAVITQu4vr4xnSDxMaL'; // Sarah (warm multilingual)

function clampRatePercent(rateRaw) {
  const num = Number(rateRaw);
  if (!Number.isFinite(num)) return '-8%';
  // Convert multiplier (e.g. 0.90) to SSML percentage (-10%)
  const pct = Math.max(-35, Math.min(25, Math.round((num - 1) * 100)));
  return `${pct >= 0 ? '+' : ''}${pct}%`;
}

function clampPitchHz(pitchRaw) {
  const num = Number(pitchRaw);
  if (!Number.isFinite(num)) return '+0Hz';
  const hz = Math.max(-25, Math.min(25, Math.round((num - 1) * 100)));
  return `${hz >= 0 ? '+' : ''}${hz}Hz`;
}

async function synthesizeEdgeNeural({ text, voice, rate, pitch }) {
  const safeVoice = ALLOWED_NEURAL_VOICES.has(voice) ? voice : DEFAULT_NEURAL_VOICE;
  const tts = new MsEdgeTTS({
    connectionTimeoutMs: 10000,
    synthesisTimeoutMs: 25000,
  });

  try {
    await tts.setMetadata(safeVoice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(text, {
      rate: clampRatePercent(rate),
      pitch: clampPitchHz(pitch),
    });

    const chunks = [];
    await new Promise((resolve, reject) => {
      audioStream.on('data', (chunk) => chunks.push(chunk));
      audioStream.on('end', resolve);
      audioStream.on('error', reject);
    });

    return Buffer.concat(chunks);
  } finally {
    try {
      tts.close();
    } catch {
      // ignore close errors
    }
  }
}

async function synthesizeElevenLabs({ text, voice, model, apiKey }) {
  if (!apiKey) {
    const err = new Error('Falta la API Key de ElevenLabs');
    err.statusCode = 401;
    throw err;
  }

  const safeVoiceId = /^[a-zA-Z0-9_-]{8,64}$/.test(voice || '')
    ? voice
    : DEFAULT_ELEVENLABS_VOICE;
  const safeModel =
    model === 'eleven_multilingual_v2' ? 'eleven_multilingual_v2' : 'eleven_flash_v2_5';

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(safeVoiceId)}`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify({
        text,
        model_id: safeModel,
        voice_settings: {
          stability: 0.62,
          similarity_boost: 0.78,
          style: 0.14,
          use_speaker_boost: true,
        },
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    const err = new Error(
      response.status === 401
        ? 'API Key de ElevenLabs inválida o expirada'
        : `Error de ElevenLabs (${response.status}): ${errText.slice(0, 140)}`
    );
    err.statusCode = response.status;
    throw err;
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-elevenlabs-key');
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'GET' && req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  try {
    let params = {};
    if (req.method === 'GET') {
      const url = new URL(req.url || '/', 'http://localhost');
      params = {
        provider: url.searchParams.get('provider') || 'neural',
        text: url.searchParams.get('text') || '',
        voice: url.searchParams.get('voice') || '',
        rate: url.searchParams.get('rate') || '0.92',
        pitch: url.searchParams.get('pitch') || '0.98',
        model: url.searchParams.get('model') || 'eleven_flash_v2_5',
      };
    } else {
      const body =
        typeof req.body === 'string'
          ? JSON.parse(req.body || '{}')
          : req.body && typeof req.body === 'object'
            ? req.body
            : {};
      params = {
        provider: body.provider || 'neural',
        text: body.text || '',
        voice: body.voice || '',
        rate: body.rate ?? 0.92,
        pitch: body.pitch ?? 0.98,
        model: body.model || 'eleven_flash_v2_5',
      };
    }

    const cleanText = String(params.text || '').trim();
    if (!cleanText || cleanText.length > 1600) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Texto inválido o demasiado largo (máx. 1600 caracteres).' }));
      return;
    }

    let mp3Buffer;
    const isElevenLabs = params.provider === 'elevenlabs';

    if (isElevenLabs) {
      const headerKey = req.headers?.['x-elevenlabs-key'];
      const apiKey =
        (typeof headerKey === 'string' && headerKey.trim()) ||
        process.env.ELEVENLABS_API_KEY ||
        '';
      mp3Buffer = await synthesizeElevenLabs({
        text: cleanText,
        voice: params.voice,
        model: params.model,
        apiKey,
      });
    } else {
      mp3Buffer = await synthesizeEdgeNeural({
        text: cleanText,
        voice: params.voice,
        rate: params.rate,
        pitch: params.pitch,
      });
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', String(mp3Buffer.length));
    // Cache free neural prayers aggressively on Vercel Edge CDN (Ave María is reused 53x!)
    if (!isElevenLabs && req.method === 'GET') {
      res.setHeader(
        'Cache-Control',
        'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=86400'
      );
    } else {
      res.setHeader('Cache-Control', 'private, max-age=3600');
    }
    res.end(mp3Buffer);
  } catch (error) {
    const status = error?.statusCode || 500;
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        error: error?.message || 'Error al sintetizar voz',
      })
    );
  }
}
