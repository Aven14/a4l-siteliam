import { Link } from "react-router-dom";
import { useCars } from "../store/cars";
import CollectionList from "../components/CollectionList";

export default function Collection() {
  const { cars } = useCars();
  const collection = cars.filter((car) => !car.forSale);

  return (
    <>
      <header className="page-head page-head-dark">
        <div className="shell">
          <p className="page-meta">{collection.length} voitures hors vente</p>
          <h1 className="page-title">Collection perso</h1>
          <p className="page-lede">
            Des voitures gardées pour ce qu'elles sont, pas pour ce qu'elles valent.
            Elles ne sont pas à vendre, mais la porte de l'atelier reste ouverte.
          </p>
        </div>
      </header>

      <section className="section collection-page">
        <div className="shell">
          {collection.length ? (
            <CollectionList cars={collection} />
          ) : (
            <div className="empty">
              <p className="empty-title">Collection vide</p>
              <p className="empty-text">
                Passez une voiture en « hors vente » depuis la gestion du parc pour
                l'ajouter à la collection.
              </p>
              <Link className="btn btn-ghost btn-sm" to="/admin">
                Gérer le parc
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
