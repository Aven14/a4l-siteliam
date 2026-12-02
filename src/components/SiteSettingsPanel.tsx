import { useState, type FormEvent } from "react";
import { defaultSettings, useSite, type SiteSettings } from "../store/site";

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  span?: boolean;
  textarea?: boolean;
  type?: string;
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  span,
  textarea,
  type = "text",
}: FieldProps) {
  return (
    <label className={span ? "form-field form-span" : "form-field"}>
      <span className="form-label">{label}</span>
      {textarea ? (
        <textarea
          className="form-input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
        />
      ) : (
        <input
          className="form-input"
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
        />
      )}
    </label>
  );
}

export default function SiteSettingsPanel({
  onSaved,
}: {
  onSaved: (message: string) => void;
}) {
  const { settings, saveSettings } = useSite();
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function set<K extends keyof SiteSettings>(key: K, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next: SiteSettings = {
      ...draft,
      name: draft.name.trim() || defaultSettings.name,
      tagline: draft.tagline.trim(),
      footerNote: draft.footerNote.trim(),
      phone: draft.phone.trim(),
      email: draft.email.trim(),
      adminEmail: draft.adminEmail.trim(),
      legal: draft.legal.trim(),
    };
    setSaving(true);
    try {
      await saveSettings(next);
      setDraft(next);
      setError("");
      onSaved("Informations du site enregistrées.");
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Enregistrement impossible.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel-head">
        <div>
          <h2 className="admin-panel-title">Informations du site</h2>
          <p className="admin-panel-sub">
            Le nom, les coordonnées et les textes affichés dans l'en-tête, le pied de
            page et sur l'accueil.
          </p>
        </div>
      </div>

      <form onSubmit={submit}>
        <div className="form-grid">
          <Field label="Nom du site" value={draft.name} onChange={(v) => set("name", v)} />
          <Field
            label="Sous-titre"
            value={draft.tagline}
            onChange={(v) => set("tagline", v)}
            placeholder="concession automobile"
          />
          <Field
            label="Téléphone"
            value={draft.phone}
            onChange={(v) => set("phone", v)}
            type="tel"
            placeholder="04 00 00 00 00"
          />
          <Field
            label="E-mail"
            value={draft.email}
            onChange={(v) => set("email", v)}
            type="email"
            placeholder="contact@hall9.fr"
            span
          />
          <Field
            label="E-mail de récupération (mot de passe oublié)"
            value={draft.adminEmail}
            onChange={(v) => set("adminEmail", v)}
            type="email"
            span
            placeholder="contact@hall9.fr"
          />
          <Field
            label="Note d'accueil du pied de page"
            value={draft.footerNote}
            onChange={(v) => set("footerNote", v)}
            textarea
            span
          />
          <Field
            label="Mentions en bas de page"
            value={draft.legal}
            onChange={(v) => set("legal", v)}
            placeholder="toutes les voitures présentées sont fictives."
          />
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="settings-actions">
          <button type="submit" className="btn btn-solid btn-sm" disabled={saving}>
            {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setDraft(defaultSettings)}
          >
            Rétablir les textes d'origine
          </button>
        </div>
      </form>
    </div>
  );
}
