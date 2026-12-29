// Scanner intégré « paiements » : contrôles statiques des intégrations de paiement (agrégateurs).
// Aucune dépendance. Résultats en SARIF dans security/reports/kit-paiements.sarif, lus par la porte.
// Ce sont des indices (statut « potential ») à confirmer par la revue, sauf la clé secrète côté client,
// classée comme secret et donc bloquante.
import fs from 'node:fs';
import path from 'node:path';
import { t } from './util.mjs';

const EXT = /\.(m?[jt]sx?|cjs|vue|svelte|astro|py|php|rb|go|java|kt|kts|swift|dart|cs)$|(^|[\\/])\.env(\.[\w-]+)?$/i;
const SKIP = /(^|[\\/])(node_modules|\.git|dist|build|out|\.next|\.nuxt|\.expo|vendor|coverage|\.kit|\.agents|\.claude|\.codex|\.github|security|docs|strix_runs|Pods|\.dart_tool)([\\/]|$)/;
const TEST = /(^|[\\/])(tests?|__tests__|spec|e2e|fixtures?|mocks?)([\\/]|$)|\.(test|spec)\.[a-z]+$/i;

// Clés secrètes d'agrégateurs (préfixes documentés). Les clés publiques (pk_, pub_) ne sont pas visées.
const SECRET_KEY = /\b(sk_live_[0-9A-Za-z]{16,}|rk_live_[0-9A-Za-z]{16,}|FLWSECK-[0-9A-Za-z]{16,}-X|live_[0-9A-Za-z]{30,})\b/;
const PUBLIC_ENV_SECRET = /\b(NEXT_PUBLIC|EXPO_PUBLIC|VITE|REACT_APP|PUBLIC|NUXT_PUBLIC|GATSBY)_[A-Z0-9_]*(SECRET|PRIVATE|SK_LIVE)[A-Z0-9_]*\b/;
const CLIENT_FILE = /\.(swift|kt|kts|dart|jsx|tsx|vue|svelte|astro)$/i;
const CLIENT_DIR = /(^|[\\/])(app|screens|components|pages|ios|android|lib|public|client|frontend|web|mobile)([\\/])/i;
const SERVER_DIR = /(^|[\\/])(api|server|backend|functions|supabase[\\/]functions|routes|controllers|services|workers?)([\\/])/i;

const PROVIDERS = /stripe|paystack|flutterwave|cinetpay|pawapay|fedapay|kkiapay|paydunya|bizao|hub2|dlocal|ebanx|mercado ?pago|razorpay|xendit|paymongo|antom|alipay|adyen|checkout\.com|mollie|paypal|braintree|square|lemon ?squeezy|paddle|revenuecat|agr[ée]gateur|aggregator|payment ?provider|prestataire de paiement|mobile ?money/i;
const WEBHOOK = /webhook|callback|notify|notification|ipn/i;
const VERIFY = /constructEvent|webhooks\.construct|x-paystack-signature|verif-hash|flutterwave-signature|x-razorpay-signature|validateWebhookSignature|hmacSignature|hmacValidator|validateHMAC|verify-webhook-signature|verifyWebhookSignature|x-signature|x-cinetpay-token|createHmac|timingSafeEqual|hash_hmac|hmac\.compare_digest|hmac\.new|crypto\/hmac|HMACSHA|computeSignature|verifySignature|signature_verify|Signature\.verify/i;
const REFETCH = /transaction\/verify|transactions\/verify|charge\/verify|\/v3\/transactions\/\S*verify|payment\/check|payments\.get\(|paymentIntents\.retrieve|checkout\.sessions\.retrieve|charges\.retrieve|orders\.fetch|\/v2\/deposits\/|\/deposits\/|getPaymentStatus|checkStatus|retrievePayment|payments\.retrieve|payment_status|verifyTransaction|transaction\.verify/i;
const IDEMPOTENT = /idempot|already ?processed|processed_?events?|event\.id|eventId|event_id|ON CONFLICT|upsert|unique|deduplicat|dedup/i;
const CREATE = /paymentIntents\.create|checkout\.sessions\.create|charges\.create|transaction\/initialize|\/v3\/payments|\/v2\/deposits|payment\/init|orders\.create|paymentLinks\.create|payments\.create|createPayment|initiatePayment|initializeTransaction|creerPaiement|initierPaiement|creer_paiement/;
const CLIENT_AMOUNT = /\b(req(uest)?\.(body|query|params)|body|params|input|data|payload|args|demande|requete|dto|formData)\s*(\.|\[['"])\s*(amount|price|total|montant|prix|unit_amount)\b/i;

export const RULES = [
  { id: 'PAY001', name: 'cle-secrete-cote-client', severity: '9.5', level: 'error', category: 'secret',
    text: 'Clé secrète d\'agrégateur de paiement dans du code client (application mobile, navigateur) : elle est publique. La révoquer, la garder côté serveur.',
    en: "Payment provider secret key in client code (mobile app, browser): it is public. Revoke it and keep it on the server." },
  { id: 'PAY002', name: 'secret-dans-variable-publique', severity: '8.0', level: 'error', category: 'secret',
    text: 'Variable d\'environnement publique (NEXT_PUBLIC_, EXPO_PUBLIC_, VITE_…) nommée comme un secret : sa valeur sera intégrée au code envoyé au client.',
    en: "Public environment variable (NEXT_PUBLIC_, EXPO_PUBLIC_, VITE_…) named like a secret: its value will be bundled into the code sent to the client." },
  { id: 'PAY003', name: 'notification-sans-verification', severity: '7.5', level: 'error',
    text: 'Point de notification (webhook) de paiement sans vérification visible de la signature ni nouvelle lecture du statut chez l\'agrégateur : un attaquant peut simuler un paiement réussi.',
    en: "Payment notification endpoint (webhook) with no visible signature check and no second read of the status at the provider: an attacker can fake a successful payment." },
  { id: 'PAY004', name: 'montant-fourni-par-le-client', severity: '7.0', level: 'error',
    text: 'Le montant du paiement semble venir de la requête du client : le recalculer côté serveur à partir du panier ou de l\'offre.',
    en: "The payment amount seems to come from the client request: recompute it on the server from the cart or the offer." },
  { id: 'PAY005', name: 'notification-sans-idempotence', severity: '5.0', level: 'warning',
    text: 'Notification de paiement traitée sans garde visible contre le double traitement (même événement reçu deux fois) : risque de double crédit ou double livraison.',
    en: "Payment notification handled with no visible guard against double processing (same event received twice): risk of double credit or double delivery." },
];

function walk(dir, root, out = []) {
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    const relp = path.relative(root, full);
    if (SKIP.test(relp)) continue;
    if (e.isDirectory()) walk(full, root, out);
    else if (EXT.test(e.name) && !TEST.test(relp)) out.push(full);
  }
  return out;
}

const lineOf = (text, idx) => text.slice(0, idx).split('\n').length;

/** Analyse un projet et retourne les constats { rule, file, line }. */
export function scanPayments(root) {
  const findings = [];
  for (const file of walk(root, root)) {
    let text;
    try { text = fs.readFileSync(file, 'utf8'); } catch { continue; }
    if (text.length > 1_500_000) continue;
    const relp = path.relative(root, file).split(path.sep).join('/');
    const isEnv = /(^|\/)\.env/.test(relp);
    const isClient = !SERVER_DIR.test(relp) && (CLIENT_FILE.test(relp) || /^\s*['"]use client['"]/m.test(text) || (CLIENT_DIR.test(relp) && !/\.(py|php|rb|go|java|cs)$/.test(relp)));

    // PAY001 : clé secrète dans le code client
    const sk = SECRET_KEY.exec(text);
    if (sk && isClient && !isEnv) findings.push({ rule: 'PAY001', file: relp, line: lineOf(text, sk.index) });

    // PAY002 : secret dans une variable publique
    const pe = PUBLIC_ENV_SECRET.exec(text);
    if (pe) findings.push({ rule: 'PAY002', file: relp, line: lineOf(text, pe.index) });

    if (isEnv || !PROVIDERS.test(text)) continue;

    // PAY003 / PAY005 : point de notification
    const looksWebhook = WEBHOOK.test(relp) || /(post|route|router\.\w+|app\.\w+|@Post)\s*\(\s*['"`][^'"`]*(webhook|callback|notify|ipn)/i.test(text);
    if (looksWebhook && !isClient) {
      const m = /(webhook|callback|notify|ipn)/i.exec(text);
      const line = m ? lineOf(text, m.index) : 1;
      if (!VERIFY.test(text) && !REFETCH.test(text)) findings.push({ rule: 'PAY003', file: relp, line });
      if (!IDEMPOTENT.test(text)) findings.push({ rule: 'PAY005', file: relp, line });
    }

    // PAY004 : montant venant du client, près d'un appel de création de paiement
    const lines = text.split('\n');
    lines.forEach((l, i) => {
      if (!CREATE.test(l)) return;
      const win = lines.slice(Math.max(0, i - 6), i + 10).join('\n');
      if (CLIENT_AMOUNT.test(win)) findings.push({ rule: 'PAY004', file: relp, line: i + 1 });
    });
  }
  // dédoublonnage
  const seen = new Set();
  return findings.filter((f) => { const k = `${f.rule}:${f.file}:${f.line}`; if (seen.has(k)) return false; seen.add(k); return true; });
}

/** Écrit le rapport SARIF et retourne le nombre de constats. */
export function writePaymentsSarif(root, outFile) {
  const findings = scanPayments(root);
  const sarif = {
    $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
    version: '2.1.0',
    runs: [{
      tool: { driver: { name: 'kit-paiements', informationUri: 'https://github.com/Chouchoula/kit-vibe-agentique',
        rules: RULES.map((r) => ({ id: r.id, name: r.name, shortDescription: { text: t(r.text, r.en) },
          defaultConfiguration: { level: r.level },
          properties: { 'security-severity': r.severity, ...(r.category ? { category: r.category } : {}), tags: ['security', 'payments'] } })) } },
      results: findings.map((f) => {
        const r = RULES.find((x) => x.id === f.rule);
        return { ruleId: f.rule, level: r.level, message: { text: t(r.text, r.en) },
          ...(r.category ? { properties: { category: r.category } } : {}),
          locations: [{ physicalLocation: { artifactLocation: { uri: f.file }, region: { startLine: f.line } } }] };
      }),
    }],
  };
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(sarif, null, 2) + '\n');
  return findings.length;
}
