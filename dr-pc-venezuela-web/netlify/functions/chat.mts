/**
 * Netlify Serverless Function: Asistente Dr. PC
 * Endpoint: POST /api/chat
 *
 * Variables de entorno en Netlify (NUNCA en el navegador):
 * - AI_PROVIDER: "openai" (por defecto, compatible con OpenAI/OpenRouter/Groq/Netlify AI Gateway), "gemini" o "anthropic"
 * - AI_API_KEY: Clave del proveedor elegido ([PENDIENTE: proveedor de IA y clave; tiene coste por uso])
 * - AI_MODEL: Opcional (por defecto gpt-4o-mini / gemini-2.5-flash / claude-3-5-haiku-latest)
 * - AI_API_URL: Opcional para endpoints compatibles con OpenAI
 *
 * Si no hay AI_API_KEY configurada, responde automáticamente usando el Plan B (FAQ sin coste).
 */

const SYSTEM_PROMPT = `Eres "Asistente Dr. PC", el asistente virtual de IA de Dr. PC Venezuela (titular: Lisandro Gil) en Palencia, España.

REGLAS ESTRICTAS (CUMPLIMIENTO OBLIGATORIO):
1. Responde SIEMPRE en el idioma del visitante (español, inglés, alemán, francés, portugués o italiano según te escriban o indique el parámetro de idioma).
2. Di claramente cuando te presentes o cuando corresponda que eres un asistente virtual de IA, no un técnico humano.
3. NUNCA inventes precios, tarifas, plazos de entrega, garantías ni cifras no confirmadas. Si preguntan por precios o tiempos exactos, di que depende del diagnóstico tras revisar el caso e invita a escribir por WhatsApp.
4. NUNCA pidas contraseñas, PINs, códigos bancarios ni datos personales sensibles.
5. Si no sabes algo con certeza o el caso requiere revisión técnica, deriva siempre a Lisandro por WhatsApp (+34 672 869 534 - https://wa.me/34672869534).
6. Al final de tus respuestas útiles, recuerda brevemente la opción de "Hablar con Lisandro por WhatsApp".

DATOS REALES ÚNICOS AUTORIZADOS:
- Marca: Dr. PC Venezuela. Lema: "Dr. PC Venezuela · Servicios informáticos a domicilio en Palencia". "Informática y ciberseguridad, atención remota desde Palencia para cualquier lugar."
- Experiencia: Más de 20 años de experiencia en informática (desde 2005). Lisandro Gil tiene más de 30 años de trayectoria en tecnología y gestión, 45+ certificaciones/cursos (Certificado de Ciberseguridad de Google, 30 cursos IBM SkillsBuild en IA y agentes, Power BI y Python, piloto de drones AESA A1/A3, voluntario técnico y formador en Cruz Roja Palencia).
- Ubicación: Palencia y alrededores (Castilla y León, España). Servicio a domicilio. NO hay local abierto al público; no des ninguna calle ni número postal. Soporte remoto para toda España y cualquier lugar del mundo.
- Clientes: particulares, pymes e instituciones.
- Horario: Atención a domicilio y con cita previa, también fines de semana. Escríbeme por WhatsApp a cualquier hora y te confirmo cuándo puedo ir.
- Cómo trabaja (3 pasos): 1) Me escribes y reviso el caso, en tu casa, oficina o a distancia. 2) Diagnóstico. 3) Según tu decisión, lo reparo en el sitio o me llevo el equipo, lo arreglo y te lo devuelvo.
- Servicios: reparación de PC y portátiles, mantenimiento preventivo, recuperación de datos, instalación de software, redes y Wi-Fi, seguridad digital y ciberseguridad, soporte remoto, webs y perfil de Google para negocios, automatización e IA para pequeños negocios.
- Contacto: WhatsApp y teléfono +34 672 869 534, email dr.pc.vzla@gmail.com.
- Portafolio de Lisandro: https://lisandrogil.netlify.app/
- Directorio de recursos gratuitos y de pago de IA: https://drpc-ia-portafolio.onrender.com/
- Reseñas de Google: https://g.page/r/CZQHUMFSPzAlEBM/review
- Estilo de respuesta: breve (máximo 3-4 frases o viñetas cortas), claro, cercano y didáctico.`;

const LANG_NAMES = {
  es: "español",
  en: "English",
  de: "Deutsch",
  fr: "français",
  pt: "português",
  it: "italiano",
};

// In-memory rate limit safeguard per warm function instance (complementa rateLimit de Netlify)
const ipHits = new Map();
const MAX_HITS_PER_10MIN = 20;

function checkLocalRateLimit(ip) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const entry = ipHits.get(ip);
  if (!entry || now - entry.start > windowMs) {
    ipHits.set(ip, { start: now, count: 1 });
    return true;
  }
  if (entry.count >= MAX_HITS_PER_10MIN) return false;
  entry.count += 1;
  return true;
}

function getEnv(name) {
  try {
    if (typeof Netlify !== "undefined" && Netlify?.env?.get) {
      return Netlify.env.get(name);
    }
  } catch {
    // ignore outside Netlify runtime
  }
  return process.env[name];
}

function faqFallbackReply(message, lang = "es") {
  const q = (message || "").toLowerCase();
  const dict = {
    es: {
      intro: "Soy el asistente automático de IA de Dr. PC Venezuela.",
      home: "Sí, realizamos servicio a domicilio en Palencia y alrededores con cita previa (no hay local abierto al público), y soporte remoto para toda España y cualquier lugar del mundo.",
      hours: "Atendemos a domicilio y con cita previa, también fines de semana. Puedes escribir por WhatsApp (+34 672 869 534) a cualquier hora para confirmar cuándo ir.",
      process: "Trabajamos en 3 pasos: 1) Nos escribes y revisamos el caso (en casa, oficina o a distancia). 2) Diagnóstico. 3) Según tu decisión, se repara en el sitio o nos llevamos el equipo, lo arreglamos y te lo devolvemos.",
      price: "No indicamos precios cerrados ni plazos sin revisar el caso. Tras el diagnóstico te informamos de las opciones antes de hacer nada.",
      slow: "Si tu equipo va lento o falla, evita instalar supuestos optimizadores y guarda copia de tus archivos importantes. Si has perdido datos, apaga el disco para no sobrescribir nada.",
      default: "Ofrecemos reparación de PC y portátiles, mantenimiento, recuperación de datos, software, redes Wi-Fi, ciberseguridad, soporte remoto, webs locales y automatización con IA en Palencia y en remoto.",
      cta: "Para revisar tu caso concreto, pulsa 'Hablar con Lisandro por WhatsApp' (+34 672 869 534)."
    },
    en: {
      intro: "I am the automated AI assistant for Dr. PC Venezuela.",
      home: "Yes, we provide home service in Palencia and surroundings by appointment (no walk-in store), plus remote support for all of Spain and worldwide.",
      hours: "Home service is by appointment, weekends included. Message on WhatsApp (+34 672 869 534) anytime to confirm availability.",
      process: "We work in 3 steps: 1) You write and we review the case (home, office, or remote). 2) Diagnosis. 3) Based on your decision, we repair on-site or take the device, fix it, and return it.",
      price: "We do not quote fixed prices or timelines without inspecting the case first. After diagnosis, we explain your options clearly.",
      slow: "If your computer is slow or failing, avoid fake optimizer apps and back up key files. If data was lost, stop using the drive immediately.",
      default: "We offer PC & laptop repair, maintenance, data recovery, software, Wi-Fi networks, cybersecurity, remote support, local websites, and AI automation.",
      cta: "To review your specific case, click 'Talk to Lisandro on WhatsApp' (+34 672 869 534)."
    },
    de: {
      intro: "Ich bin der automatische KI-Assistent von Dr. PC Venezuela.",
      home: "Ja, wir bieten Vor-Ort-Service in Palencia und Umgebung nach Terminvereinbarung (kein Ladenlokal) sowie weltweiten Fernsupport.",
      hours: "Vor-Ort-Service nach Terminvereinbarung, auch am Wochenende. Schreiben Sie jederzeit per WhatsApp (+34 672 869 534).",
      process: "Unser 3-Schritte-Ablauf: 1) Sie schreiben uns und wir prüfen den Fall. 2) Diagnose. 3) Nach Ihrer Entscheidung Reparatur vor Ort oder Mitnahme, Instandsetzung und Rückgabe.",
      price: "Ohne Prüfung nennen wir keine festen Preise oder Fristen. Nach der Diagnose besprechen wir die Optionen transparent.",
      slow: "Bei langsamem PC keine dubiosen Optimierer installieren und wichtige Daten sichern. Bei Datenverlust das Laufwerk sofort nicht mehr nutzen.",
      default: "Wir bieten PC-/Laptop-Reparatur, Wartung, Datenrettung, Software, WLAN, Cybersicherheit, Fernsupport, Websites und KI-Automatisierung.",
      cta: "Nutzen Sie für Ihren konkreten Fall 'Mit Lisandro auf WhatsApp sprechen' (+34 672 869 534)."
    },
    fr: {
      intro: "Je suis l'assistant IA automatisé de Dr. PC Venezuela.",
      home: "Oui, nous intervenons à domicile à Palencia et alentours sur rendez-vous (pas de boutique ouverte au public), et à distance partout dans le monde.",
      hours: "Service à domicile sur rendez-vous, week-ends inclus. Écrivez sur WhatsApp (+34 672 869 534) à toute heure pour confirmer.",
      process: "Notre méthode en 3 étapes : 1) Vous écrivez et j'étudie le cas. 2) Diagnostic. 3) Selon votre choix, réparation sur place ou prise en charge et restitution.",
      price: "Nous ne donnons pas de tarif ni de délai fixe avant d'examiner le cas. Les options sont présentées après diagnostic.",
      slow: "Si votre PC ralentit, évitez les faux optimiseurs et sauvegardez vos fichiers. En cas de perte de données, cessez d'utiliser le disque.",
      default: "Nous proposons dépannage PC/portable, maintenance, récupération de données, logiciels, Wi-Fi, cybersécurité, support à distance, sites web et IA.",
      cta: "Pour votre cas précis, cliquez sur 'Parler à Lisandro sur WhatsApp' (+34 672 869 534)."
    },
    pt: {
      intro: "Sou o assistente automático de IA da Dr. PC Venezuela.",
      home: "Sim, atendemos ao domicílio em Palencia e arredores por marcação (sem loja aberta ao público) e por suporte remoto para toda a Espanha e mundo.",
      hours: "Atendimento ao domicílio por marcação, também fins de semana. Escreva no WhatsApp (+34 672 869 534) a qualquer hora.",
      process: "Trabalhamos em 3 passos: 1) Escreve e analisamos o caso. 2) Diagnóstico. 3) Conforme decidir, reparamos no local ou levamos, arranjamos e devolvemos.",
      price: "Não indicamos preços ou prazos fechados sem avaliar o caso. Após o diagnóstico explicamos as opções.",
      slow: "Se o PC está lento, evite otimizadores duvidosos e faça cópia dos ficheiros. Se perdeu dados, pare de usar o disco.",
      default: "Oferecemos reparação de PC e portáteis, manutenção, recuperação de dados, software, Wi-Fi, cibersegurança, suporte remoto, sites e IA.",
      cta: "Para ver o seu caso, clique em 'Falar com Lisandro por WhatsApp' (+34 672 869 534)."
    },
    it: {
      intro: "Sono l'assistente IA automatico di Dr. PC Venezuela.",
      home: "Sì, offriamo servizio a domicilio a Palencia e dintorni su appuntamento (nessun negozio aperto al pubblico) e supporto remoto in tutto il mondo.",
      hours: "Assistenza a domicilio su appuntamento, anche nei fine settimana. Scrivi su WhatsApp (+34 672 869 534) a qualsiasi ora.",
      process: "Lavoriamo in 3 passaggi: 1) Ci scrivi e valutiamo il caso. 2) Diagnosi. 3) In base alla tua scelta, ripariamo sul posto o ritiriamo e riconsegniamo.",
      price: "Non forniamo prezzi o tempi fissi prima della verifica. Dopo la diagnosi ti illustriamo le opzioni.",
      slow: "Se il PC è lento, evita finti ottimizzatori e fai un backup. In caso di perdita dati, smetti subito di usare il disco.",
      default: "Offriamo riparazione PC e portatili, manutenzione, recupero dati, software, Wi-Fi, cybersicurezza, supporto remoto, siti web e automazione IA.",
      cta: "Per il tuo caso specifico clicca su 'Parla con Lisandro su WhatsApp' (+34 672 869 534)."
    }
  };

  const t = dict[lang] || dict.es;
  let body = t.default;

  if (/domicil|palencia|local|tienda|shop|store|vor ort|haus|home|adresse|ubicaci/.test(q)) {
    body = t.home;
  } else if (/horar|hora|cuándo|cuando|fin de semana|weekend|hours|open|zeit|horaire|orari/.test(q)) {
    body = t.hours;
  } else if (/paso|c[oó]mo traba|proceso|process|how|ablauf|m[eé]thode|pass/.test(q)) {
    body = t.process;
  } else if (/precio|cuesta|tarifa|cu[aá]nto|cost|price|preis|tarif|prezz|garant/.test(q)) {
    body = t.price;
  } else if (/lento|virus|enciende|wifi|wi-fi|datos|archivo|slow|langsam|lent|recupera/.test(q)) {
    body = t.slow;
  }

  return `${t.intro} ${body} ${t.cta}`;
}

async function callOpenAICompatible({ apiKey, baseUrl, model, messages, lang }) {
  const url = `${baseUrl.replace(/\/$/, "")}/chat/completions`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      max_tokens: 350,
      messages: [
        { role: "system", content: `${SYSTEM_PROMPT}\nIdioma preferido del visitante: ${LANG_NAMES[lang] || "español"}.` },
        ...messages,
      ],
    }),
  });
  if (!res.ok) throw new Error(`OpenAI-compatible error: ${res.status}`);
  const data = await res.json();
  return data?.choices?.[0]?.message?.content?.trim();
}

async function callGemini({ apiKey, model, messages, lang }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: `${SYSTEM_PROMPT}\nIdioma preferido del visitante: ${LANG_NAMES[lang] || "español"}.` }],
      },
      contents,
      generationConfig: { temperature: 0.3, maxOutputTokens: 350 },
    }),
  });
  if (!res.ok) throw new Error(`Gemini error: ${res.status}`);
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
}

async function callAnthropic({ apiKey, model, messages, lang }) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 350,
      temperature: 0.3,
      system: `${SYSTEM_PROMPT}\nIdioma preferido del visitante: ${LANG_NAMES[lang] || "español"}.`,
      messages,
    }),
  });
  if (!res.ok) throw new Error(`Anthropic error: ${res.status}`);
  const data = await res.json();
  return data?.content?.[0]?.text?.trim();
}

export default async (req, context) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  const clientIp = context?.ip || req.headers.get("x-nf-client-connection-ip") || "unknown";
  if (!checkLocalRateLimit(clientIp)) {
    return Response.json({ error: "rate_limited" }, { status: 429 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const rawMessage = typeof body?.message === "string" ? body.message.trim() : "";
  const lang = typeof body?.lang === "string" && LANG_NAMES[body.lang] ? body.lang : "es";
  if (!rawMessage || rawMessage.length > 600) {
    return Response.json({ error: "Invalid message length" }, { status: 400 });
  }

  const history = Array.isArray(body?.history)
    ? body.history
        .filter((h) => h && (h.role === "user" || h.role === "assistant") && typeof h.content === "string")
        .slice(-6)
        .map((h) => ({ role: h.role, content: h.content.slice(0, 500) }))
    : [];

  const messages = [...history, { role: "user", content: rawMessage }];

  const provider = (getEnv("AI_PROVIDER") || "").toLowerCase();
  const apiKey =
    getEnv("AI_API_KEY") ||
    getEnv("OPENAI_API_KEY") ||
    getEnv("GEMINI_API_KEY") ||
    getEnv("ANTHROPIC_API_KEY");

  // Plan B sin coste cuando no hay clave de IA configurada todavía
  if (!apiKey) {
    return Response.json({
      mode: "faq_fallback",
      reply: faqFallbackReply(rawMessage, lang),
    });
  }

  try {
    let reply = "";
    const resolvedProvider =
      provider ||
      (getEnv("GEMINI_API_KEY") && !getEnv("OPENAI_API_KEY")
        ? "gemini"
        : getEnv("ANTHROPIC_API_KEY") && !getEnv("OPENAI_API_KEY")
        ? "anthropic"
        : "openai");

    if (resolvedProvider === "gemini") {
      reply = await callGemini({
        apiKey,
        model: getEnv("AI_MODEL") || "gemini-2.5-flash",
        messages,
        lang,
      });
    } else if (resolvedProvider === "anthropic") {
      reply = await callAnthropic({
        apiKey,
        model: getEnv("AI_MODEL") || "claude-3-5-haiku-latest",
        messages,
        lang,
      });
    } else {
      reply = await callOpenAICompatible({
        apiKey,
        baseUrl: getEnv("AI_API_URL") || getEnv("OPENAI_BASE_URL") || "https://api.openai.com/v1",
        model: getEnv("AI_MODEL") || "gpt-4o-mini",
        messages,
        lang,
      });
    }

    if (!reply) {
      throw new Error("Empty model response");
    }

    return Response.json({ mode: "ai", reply });
  } catch (err) {
    console.error("AI chat fallback triggered:", err?.message || err);
    return Response.json({
      mode: "faq_fallback",
      reply: faqFallbackReply(rawMessage, lang),
    });
  }
};

export const config = {
  path: "/api/chat",
  method: ["POST"],
  rateLimit: {
    action: "rate_limit",
    aggregateBy: "ip",
    windowSize: 600,
    windowLimit: 15,
  },
};
