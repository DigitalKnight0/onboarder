"use client";
import Image from "next/image";
import { ChangeEvent, FormEvent, useMemo, useState } from "react";

type Step = 1 | 2 | 3 | 4;
type FormState = {
  email: string; fullName: string; age: string; identityNumber: string; phone: string;
  maritalStatus: string; ethnicity: string; address: string; city: string; country: string;
  timezone: string; languageStrengths: string; accentProfile: string; equipmentSetup: string;
  recordingEnvironment: string; availability: string; priorExperience: string;
  portfolioLink: string; selfDescription: string; aiDeclaration: boolean; scriptAcknowledgement: boolean;
};
type FileState = { photo: File | null; voiceSample: File | null };
type FieldName = keyof FormState | keyof FileState;
type FieldErrors = Partial<Record<FieldName, string>>;
type CountryOption = { code: string; dialCode: string; timezone: string };

const TEAM_NAME = "Channel Hiring Team";
const initialState: FormState = {
  email: "", fullName: "", age: "", identityNumber: "", phone: "", maritalStatus: "",
  ethnicity: "", address: "", city: "", country: "", timezone: "", languageStrengths: "",
  accentProfile: "", equipmentSetup: "", recordingEnvironment: "", availability: "",
  priorExperience: "", portfolioLink: "", selfDescription: "", aiDeclaration: false, scriptAcknowledgement: false
};
const voiceIntroduction = "Start the recording by clearly introducing yourself with your full name, current city and country, and one short line about your voiceover background. Then read the script below.";
const voiceScript = "Hello, and welcome to our channel. Today, we are turning a complex topic into a clear story you can follow with confidence. As you listen, pay attention to pacing, warmth, and clarity, because every strong voice makes the audience feel guided, informed, and ready for what comes next.";
const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const countries: CountryOption[] = [
  { code: "AE", dialCode: "+971", timezone: "Asia/Dubai" }, { code: "AU", dialCode: "+61", timezone: "Australia/Sydney" },
  { code: "CA", dialCode: "+1", timezone: "America/Toronto" }, { code: "DE", dialCode: "+49", timezone: "Europe/Berlin" },
  { code: "EG", dialCode: "+20", timezone: "Africa/Cairo" }, { code: "ES", dialCode: "+34", timezone: "Europe/Madrid" },
  { code: "FR", dialCode: "+33", timezone: "Europe/Paris" }, { code: "GB", dialCode: "+44", timezone: "Europe/London" },
  { code: "IN", dialCode: "+91", timezone: "Asia/Kolkata" }, { code: "IT", dialCode: "+39", timezone: "Europe/Rome" },
  { code: "MY", dialCode: "+60", timezone: "Asia/Kuala_Lumpur" }, { code: "NG", dialCode: "+234", timezone: "Africa/Lagos" },
  { code: "PH", dialCode: "+63", timezone: "Asia/Manila" }, { code: "PK", dialCode: "+92", timezone: "Asia/Karachi" },
  { code: "QA", dialCode: "+974", timezone: "Asia/Qatar" }, { code: "SA", dialCode: "+966", timezone: "Asia/Riyadh" },
  { code: "SG", dialCode: "+65", timezone: "Asia/Singapore" }, { code: "TR", dialCode: "+90", timezone: "Europe/Istanbul" },
  { code: "US", dialCode: "+1", timezone: "America/New_York" }, { code: "ZA", dialCode: "+27", timezone: "Africa/Johannesburg" }
].sort((a, b) => (regionNames.of(a.code) ?? a.code).localeCompare(regionNames.of(b.code) ?? b.code, "en"));
const timezones = Intl.supportedValuesOf("timeZone");
const roleHighlights = [
  "Role: Voiceover Artist for an English-language YouTube channel",
  `Team: ${TEAM_NAME}`,
  "Focus: Clear delivery, strong pacing, natural tone, and audience retention",
  "Round purpose: Verify communication style, recording quality, and role fit",
  "Expected materials: Personal details, recent photo, background summary, and voice sample"
];
const stepLabels = ["Role details", "Candidate profile", "Voiceover test", "Complete"];
const countryLabel = (code: string) => regionNames.of(code) ?? code;
const digitsOnly = (value: string) => value.replace(/\D/g, "");
const cleanPhone = (value: string) => {
  const cleaned = value.replace(/[^\d+\s()-]/g, "");
  return `${cleaned.trim().startsWith("+") ? "+" : ""}${cleaned.replace(/\D/g, "")}`;
};
const formatPhone = (value: string) => {
  const cleaned = cleanPhone(value);
  if (!cleaned) return "";
  const digits = cleaned.startsWith("+") ? cleaned.slice(1) : cleaned;
  const groups = digits.match(/.{1,3}/g)?.join(" ") ?? digits;
  return cleaned.startsWith("+") ? `+${groups}` : groups;
};
const inferCountry = (value: string) => {
  const phone = cleanPhone(value);
  return phone.startsWith("+") ? [...countries].sort((a, b) => b.dialCode.length - a.dialCode.length).find((c) => phone.startsWith(c.dialCode)) ?? null : null;
};
const validUrl = (value: string) => { try { const url = new URL(value); return url.protocol === "http:" || url.protocol === "https:"; } catch { return false; } };
function validateField(name: FieldName, form: FormState, files: FileState) {
  switch (name) {
    case "email": return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) ? "" : "Enter a valid email address.";
    case "fullName": return /^[A-Za-z][A-Za-z\s.'-]{1,}$/.test(form.fullName.trim()) ? "" : "Enter your full name using letters only.";
    case "age": { const age = Number(form.age); return Number.isInteger(age) && age >= 18 && age <= 99 ? "" : "Enter an age between 18 and 99."; }
    case "identityNumber": return /^[A-Za-z0-9-]{5,24}$/.test(form.identityNumber.trim()) ? "" : "Use 5 to 24 letters, numbers, or dashes only.";
    case "phone": { const count = digitsOnly(form.phone); return count.length >= 8 && count.length <= 15 ? "" : "Enter a valid phone number with country code."; }
    case "maritalStatus": return form.maritalStatus ? "" : "Select your marital status.";
    case "ethnicity": return form.ethnicity.trim().length >= 2 ? "" : "Enter your ethnicity.";
    case "address": return form.address.trim().length >= 8 ? "" : "Enter a complete address.";
    case "city": return form.city.trim().length >= 2 ? "" : "Enter your city.";
    case "country": return form.country ? "" : "Select your country.";
    case "timezone": return form.timezone ? "" : "Select your timezone.";
    case "languageStrengths": return form.languageStrengths.trim().length >= 10 ? "" : "Describe your languages and strengths in more detail.";
    case "accentProfile": return form.accentProfile.trim().length >= 3 ? "" : "Enter your accent profile.";
    case "equipmentSetup": return form.equipmentSetup.trim().length >= 6 ? "" : "Describe your recording setup.";
    case "recordingEnvironment": return form.recordingEnvironment.trim().length >= 6 ? "" : "Describe your recording environment.";
    case "availability": return form.availability.trim().length >= 3 ? "" : "Enter your availability.";
    case "priorExperience": return form.priorExperience.trim().length >= 20 ? "" : "Add a short but meaningful experience summary.";
    case "portfolioLink": return !form.portfolioLink.trim() || validUrl(form.portfolioLink.trim()) ? "" : "Enter a valid http or https link.";
    case "selfDescription": return form.selfDescription.trim().length >= 20 ? "" : "Write at least a short introduction about yourself.";
    case "aiDeclaration": return form.aiDeclaration ? "" : "You must confirm the audio is your natural voice.";
    case "scriptAcknowledgement": return form.scriptAcknowledgement ? "" : "You must confirm that you will record the required introduction and script.";
    case "photo": if (!files.photo) return "Upload a recent photograph."; if (!files.photo.type.startsWith("image/")) return "Photo must be an image file."; return files.photo.size <= 10485760 ? "" : "Photo must be 10 MB or smaller.";
    case "voiceSample": if (!files.voiceSample) return "Upload your recorded voice sample."; if (!files.voiceSample.type.startsWith("audio/")) return "Voice sample must be an audio file."; return files.voiceSample.size <= 20971520 ? "" : "Voice sample must be 20 MB or smaller.";
    default: return "";
  }
}
const getStepFields = (step: Step): FieldName[] => step === 1 ? ["email"] : step === 2 ? ["fullName", "age", "identityNumber", "phone", "maritalStatus", "ethnicity", "address", "city", "country", "timezone", "languageStrengths", "accentProfile", "equipmentSetup", "recordingEnvironment", "availability", "priorExperience", "portfolioLink", "selfDescription", "photo"] : step === 3 ? ["scriptAcknowledgement", "aiDeclaration", "voiceSample"] : [];
const fieldClass = (errors: FieldErrors, name: FieldName, extra = "") => `field${errors[name] ? " invalid" : ""}${extra ? ` ${extra}` : ""}`;

export default function HomePage() {
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<FormState>(initialState);
  const [files, setFiles] = useState<FileState>({ photo: null, voiceSample: null });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const completion = useMemo(() => `${step * 25}%`, [step]);
  const updateField = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = event.target; const fieldName = name as keyof FormState;
    setForm((current) => {
      let nextValue: string | boolean = type === "checkbox" ? (event.target as HTMLInputElement).checked : value;
      if (fieldName === "age" && typeof nextValue === "string") nextValue = digitsOnly(nextValue).slice(0, 2);
      if (fieldName === "identityNumber" && typeof nextValue === "string") nextValue = nextValue.replace(/[^A-Za-z0-9-]/g, "").slice(0, 24);
      if (fieldName === "phone" && typeof nextValue === "string") nextValue = formatPhone(nextValue).slice(0, 24);
      const nextForm = { ...current, [fieldName]: nextValue } as FormState;
      if (fieldName === "phone" && typeof nextValue === "string") { const inferred = inferCountry(nextValue); if (inferred) { nextForm.country = inferred.code; nextForm.timezone = inferred.timezone; } }
      if (fieldName === "country" && typeof nextValue === "string") { const selected = countries.find((c) => c.code === nextValue); if (selected) { if (!digitsOnly(current.phone)) nextForm.phone = `${selected.dialCode} `; nextForm.timezone = selected.timezone; } }
      setErrors((currentErrors) => ({ ...currentErrors, [fieldName]: validateField(fieldName, nextForm, files), ...(fieldName === "phone" ? { country: validateField("country", nextForm, files), timezone: validateField("timezone", nextForm, files) } : {}), ...(fieldName === "country" ? { phone: validateField("phone", nextForm, files), timezone: validateField("timezone", nextForm, files) } : {}) }));
      return nextForm;
    });
  };
  const updateFile = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0] ?? null; const fieldName = event.target.name as keyof FileState;
    setFiles((current) => { const nextFiles = { ...current, [fieldName]: selectedFile }; setErrors((currentErrors) => ({ ...currentErrors, [fieldName]: validateField(fieldName, form, nextFiles) })); return nextFiles; });
  };
  const validateStep = (currentStep: Step) => {
    const nextErrors = getStepFields(currentStep).reduce<FieldErrors>((result, field) => { const message = validateField(field, form, files); if (message) result[field] = message; return result; }, {});
    setErrors((current) => ({ ...current, ...nextErrors }));
    return Object.values(nextErrors)[0] ?? "";
  };
  const nextStep = () => { const validationError = validateStep(step); if (validationError) return setError(validationError); setError(""); setStep((current) => Math.min(4, current + 1) as Step); };
  const previousStep = () => { setError(""); setStep((current) => Math.max(1, current - 1) as Step); };
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const validationError = validateStep(3); if (validationError) return setError(validationError);
    setIsSubmitting(true); setError("");
    try {
      const payload = new FormData(); Object.entries(form).forEach(([key, value]) => payload.append(key, String(value)));
      if (files.photo) payload.append("photo", files.photo); if (files.voiceSample) payload.append("voiceSample", files.voiceSample);
      const response = await fetch("/api/submit", { method: "POST", body: payload }); if (!response.ok) throw new Error("Submission failed"); setStep(4);
    } catch (submissionError) { console.error(submissionError); setError("We could not submit your application. Please try again."); }
    finally { setIsSubmitting(false); }
  };
  const inlineError = (name: FieldName) => errors[name] ? <p className="field-error">{errors[name]}</p> : null;
  return (
    <main className="shell"><section className="hero-panel"><div className="hero-copy"><span className="eyebrow">Candidate Screening Round</span><h1>Voiceover Artist Application</h1><p>A guided screening flow for English-language voice talent applying to the YouTube content team.</p></div><div className="hero-brand"><Image src="/company-logo.png" alt={`${TEAM_NAME} logo`} width={220} height={220} className="brand-mark" priority /></div></section><section className="form-panel"><div className="progress-header"><div><span className="eyebrow">Application Flow</span><h2>{stepLabels[step - 1]}</h2></div><div className="progress-meta"><span>{completion}</span></div></div><div className="progress-track" aria-hidden="true"><span style={{ width: completion }} /></div><ol className="step-list">{stepLabels.map((label, index) => { const itemStep = index + 1; const status = itemStep < step ? "done" : itemStep === step ? "active" : "upcoming"; return <li key={label} className={`step-item ${status}`}><span>{itemStep}</span><p>{label}</p></li>; })}</ol><form onSubmit={handleSubmit}>
      {step === 1 && <div className="step-grid"><div className="content-card feature-card"><span className="section-kicker">Role Snapshot</span><ul className="detail-list">{roleHighlights.map((item) => <li key={item}>{item}</li>)}</ul></div><div className="content-card"><label className={fieldClass(errors, "email")}><span>Email address</span><input type="email" name="email" placeholder="name@example.com" value={form.email} onChange={updateField} required />{inlineError("email")}</label><p className="support-copy">Use an email address you actively monitor. Application updates and any next-step invitations will be sent there.</p></div></div>}
      {step === 2 && <div className="step-grid"><div className="content-card form-columns">
        <label className={fieldClass(errors, "fullName")}><span>Full name</span><input name="fullName" value={form.fullName} onChange={updateField} required />{inlineError("fullName")}</label>
        <label className={fieldClass(errors, "age")}><span>Age</span><input name="age" value={form.age} onChange={updateField} inputMode="numeric" placeholder="18" required />{inlineError("age")}</label>
        <label className={fieldClass(errors, "identityNumber")}><span>Identity number</span><input name="identityNumber" value={form.identityNumber} onChange={updateField} placeholder="National ID / passport number" required />{inlineError("identityNumber")}</label>
        <label className={fieldClass(errors, "phone")}><span>Phone</span><input name="phone" value={form.phone} onChange={updateField} inputMode="tel" placeholder="+92 300 123 4567" required />{inlineError("phone")}</label>
        <label className={fieldClass(errors, "maritalStatus")}><span>Marital status</span><select name="maritalStatus" value={form.maritalStatus} onChange={updateField} required><option value="">Select</option><option value="Single">Single</option><option value="Married">Married</option><option value="Divorced">Divorced</option><option value="Widowed">Widowed</option><option value="Prefer not to say">Prefer not to say</option></select>{inlineError("maritalStatus")}</label>
        <label className={fieldClass(errors, "ethnicity")}><span>Ethnicity</span><input name="ethnicity" value={form.ethnicity} onChange={updateField} required />{inlineError("ethnicity")}</label>
        <label className={fieldClass(errors, "address", "field-span-2")}><span>Address</span><input name="address" value={form.address} onChange={updateField} required />{inlineError("address")}</label>
        <label className={fieldClass(errors, "city")}><span>City</span><input name="city" value={form.city} onChange={updateField} required />{inlineError("city")}</label>
        <label className={fieldClass(errors, "country")}><span>Country</span><select name="country" value={form.country} onChange={updateField} required><option value="">Select country</option>{countries.map((country) => <option key={country.code} value={country.code}>{countryLabel(country.code)} ({country.dialCode})</option>)}</select>{inlineError("country")}</label>
        <label className={fieldClass(errors, "timezone")}><span>Timezone</span><select name="timezone" value={form.timezone} onChange={updateField} required><option value="">Select timezone</option>{timezones.map((timezone) => <option key={timezone} value={timezone}>{timezone.replaceAll("_", " ")}</option>)}</select>{inlineError("timezone")}</label>
        <label className={fieldClass(errors, "languageStrengths", "field-span-2")}><span>Languages and strengths</span><input name="languageStrengths" value={form.languageStrengths} onChange={updateField} placeholder="Example: English narration, conversational delivery, commercial reads" required />{inlineError("languageStrengths")}</label>
        <label className={fieldClass(errors, "accentProfile")}><span>Accent profile</span><input name="accentProfile" value={form.accentProfile} onChange={updateField} placeholder="Example: Neutral US, British, Mid-Atlantic" required />{inlineError("accentProfile")}</label>
        <label className={fieldClass(errors, "availability")}><span>Availability</span><input name="availability" value={form.availability} onChange={updateField} placeholder="Example: Weeknights, weekends, 10 hours/week" required />{inlineError("availability")}</label>
        <label className={fieldClass(errors, "equipmentSetup")}><span>Recording setup</span><input name="equipmentSetup" value={form.equipmentSetup} onChange={updateField} placeholder="Microphone, interface, software" required />{inlineError("equipmentSetup")}</label>
        <label className={fieldClass(errors, "recordingEnvironment")}><span>Recording environment</span><input name="recordingEnvironment" value={form.recordingEnvironment} onChange={updateField} placeholder="Home booth, treated room, studio access" required />{inlineError("recordingEnvironment")}</label>
        <label className={fieldClass(errors, "priorExperience", "field-span-2")}><span>Prior experience</span><textarea name="priorExperience" value={form.priorExperience} onChange={updateField} rows={4} placeholder="Describe voiceover, acting, narration, livestreaming, or channel work." required />{inlineError("priorExperience")}</label>
        <label className={fieldClass(errors, "portfolioLink", "field-span-2")}><span>Portfolio or sample link</span><input name="portfolioLink" value={form.portfolioLink} onChange={updateField} placeholder="https://example.com/reel" />{inlineError("portfolioLink")}</label>
        <label className={fieldClass(errors, "selfDescription", "field-span-2")}><span>Short self-description</span><textarea name="selfDescription" value={form.selfDescription} onChange={updateField} rows={5} placeholder="Tell us who you are, what kind of voice you have, and why this role fits you." required />{inlineError("selfDescription")}</label>
        <label className={fieldClass(errors, "photo", "field-span-2")}><span>Recent photograph</span><input type="file" name="photo" accept="image/*" onChange={updateFile} required />{inlineError("photo")}</label>
      </div></div>}
      {step === 3 && <div className="step-grid"><div className="content-card feature-card"><span className="section-kicker">Voiceover Test Instructions</span><p className="voice-intro">{voiceIntroduction}</p><p className="voice-script">{voiceScript}</p></div><div className="content-card"><div className="warning-box"><strong>Important:</strong> Record a short spoken introduction first, then read the provided script in your natural voice. Do not use AI-generated voices, cloned voices, or synthetic enhancement that changes your performance.</div><label className={fieldClass(errors, "scriptAcknowledgement", "field-check")}><input type="checkbox" name="scriptAcknowledgement" checked={form.scriptAcknowledgement} onChange={updateField} /><span>I will introduce myself first, then record the full script in my own voice.</span></label>{inlineError("scriptAcknowledgement")}<label className={fieldClass(errors, "aiDeclaration", "field-check")}><input type="checkbox" name="aiDeclaration" checked={form.aiDeclaration} onChange={updateField} /><span>I confirm that this submission does not use AI voice generation.</span></label>{inlineError("aiDeclaration")}<label className={fieldClass(errors, "voiceSample")}><span>Upload your voice sample</span><input type="file" name="voiceSample" accept="audio/*" onChange={updateFile} required />{inlineError("voiceSample")}</label><p className="support-copy">Accepted formats depend on the browser, but `.mp3`, `.wav`, `.m4a`, and `.aac` are typically fine. Keep the file concise, clearly recorded, and include your spoken introduction before the script.</p></div></div>}
      {step === 4 && <div className="content-card final-card"><span className="section-kicker">Application Received</span><h3>Thank you for your submission.</h3><p>Your screening materials have been sent to the recruitment inbox for review. If you are shortlisted, the {TEAM_NAME.toLowerCase()} will contact you using <strong>{form.email}</strong>.</p></div>}
      {error ? <p className="error-banner">{error}</p> : null}
      {step < 4 && <div className="actions"><button type="button" className="secondary-button" onClick={previousStep} disabled={step === 1 || isSubmitting}>Back</button>{step < 3 ? <button type="button" className="primary-button" onClick={nextStep}>Continue</button> : <button type="submit" className="primary-button" disabled={isSubmitting}>{isSubmitting ? "Submitting..." : "Submit application"}</button>}</div>}
    </form></section></main>
  );
}