import { Link, useParams } from "react-router-dom";
import type { Car } from "../types";
import { useCars } from "../store/cars";
import CollectionList from "../components/CollectionList";

export default function CustomPageView() {
  const { slug } = useParams();
  const { pages, cars } = useCars();
  const page = pages.find((item) => item.slug === slug);

  if (!page) {
    return (
      <section className="section">
        <div className="shell empty">
          <p className="empty-title">Cette page n'existe pas</p>
          <p className="empty-text">
            Elle a peut-être été renommée ou supprimée depuis la gestion du parc.
          </p>
          <Link className="btn btn-ghost btn-sm" to="/">
            Retour à l'accueil
          </Link>
        </div>
      </section>
    );
  }

  const selected = page.category
    ? cars.filter((car) => car.category === page.category)
    : page.carIds
        .map((id) => cars.find((car) => car.id === id))
        .filter((car): car is Car => Boolean(car));

  return (
    <>
      <header className="page-head page-head-dark">
        <div className="shell">
          <p className="page-meta">
            {selected.length} véhicule{selected.length > 1 ? "s" : ""}
            {page.category ? ` · catégorie ${page.category}` : ""}
          </p>
          <h1 className="page-title">{page.title}</h1>
          {page.intro && <p className="page-lede">{page.intro}</p>}
        </div>
      </header>

      <section className="section collection-page">
        <div className="shell">
          {selected.length ? (
            <CollectionList cars={selected} />
          ) : (
            <div className="empty">
              <p className="empty-title">Aucune voiture sur cette page</p>
              <p className="empty-text">
                {page.category
                  ? "Aucune voiture de cette catégorie pour l'instant."
                  : "Choisissez les véhicules à afficher depuis la gestion des pages."}
              </p>
              <Link className="btn btn-ghost btn-sm" to="/admin">
                Gérer les pages
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
