function supabaseAdminHeaders(serviceKey) {
  const headers = {
    'Content-Type': 'application/json',
    apikey: serviceKey,
    Prefer: 'return=minimal',
  };
  if (!serviceKey.startsWith('sb_secret_')) {
    headers.Authorization = `Bearer ${serviceKey}`;
  }
  return headers;
}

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

    let savedToWebhook = false;
    const webhookUrl = String(process.env.LIVE_WEBHOOK_URL || '').trim();
    if (webhookUrl) {
      try {
        const whResp = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (whResp.ok) {
          savedToWebhook = true;
        } else {
          console.warn('[LIVE_LEAD_WEBHOOK_HTTP_ERR]', whResp.status, await whResp.text());
        }
      } catch (webhookErr) {
        console.warn('[LIVE_LEAD_WEBHOOK_WARN]', webhookErr?.message || webhookErr);
      }
    }

    let savedToSupabase = false;
    const supaUrl = String(process.env.SUPABASE_URL || '').trim().replace(/\/$/, '');
    const supaKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

    if (supaUrl && supaKey) {
      try {
        const supaResp = await fetch(`${supaUrl}/rest/v1/leads_live`, {
          method: 'POST',
          headers: supabaseAdminHeaders(supaKey),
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
        if (supaResp.ok) {
          savedToSupabase = true;
        } else {
          console.warn('[LIVE_LEAD_SUPABASE_HTTP_ERR]', supaResp.status, await supaResp.text());
        }
      } catch (supaErr) {
        console.warn('[LIVE_LEAD_SUPABASE_WARN]', supaErr?.message || supaErr);
      }
    }

    return res.status(200).json({ ok: true, leadId, timestamp, savedToSupabase, savedToWebhook });
  } catch (err) {
    console.error('[LIVE_LEAD_ERROR]', err);
    return res.status(500).json({ ok: false, error: 'Não foi possível concluir sua inscrição agora. Tente novamente.' });
  }
}
