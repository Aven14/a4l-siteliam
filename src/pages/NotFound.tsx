import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="section">
      <div className="shell empty">
        <p className="empty-title">Cette page n'existe pas</p>
        <p className="empty-text">
          Le lien est peut-être périmé. Le stock, lui, est toujours à jour.
        </p>
        <Link className="btn btn-ghost btn-sm" to="/">
          Retour à l'accueil
        </Link>
      </div>
    </section>
  );
}
