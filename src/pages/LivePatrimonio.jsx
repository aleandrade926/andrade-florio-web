import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Lock,
  MessageCircle,
  Radio,
  Scale,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';

const YoutubeIcon = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill={color} />
  </svg>
);

function getNextThursdayCalendarUrl() {
  const now = new Date();
  const brtNow = new Date(now.getTime() - 3 * 60 * 60 * 1000);
  const day = brtNow.getUTCDay();
  const hour = brtNow.getUTCHours();
  let daysUntilThu = (4 - day + 7) % 7;
  if (daysUntilThu === 0 && hour >= 20) {
    daysUntilThu = 7;
  }
  const thuBrt = new Date(
    Date.UTC(brtNow.getUTCFullYear(), brtNow.getUTCMonth(), brtNow.getUTCDate() + daysUntilThu, 20, 0, 0)
  );
  const startUtc = new Date(thuBrt.getTime() + 3 * 60 * 60 * 1000);
  const endUtc = new Date(startUtc.getTime() + 60 * 60 * 1000);
  const fmt = (d) =>
    `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}T${String(d.getUTCHours()).padStart(2, '0')}0000Z`;
  return (
    'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    '&text=' +
    encodeURIComponent('Live Gratuita — Direito do Patrimônio') +
    `&dates=${fmt(startUtc)}/${fmt(endUtc)}` +
    '&details=' +
    encodeURIComponent(
      'Aula direta sobre blindagem patrimonial e eficiência tributária dentro da lei. Canal: https://www.youtube.com/channel/UC2ZGH-ffEY8isd5uB7I5FLA'
    ) +
    '&location=' +
    encodeURIComponent('Ao vivo no YouTube — Direito do Patrimônio')
  );
}

const LIVE_CONFIG = {
  brandName: 'DIREITO DO PATRIMÔNIO',
  dateLabel: 'Quinta-feira, às 20h (horário de Brasília)',
  shortScheduleLabel: 'Quinta-feira, às 20h',
  locationLabel: 'Ao vivo no YouTube',
  youtubeChannelUrl: 'https://www.youtube.com/channel/UC2ZGH-ffEY8isd5uB7I5FLA',
  whatsappNumber: '5511978671067',
  storageKey: 'dp_live_inscricao_evergreen',
};

const LEARNING_TOPICS = [
  {
    icon: ShieldCheck,
    title: 'Organização de patrimônio e negócio',
    description: 'O que considerar ao organizar patrimônio e negócio;',
  },
  {
    icon: Scale,
    title: 'Eficiência tributária dentro da lei',
    description: 'Como avaliar alternativas de eficiência tributária dentro da lei;',
  },
  {
    icon: CheckCircle2,
    title: 'Prevenção de decisões precipitadas',
    description: 'Quais cuidados ajudam a evitar decisões tomadas sem análise adequada;',
  },
  {
    icon: BookOpen,
    title: 'Caminho de aprofundamento',
    description: 'Como aprofundar o tema em um método estruturado.',
  },
];

function formatBrazilPhone(raw) {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function extractUtmParams() {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  const utm = {};
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
    const val = params.get(key);
    if (val) utm[key] = val;
  }
  return utm;
}

const pageStyles = `
  .dp-live-page {
    min-height: 100vh;
    background:
      radial-gradient(circle at 18% 0%, rgba(212, 175, 55, 0.11) 0%, transparent 45%),
      radial-gradient(circle at 85% 20%, rgba(212, 175, 55, 0.06) 0%, transparent 40%),
      #121212;
    color: #F5F5F7;
    font-family: var(--font-body, 'Inter', sans-serif);
    display: flex;
    flex-direction: column;
  }

  .dp-wrap {
    width: 100%;
    max-width: 1140px;
    margin: 0 auto;
    padding-left: 20px;
    padding-right: 20px;
  }

  .dp-header {
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    background: rgba(18, 18, 18, 0.9);
    backdrop-filter: blur(10px);
    position: sticky;
    top: 0;
    z-index: 40;
  }

  .dp-header-inner {
    height: 68px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .dp-brand {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .dp-brand-mark {
    width: 34px;
    height: 34px;
    border: 1px solid rgba(212, 175, 55, 0.65);
    background: linear-gradient(145deg, #1E1E22 0%, #111114 100%);
    display: grid;
    place-items: center;
    border-radius: 6px;
    flex-shrink: 0;
  }

  .dp-brand-name {
    font-family: var(--font-heading, 'Playfair Display', serif);
    font-size: 0.95rem;
    font-weight: 600;
    letter-spacing: 0.14em;
    color: #F5F5F7;
  }

  .dp-live-pill {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 6px 12px;
    border-radius: 999px;
    border: 1px solid rgba(212, 175, 55, 0.4);
    background: rgba(212, 175, 55, 0.08);
    color: #D4AF37;
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    white-space: nowrap;
  }

  .dp-hero {
    padding: 48px 0 56px;
  }

  .dp-hero-grid {
    display: grid;
    grid-template-columns: 1.15fr 0.85fr;
    gap: 44px;
    align-items: start;
  }

  .dp-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: #D4AF37;
    font-size: 0.78rem;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    margin-bottom: 18px;
  }

  .dp-h1 {
    font-family: var(--font-heading, 'Playfair Display', serif);
    font-size: clamp(2rem, 3.6vw, 3.05rem);
    font-weight: 600;
    line-height: 1.15;
    color: #FFFFFF;
    margin-bottom: 20px;
  }

  .dp-subheadline {
    font-size: 1.125rem;
    line-height: 1.6;
    color: #E5E7EB;
    font-weight: 500;
    margin-bottom: 14px;
  }

  .dp-body-copy {
    font-size: 1rem;
    line-height: 1.65;
    color: #A1A1AA;
    margin-bottom: 26px;
  }

  .dp-meta-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 24px;
  }

  .dp-meta-pill {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 11px 16px;
    background: #1A1A1D;
    border: 1px solid rgba(212, 175, 55, 0.28);
    border-radius: 8px;
    font-size: 0.92rem;
    color: #F5F5F7;
    font-weight: 500;
  }

  .dp-mobile-anchor {
    display: none;
    width: 100%;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 14px 18px;
    border-radius: 8px;
    background: rgba(212, 175, 55, 0.14);
    border: 1px solid #D4AF37;
    color: #D4AF37;
    font-weight: 600;
    font-size: 0.95rem;
    text-decoration: none;
    margin-bottom: 8px;
  }

  .dp-card {
    background: #1A1A1D;
    border: 1px solid rgba(212, 175, 55, 0.34);
    border-radius: 12px;
    padding: 32px 28px;
    box-shadow: 0 24px 48px rgba(0, 0, 0, 0.45);
  }

  .dp-card-title {
    font-family: var(--font-heading, 'Playfair Display', serif);
    font-size: 1.65rem;
    font-weight: 600;
    color: #FFFFFF;
    margin-bottom: 8px;
  }

  .dp-card-sub {
    font-size: 0.94rem;
    line-height: 1.5;
    color: #A1A1AA;
    margin-bottom: 22px;
  }

  .dp-field {
    margin-bottom: 16px;
  }

  .dp-label {
    display: block;
    font-size: 0.84rem;
    font-weight: 500;
    color: #D4D4D8;
    margin-bottom: 6px;
  }

  .dp-input {
    width: 100%;
    background: #111114;
    border: 1px solid #2E2E34;
    border-radius: 8px;
    padding: 13px 14px;
    color: #FFFFFF;
    font-size: 0.98rem;
    font-family: inherit;
    outline: none;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
  }

  .dp-input:focus {
    border-color: #D4AF37;
    box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.14);
  }

  .dp-error {
    background: rgba(239, 68, 68, 0.12);
    border: 1px solid rgba(239, 68, 68, 0.4);
    color: #FCA5A5;
    font-size: 0.88rem;
    padding: 10px 12px;
    border-radius: 8px;
    margin-bottom: 14px;
  }

  .dp-btn-primary {
    width: 100%;
    border: none;
    border-radius: 8px;
    background: #D4AF37;
    color: #111114;
    font-weight: 700;
    font-size: 1rem;
    padding: 15px 20px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: background-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
    text-decoration: none;
  }

  .dp-btn-primary:hover:not(:disabled) {
    background: #C39D28;
    transform: translateY(-1px);
    box-shadow: 0 10px 24px rgba(212, 175, 55, 0.22);
  }

  .dp-btn-primary:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }

  .dp-btn-whatsapp {
    width: 100%;
    border: none;
    border-radius: 8px;
    background: #25D366;
    color: #0B141A;
    font-weight: 700;
    font-size: 0.98rem;
    padding: 15px 18px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    text-decoration: none;
    transition: transform 0.2s ease, filter 0.2s ease;
  }

  .dp-btn-whatsapp:hover {
    filter: brightness(1.05);
    transform: translateY(-1px);
  }

  .dp-btn-secondary {
    width: 100%;
    border: 1px solid rgba(212, 175, 55, 0.45);
    border-radius: 8px;
    background: rgba(212, 175, 55, 0.06);
    color: #F5F5F7;
    font-weight: 600;
    font-size: 0.92rem;
    padding: 12px 16px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    text-decoration: none;
    transition: background-color 0.2s ease, border-color 0.2s ease;
  }

  .dp-btn-secondary:hover {
    background: rgba(212, 175, 55, 0.14);
    border-color: #D4AF37;
  }

  .dp-trust-note {
    margin-top: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 0.78rem;
    color: #71717A;
    text-align: center;
  }

  .dp-topics-section {
    padding: 56px 0;
    border-top: 1px solid rgba(255, 255, 255, 0.06);
    background: #151518;
  }

  .dp-section-heading {
    font-family: var(--font-heading, 'Playfair Display', serif);
    font-size: clamp(1.65rem, 2.8vw, 2.25rem);
    color: #FFFFFF;
    margin-bottom: 10px;
  }

  .dp-section-lead {
    color: #A1A1AA;
    font-size: 0.98rem;
    margin-bottom: 32px;
  }

  .dp-topics-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
  }

  .dp-topic-card {
    background: #1A1A1D;
    border: 1px solid #2A2A30;
    border-radius: 10px;
    padding: 24px;
    display: flex;
    align-items: flex-start;
    gap: 16px;
    transition: border-color 0.2s ease;
  }

  .dp-topic-card:hover {
    border-color: rgba(212, 175, 55, 0.5);
  }

  .dp-topic-icon {
    width: 42px;
    height: 42px;
    border-radius: 8px;
    background: rgba(212, 175, 55, 0.1);
    border: 1px solid rgba(212, 175, 55, 0.3);
    color: #D4AF37;
    display: grid;
    place-items: center;
    flex-shrink: 0;
  }

  .dp-topic-title {
    font-family: var(--font-heading, 'Playfair Display', serif);
    font-size: 1.12rem;
    font-weight: 600;
    color: #FFFFFF;
    margin-bottom: 6px;
  }

  .dp-topic-text {
    font-size: 0.95rem;
    color: #D4D4D8;
    line-height: 1.5;
  }

  .dp-cta-band {
    padding: 52px 0;
    border-top: 1px solid rgba(255, 255, 255, 0.06);
  }

  .dp-cta-box {
    background: linear-gradient(135deg, #1B1B1F 0%, #141416 100%);
    border: 1px solid rgba(212, 175, 55, 0.32);
    border-radius: 12px;
    padding: 36px 32px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    flex-wrap: wrap;
  }

  .dp-footer {
    margin-top: auto;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    padding: 32px 0 40px;
    background: #0E0E10;
    color: #A1A1AA;
    font-size: 0.85rem;
    line-height: 1.6;
  }

  .dp-disclaimer {
    max-width: 820px;
    margin: 0 auto 12px;
    text-align: center;
    color: #A1A1AA;
  }

  .dp-copyright {
    text-align: center;
    font-size: 0.78rem;
    color: #71717A;
  }

  @media (max-width: 900px) {
    .dp-hero {
      padding: 28px 0 40px;
    }

    .dp-hero-grid {
      grid-template-columns: 1fr;
      gap: 28px;
    }

    .dp-mobile-anchor {
      display: inline-flex;
    }

    .dp-topics-grid {
      grid-template-columns: 1fr;
    }

    .dp-card {
      padding: 24px 20px;
    }

    .dp-cta-box {
      padding: 26px 20px;
    }
  }
`;

export default function LivePatrimonio() {
  const nameInputRef = useRef(null);
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    whatsapp: '',
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedLead, setSubmittedLead] = useState(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Live Gratuita — Direito do Patrimônio | Proteção Patrimonial e Eficiência Tributária';

    let metaDesc = document.querySelector('meta[name="description"]');
    const previousDesc = metaDesc ? metaDesc.getAttribute('content') : null;
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute(
      'content',
      'Participe gratuitamente da live desta quinta-feira sobre blindagem patrimonial e economia tributária dentro da lei.'
    );

    try {
      const saved = localStorage.getItem(LIVE_CONFIG.storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.nome && parsed?.email) {
          setSubmittedLead(parsed);
        }
      }
    } catch {
      // Ignore storage read failures
    }

    return () => {
      document.title = previousTitle;
      if (metaDesc && previousDesc !== null) {
        metaDesc.setAttribute('content', previousDesc);
      }
    };
  }, []);

  const handleScrollToForm = (e) => {
    e?.preventDefault();
    const el = document.getElementById('inscricao');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setTimeout(() => {
      nameInputRef.current?.focus();
    }, 350);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const nome = formData.nome.trim();
    const email = formData.email.trim();
    const whatsappDigits = formData.whatsapp.replace(/\D/g, '');

    if (nome.length < 2) {
      setErrorMsg('Informe seu nome completo.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setErrorMsg('Informe um e-mail válido.');
      return;
    }

    if (whatsappDigits.length < 10) {
      setErrorMsg('Informe seu WhatsApp com DDD válido.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/inscricao-live', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome,
          email,
          whatsapp: formData.whatsapp,
          source: typeof window !== 'undefined' ? window.location.href : 'direitodopatrimonio.com.br/live',
          utm: extractUtmParams(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Erro ao registrar inscrição.');
      }

      if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', {
          event_category: 'live_patrimonio',
          event_label: 'inscricao_live_quinta',
        });
      }

      const confirmed = {
        leadId: data.leadId,
        nome,
        email,
        whatsapp: formData.whatsapp,
        timestamp: data.timestamp,
      };
      try {
        localStorage.setItem(LIVE_CONFIG.storageKey, JSON.stringify(confirmed));
      } catch {
        // Ignore storage write failures
      }
      setSubmittedLead(confirmed);
    } catch (err) {
      setErrorMsg(err?.message || 'Não foi possível enviar sua inscrição. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const whatsappConfirmUrl = submittedLead
    ? `https://wa.me/${LIVE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
        `Olá! Acabei de me inscrever na live gratuita do Direito do Patrimônio (${LIVE_CONFIG.shortScheduleLabel}).\nNome: ${submittedLead.nome}\nE-mail: ${submittedLead.email}\nGostaria de receber o link e o lembrete da transmissão.`
      )}`
    : '#';

  return (
    <div className="dp-live-page">
      <style>{pageStyles}</style>

      <header className="dp-header">
        <div className="dp-wrap dp-header-inner">
          <div className="dp-brand">
            <div className="dp-brand-mark" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L20 6.5V17.5L12 22L4 17.5V6.5L12 2Z" stroke="#D4AF37" strokeWidth="1.6" />
                <path d="M12 2V12M12 12L20 6.5M12 12L4 6.5" stroke="#D4AF37" strokeWidth="1.4" />
              </svg>
            </div>
            <span className="dp-brand-name">{LIVE_CONFIG.brandName}</span>
          </div>

          <div className="dp-live-pill">
            <Radio size={13} />
            <span>Aula Gratuita • Ao Vivo</span>
          </div>
        </div>
      </header>

      <main>
        <section className="dp-hero">
          <div className="dp-wrap dp-hero-grid">
            <div>
              <div className="dp-eyebrow">
                <Clock size={14} />
                <span>Reforma Tributária • Regularização de Imóveis • CIB</span>
              </div>

              <h1 className="dp-h1">
                Proteja seu patrimônio e entenda como pagar o mínimo de impostos que a lei permite
              </h1>

              <p className="dp-subheadline">
                Participe gratuitamente da live desta quinta-feira e descubra o que avaliar diante da Reforma
                Tributária, da regularização de imóveis e do CIB (&quot;CPF dos Imóveis&quot;) para organizar seu
                patrimônio e sua estrutura tributária com mais clareza.
              </p>

              <p className="dp-body-copy">
                Em uma aula direta, vou abordar caminhos e cuidados relacionados à blindagem patrimonial e à economia
                tributária — sem promessas de fórmulas mágicas ou resultados iguais para todos.
              </p>

              <div className="dp-meta-pills">
                <div className="dp-meta-pill">
                  <Calendar size={18} color="#D4AF37" />
                  <span>{LIVE_CONFIG.dateLabel}</span>
                </div>
                <div className="dp-meta-pill">
                  <YoutubeIcon size={18} color="#D4AF37" />
                  <span>{LIVE_CONFIG.locationLabel}</span>
                </div>
              </div>

              <a href="#inscricao" onClick={handleScrollToForm} className="dp-mobile-anchor">
                <span>Quero participar da live</span>
                <ArrowRight size={17} />
              </a>
            </div>

            <div className="dp-card" id="inscricao">
              {!submittedLead ? (
                <>
                  <h2 className="dp-card-title">Faça sua inscrição gratuita</h2>
                  <p className="dp-card-sub">
                    Preencha seus dados para receber o link e o lembrete da transmissão.
                  </p>

                  <form onSubmit={handleSubmit} noValidate>
                    <div className="dp-field">
                      <label className="dp-label" htmlFor="dp-nome">
                        Nome completo
                      </label>
                      <input
                        id="dp-nome"
                        ref={nameInputRef}
                        className="dp-input"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="Digite seu nome completo"
                        value={formData.nome}
                        onChange={(e) => setFormData((prev) => ({ ...prev, nome: e.target.value }))}
                      />
                    </div>

                    <div className="dp-field">
                      <label className="dp-label" htmlFor="dp-email">
                        Seu melhor e-mail
                      </label>
                      <input
                        id="dp-email"
                        className="dp-input"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="nome@empresa.com.br"
                        value={formData.email}
                        onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                      />
                    </div>

                    <div className="dp-field">
                      <label className="dp-label" htmlFor="dp-whatsapp">
                        WhatsApp com DDD
                      </label>
                      <input
                        id="dp-whatsapp"
                        className="dp-input"
                        type="tel"
                        required
                        autoComplete="tel"
                        placeholder="(11) 99999-9999"
                        value={formData.whatsapp}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, whatsapp: formatBrazilPhone(e.target.value) }))
                        }
                      />
                    </div>

                    {errorMsg && <div className="dp-error">{errorMsg}</div>}

                    <button type="submit" className="dp-btn-primary" disabled={loading}>
                      <span>{loading ? 'Confirmando inscrição...' : 'Quero me inscrever gratuitamente'}</span>
                      {!loading && <ArrowRight size={18} />}
                    </button>

                    <div className="dp-trust-note">
                      <Lock size={13} />
                      <span>Inscrição 100% gratuita. Seus dados são usados apenas para envio do link e lembrete.</span>
                    </div>
                  </form>
                </>
              ) : (
                <div>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '6px 12px',
                      borderRadius: '999px',
                      background: 'rgba(37, 211, 102, 0.14)',
                      border: '1px solid rgba(37, 211, 102, 0.4)',
                      color: '#4ADE80',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      marginBottom: '14px',
                    }}
                  >
                    <CheckCircle2 size={15} />
                    <span>Inscrição confirmada</span>
                  </div>

                  <h2 className="dp-card-title">Vaga garantida, {submittedLead.nome.split(' ')[0]}!</h2>
                  <p className="dp-card-sub" style={{ marginBottom: '18px' }}>
                    Clique abaixo para receber o link direto da transmissão e o lembrete no seu WhatsApp em{' '}
                    <strong style={{ color: '#F5F5F7' }}>{LIVE_CONFIG.dateLabel}</strong>.
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <a
                      href={whatsappConfirmUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dp-btn-whatsapp"
                    >
                      <MessageCircle size={19} />
                      <span>Receber o link e lembrete no WhatsApp</span>
                    </a>

                    <a
                      href={getNextThursdayCalendarUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dp-btn-secondary"
                    >
                      <Calendar size={17} color="#D4AF37" />
                      <span>Adicionar lembrete no Google Agenda</span>
                    </a>

                    <a
                      href={LIVE_CONFIG.youtubeChannelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dp-btn-secondary"
                    >
                      <YoutubeIcon size={17} color="#D4AF37" />
                      <span>Abrir canal Direito do Patrimônio no YouTube</span>
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      try {
                        localStorage.removeItem(LIVE_CONFIG.storageKey);
                      } catch {
                        // Ignore
                      }
                      setSubmittedLead(null);
                    }}
                    style={{
                      marginTop: '16px',
                      background: 'none',
                      border: 'none',
                      color: '#71717A',
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      textDecoration: 'underline',
                      display: 'block',
                      marginLeft: 'auto',
                      marginRight: 'auto',
                    }}
                  >
                    Alterar dados de inscrição
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="dp-topics-section">
          <div className="dp-wrap">
            <h2 className="dp-section-heading">Na live, você vai entender:</h2>
            <p className="dp-section-lead">
              Uma visão objetiva para proprietários, investidores e empresários avaliarem riscos e alternativas antes de
              tomar decisões patrimoniais e tributárias.
            </p>

            <div className="dp-topics-grid">
              {LEARNING_TOPICS.map((topic) => {
                const Icon = topic.icon;
                return (
                  <div className="dp-topic-card" key={topic.title}>
                    <div className="dp-topic-icon">
                      <Icon size={20} />
                    </div>
                    <div>
                      <h3 className="dp-topic-title">{topic.title}</h3>
                      <p className="dp-topic-text">{topic.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="dp-cta-band">
          <div className="dp-wrap">
            <div className="dp-cta-box">
              <div style={{ maxWidth: '620px' }}>
                <div
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: '#D4AF37',
                    marginBottom: '8px',
                  }}
                >
                  {LIVE_CONFIG.dateLabel} • {LIVE_CONFIG.locationLabel}
                </div>
                <h2
                  style={{
                    fontFamily: "var(--font-heading, 'Playfair Display', serif)",
                    fontSize: 'clamp(1.45rem, 2.5vw, 1.9rem)',
                    color: '#FFFFFF',
                    marginBottom: '6px',
                  }}
                >
                  Garanta seu acesso gratuito à aula desta quinta-feira
                </h2>
                <p style={{ color: '#A1A1AA', fontSize: '0.95rem', margin: 0 }}>
                  Inscreva-se em menos de 30 segundos para receber o link oficial da transmissão e o lembrete.
                </p>
              </div>

              <div style={{ minWidth: '250px', flexShrink: 0 }}>
                <button type="button" onClick={handleScrollToForm} className="dp-btn-primary">
                  <span>Quero participar da live</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="dp-footer">
        <div className="dp-wrap">
          <p className="dp-disclaimer">
            Esta aula é educativa. A aplicação de qualquer estratégia depende da análise do caso concreto e não há
            garantia de economia tributária ou de resultado específico.
          </p>
          <p className="dp-copyright">© {new Date().getFullYear()} Direito do Patrimônio. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
