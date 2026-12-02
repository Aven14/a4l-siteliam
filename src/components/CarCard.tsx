import { Link } from "react-router-dom";
import type { Car } from "../types";
import { formatPrice } from "../lib/cars";
import Icon from "./Icon";

interface CarCardProps {
  car: Car;
}

export default function CarCard({ car }: CarCardProps) {
  return (
    <article className="car-card">
      <Link to={`/voiture/${car.id}`} className="car-card-link">
        <div className="car-card-head">
          <span className="car-card-brand">{car.brand}</span>
          <span className="car-card-year">{car.year}</span>
        </div>

        <h3 className="car-card-title">{car.model}</h3>
        {car.tagline && <p className="car-card-tagline">{car.tagline}</p>}

        <dl className="car-card-specs">
          <div>
            <dt>Puissance</dt>
            <dd>
              {car.specs.power}
              <span>ch</span>
            </dd>
          </div>
          <div>
            <dt>Vitesse max</dt>
            <dd>
              {car.specs.topSpeed}
              <span>km/h</span>
            </dd>
          </div>
        </dl>

        <div className="car-card-foot">
          <p className="car-card-price">
            {car.forSale ? formatPrice(car.price) : "Hors vente"}
          </p>
          <span className="car-card-cta">
            Voir la fiche
            <Icon name="right" size={14} />
          </span>
        </div>

        <p className="car-card-meta">
          <span>{car.category}</span>
          {car.rarity && <span className="car-card-tag">{car.rarity}</span>}
        </p>
      </Link>
    </article>
  );
}
