import { useEffect, useState } from "react";
import type { CustomPage } from "../types";
import { useCars } from "../store/cars";
import { carName, matchesQuery, slugify } from "../lib/cars";
import Switch from "./Switch";
import Icon from "./Icon";

interface PageEditorProps {
  page: CustomPage;
  onSave: (page: CustomPage) => void;
  onClose: () => void;
}

export default function PageEditor({ page, onSave, onClose }: PageEditorProps) {
  const { cars, pages, categories } = useCars();
  const [draft, setDraft] = useState<CustomPage>(page);
  const [slugTouched, setSlugTouched] = useState(Boolean(page.slug));
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  const filtered = cars.filter((car) => matchesQuery(car, filter));

  function setTitle(value: string) {
    setDraft((current) => ({
      ...current,
      title: value,
      slug: slugTouched ? current.slug : slugify(value),
    }));
  }

  function toggleCar(id: string) {
    setDraft((current) => ({
      ...current,
      carIds: current.carIds.includes(id)
        ? current.carIds.filter((carId) => carId !== id)
        : [...current.carIds, id],
    }));
  }

  function selectAll() {
    setDraft((current) => ({
      ...current,
      carIds: Array.from(
        new Set([...current.carIds, ...filtered.map((car) => car.id)]),
      ),
    }));
  }

  function clearAll() {
    setDraft((current) => ({
      ...current,
      carIds: current.carIds.filter(
        (id) => !filtered.some((car) => car.id === id),
      ),
    }));
  }

  function submit() {
    const title = draft.title.trim();
    const slug = slugify(draft.slug || draft.title);

    if (!title) {
      setError("Donnez un titre à la page.");
      return;
    }
    if (!slug) {
      setError("Ajoutez une adresse pour la page.");
      return;
    }
    if (pages.some((item) => item.slug === slug && item.id !== draft.id)) {
      setError("Cette adresse est déjà utilisée par une autre page.");
      return;
    }

    onSave({
      ...draft,
      title,
      slug,
      intro: draft.intro.trim(),
    });
  }

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="page-editor-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="drawer-head">
          <div>
            <p className="drawer-kicker">Pages personnalisées</p>
            <h2 className="drawer-title" id="page-editor-title">
              {draft.title.trim() || "Nouvelle page"}
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fermer">
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="drawer-body">
          <fieldset className="form-section">
            <legend className="form-section-title">La page</legend>
            <div className="form-grid">
              <label className="form-field">
                <span className="form-label">Titre</span>
                <input
                  className="form-input"
                  value={draft.title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Les youngtimers"
                />
              </label>

              <label className="form-field">
                <span className="form-label">Adresse</span>
                <div className="slug-field">
                  <span className="slug-prefix">/page/</span>
                  <input
                    className="form-input"
                    value={draft.slug}
                    onChange={(event) => {
                      setSlugTouched(true);
                      setDraft((current) => ({
                        ...current,
                        slug: slugify(event.target.value),
                      }));
                    }}
                    placeholder="les-youngtimers"
                  />
                </div>
              </label>

              <label className="form-field form-span">
                <span className="form-label">Introduction</span>
                <textarea
                  className="form-input"
                  value={draft.intro}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, intro: event.target.value }))
                  }
                  placeholder="Quelques lignes affichées sous le titre."
                />
              </label>

              <div className="form-field form-span">
                <Switch
                  label="Afficher dans le menu du site"
                  checked={draft.inNav}
                  onChange={() =>
                    setDraft((current) => ({ ...current, inNav: !current.inNav }))
                  }
                />
              </div>
            </div>
          </fieldset>

          <fieldset className="form-section">
            <legend className="form-section-title">Voitures de la page</legend>

            <label className="form-field form-span">
              <span className="form-label">Catégorie</span>
              <select
                className="select"
                value={draft.category ?? ""}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    category: event.target.value || undefined,
                  }))
                }
              >
                <option value="">Choisir les voitures à la main</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    Toute la catégorie {category}
                  </option>
                ))}
              </select>
              <span className="form-help">
                {draft.category
                  ? `Toutes les voitures de la catégorie ${draft.category} seront affichées, y compris celles ajoutées plus tard.`
                  : "Sans catégorie, cochez ci-dessous les véhicules à afficher."}
              </span>
            </label>

            {!draft.category && (
            <div className="car-pick">
              <div className="car-pick-toolbar">
                <input
                  className="form-input"
                  value={filter}
                  onChange={(event) => setFilter(event.target.value)}
                  placeholder="Filtrer les voitures…"
                  aria-label="Filtrer les voitures à ajouter"
                />
                <button type="button" className="btn btn-ghost btn-sm" onClick={selectAll}>
                  Tout cocher
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={clearAll}>
                  Tout décocher
                </button>
              </div>

              <ul className="car-pick-list">
                {filtered.map((car) => (
                  <li key={car.id}>
                    <label className="car-pick-row">
                      <input
                        type="checkbox"
                        checked={draft.carIds.includes(car.id)}
                        onChange={() => toggleCar(car.id)}
                      />
                      <span className="car-pick-name">{carName(car)}</span>
                      <span className="car-pick-meta">
                        {car.year} · {car.category}
                        {car.forSale ? "" : " · collection"}
                      </span>
                    </label>
                  </li>
                ))}
                {filtered.length === 0 && (
                  <li className="car-pick-empty">Aucune voiture ne correspond.</li>
                )}
              </ul>
            </div>
            )}
          </fieldset>

          {error && <p className="form-error">{error}</p>}
        </div>

        <div className="drawer-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Annuler
          </button>
          <button type="button" className="btn btn-solid" onClick={submit}>
            Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
}
