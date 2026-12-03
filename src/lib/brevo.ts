/**
 * Brevo (ex-Sendinblue) API client
 * 
 * Odesílá transakční emaily se shrnutím kalkulace.
 * API key: BREVO_API_KEY env variable
 * Docs: https://developers.brevo.com/reference/sendtransacemail
 */

const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email';

interface EmailParams {
  to: string;
  toName?: string;
  subject: string;
  htmlContent: string;
  senderName?: string;
  senderEmail?: string;
}

export async function sendBrevoEmail(params: EmailParams): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    console.error('[Brevo] Missing BREVO_API_KEY env variable');
    return { success: false, error: 'Brevo API key not configured' };
  }

  const body = {
    sender: {
      name: params.senderName ?? 'Hypoteeka AI',
      email: params.senderEmail ?? 'info@ptf.cz',
    },
    to: [{ email: params.to, name: params.toName ?? params.to }],
    subject: params.subject,
    htmlContent: params.htmlContent,
  };

  try {
    const res = await fetch(BREVO_API_URL, {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error(`[Brevo] API error ${res.status}: ${err}`);
      return { success: false, error: `Brevo API ${res.status}` };
    }

    const data = await res.json();
    console.log(`[Brevo] Email sent to ${params.to}, messageId: ${data.messageId}`);
    return { success: true, messageId: data.messageId };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[Brevo] Send error: ${msg}`);
    return { success: false, error: msg };
  }
}

/**
 * Build HTML email confirming lead capture — sent right after form submission.
 * Gives the user a timeline of what happens next.
 */
export function buildLeadConfirmationEmailHtml(data: {
  name?: string;
  propertyPrice?: number;
  equity?: number;
  monthlyIncome?: number;
  sessionUrl?: string;
}): string {
  const fmt = (n?: number) => n != null ? n.toLocaleString('cs-CZ') + ' Kč' : '—';

  return `
<!DOCTYPE html>
<html lang="cs">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#f5f7fa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<div style="max-width:560px;margin:0 auto;padding:32px 16px;">
  <div style="background:#fff;border-radius:16px;padding:32px;box-shadow:0 1px 3px rgba(0,0,0,0.08);">
    <div style="width:40px;height:3px;background:#E91E63;border-radius:2px;margin-bottom:24px;"></div>
    <h1 style="font-size:20px;color:#0A1E5C;margin:0 0 4px;">Vaše žádost byla přijata</h1>
    <p style="font-size:13px;color:#9ca3af;margin:0 0 24px;">${data.name ? `Dobrý den, ${data.name.split(' ')[0]}` : 'Dobrý den'}</p>

    <p style="font-size:14px;color:#374151;line-height:1.6;margin:0 0 24px;">
      Děkujeme za váš zájem o bezplatnou konzultaci. Váš požadavek zpracováváme a náš specialista se vám ozve co nejdříve.
    </p>

    <div style="background:#f9fafb;border-radius:12px;padding:20px;margin-bottom:24px;">
      <p style="font-size:12px;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;margin:0 0 16px;">Co bude dál</p>

      <div style="display:flex;margin-bottom:16px;">
        <div style="width:28px;height:28px;background:#fdf2f8;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-right:12px;">
          <span style="font-size:12px;font-weight:700;color:#E91E63;">1</span>
        </div>
        <div>
          <p style="font-size:14px;font-weight:600;color:#111827;margin:0 0 2px;">Poradce zkontroluje vaši situaci</p>
          <p style="font-size:12px;color:#9ca3af;margin:0;">Na základě vašich údajů připraví přehled možností.</p>
        </div>
      </div>

      <div style="display:flex;margin-bottom:16px;">
        <div style="width:28px;height:28px;background:#fdf2f8;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-right:12px;">
          <span style="font-size:12px;font-weight:700;color:#E91E63;">2</span>
        </div>
        <div>
          <p style="font-size:14px;font-weight:600;color:#111827;margin:0 0 2px;">Ozve se vám do 4 pracovních hodin</p>
          <p style="font-size:12px;color:#9ca3af;margin:0;">Telefonicky nebo emailem, jak vám vyhovuje.</p>
        </div>
      </div>

      <div style="display:flex;">
        <div style="width:28px;height:28px;background:#fdf2f8;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-right:12px;">
          <span style="font-size:12px;font-weight:700;color:#E91E63;">3</span>
        </div>
        <div>
          <p style="font-size:14px;font-weight:600;color:#111827;margin:0 0 2px;">Porovnáte nabídky bank</p>
          <p style="font-size:12px;color:#9ca3af;margin:0;">Společně vyberete nejlepší řešení pro vaši situaci.</p>
        </div>
      </div>
    </div>

    ${data.propertyPrice ? `
    <div style="border-top:1px solid #f3f4f6;padding-top:20px;margin-bottom:20px;">
      <p style="font-size:12px;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;margin:0 0 12px;">Vaše údaje</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        ${data.propertyPrice ? `<tr><td style="padding:6px 0;color:#6b7280;">Cena nemovitosti</td><td style="padding:6px 0;text-align:right;font-weight:600;color:#111827;">${fmt(data.propertyPrice)}</td></tr>` : ''}
        ${data.equity ? `<tr><td style="padding:6px 0;color:#6b7280;">Vlastní zdroje</td><td style="padding:6px 0;text-align:right;font-weight:600;color:#111827;">${fmt(data.equity)}</td></tr>` : ''}
        ${data.monthlyIncome ? `<tr><td style="padding:6px 0;color:#6b7280;">Měsíční příjem</td><td style="padding:6px 0;text-align:right;font-weight:600;color:#111827;">${fmt(data.monthlyIncome)}</td></tr>` : ''}
      </table>
    </div>` : ''}

    <div style="text-align:center;padding-top:8px;">
      ${data.sessionUrl ? `<a href="${data.sessionUrl}" style="display:inline-block;background:#E91E63;color:#fff;text-decoration:none;padding:12px 28px;border-radius:10px;font-size:14px;font-weight:600;">Pokračovat v konverzaci</a>` : ''}
      <p style="font-size:11px;color:#9ca3af;margin:16px 0 0;">Máte otázky? Odpovězte na tento email nebo zavolejte +420 736 483 169.</p>
    </div>
  </div>
  <p style="text-align:center;font-size:11px;color:#9ca3af;margin-top:16px;">Hypoteeka AI -- hypoteeka.cz</p>
</div>
</body>
</html>`;
}

/**
 * Magic-link email asking the user to confirm anonymous consent withdrawal.
 * The link is single-purpose and short-lived (HMAC-signed token, 24h TTL).
 */
export function buildConsentWithdrawRequestEmailHtml(data: {
  confirmUrl: string;
  email: string;
}): string {
  return `
<!DOCTYPE html>
<html lang="cs">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#f5f7fa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<div style="max-width:560px;margin:0 auto;padding:32px 16px;">
  <div style="background:#fff;border-radius:16px;padding:32px;box-shadow:0 1px 3px rgba(0,0,0,0.08);">
    <div style="width:40px;height:3px;background:#0A1E5C;border-radius:2px;margin-bottom:24px;"></div>
    <h1 style="font-size:20px;color:#0A1E5C;margin:0 0 8px;">Potvrzení odvolání souhlasu</h1>
    <p style="font-size:13px;color:#9ca3af;margin:0 0 24px;">${data.email}</p>

    <p style="font-size:14px;color:#374151;line-height:1.6;margin:0 0 20px;">
      Obdrželi jsme žádost o odvolání souhlasu se zpracováním osobních údajů
      pro tento e-mail. Pro dokončení klikněte na tlačítko níže. Odkaz je
      platný 24 hodin a slouží výhradně k tomuto účelu.
    </p>

    <div style="text-align:center;margin:24px 0;">
      <a href="${data.confirmUrl}" style="display:inline-block;background:#b80049;color:#fff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 24px;border-radius:12px;">
        Potvrdit odvolání souhlasu
      </a>
    </div>

    <p style="font-size:12px;color:#9ca3af;line-height:1.6;margin:0 0 12px;">
      Pokud jste o odvolání nežádal/a, prosím tento e-mail ignorujte. Žádná akce
      se nestane bez vašeho kliknutí.
    </p>

    <p style="font-size:11px;color:#cbd5e0;line-height:1.5;margin:16px 0 0;word-break:break-all;">
      Pokud tlačítko nefunguje, zkopírujte do prohlížeče tento odkaz:<br>${data.confirmUrl}
    </p>
  </div>
  <p style="text-align:center;font-size:11px;color:#9ca3af;margin-top:16px;">QUADRUM s.r.o. — provozovatel hypoteeka.cz</p>
</div>
</body>
</html>`;
}

/**
 * Build HTML email confirming GDPR consent withdrawal.
 * Sent to user after they revoke consent — closes the audit trail.
 */
export function buildConsentWithdrawalEmailHtml(data: {
  name?: string;
  scope?: string;
  withdrawnCount?: number;
  withdrawnAt?: string;
}): string {
  const scopeLabel = ({
    handoff_partner: 'předání hypotečnímu poradci',
    marketing: 'marketingovou komunikaci',
    analytics: 'analytické cookies',
    rate_alerts: 'oznámení o sazbách',
    transactional_email: 'transakční e-maily',
  } as Record<string, string>)[data.scope ?? ''] ?? 'všechny rozsahy';

  const dateFmt = data.withdrawnAt
    ? new Date(data.withdrawnAt).toLocaleString('cs-CZ', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : new Date().toLocaleString('cs-CZ');

  return `
<!DOCTYPE html>
<html lang="cs">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#f5f7fa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<div style="max-width:560px;margin:0 auto;padding:32px 16px;">
  <div style="background:#fff;border-radius:16px;padding:32px;box-shadow:0 1px 3px rgba(0,0,0,0.08);">
    <div style="width:40px;height:3px;background:#0A1E5C;border-radius:2px;margin-bottom:24px;"></div>
    <h1 style="font-size:20px;color:#0A1E5C;margin:0 0 4px;">Souhlas byl odvolán</h1>
    <p style="font-size:13px;color:#9ca3af;margin:0 0 24px;">${data.name ? `Dobrý den, ${data.name.split(' ')[0]}` : 'Dobrý den'}</p>

    <p style="font-size:14px;color:#374151;line-height:1.6;margin:0 0 16px;">
      Potvrzujeme, že jste odvolal/a souhlas se zpracováním osobních údajů pro účel: <strong>${scopeLabel}</strong>.
    </p>

    <div style="background:#F5F7FA;border-radius:12px;padding:16px;margin:0 0 20px;font-size:13px;color:#374151;">
      <p style="margin:0 0 4px;"><strong>Datum a čas:</strong> ${dateFmt}</p>
      <p style="margin:0;"><strong>Počet odvolaných záznamů:</strong> ${data.withdrawnCount ?? 0}</p>
    </div>

    <p style="font-size:13px;color:#6b7280;line-height:1.6;margin:0 0 16px;">
      Odvolání souhlasu nemá zpětný účinek na zpracování provedené před tímto okamžikem.
      Údaje, které jsme již předali partnerovi (samostatnému zprostředkovateli SAB servis s.r.o.),
      se řídí jeho vlastní informační povinností; pro vymazání u něj kontaktujte přímo SAB servis
      podle informací na <a href="https://sabservis.cz/informace" style="color:#b80049;">sabservis.cz/informace</a>.
    </p>

    <p style="font-size:13px;color:#6b7280;line-height:1.6;margin:0;">
      Pokud jste odvolání nevyvolal/a vy, prosím kontaktujte nás obratem na
      <a href="mailto:info@quadrum.cz" style="color:#b80049;">info@quadrum.cz</a>.
    </p>
  </div>
  <p style="text-align:center;font-size:11px;color:#9ca3af;margin-top:16px;">QUADRUM s.r.o. — provozovatel hypoteeka.cz</p>
</div>
</body>
</html>`;
}

/**
 * Build HTML email with mortgage calculation summary
 */
export function buildCalculationEmailHtml(data: {
  name?: string;
  propertyPrice?: number;
  equity?: number;
  loanAmount?: number;
  monthlyPayment?: number;
  rate?: number;
  years?: number;
  totalInterest?: number;
  ltvOk?: boolean;
  dstiOk?: boolean;
  dtiOk?: boolean;
  ltvValue?: number;
  dstiValue?: number;
  dtiValue?: number;
}): string {
  const fmt = (n?: number) => n != null ? n.toLocaleString('cs-CZ') + ' Kč' : '—';
  const pct = (n?: number) => n != null ? (n * 100).toFixed(1).replace('.', ',') + ' %' : '—';
  const check = (ok?: boolean) => ok ? '&#10003;' : '&#10007;';
  const checkColor = (ok?: boolean) => ok ? '#16a34a' : '#dc2626';

  return `
<!DOCTYPE html>
<html lang="cs">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#f5f7fa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<div style="max-width:560px;margin:0 auto;padding:32px 16px;">
  <div style="background:#fff;border-radius:16px;padding:32px;box-shadow:0 1px 3px rgba(0,0,0,0.08);">
    <div style="width:40px;height:3px;background:#E91E63;border-radius:2px;margin-bottom:24px;"></div>
    <h1 style="font-size:20px;color:#0A1E5C;margin:0 0 4px;">Shrnutí vaší kalkulace</h1>
    <p style="font-size:13px;color:#9ca3af;margin:0 0 24px;">${data.name ? `Připraveno pro ${data.name}` : 'Hypoteeka AI'}</p>

    ${data.monthlyPayment ? `
    <div style="background:#fdf2f8;border-radius:12px;padding:20px;margin-bottom:20px;text-align:center;">
      <p style="font-size:12px;color:#9ca3af;margin:0 0 4px;text-transform:uppercase;letter-spacing:1px;">Měsíční splátka</p>
      <p style="font-size:28px;font-weight:700;color:#0A1E5C;margin:0;">${fmt(data.monthlyPayment)}</p>
    </div>` : ''}

    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      ${data.propertyPrice ? `<tr><td style="padding:8px 0;color:#6b7280;">Cena nemovitosti</td><td style="padding:8px 0;text-align:right;font-weight:600;color:#111827;">${fmt(data.propertyPrice)}</td></tr>` : ''}
      ${data.equity ? `<tr><td style="padding:8px 0;color:#6b7280;">Vlastní zdroje</td><td style="padding:8px 0;text-align:right;font-weight:600;color:#111827;">${fmt(data.equity)}</td></tr>` : ''}
      ${data.loanAmount ? `<tr><td style="padding:8px 0;color:#6b7280;">Výše úvěru</td><td style="padding:8px 0;text-align:right;font-weight:600;color:#111827;">${fmt(data.loanAmount)}</td></tr>` : ''}
      ${data.rate != null ? `<tr><td style="padding:8px 0;color:#6b7280;">Úroková sazba</td><td style="padding:8px 0;text-align:right;font-weight:600;color:#111827;">${pct(data.rate)}</td></tr>` : ''}
      ${data.years ? `<tr><td style="padding:8px 0;color:#6b7280;">Splatnost</td><td style="padding:8px 0;text-align:right;font-weight:600;color:#111827;">${data.years} let</td></tr>` : ''}
      ${data.totalInterest ? `<tr><td style="padding:8px 0;color:#6b7280;">Celkem na úrocích</td><td style="padding:8px 0;text-align:right;font-weight:600;color:#111827;">${fmt(data.totalInterest)}</td></tr>` : ''}
    </table>

    ${data.ltvValue != null ? `
    <div style="margin-top:24px;padding-top:20px;border-top:1px solid #f3f4f6;">
      <p style="font-size:12px;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;margin:0 0 12px;">Orientační bonita</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr><td style="padding:6px 0;color:#6b7280;">LTV</td><td style="padding:6px 0;text-align:right;">${pct(data.ltvValue)}</td><td style="padding:6px 0;text-align:right;width:30px;color:${checkColor(data.ltvOk)};font-weight:700;">${check(data.ltvOk)}</td></tr>
        <tr><td style="padding:6px 0;color:#6b7280;">DSTI</td><td style="padding:6px 0;text-align:right;">${pct(data.dstiValue)}</td><td style="padding:6px 0;text-align:right;width:30px;color:${checkColor(data.dstiOk)};font-weight:700;">${check(data.dstiOk)}</td></tr>
        <tr><td style="padding:6px 0;color:#6b7280;">DTI</td><td style="padding:6px 0;text-align:right;">${data.dtiValue?.toFixed(1)}x</td><td style="padding:6px 0;text-align:right;width:30px;color:${checkColor(data.dtiOk)};font-weight:700;">${check(data.dtiOk)}</td></tr>
      </table>
    </div>` : ''}

    <div style="margin-top:24px;padding-top:20px;border-top:1px solid #f3f4f6;text-align:center;">
      <a href="https://hypoteeka.cz" style="display:inline-block;background:#E91E63;color:#fff;text-decoration:none;padding:12px 28px;border-radius:10px;font-size:14px;font-weight:600;">Pokračovat na hypoteeka.cz</a>
      <p style="font-size:11px;color:#9ca3af;margin:16px 0 0;">Výsledky jsou orientační. Pro přesnou nabídku vás rádi spojíme s naším specialistou.</p>
    </div>
  </div>
  <p style="text-align:center;font-size:11px;color:#9ca3af;margin-top:16px;">Hypoteeka AI -- orientační výpočet, o schválení rozhoduje banka</p>
</div>
</body>
</html>`;
}
