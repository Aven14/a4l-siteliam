import type { Car } from "../types";

type Variant = "thumb" | "mini" | "card" | "full";

interface CarPlateProps {
  car: Car;
  variant?: Variant;
}

/**
 * Visuel de remplacement des photos : une plaque typographique façon fiche
 * d'atelier. Purement décorative, les informations sont déjà dans le texte.
 */
export default function CarPlate({ car, variant = "card" }: CarPlateProps) {
  const initials = `${car.brand.trim().charAt(0)}${car.model.trim().charAt(0)}`
    .toUpperCase()
    .trim();

  if (variant === "thumb") {
    return (
      <div className="plate plate-thumb" aria-hidden="true">
        <span className="plate-initials">{initials || "—"}</span>
      </div>
    );
  }

  return (
    <div className={`plate plate-${variant}`} aria-hidden="true">
      <div className="plate-head">
        <span className="plate-brand">{car.brand || "Marque"}</span>
        {variant !== "mini" && <span className="plate-year">{car.year}</span>}
      </div>

      <p className="plate-model">{car.model || "Sans nom"}</p>

      <div className="plate-foot">
        {variant === "mini" ? (
          <span>
            {car.year} · {car.category}
          </span>
        ) : (
          <>
            <span>{car.category}</span>
            {car.rarity && <span className="plate-tag">{car.rarity}</span>}
            <span>{car.specs.power} ch</span>
            {variant === "full" && <span>{car.specs.topSpeed} km/h</span>}
          </>
        )}
      </div>
    </div>
  );
}
