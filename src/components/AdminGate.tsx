import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAdminAuth } from "../store/admin";
import Icon from "./Icon";

export default function AdminGate() {
  const { signIn } = useAdminAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!password.trim()) {
      setError("Entrez le mot de passe.");
      return;
    }
    setBusy(true);
    try {
      const ok = await signIn(password);
      if (!ok) {
        setError("Mot de passe incorrect.");
        return;
      }
      setError("");
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Connexion impossible pour le moment.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="section admin-gate-section">
      <div className="shell">
        <div className="admin-gate">
          <p className="page-meta">Accès réservé</p>
          <h1 className="admin-gate-title">Gestion du parc</h1>
          <p className="admin-gate-text">
            Le mot de passe donne accès aux voitures, aux pages et aux informations du
            site. Il n'est affiché nulle part sur le site.
          </p>

          <form className="gate-form" onSubmit={submit}>
            <label className="form-field">
              <span className="form-label">Mot de passe</span>
              <input
                className="form-input"
                type="password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                autoComplete="current-password"
                autoFocus
              />
            </label>

            {error && <p className="form-error">{error}</p>}

            <button type="submit" className="btn btn-solid" disabled={busy}>
              <Icon name="lock" size={15} />
              {busy ? "Vérification…" : "Entrer"}
            </button>
          </form>

          <div className="gate-foot">
            <Link to="/" className="gate-link">
              Retour au site
            </Link>
            <Link to="/stock" className="gate-link">
              Voir le stock
            </Link>
          </div>

          <p className="gate-note">
            La session est vérifiée par le serveur et reste ouverte huit heures. En cas
            d'oubli, le mot de passe se réinitialise depuis l'hébergement du site.
          </p>
        </div>
      </div>
    </section>
  );
}
