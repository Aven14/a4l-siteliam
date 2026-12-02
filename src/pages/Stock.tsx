import { useNavigate, useSearchParams } from "react-router-dom";
import { useCars } from "../store/cars";
import { matchesQuery } from "../lib/cars";
import CarCard from "../components/CarCard";
import Icon from "../components/Icon";

type SortKey = "recent" | "prix-asc" | "prix-desc" | "puissance" | "annee";

const sortLabels: Record<SortKey, string> = {
  recent: "Ajout récent",
  "prix-asc": "Prix croissant",
  "prix-desc": "Prix décroissant",
  puissance: "Puissance",
  annee: "Année",
};

export default function Stock() {
  const { cars, categories: allCategories } = useCars();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();

  const query = params.get("q") ?? "";
  const category = params.get("cat") ?? "";
  const sort = (params.get("sort") as SortKey) ?? "recent";

  const available = cars.filter((car) => car.forSale);
  const categories = allCategories.filter((cat) =>
    available.some((car) => car.category === cat),
  );

  const results = available
    .filter((car) => (category ? car.category === category : true))
    .filter((car) => matchesQuery(car, query))
    .sort((a, b) => {
      switch (sort) {
        case "prix-asc":
          return a.price - b.price;
        case "prix-desc":
          return b.price - a.price;
        case "puissance":
          return b.specs.power - a.specs.power;
        case "annee":
          return b.year - a.year;
        default:
          return b.createdAt - a.createdAt;
      }
    });

  const hasFilters = Boolean(query || category || sort !== "recent");

  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setParams(next, { replace: true });
  }

  return (
    <>
      <header className="page-head">
        <div className="shell">
          <p className="page-meta">
            {available.length} voiture{available.length > 1 ? "s" : ""} à vendre
          </p>
          <h1 className="page-title">Le stock</h1>
          <p className="page-lede">
            Tout ce qui est immatriculé et prêt à rouler. Chaque fiche indique
            l'état réel et les caractéristiques complètes.
          </p>
        </div>
      </header>

      <section className="section-tight">
        <div className="shell">
          <div className="toolbar">
            <div className="search-field search-field-boxed">
              <Icon name="search" size={20} />
              <input
                className="search-input"
                type="search"
                value={query}
                onChange={(event) => update("q", event.target.value)}
                placeholder="Rechercher : marque, modèle, moteur, couleur…"
                aria-label="Rechercher dans le stock"
              />
            </div>

            <label className="select-wrap">
              <span className="select-label">Trier</span>
              <select
                className="select"
                value={sort}
                onChange={(event) => update("sort", event.target.value)}
              >
                {(Object.keys(sortLabels) as SortKey[]).map((key) => (
                  <option key={key} value={key}>
                    {sortLabels[key]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="filters" role="group" aria-label="Filtrer par catégorie">
            <button
              type="button"
              className="chip"
              aria-pressed={category === ""}
              onClick={() => update("cat", "")}
            >
              Tout
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className="chip"
                aria-pressed={category === cat}
                onClick={() => update("cat", cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="results-bar">
            <p className="result-count" aria-live="polite">
              {results.length} résultat{results.length > 1 ? "s" : ""}
              {query && ` pour « ${query} »`}
            </p>
            {hasFilters && (
              <button type="button" className="link-btn" onClick={() => navigate("/stock")}>
                Effacer les filtres
              </button>
            )}
          </div>

          {results.length ? (
            <div className="car-grid">
              {results.map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          ) : (
            <div className="empty">
              <p className="empty-title">Aucune voiture ne correspond</p>
              <p className="empty-text">
                Essayez un autre terme ou retirez le filtre de catégorie.
              </p>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate("/stock")}>
                Réinitialiser la recherche
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
