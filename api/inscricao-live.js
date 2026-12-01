export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Método não permitido' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const nome = String(body.nome || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const whatsapp = String(body.whatsapp || '').trim();
    const whatsappDigits = whatsapp.replace(/\D/g, '');
    const source = String(body.source || 'direitodopatrimonio.com.br/live').trim();
    const utm = body.utm && typeof body.utm === 'object' ? body.utm : {};

    if (nome.length < 2) {
      return res.status(400).json({ ok: false, error: 'Informe seu nome completo.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ ok: false, error: 'Informe um e-mail válido.' });
    }

    if (whatsappDigits.length < 10 || whatsappDigits.length > 13) {
      return res.status(400).json({ ok: false, error: 'Informe um WhatsApp com DDD válido.' });
    }

    const leadId = `live_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const timestamp = new Date().toISOString();

    const payload = {
      leadId,
      nome,
      email,
      whatsapp,
      whatsappDigits,
      source,
      utm,
      timestamp,
    };

    console.log('[LIVE_LEAD]', JSON.stringify(payload));

    if (process.env.LIVE_WEBHOOK_URL) {
      try {
        await fetch(process.env.LIVE_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } catch (webhookErr) {
        console.warn('[LIVE_LEAD_WEBHOOK_WARN]', webhookErr?.message || webhookErr);
      }
    }

    if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      try {
        await fetch(`${process.env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/leads_live`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
            Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
            Prefer: 'return=minimal',
          },
          body: JSON.stringify({
            lead_id: leadId,
            nome,
            email,
            whatsapp: whatsappDigits,
            source,
            utm,
            created_at: timestamp,
          }),
        });
      } catch (supaErr) {
        console.warn('[LIVE_LEAD_SUPABASE_WARN]', supaErr?.message || supaErr);
      }
    }

    return res.status(200).json({ ok: true, leadId, timestamp });
  } catch (err) {
    console.error('[LIVE_LEAD_ERROR]', err);
    return res.status(500).json({ ok: false, error: 'Não foi possível concluir sua inscrição agora. Tente novamente.' });
  }
}
