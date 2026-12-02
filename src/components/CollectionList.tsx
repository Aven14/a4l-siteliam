import { Link } from "react-router-dom";
import type { Car } from "../types";
import { formatNumber, formatPrice } from "../lib/cars";
import CarPlate from "./CarPlate";

export default function CollectionList({ cars }: { cars: Car[] }) {
  return (
    <div className="collection-list">
      {cars.map((car) => (
        <article key={car.id} className="collection-card">
          <Link to={`/voiture/${car.id}`} className="collection-card-media">
            <CarPlate car={car} variant="card" />
          </Link>
          <div className="collection-card-body">
            {car.rarity && (
              <div className="collection-card-top">
                <span className="tag">{car.rarity}</span>
              </div>
            )}
            <h2 className="collection-card-title">{car.model}</h2>
            <p className="collection-card-brand">
              {car.brand} — {car.year} — {car.color || "couleur non précisée"}
            </p>
            <dl className="collection-card-specs">
              <div>
                <dt>Puissance</dt>
                <dd>{formatNumber(car.specs.power, "ch")}</dd>
              </div>
              <div>
                <dt>Vitesse max</dt>
                <dd>{formatNumber(car.specs.topSpeed, "km/h")}</dd>
              </div>
              <div>
                <dt>Kilométrage</dt>
                <dd>{formatNumber(car.mileage, "km")}</dd>
              </div>
            </dl>
            <div className="collection-card-foot">
              <p className="collection-card-price">
                {car.forSale ? formatPrice(car.price) : "Hors vente"}
              </p>
              <Link to={`/voiture/${car.id}`} className="btn btn-ghost btn-sm">
                Voir la fiche
              </Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
