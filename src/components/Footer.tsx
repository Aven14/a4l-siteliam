import { Link } from "react-router-dom";
import { useCars } from "../store/cars";
import { useSite } from "../store/site";
import Icon from "./Icon";

export default function Footer() {
  const { pages } = useCars();
  const { settings } = useSite();

  const hasContact = Boolean(settings.phone.trim() || settings.email.trim());

  return (
    <footer className="site-footer">
      <div className={hasContact ? "shell footer-grid" : "shell footer-grid footer-grid-slim"}>
        <div className="footer-brand">
          <p className="footer-wordmark">{settings.name}</p>
          {settings.footerNote && <p className="footer-note">{settings.footerNote}</p>}
        </div>

        {hasContact && (
          <div className="footer-col">
            <h2 className="footer-title">Contact</h2>
            {settings.phone && (
              <p>
                <a href={`tel:${settings.phone.replace(/\s/g, "")}`}>{settings.phone}</a>
              </p>
            )}
            {settings.email && (
              <p>
                <a href={`mailto:${settings.email}`}>{settings.email}</a>
              </p>
            )}
          </div>
        )}

        <div className="footer-col">
          <h2 className="footer-title">Parcourir</h2>
          <Link to="/stock">Voitures à vendre</Link>
          <Link to="/collection">Collection perso</Link>
          {pages
            .filter((page) => page.inNav)
            .slice(0, 4)
            .map((page) => (
              <Link key={page.id} to={`/page/${page.slug}`}>
                {page.title}
              </Link>
            ))}
        </div>
      </div>

      <div className="shell footer-bottom">
        <p>
          {settings.name}
          {settings.legal ? ` — ${settings.legal}` : ""}
        </p>
        <div className="footer-bottom-end">
          <p>Prix affichés en euros.</p>
          <Link
            to="/admin"
            className="admin-peek"
            aria-label="Accès à la gestion du parc"
            title="Gestion du parc"
          >
            <Icon name="lock" size={13} />
          </Link>
        </div>
      </div>
    </footer>
  );
}
