import { Link, useParams } from "react-router-dom";
import { useCars } from "../store/cars";
import { formatNumber, formatPrice } from "../lib/cars";
import CarCard from "../components/CarCard";
import CarPlate from "../components/CarPlate";
import Icon from "../components/Icon";

export default function CarPage() {
  const { id } = useParams();
  const { cars } = useCars();
  const car = cars.find((item) => item.id === id);

  if (!car) {
    return (
      <section className="section">
        <div className="shell empty">
          <p className="empty-title">Voiture introuvable</p>
          <p className="empty-text">
            Cette fiche a peut-être été supprimée depuis la gestion du parc.
          </p>
          <Link className="btn btn-ghost btn-sm" to="/stock">
            Retour au stock
          </Link>
        </div>
      </section>
    );
  }

  const sameCategory = cars.filter(
    (item) => item.id !== car.id && item.forSale && item.category === car.category,
  );
  const similar = (
    sameCategory.length
      ? sameCategory
      : cars.filter((item) => item.id !== car.id && item.forSale)
  ).slice(0, 3);

  const specs: Array<[string, string]> = [
    ["Kilométrage", formatNumber(car.mileage, "km")],
    ["Année", String(car.year)],
    ["Catégorie", car.category],
    ...(car.rarity ? [["Tag", car.rarity] as [string, string]] : []),
    ["Couleur", car.color || "—"],
  ];

  return (
    <article className="car-page">
      <div className="shell">
        <div className="car-topbar">
          <Link to={car.forSale ? "/stock" : "/collection"} className="back-link">
            <Icon name="left" size={16} />
            {car.forSale ? "Retour au stock" : "Retour à la collection"}
          </Link>
          <span className="car-status">
            {car.forSale ? "À vendre" : "Collection privée"}
          </span>
        </div>

        <header className="car-head">
          <div className="car-head-main">
            <p className="car-brand">{car.brand}</p>
            <h1 className="car-title">{car.model}</h1>
            <p className="car-sub">
              {car.year} — {car.category} — {car.color || "couleur non précisée"}
            </p>
          </div>
          <div className="price-box">
            <p className="price-value">
              {car.forSale ? formatPrice(car.price) : "Hors vente"}
            </p>
            <p className="price-note">
              {car.forSale
                ? "Prix affiché, carte grise incluse."
                : "Voiture de collection, non proposée à la vente."}
            </p>
          </div>
        </header>

        <div className="detail-grid">
          <div className="detail-gallery">
            <CarPlate car={car} variant="full" />
          </div>

          <aside className="detail-info">
            <p className="detail-tagline">{car.tagline}</p>

            <ul className="fact-list">
              <li>
                <span>Année</span>
                <strong>{car.year}</strong>
              </li>
              <li>
                <span>Kilométrage</span>
                <strong>{formatNumber(car.mileage, "km")}</strong>
              </li>
              <li>
                <span>Coffre</span>
                <strong>{car.specs.trunk ? formatNumber(car.specs.trunk) : "—"}</strong>
              </li>
              <li>
                <span>Places</span>
                <strong>{car.specs.seats}</strong>
              </li>
              {car.rarity && (
                <li>
                  <span>Tag</span>
                  <strong>{car.rarity}</strong>
                </li>
              )}
            </ul>

            <p className="detail-note">
              {car.forSale
                ? "Visite et essai sur rendez-vous au garage, du mardi au samedi."
                : "Visible sur demande, dans le hall d'atelier."}
            </p>
          </aside>
        </div>

        <section className="perf-strip" aria-label="Performances">
          <div className="perf-item">
            <p className="perf-value">
              {car.specs.power}
              <small>ch</small>
            </p>
            <p className="perf-label">Puissance</p>
          </div>
          <div className="perf-item">
            <p className="perf-value">
              {car.specs.topSpeed}
              <small>km/h</small>
            </p>
            <p className="perf-label">Vitesse max</p>
          </div>
          <div className="perf-item">
            <p className="perf-value">
              {car.specs.seats}
              <small>sièges</small>
            </p>
            <p className="perf-label">Nombre de places</p>
          </div>
          <div className="perf-item">
            <p className="perf-value">
              {car.specs.trunk}
            </p>
            <p className="perf-label">Coffre</p>
          </div>
        </section>

        <section className="spec-block">
          <h2 className="spec-title">Informations</h2>
          <dl className="spec-grid">
            {specs.map(([label, value]) => (
              <div className="spec-row" key={label}>
                <dt className="spec-label">{label}</dt>
                <dd className="spec-value">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {similar.length > 0 && (
          <section className="similar">
            <div className="section-head">
              <h2 className="section-title section-title-sm">Dans le même esprit</h2>
              <Link to="/stock" className="link-inline">
                Tout le stock
              </Link>
            </div>
            <div className="car-grid">
              {similar.map((item) => (
                <CarCard key={item.id} car={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
