import { NextResponse } from "next/server";

const fallbackRecipient = "marciosiaspsicanalista@gmail.com";

type FieldValue = string | boolean | null | undefined;
type FormPayload = Record<string, FieldValue>;

type Section = {
  title: string;
  fields: Array<{
    key: string;
    label: string;
  }>;
};

const sections: Section[] = [
  {
    title: "Dados iniciais",
    fields: [
      { key: "fullName", label: "Nome completo" },
      { key: "birthDate", label: "Data de nascimento" },
      { key: "maritalStatus", label: "Estado civil" },
      { key: "profession", label: "Profissão" },
      { key: "phone", label: "Telefone/WhatsApp" },
    ],
  },
  {
    title: "Motivo principal",
    fields: [
      { key: "mainReason", label: "Principal motivo para buscar a sessão" },
      { key: "situationDuration", label: "Há quanto tempo percebe essa situação" },
    ],
  },
  {
    title: "Histórico emocional",
    fields: [
      { key: "hadTherapy", label: "Já fez terapia anteriormente" },
      { key: "hadDiagnosis", label: "Já recebeu alguma informação psicológica ou psiquiátrica" },
      { key: "diagnosisDetails", label: "Informação compartilhada, se desejado" },
      { key: "usesMedication", label: "Faz uso de medicação atualmente" },
      { key: "medicationDetails", label: "Medicação informada, se souber" },
    ],
  },
  {
    title: "Estado emocional atual",
    fields: [
      { key: "hasAnxietyCrises", label: "Tem crises de ansiedade" },
      { key: "hadDepressiveEpisodes", label: "Já teve episódios depressivos" },
      { key: "hasThoughtControlDifficulty", label: "Sente dificuldade para controlar pensamentos" },
      { key: "worriesExcessively", label: "Costuma se preocupar excessivamente" },
      { key: "feelsOverloaded", label: "Sente sobrecarga emocional" },
      { key: "hasFeelingComprehensionDifficulty", label: "Sente dificuldade para compreender o que sente" },
    ],
  },
  {
    title: "Sono e rotina emocional",
    fields: [
      { key: "hasSleepDifficulty", label: "Tem dificuldade para dormir" },
      { key: "sleepIsRestorative", label: "Sono costuma ser reparador" },
      { key: "feelsEmotionalTiredness", label: "Sente cansaço emocional com frequência" },
      { key: "emotionalRoutine", label: "Rotina emocional nos últimos dias" },
    ],
  },
  {
    title: "Relações e apoio",
    fields: [
      { key: "livesAlone", label: "Mora sozinho(a)" },
      { key: "hasSupport", label: "Tem alguém para conversar quando precisa de apoio emocional" },
      { key: "hadRecentEvent", label: "Passou por perda, mudança ou situação marcante nos últimos dois anos" },
      { key: "recentEventDetails", label: "Situação compartilhada, se desejado" },
    ],
  },
  {
    title: "Expectativa para a sessão",
    fields: [
      { key: "sessionExpectation", label: "O que espera compreender ou esclarecer" },
      { key: "extraInfo", label: "Informação importante antes da sessão" },
    ],
  },
];

function humanize(value: FieldValue) {
  if (value === true) return "Sim";
  if (value === false) return "Não";
  if (value === null || value === undefined || value === "") return "Não informado";
  return String(value);
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatSentAt() {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(new Date());
}

function buildSummary(data: FormPayload, sentAt: string) {
  const personName = humanize(data.fullName);

  return [
    "Mapa Inicial de Clareza Emocional",
    `Pessoa: ${personName}`,
    `Enviado em: ${sentAt}`,
    "",
    ...sections.flatMap((section) => [
      section.title,
      ...section.fields.map((field) => `${field.label}: ${humanize(data[field.key])}`),
      "",
    ]),
  ].join("\n");
}

function buildHtml(data: FormPayload, sentAt: string) {
  const personName = escapeHtml(humanize(data.fullName));

  const sectionHtml = sections
    .map((section) => {
      const rows = section.fields
        .map((field) => {
          const answer = escapeHtml(humanize(data[field.key])).replace(/\n/g, "<br />");
          return `
            <tr>
              <td style="padding: 12px 14px; border-bottom: 1px solid #e6eef3; color: #526171; width: 38%; vertical-align: top; font-weight: 700;">${escapeHtml(field.label)}</td>
              <td style="padding: 12px 14px; border-bottom: 1px solid #e6eef3; color: #172033; vertical-align: top;">${answer}</td>
            </tr>
          `;
        })
        .join("");

      return `
        <section style="margin-top: 22px; border: 1px solid #dcebf1; border-radius: 12px; overflow: hidden; background: #ffffff;">
          <h2 style="margin: 0; padding: 14px 18px; background: #eef8fb; color: #17627f; font-size: 18px; line-height: 1.3;">${escapeHtml(section.title)}</h2>
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse: collapse;">
            ${rows}
          </table>
        </section>
      `;
    })
    .join("");

  return `
    <div style="margin: 0; padding: 28px 0; background: #eef7fb; font-family: Arial, sans-serif; color: #172033;">
      <div style="max-width: 760px; margin: 0 auto; padding: 0 16px;">
        <div style="background: #ffffff; border: 1px solid #dcebf1; border-radius: 16px; overflow: hidden;">
          <div style="padding: 28px 26px; background: linear-gradient(135deg, #f8fcfd 0%, #e7f4f8 100%);">
            <p style="margin: 0 0 8px; color: #28745a; font-size: 13px; font-weight: 700; text-transform: uppercase;">Sessão Clareza Emocional</p>
            <h1 style="margin: 0; color: #172033; font-size: 28px; line-height: 1.2;">Mapa Inicial de Clareza Emocional</h1>
            <p style="margin: 14px 0 0; color: #526171; font-size: 15px; line-height: 1.6;">Resumo organizado das respostas enviadas antes da sessão.</p>
          </div>

          <div style="padding: 24px 26px;">
            <div style="padding: 18px; border-radius: 12px; background: #f7fbfd; border: 1px solid #dcebf1;">
              <p style="margin: 0 0 6px; color: #526171; font-size: 13px; font-weight: 700;">Pessoa</p>
              <p style="margin: 0; color: #17627f; font-size: 22px; font-weight: 800;">${personName}</p>
              <p style="margin: 12px 0 0; color: #526171; font-size: 14px;">Enviado em ${escapeHtml(sentAt)}</p>
            </div>

            ${sectionHtml}
          </div>
        </div>
      </div>
    </div>
  `;
}

export async function POST(request: Request) {
  const data = (await request.json()) as FormPayload;

  const requiredFields = ["fullName", "birthDate", "phone", "mainReason"];
  const missingFields = requiredFields.filter((field) => !data[field]);

  if (missingFields.length > 0) {
    return NextResponse.json(
      { error: "Preencha os campos obrigatórios antes de enviar." },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "Mapa Clareza Emocional <onboarding@resend.dev>";
  const to = process.env.EMAIL_TO ?? fallbackRecipient;
  const sentAt = formatSentAt();
  const summary = buildSummary(data, sentAt);

  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "O envio de e-mail ainda não foi configurado. Defina RESEND_API_KEY nas variáveis de ambiente.",
        summary,
      },
      { status: 500 },
    );
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to,
      subject: `Mapa Inicial de Clareza Emocional - ${data.fullName}`,
      text: summary,
      html: buildHtml(data, sentAt),
    }),
  });

  if (!response.ok) {
    return NextResponse.json(
      { error: "Não foi possível enviar o e-mail agora. Tente novamente em instantes." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
