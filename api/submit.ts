const DEFAULT_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbxj9YWpsyJ8rH8kN0CmW-prGYC-G9sWIg83MSC1j89vbEVUtXFU1nBDI-eaVSaZGwLI/exec';

const Q2_OPTIONS = new Set([
  'მოსწავლე / სტუდენტი',
  'მასწავლებელი / ლექტორი',
  'კოსმოსით დაინტერესებული პირი',
  'სხვა',
]);

const Q3_OPTIONS = new Set([
  'დიახ, რამდენჯერმე',
  'დიახ, ერთხელ',
  'არა, თუმცა მაინტერესებს',
  'არასდროს მიფიქრია ამის შესახებ',
]);

const Q4_OPTIONS = new Set([
  'Google',
  'Wikipedia',
  'YouTube',
  'NASA-ს ოფიციალური ვებგვერდი',
  'ChatGPT / სხვა AI ინსტრუმენტი',
  'სამეცნიერო სტატიები',
  'სხვა',
]);

const Q5_OPTIONS = new Set([
  'ინფორმაციის დიდი ნაწილი ინგლისურ ენაზეა',
  'სამეცნიერო ტერმინებისა და პარამეტრების გაგება რთულია',
  'მონაცემების დიდი რაოდენობა ართულებს ინფორმაციის აღქმას',
  'კანდიდატებისა და დადასტურებული პლანეტების ერთმანეთისგან გარჩევა რთულია',
  'რამდენიმე კანდიდატის მონაცემების შედარება რთულია',
  'მიჭირს მონაცემების სანდოობის შეფასება',
  'სხვა',
]);

const Q6_OPTIONS = new Set([
  'კანდიდატების მოძიება კონკრეტული პარამეტრების მიხედვით',
  'რამდენიმე კანდიდატის მონაცემების შედარება',
  'მონაცემების ქართულად ახსნა მარტივი ენით',
  'მონაცემების ვიზუალური წარმოდენა გრაფიკებისა და დიაგრამების სახით',
  'AI-სთვის ქართულად კითხვების დასმა და პასუხების მიღება',
]);

const Q7_OPTIONS = new Set([
  'აუცილებლად გამოვიყენებდი',
  'ალბათ გამოვიყენებდი',
  'მიჭირს პასუხის გაცემა',
  'ალბათ არ გამოვიყენებდი',
  'არ გამოვიყენებდი',
]);

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

export interface ApiRequest {
  method?: string;
  body?: unknown;
}

export interface ApiResponse {
  status(code: number): ApiResponse;
  json(body: unknown): void;
  setHeader(name: string, value: string): void;
}

export interface ValidatedSurveyPayload {
  consent: true;
  email: string;
  q1: number;
  q2: string;
  q3: string;
  q4: string[];
  q5: string[];
  q6: string[];
  q7: string;
  q8: string;
  submittedAt: string;
}

function cleanOptionalText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().slice(0, maxLength);
}

function validateMultiSelect(
  value: unknown,
  allowedSet: Set<string>,
  otherText: string
): string[] | null {
  if (!Array.isArray(value) || value.length === 0) {
    return null;
  }
  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const item of value) {
    if (typeof item !== 'string' || !allowedSet.has(item)) {
      return null;
    }
    if (seen.has(item)) {
      continue;
    }
    seen.add(item);
    if (item === 'სხვა' && otherText) {
      normalized.push(`სხვა: ${otherText}`);
    } else {
      normalized.push(item);
    }
  }

  return normalized.length > 0 ? normalized : null;
}

function isAllowedUpstreamUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') {
      return false;
    }
    const hostname = parsed.hostname.toLowerCase();
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '::1' ||
      hostname.startsWith('10.') ||
      hostname.startsWith('192.168.') ||
      hostname.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function validateSurveyPayload(
  rawBody: unknown
): { ok: true; data: ValidatedSurveyPayload } | { ok: false; error: string } {
  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return { ok: false, error: 'მოთხოვნის ფორმატი არასწორია.' };
  }

  const body = rawBody as Record<string, unknown>;

  if (body.consent !== true) {
    return {
      ok: false,
      error: 'გთხოვთ, დაადასტუროთ თანხმობა ანონიმური პასუხების გამოყენებაზე.',
    };
  }

  const q1Num =
    typeof body.q1 === 'number'
      ? body.q1
      : typeof body.q1 === 'string' && /^[1-5]$/.test(body.q1.trim())
        ? Number(body.q1.trim())
        : NaN;

  if (!Number.isInteger(q1Num) || q1Num < 1 || q1Num > 5) {
    return { ok: false, error: 'გთხოვთ, უპასუხოთ კითხვა №1-ს (1–5 შეფასება).' };
  }

  if (typeof body.q2 !== 'string' || !Q2_OPTIONS.has(body.q2)) {
    return { ok: false, error: 'გთხოვთ, აირჩიოთ პასუხი კითხვა №2-ში.' };
  }

  const q2Other = cleanOptionalText(body.q2Other, 300);
  const q2Value = body.q2 === 'სხვა' && q2Other ? `სხვა: ${q2Other}` : body.q2;

  if (typeof body.q3 !== 'string' || !Q3_OPTIONS.has(body.q3)) {
    return { ok: false, error: 'გთხოვთ, აირჩიოთ პასუხი კითხვა №3-ში.' };
  }

  const q4Other = cleanOptionalText(body.q4Other, 300);
  const q4Value = validateMultiSelect(body.q4, Q4_OPTIONS, q4Other);
  if (!q4Value) {
    return { ok: false, error: 'გთხოვთ, მონიშნოთ მინიმუმ ერთი ვარიანტი კითხვა №4-ში.' };
  }

  const q5Other = cleanOptionalText(body.q5Other, 300);
  const q5Value = validateMultiSelect(body.q5, Q5_OPTIONS, q5Other);
  if (!q5Value) {
    return { ok: false, error: 'გთხოვთ, მონიშნოთ მინიმუმ ერთი ვარიანტი კითხვა №5-ში.' };
  }

  const q6Value = validateMultiSelect(body.q6, Q6_OPTIONS, '');
  if (!q6Value) {
    return { ok: false, error: 'გთხოვთ, მონიშნოთ მინიმუმ ერთი ვარიანტი კითხვა №6-ში.' };
  }

  if (typeof body.q7 !== 'string' || !Q7_OPTIONS.has(body.q7)) {
    return { ok: false, error: 'გთხოვთ, აირჩიოთ პასუხი კითხვა №7-ში.' };
  }

  const q8Value = cleanOptionalText(body.q8, 2000);
  const emailValue = cleanOptionalText(body.email, 254);

  if (emailValue && !EMAIL_REGEX.test(emailValue)) {
    return { ok: false, error: 'გთხოვთ, მიუთითოთ სწორი ელფოსტის მისამართი.' };
  }

  return {
    ok: true,
    data: {
      consent: true,
      email: emailValue,
      q1: q1Num,
      q2: q2Value,
      q3: body.q3,
      q4: q4Value,
      q5: q5Value,
      q6: q6Value,
      q7: body.q7,
      q8: q8Value,
      submittedAt: new Date().toISOString(),
    },
  };
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ ok: false, error: 'მეთოდი დაშვებული არ არის.' });
    return;
  }

  let parsedBody: unknown = req.body;
  if (typeof req.body === 'string') {
    try {
      parsedBody = JSON.parse(req.body);
    } catch {
      res.status(400).json({ ok: false, error: 'JSON ფორმატი არასწორია.' });
      return;
    }
  }

  const validation = validateSurveyPayload(parsedBody);
  if (!validation.ok) {
    res.status(400).json({ ok: false, error: validation.error });
    return;
  }

  const appsScriptUrl =
    process.env.APPS_SCRIPT_URL?.trim() || DEFAULT_APPS_SCRIPT_URL;
  const appsScriptSecret = process.env.APPS_SCRIPT_SECRET ?? '';

  if (!isAllowedUpstreamUrl(appsScriptUrl)) {
    res.status(500).json({
      ok: false,
      error: 'სერვერის კონფიგურაციის შეცდომა. გთხოვთ, სცადოთ მოგვიანებით.',
    });
    return;
  }

  try {
    const upstreamResponse = await fetch(appsScriptUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...validation.data,
        secret: appsScriptSecret,
      }),
      signal: AbortSignal.timeout(15000),
    });

    const responseText = await upstreamResponse.text();
    const contentType = upstreamResponse.headers.get('content-type') || '';

    if (!upstreamResponse.ok) {
      res.status(502).json({
        ok: false,
        error: 'პასუხების გაგზავნა ვერ მოხერხდა. გთხოვთ, სცადოთ ხელახლა.',
      });
      return;
    }

    if (
      contentType.includes('text/html') &&
      (responseText.includes('accounts.google.com') || responseText.includes('ServiceLogin'))
    ) {
      res.status(502).json({
        ok: false,
        error: 'გარე სერვისთან ავტორიზაცია ვერ მოხერხდა. გთხოვთ, სცადოთ მოგვიანებით.',
      });
      return;
    }

    if (responseText.trim().startsWith('{')) {
      try {
        const parsedJson = JSON.parse(responseText) as { ok?: boolean; error?: string };
        if (parsedJson.ok === false) {
          res.status(502).json({
            ok: false,
            error:
              typeof parsedJson.error === 'string' && parsedJson.error.trim()
                ? parsedJson.error
                : 'პასუხების შენახვა ვერ მოხერხდა. გთხოვთ, სცადოთ ხელახლა.',
          });
          return;
        }
      } catch {
        // Non-JSON response body with HTTP 200 is treated as accepted
      }
    }

    res.status(200).json({ ok: true });
  } catch {
    res.status(502).json({
      ok: false,
      error: 'ქსელური შეცდომა სერვერთან დაკავშირებისას. გთხოვთ, სცადოთ ხელახლა.',
    });
  }
}
