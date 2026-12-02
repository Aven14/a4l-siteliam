import { useState } from "react";
import { Link } from "react-router-dom";
import { useCars } from "../store/cars";
import { formatPrice } from "../lib/cars";
import CarCard from "../components/CarCard";
import CarPlate from "../components/CarPlate";

export default function Home() {
  const { cars } = useCars();
  const [heroIndex, setHeroIndex] = useState(0);

  const forSale = cars.filter((car) => car.forSale);
  const heroPool = (() => {
    const flagged = forSale.filter((car) => car.hero);
    return flagged.length ? flagged : forSale.slice(0, 3);
  })();
  const hero = heroPool[Math.min(heroIndex, Math.max(heroPool.length - 1, 0))];
  const featured = forSale.filter((car) => car.featured).slice(0, 6);
  const collection = cars.filter((car) => !car.forSale).slice(0, 2);

  return (
    <>
      <section className="hero">
        <div className="shell">
          <div className="hero-top">
            <p className="hero-kicker">
              {forSale.length} voiture{forSale.length > 1 ? "s" : ""} en stock,
              visite sur rendez-vous
            </p>
            {heroPool.length > 1 && (
              <div className="hero-tabs" role="tablist" aria-label="Voitures en vedette">
                {heroPool.map((car, index) => (
                  <button
                    key={car.id}
                    type="button"
                    role="tab"
                    aria-selected={index === Math.min(heroIndex, heroPool.length - 1)}
                    className={
                      index === Math.min(heroIndex, heroPool.length - 1)
                        ? "hero-tab is-current"
                        : "hero-tab"
                    }
                    onClick={() => setHeroIndex(index)}
                  >
                    {car.model}
                  </button>
                ))}
              </div>
            )}
          </div>

          {hero ? (
            <div className="hero-grid">
              <div className="hero-text">
                <p className="hero-brand">{hero.brand}</p>
                <h1 className="hero-title">{hero.model}</h1>
                <p className="hero-tagline">{hero.tagline}</p>

                <dl className="hero-specs">
                  <div className="hero-spec">
                    <dt>Puissance</dt>
                    <dd>
                      {hero.specs.power}
                      <small> ch</small>
                    </dd>
                  </div>
                  <div className="hero-spec">
                    <dt>Vitesse max</dt>
                    <dd>
                      {hero.specs.topSpeed}
                      <small> km/h</small>
                    </dd>
                  </div>
                  <div className="hero-spec">
                    <dt>Places</dt>
                    <dd>
                      {hero.specs.seats}
                      <small> sièges</small>
                    </dd>
                  </div>
                </dl>

                <div className="hero-actions">
                  <Link className="btn btn-blaze" to={`/voiture/${hero.id}`}>
                    Voir la fiche
                  </Link>
                  <p className="hero-price">{formatPrice(hero.price)}</p>
                </div>
              </div>

              <figure className="hero-figure">
                <CarPlate car={hero} variant="full" />
                <figcaption className="hero-caption">
                  <span>{hero.category}</span>
                  <span>{hero.year}</span>
                  <span>{hero.color}</span>
                  {hero.rarity && <span className="hero-rarity">{hero.rarity}</span>}
                </figcaption>
              </figure>
            </div>
          ) : (
            <div className="hero-empty">
              <h1 className="hero-title">Le showroom est vide.</h1>
              <p className="hero-tagline">
                Ajoutez une voiture depuis la gestion du parc pour la voir apparaître ici.
              </p>
              <Link className="btn btn-solid" to="/admin">
                Gérer le parc
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head">
            <div>
              <h2 className="section-title">En vitrine</h2>
              <p className="section-sub">
                La sélection du moment, prête à partir.
              </p>
            </div>
            <Link to="/stock" className="btn btn-ghost btn-sm">
              Tout le stock
            </Link>
          </div>

          {featured.length ? (
            <div className="car-grid">
              {featured.map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          ) : (
            <div className="empty">
              <p className="empty-title">Aucune voiture en vitrine</p>
              <p className="empty-text">
                Cochez « En vitrine » sur une voiture dans la gestion du parc pour
                l'afficher ici.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="collection-band">
        <div className="shell collection-inner">
          <div className="collection-head">
            <h2 className="section-title">La collection</h2>
            <p className="section-sub">
              Des voitures qui ne sont pas à vendre. Elles restent dans le hall,
              sous la lumière, et sortent quand le temps le permet.
            </p>
            <Link to="/collection" className="btn btn-light btn-sm">
              Voir la collection
            </Link>
          </div>

          <div className="collection-items">
            {collection.map((car) => (
              <Link key={car.id} to={`/voiture/${car.id}`} className="collection-item">
                <div className="collection-media">
                  <CarPlate car={car} variant="mini" />
                </div>
                <div className="collection-body">
                  <p className="collection-meta">
                    {car.brand} — {car.year}
                  </p>
                  <h3 className="collection-name">{car.model}</h3>
                  <p className="collection-tagline">{car.tagline}</p>
                </div>
              </Link>
            ))}
            {collection.length === 0 && (
              <p className="collection-empty">
                Aucune voiture en collection pour l'instant.
              </p>
            )}
          </div>
        </div>
      </section>

    </>
  );
}
