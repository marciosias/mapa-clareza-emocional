"use client";

import { FormEvent, ReactNode, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  HeartHandshake,
  Loader2,
  Send,
  Sparkles,
} from "lucide-react";

type FormData = {
  fullName: string;
  birthDate: string;
  maritalStatus: string;
  profession: string;
  phone: string;
  mainReason: string;
  situationDuration: string;
  hadTherapy: string;
  hadDiagnosis: string;
  diagnosisDetails: string;
  usesMedication: string;
  medicationDetails: string;
  hasAnxietyCrises: string;
  hadDepressiveEpisodes: string;
  hasThoughtControlDifficulty: string;
  worriesExcessively: string;
  feelsOverloaded: string;
  hasFeelingComprehensionDifficulty: string;
  hasSleepDifficulty: string;
  sleepIsRestorative: string;
  feelsEmotionalTiredness: string;
  emotionalRoutine: string;
  livesAlone: string;
  hasSupport: string;
  hadRecentEvent: string;
  recentEventDetails: string;
  sessionExpectation: string;
  extraInfo: string;
};

const initialData: FormData = {
  fullName: "",
  birthDate: "",
  maritalStatus: "",
  profession: "",
  phone: "",
  mainReason: "",
  situationDuration: "",
  hadTherapy: "",
  hadDiagnosis: "",
  diagnosisDetails: "",
  usesMedication: "",
  medicationDetails: "",
  hasAnxietyCrises: "",
  hadDepressiveEpisodes: "",
  hasThoughtControlDifficulty: "",
  worriesExcessively: "",
  feelsOverloaded: "",
  hasFeelingComprehensionDifficulty: "",
  hasSleepDifficulty: "",
  sleepIsRestorative: "",
  feelsEmotionalTiredness: "",
  emotionalRoutine: "",
  livesAlone: "",
  hasSupport: "",
  hadRecentEvent: "",
  recentEventDetails: "",
  sessionExpectation: "",
  extraInfo: "",
};

const requiredByStep: Record<number, (keyof FormData)[]> = {
  1: ["fullName", "birthDate", "phone"],
  2: ["mainReason"],
};

const durationOptions = [
  "Menos de 3 meses",
  "Entre 3 e 12 meses",
  "Entre 1 e 3 anos",
  "Mais de 3 anos",
];

const totalSteps = 9;

function formatBirthDate(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8);

  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function isValidBirthDate(value: string) {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return false;

  const [dayText, monthText, yearText] = value.split("/");
  const day = Number(dayText);
  const month = Number(monthText);
  const year = Number(yearText);
  const date = new Date(year, month - 1, day);
  const currentYear = new Date().getFullYear();

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day &&
    year >= 1900 &&
    year <= currentYear
  );
}

function formatBrazilianPhone(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);

  if (digits.length <= 2) return digits.length ? `(${digits}` : "";
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }

  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function isValidBrazilianPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (!/^\d{10,11}$/.test(digits)) return false;

  const ddd = Number(digits.slice(0, 2));
  const firstPhoneDigit = digits[2];

  if (ddd < 11 || ddd > 99) return false;
  if (firstPhoneDigit === "0") return false;
  if (digits.length === 11 && firstPhoneDigit !== "9") return false;

  return true;
}

export default function Home() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>(initialData);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const progress = useMemo(() => Math.round(((step + 1) / totalSteps) * 100), [step]);

  const setField = (field: keyof FormData, value: string) => {
    let formattedValue = value;

    if (field === "birthDate") formattedValue = formatBirthDate(value);
    if (field === "phone") formattedValue = formatBrazilianPhone(value);

    setData((current) => ({ ...current, [field]: formattedValue }));
    setMessage("");
  };

  const isMissing = (field: keyof FormData) => touched[field] && !data[field].trim();
  const isBirthDateInvalid =
    touched.birthDate && !!data.birthDate.trim() && !isValidBirthDate(data.birthDate);
  const isPhoneInvalid = touched.phone && !!data.phone.trim() && !isValidBrazilianPhone(data.phone);

  const validateStep = () => {
    const required = requiredByStep[step] ?? [];
    const missing = required.filter((field) => !data[field].trim());

    if (missing.length > 0) {
      setTouched((current) => ({
        ...current,
        ...Object.fromEntries(missing.map((field) => [field, true])),
      }));
      setMessage("Preencha os campos obrigatórios para continuar.");
      return false;
    }

    if (step === 1 && !isValidBirthDate(data.birthDate)) {
      setTouched((current) => ({ ...current, birthDate: true }));
      setMessage("Informe a data de nascimento no formato DD/MM/AAAA.");
      return false;
    }

    if (step === 1 && !isValidBrazilianPhone(data.phone)) {
      setTouched((current) => ({ ...current, phone: true }));
      setMessage("Informe um telefone brasileiro válido com DDD.");
      return false;
    }

    return true;
  };

  const next = () => {
    if (!validateStep()) return;
    setStep((current) => Math.min(current + 1, totalSteps - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const back = () => {
    setStep((current) => Math.max(current - 1, 0));
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const required = ["fullName", "birthDate", "phone", "mainReason"] as const;
    const missing = required.filter((field) => !data[field].trim());

    if (missing.length > 0) {
      setTouched((current) => ({
        ...current,
        ...Object.fromEntries(missing.map((field) => [field, true])),
      }));
      setStep(missing.includes("mainReason") ? 2 : 1);
      setMessage("Alguns campos obrigatórios ainda precisam ser preenchidos.");
      return;
    }

    if (!isValidBirthDate(data.birthDate)) {
      setTouched((current) => ({ ...current, birthDate: true }));
      setStep(1);
      setMessage("Informe a data de nascimento no formato DD/MM/AAAA.");
      return;
    }

    if (!isValidBrazilianPhone(data.phone)) {
      setTouched((current) => ({ ...current, phone: true }));
      setStep(1);
      setMessage("Informe um telefone brasileiro válido com DDD.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    try {
      const response = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error ?? "Não foi possível enviar as respostas.");
      }

      setSent(true);
      setMessage("Respostas enviadas com sucesso. Obrigado por compartilhar seu momento.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível enviar as respostas.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="page-shell">
      <section className="form-panel" aria-labelledby="page-title">
        <div className="brand-row">
          <span className="brand-mark">
            <HeartHandshake size={22} aria-hidden="true" />
          </span>
          <span>Sessão Clareza Emocional</span>
        </div>

        <header className="hero">
          <p className="eyebrow">Mapa de preparação</p>
          <h1 id="page-title">Mapa Inicial de Clareza Emocional</h1>
          <p>
            Este mapa inicial ajuda a compreender melhor o seu momento atual e torna a Sessão
            Clareza Emocional mais objetiva e acolhedora.
          </p>
        </header>

        <div className="progress-wrap" aria-label={`Progresso: ${progress}%`}>
          <span>
            Etapa {step + 1} de {totalSteps}
          </span>
          <div className="progress-track">
            <div className="progress-bar" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <form onSubmit={submit} className="form-body">
          {step === 0 && (
            <StepCard
              icon={<Sparkles size={24} aria-hidden="true" />}
              title="Boas-vindas"
              text="Antes da sua Sessão Clareza Emocional, responda este breve mapa inicial. Não existem respostas certas ou erradas. Responda com tranquilidade e sinceridade."
            />
          )}

          {step === 1 && (
            <fieldset>
              <legend>Dados iniciais</legend>
              <TextInput
                label="Nome completo"
                value={data.fullName}
                onChange={(value) => setField("fullName", value)}
                onBlur={() => setTouched((current) => ({ ...current, fullName: true }))}
                required
                error={isMissing("fullName")}
              />
              <TextInput
                label="Data de nascimento"
                placeholder="DD/MM/AAAA"
                inputMode="numeric"
                maxLength={10}
                autoComplete="bday"
                value={data.birthDate}
                onChange={(value) => setField("birthDate", value)}
                onBlur={() => setTouched((current) => ({ ...current, birthDate: true }))}
                required
                error={isMissing("birthDate") || isBirthDateInvalid}
                errorMessage={
                  isBirthDateInvalid
                    ? "Informe uma data válida no formato DD/MM/AAAA."
                    : undefined
                }
              />
              <TextInput
                label="Estado civil"
                value={data.maritalStatus}
                onChange={(value) => setField("maritalStatus", value)}
              />
              <TextInput
                label="Profissão"
                value={data.profession}
                onChange={(value) => setField("profession", value)}
              />
              <TextInput
                label="Telefone/WhatsApp"
                type="tel"
                placeholder="(00) 00000-0000"
                inputMode="tel"
                maxLength={15}
                autoComplete="tel"
                value={data.phone}
                onChange={(value) => setField("phone", value)}
                onBlur={() => setTouched((current) => ({ ...current, phone: true }))}
                required
                error={isMissing("phone") || isPhoneInvalid}
                errorMessage={
                  isPhoneInvalid ? "Informe um telefone brasileiro válido com DDD." : undefined
                }
              />
            </fieldset>
          )}

          {step === 2 && (
            <fieldset>
              <legend>Motivo principal</legend>
              <TextArea
                label="Qual foi o principal motivo que fez você procurar a Sessão Clareza Emocional neste momento da sua vida?"
                value={data.mainReason}
                onChange={(value) => setField("mainReason", value)}
                onBlur={() => setTouched((current) => ({ ...current, mainReason: true }))}
                required
                error={isMissing("mainReason")}
              />
              <ChoiceGroup
                label="Há quanto tempo você percebe essa situação?"
                value={data.situationDuration}
                options={durationOptions}
                onChange={(value) => setField("situationDuration", value)}
              />
            </fieldset>
          )}

          {step === 3 && (
            <fieldset>
              <legend>Histórico emocional</legend>
              <YesNo
                label="Você já fez terapia anteriormente?"
                value={data.hadTherapy}
                onChange={(value) => setField("hadTherapy", value)}
              />
              <YesNo
                label="Você já recebeu algum diagnóstico psicológico ou psiquiátrico?"
                value={data.hadDiagnosis}
                onChange={(value) => setField("hadDiagnosis", value)}
              />
              {data.hadDiagnosis === "Sim" && (
                <TextInput
                  label="Se desejar, informe qual diagnóstico recebeu."
                  value={data.diagnosisDetails}
                  onChange={(value) => setField("diagnosisDetails", value)}
                />
              )}
              <YesNo
                label="Você faz uso de medicação atualmente?"
                value={data.usesMedication}
                onChange={(value) => setField("usesMedication", value)}
              />
              {data.usesMedication === "Sim" && (
                <TextInput
                  label="Informe o nome da medicação, se souber."
                  value={data.medicationDetails}
                  onChange={(value) => setField("medicationDetails", value)}
                />
              )}
            </fieldset>
          )}

          {step === 4 && (
            <fieldset>
              <legend>Estado emocional atual</legend>
              <YesNo
                label="Você tem crises de ansiedade?"
                value={data.hasAnxietyCrises}
                onChange={(value) => setField("hasAnxietyCrises", value)}
              />
              <YesNo
                label="Você já teve episódios depressivos?"
                value={data.hadDepressiveEpisodes}
                onChange={(value) => setField("hadDepressiveEpisodes", value)}
              />
              <YesNo
                label="Você sente dificuldade para controlar seus pensamentos?"
                value={data.hasThoughtControlDifficulty}
                onChange={(value) => setField("hasThoughtControlDifficulty", value)}
              />
              <YesNo
                label="Você costuma se preocupar excessivamente?"
                value={data.worriesExcessively}
                onChange={(value) => setField("worriesExcessively", value)}
              />
              <YesNo
                label="Você sente que está emocionalmente sobrecarregado(a)?"
                value={data.feelsOverloaded}
                onChange={(value) => setField("feelsOverloaded", value)}
              />
              <YesNo
                label="Você sente dificuldade para compreender o que está sentindo?"
                value={data.hasFeelingComprehensionDifficulty}
                onChange={(value) => setField("hasFeelingComprehensionDifficulty", value)}
              />
            </fieldset>
          )}

          {step === 5 && (
            <fieldset>
              <legend>Sono e rotina emocional</legend>
              <YesNo
                label="Você tem dificuldade para dormir?"
                value={data.hasSleepDifficulty}
                onChange={(value) => setField("hasSleepDifficulty", value)}
              />
              <YesNo
                label="Seu sono costuma ser reparador?"
                value={data.sleepIsRestorative}
                onChange={(value) => setField("sleepIsRestorative", value)}
              />
              <YesNo
                label="Você sente cansaço emocional com frequência?"
                value={data.feelsEmotionalTiredness}
                onChange={(value) => setField("feelsEmotionalTiredness", value)}
              />
              <TextArea
                label="Como você descreveria sua rotina emocional nos últimos dias?"
                value={data.emotionalRoutine}
                onChange={(value) => setField("emotionalRoutine", value)}
              />
            </fieldset>
          )}

          {step === 6 && (
            <fieldset>
              <legend>Relações e apoio</legend>
              <YesNo
                label="Você mora sozinho(a)?"
                value={data.livesAlone}
                onChange={(value) => setField("livesAlone", value)}
              />
              <YesNo
                label="Você sente que tem alguém com quem pode conversar quando precisa de apoio emocional?"
                value={data.hasSupport}
                onChange={(value) => setField("hasSupport", value)}
              />
              <YesNo
                label="Você passou por alguma perda, mudança ou situação marcante nos últimos dois anos?"
                value={data.hadRecentEvent}
                onChange={(value) => setField("hadRecentEvent", value)}
              />
              {data.hadRecentEvent === "Sim" && (
                <TextArea
                  label="Se desejar, descreva brevemente essa situação."
                  value={data.recentEventDetails}
                  onChange={(value) => setField("recentEventDetails", value)}
                />
              )}
            </fieldset>
          )}

          {step === 7 && (
            <fieldset>
              <legend>Expectativa para a sessão</legend>
              <TextArea
                label="O que você espera compreender ou esclarecer durante a Sessão Clareza Emocional?"
                value={data.sessionExpectation}
                onChange={(value) => setField("sessionExpectation", value)}
              />
              <TextArea
                label="Existe alguma informação importante que você gostaria de compartilhar antes da sessão?"
                value={data.extraInfo}
                onChange={(value) => setField("extraInfo", value)}
              />
            </fieldset>
          )}

          {step === 8 && (
            <StepCard
              icon={<Check size={24} aria-hidden="true" />}
              title={sent ? "Respostas enviadas" : "Finalização"}
              text={
                sent
                  ? "Obrigado. Suas respostas foram enviadas e ajudarão a preparar sua sessão com mais clareza."
                  : "Obrigado por preencher o Mapa Inicial de Clareza Emocional. Suas respostas ajudarão a tornar sua sessão mais objetiva, acolhedora e produtiva."
              }
            />
          )}

          {message && (
            <p className={sent ? "status success" : "status"} role="status">
              {message}
            </p>
          )}

          <div className="actions">
            {step > 0 && !sent && (
              <button type="button" className="secondary-button" onClick={back}>
                <ArrowLeft size={18} aria-hidden="true" />
                Voltar
              </button>
            )}
            {step < totalSteps - 1 && (
              <button type="button" className="primary-button" onClick={next}>
                {step === 0 ? "Iniciar" : "Continuar"}
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            )}
            {step === totalSteps - 1 && !sent && (
              <button type="submit" className="primary-button" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Loader2 className="spin" size={18} aria-hidden="true" />
                ) : (
                  <Send size={18} aria-hidden="true" />
                )}
                Enviar respostas
              </button>
            )}
          </div>
        </form>
      </section>
    </main>
  );
}

function StepCard({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="step-card">
      <span className="step-icon">{icon}</span>
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  );
}

function TextInput({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  inputMode,
  maxLength,
  autoComplete,
  required,
  error,
  errorMessage,
  onBlur,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  inputMode?: "numeric" | "text" | "tel";
  maxLength?: number;
  autoComplete?: string;
  required?: boolean;
  error?: boolean;
  errorMessage?: string;
  onBlur?: () => void;
}) {
  return (
    <label className="field">
      <span>
        {label}
        {required && <strong> *</strong>}
      </span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        inputMode={inputMode}
        maxLength={maxLength}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        aria-invalid={error}
      />
      {error && <small>{errorMessage ?? "Este campo é obrigatório."}</small>}
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
  required,
  error,
  onBlur,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  error?: boolean;
  onBlur?: () => void;
}) {
  return (
    <label className="field">
      <span>
        {label}
        {required && <strong> *</strong>}
      </span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        aria-invalid={error}
        rows={5}
      />
      {error && <small>Este campo é obrigatório.</small>}
    </label>
  );
}

function YesNo({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return <ChoiceGroup label={label} value={value} options={["Sim", "Não"]} onChange={onChange} />;
}

function ChoiceGroup({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="choice-field">
      <p>{label}</p>
      <div className="choice-grid">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            className={value === option ? "choice active" : "choice"}
            onClick={() => onChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
