import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useCars } from "../store/cars";
import type { Car, CustomPage } from "../types";
import {
  carName,
  emptyCar,
  formatPrice,
  matchesQuery,
  newId,
} from "../lib/cars";
import CarEditor from "../components/CarEditor";
import PageEditor from "../components/PageEditor";
import Switch from "../components/Switch";
import Icon from "../components/Icon";
import AdminGate from "../components/AdminGate";
import TagsPanel from "../components/TagsPanel";
import CarPlate from "../components/CarPlate";
import SiteSettingsPanel from "../components/SiteSettingsPanel";
import { useAdminAuth } from "../store/admin";

export default function Admin() {
  const { authed, ready } = useAdminAuth();

  if (!ready) {
    return (
      <div className="boot">
        <p className="boot-text">Vérification de la session…</p>
      </div>
    );
  }

  if (!authed) return <AdminGate />;

  return <AdminPanel />;
}

function AdminPanel() {
  const { signOut } = useAdminAuth();
  const {
    cars,
    categories,
    pages,
    addCar,
    updateCar,
    deleteCar,
    resetStock,
    addCategory,
    renameCategory,
    deleteCategory,
    addPage,
    updatePage,
    deletePage,
  } = useCars();

  const [editing, setEditing] = useState<Car | null>(null);
  const [query, setQuery] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | null>(null);

  const [newCategory, setNewCategory] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const [editingPage, setEditingPage] = useState<CustomPage | null>(null);
  const [confirmPageId, setConfirmPageId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2600);
  }, []);

  const closeEditor = useCallback(() => setEditing(null), []);
  const closePageEditor = useCallback(() => setEditingPage(null), []);

  const forSale = cars.filter((car) => car.forSale);
  const collection = cars.filter((car) => !car.forSale);
  const featured = forSale.filter((car) => car.featured);
  const rows = cars.filter((car) => matchesQuery(car, query));

  async function saveCar(car: Car) {
    const exists = cars.some((item) => item.id === car.id);
    try {
      if (exists) {
        await updateCar(car);
        notify(`${carName(car)} mis à jour.`);
      } else {
        await addCar(car);
        notify(`${carName(car)} ajouté au parc.`);
      }
      setEditing(null);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Enregistrement impossible.");
    }
  }

  async function toggleForSale(car: Car) {
    const nextForSale = !car.forSale;
    try {
      await updateCar({
        ...car,
        forSale: nextForSale,
        featured: nextForSale ? car.featured : false,
        hero: nextForSale ? car.hero : false,
      });
      notify(
        nextForSale
          ? `${carName(car)} remis en vente.`
          : `${carName(car)} déplacé dans la collection.`,
      );
    } catch (error) {
      notify(error instanceof Error ? error.message : "Modification impossible.");
    }
  }

  async function toggleFlag(car: Car, flag: "featured" | "hero") {
    try {
      await updateCar({ ...car, [flag]: !car[flag] });
      notify(
        `${carName(car)} : ${flag === "featured" ? "vitrine" : "vedette"} ${
          car[flag] ? "désactivée" : "activée"
        }.`,
      );
    } catch (error) {
      notify(error instanceof Error ? error.message : "Modification impossible.");
    }
  }

  async function removeCar(car: Car) {
    try {
      await deleteCar(car.id);
      setConfirmId(null);
      notify(`${carName(car)} supprimé.`);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Suppression impossible.");
    }
  }

  async function submitCategory(event: FormEvent) {
    event.preventDefault();
    const value = newCategory.trim();
    if (!value) {
      setCategoryError("Indiquez un nom de catégorie.");
      return;
    }
    try {
      await addCategory(value);
      setNewCategory("");
      setCategoryError("");
      notify(`Catégorie « ${value} » créée.`);
    } catch (error) {
      setCategoryError(error instanceof Error ? error.message : "Création impossible.");
    }
  }

  function startRename(name: string) {
    setRenaming(name);
    setRenameValue(name);
    setCategoryError("");
  }

  async function submitRename(event: FormEvent) {
    event.preventDefault();
    if (!renaming) return;
    const value = renameValue.trim();
    if (!value) {
      setCategoryError("Le nom ne peut pas être vide.");
      return;
    }
    try {
      await renameCategory(renaming, value);
      notify(`Catégorie renommée en « ${value} ».`);
      setRenaming(null);
      setCategoryError("");
    } catch (error) {
      setCategoryError(error instanceof Error ? error.message : "Renommage impossible.");
    }
  }

  async function removeCategory(name: string) {
    const used = cars.filter((car) => car.category === name).length;
    if (used > 0) {
      setCategoryError(
        `« ${name} » est utilisée par ${used} voiture${used > 1 ? "s" : ""} : renommez-la ou changez leur catégorie.`,
      );
      return;
    }
    try {
      await deleteCategory(name);
      setCategoryError("");
      notify(`Catégorie « ${name} » supprimée.`);
    } catch (error) {
      setCategoryError(error instanceof Error ? error.message : "Suppression impossible.");
    }
  }

  function createPage() {
    setEditingPage({
      id: newId(),
      slug: "",
      title: "",
      intro: "",
      carIds: [],
      inNav: true,
      createdAt: Date.now(),
    });
  }

  async function savePage(page: CustomPage) {
    const exists = pages.some((item) => item.id === page.id);
    try {
      if (exists) {
        await updatePage(page);
        notify(`Page « ${page.title} » mise à jour.`);
      } else {
        await addPage(page);
        notify(`Page « ${page.title} » créée.`);
      }
      setEditingPage(null);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Enregistrement impossible.");
    }
  }

  async function removePage(page: CustomPage) {
    try {
      await deletePage(page.id);
      setConfirmPageId(null);
      notify(`Page « ${page.title} » supprimée.`);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Suppression impossible.");
    }
  }

  return (
    <>
      <header className="page-head">
        <div className="shell admin-head">
          <div>
            <p className="page-meta">Administration</p>
            <h1 className="page-title">Gestion du parc</h1>
            <p className="page-lede">
              Ajoutez des voitures, choisissez celles qui passent en vitrine, gérez
              leurs caractéristiques, leurs catégories et les pages du site. Le stock est
              enregistré dans la base du site : les modifications sont visibles par tous.
            </p>
          </div>
          <div className="admin-head-actions">
            <button
              type="button"
              className="btn btn-solid"
              onClick={() => setEditing(emptyCar(categories[0] ?? "Sportive"))}
            >
              <Icon name="plus" size={16} />
              Nouvelle voiture
            </button>
            {confirmReset ? (
              <div className="reset-confirm">
                <span>Restaurer la démo ?</span>
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={async () => {
                    try {
                      await resetStock();
                      notify("Stock de démonstration restauré.");
                    } catch (error) {
                      notify(
                        error instanceof Error ? error.message : "Restauration impossible.",
                      );
                    }
                    setConfirmReset(false);
                  }}
                >
                  Confirmer
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() => setConfirmReset(false)}
                >
                  Annuler
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setConfirmReset(true)}
              >
                Réinitialiser la démo
              </button>
            )}
            <button type="button" className="btn btn-ghost" onClick={signOut}>
              <Icon name="lock" size={15} />
              Verrouiller
            </button>
          </div>
        </div>
      </header>

      <section className="section-tight">
        <div className="shell">
          <div className="admin-stats">
            <div className="stat-card">
              <p className="stat-value">{cars.length}</p>
              <p className="stat-label">Voitures au total</p>
            </div>
            <div className="stat-card">
              <p className="stat-value">{forSale.length}</p>
              <p className="stat-label">À vendre</p>
            </div>
            <div className="stat-card">
              <p className="stat-value">{featured.length}</p>
              <p className="stat-label">En vitrine</p>
            </div>
            <div className="stat-card">
              <p className="stat-value">{collection.length}</p>
              <p className="stat-label">Collection</p>
            </div>
          </div>

          <div className="admin-toolbar">
            <div className="search-field search-field-boxed">
              <Icon name="search" size={20} />
              <input
                className="search-input"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filtrer le parc…"
                aria-label="Filtrer les voitures"
              />
            </div>
            <p className="admin-count">
              {rows.length} voiture{rows.length > 1 ? "s" : ""} affichée
              {rows.length > 1 ? "s" : ""}
            </p>
          </div>

          <div className="admin-list">
            {rows.map((car) => (
              <div className="admin-row" key={car.id}>
                <Link to={`/voiture/${car.id}`} className="admin-row-media">
                  <CarPlate car={car} variant="thumb" />
                </Link>

                <div className="admin-row-main">
                  <Link to={`/voiture/${car.id}`} className="admin-row-name">
                    {carName(car)}
                  </Link>
                  <p className="admin-row-meta">
                    {car.year} · {car.category}
                    {car.rarity ? ` · ${car.rarity}` : ""}
                  </p>
                  {car.hero && <span className="tag tag-rare">Vedette d'accueil</span>}
                </div>

                <div className="admin-row-flags">
                  <Switch
                    label="À vendre"
                    checked={car.forSale}
                    onChange={() => toggleForSale(car)}
                  />
                  <Switch
                    label="Vitrine"
                    checked={car.featured}
                    disabled={!car.forSale}
                    onChange={() => toggleFlag(car, "featured")}
                  />
                  <Switch
                    label="Vedette"
                    checked={car.hero}
                    disabled={!car.forSale}
                    onChange={() => toggleFlag(car, "hero")}
                  />
                </div>

                <p className="admin-row-price">
                  {car.forSale ? formatPrice(car.price) : "Hors vente"}
                </p>

                <div className="admin-row-actions">
                  {confirmId === car.id ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => removeCar(car)}
                      >
                        Supprimer
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => setConfirmId(null)}
                        aria-label="Annuler la suppression"
                      >
                        <Icon name="close" size={15} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => setEditing(car)}
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => setConfirmId(car.id)}
                        aria-label={`Supprimer ${carName(car)}`}
                      >
                        <Icon name="trash" size={15} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}

            {rows.length === 0 && (
              <div className="empty">
                <p className="empty-title">Aucune voiture trouvée</p>
                <p className="empty-text">
                  Modifiez le filtre, ou ajoutez une nouvelle voiture au parc.
                </p>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setEditing(emptyCar(categories[0] ?? "Sportive"))}
                >
                  Nouvelle voiture
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="shell">
          <div className="admin-panel">
            <div className="admin-panel-head">
              <div>
                <h2 className="admin-panel-title">Catégories</h2>
                <p className="admin-panel-sub">
                  Créez, renommez ou supprimez les catégories proposées dans les
                  fiches voitures. Renommer met à jour toutes les voitures
                  concernées.
                </p>
              </div>
              <form className="cat-add" onSubmit={submitCategory}>
                <input
                  className="form-input"
                  value={newCategory}
                  onChange={(event) => setNewCategory(event.target.value)}
                  placeholder="Nouvelle catégorie"
                  aria-label="Nom de la nouvelle catégorie"
                />
                <button className="btn btn-solid btn-sm" type="submit">
                  <Icon name="plus" size={15} />
                  Ajouter
                </button>
              </form>
            </div>

            {categoryError && (
              <p className="form-error" role="alert">
                {categoryError}
              </p>
            )}

            <ul className="cat-list">
              {categories.map((category) => {
                const count = cars.filter((car) => car.category === category).length;
                return (
                  <li className="cat-row" key={category}>
                    {renaming === category ? (
                      <form className="cat-rename" onSubmit={submitRename}>
                        <input
                          className="form-input"
                          value={renameValue}
                          onChange={(event) => setRenameValue(event.target.value)}
                          aria-label={`Nouveau nom pour ${category}`}
                        />
                        <button className="btn btn-sm btn-solid" type="submit">
                          Valider
                        </button>
                        <button
                          className="icon-btn"
                          type="button"
                          onClick={() => {
                            setRenaming(null);
                            setCategoryError("");
                          }}
                          aria-label="Annuler le renommage"
                        >
                          <Icon name="close" size={15} />
                        </button>
                      </form>
                    ) : (
                      <>
                        <span className="cat-name">{category}</span>
                        <span className="cat-count">
                          {count} voiture{count > 1 ? "s" : ""}
                        </span>
                        <div className="cat-actions">
                          <button
                            type="button"
                            className="btn btn-sm btn-ghost"
                            onClick={() => startRename(category)}
                          >
                            Renommer
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => removeCategory(category)}
                            aria-label={`Supprimer ${category}`}
                            title={
                              count
                                ? "Catégorie utilisée par une voiture"
                                : "Supprimer la catégorie"
                            }
                          >
                            <Icon name="trash" size={15} />
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>

            <p className="admin-note">
              Une catégorie encore utilisée ne peut pas être supprimée : renommez-la,
              ou changez d'abord la catégorie des voitures concernées.
            </p>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="shell">
          <TagsPanel onChanged={notify} />
        </div>
      </section>

      <section className="section-tight">
        <div className="shell">
          <div className="admin-panel">
            <div className="admin-panel-head">
              <div>
                <h2 className="admin-panel-title">Pages personnalisées</h2>
                <p className="admin-panel-sub">
                  Créez d'autres pages comme le stock ou la collection : un titre,
                  une introduction, et les voitures que vous voulez y montrer.
                </p>
              </div>
              <button type="button" className="btn btn-solid btn-sm" onClick={createPage}>
                <Icon name="plus" size={15} />
                Nouvelle page
              </button>
            </div>

            {pages.length ? (
              <ul className="page-list">
                {pages.map((page) => (
                  <li className="page-row" key={page.id}>
                    <div className="page-row-main">
                      <Link to={`/page/${page.slug}`} className="page-row-name">
                        {page.title}
                      </Link>
                      <p className="page-row-meta">
                        /page/{page.slug} ·{" "}
                        {page.category
                          ? `catégorie ${page.category}`
                          : `${page.carIds.length} voiture${page.carIds.length > 1 ? "s" : ""}`}
                      </p>
                    </div>

                    <Switch
                      label="Dans le menu"
                      checked={page.inNav}
                      onChange={() => {
                        void updatePage({ ...page, inNav: !page.inNav }).catch(
                          (error: unknown) =>
                            notify(
                              error instanceof Error
                                ? error.message
                                : "Modification impossible.",
                            ),
                        );
                      }}
                    />

                    <div className="page-row-actions">
                      {confirmPageId === page.id ? (
                        <>
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() => removePage(page)}
                          >
                            Supprimer
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => setConfirmPageId(null)}
                            aria-label="Annuler la suppression"
                          >
                            <Icon name="close" size={15} />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="btn btn-sm btn-ghost"
                            onClick={() => setEditingPage(page)}
                          >
                            Modifier
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => setConfirmPageId(page.id)}
                            aria-label={`Supprimer la page ${page.title}`}
                          >
                            <Icon name="trash" size={15} />
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="empty">
                <p className="empty-title">Aucune page personnalisée</p>
                <p className="empty-text">
                  Créez une page pour présenter une sélection de voitures, dans le
                  style de la collection.
                </p>
                <button type="button" className="btn btn-ghost btn-sm" onClick={createPage}>
                  Nouvelle page
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="shell">
          <SiteSettingsPanel onSaved={notify} />
        </div>
      </section>

      <section className="section-tight">
        <div className="shell admin-help">
          <h2 className="admin-help-title">Comment fonctionne l'accueil</h2>
          <ul>
            <li>
              <strong>En vitrine</strong> affiche la voiture dans la grille de
              sélection de la page d'accueil.
            </li>
            <li>
              <strong>Vedette</strong> ajoute la voiture aux onglets du grand bandeau
              d'accueil.
            </li>
            <li>
              <strong>À vendre</strong> désactivé envoie la voiture dans la collection
              privée : elle disparaît du stock.
            </li>
            <li>
              <strong>Catégories</strong> alimentent le filtre du stock et les fiches
              voitures.
            </li>
            <li>
              <strong>Tags</strong> remplacent la rareté : ce sont vos propres
              étiquettes, affichées sur les fiches et les cartes.
            </li>
            <li>
              <strong>Pages personnalisées</strong> s'affichent sur /page/adresse et
              peuvent être ajoutées au menu.
            </li>
          </ul>
        </div>
      </section>

      {editing && <CarEditor car={editing} onSave={saveCar} onClose={closeEditor} />}
      {editingPage && (
        <PageEditor
          page={editingPage}
          onSave={savePage}
          onClose={closePageEditor}
        />
      )}

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </>
  );
}
