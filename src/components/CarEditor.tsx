import { useEffect, useState } from "react";
import type { Car, Specs } from "../types";
import { useCars } from "../store/cars";
import Switch from "./Switch";
import Icon from "./Icon";

interface CarEditorProps {
  car: Car;
  onSave: (car: Car) => void;
  onClose: () => void;
}

export default function CarEditor({ car, onSave, onClose }: CarEditorProps) {
  const { categories, tags } = useCars();
  const [draft, setDraft] = useState<Car>(car);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const categoryOptions = categories.includes(draft.category)
    ? categories
    : [draft.category, ...categories];
  const tagOptions =
    draft.rarity && !tags.includes(draft.rarity)
      ? [draft.rarity, ...tags]
      : tags;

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

  function set<K extends keyof Car>(key: K, value: Car[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function setSpec<K extends keyof Specs>(key: K, value: Specs[K]) {
    setDraft((current) => ({
      ...current,
      specs: { ...current.specs, [key]: value },
    }));
  }

  function submit() {
    const nextErrors: Record<string, string> = {};
    if (!draft.brand.trim()) nextErrors.brand = "Indiquez une marque.";
    if (!draft.model.trim()) nextErrors.model = "Indiquez un modèle.";
    if (draft.forSale && draft.price < 0) nextErrors.price = "Le prix doit être positif.";
    if (draft.specs.seats < 1) nextErrors.seats = "Au moins une place.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSave({
      ...draft,
      brand: draft.brand.trim(),
      model: draft.model.trim(),
      tagline: draft.tagline.trim(),
    });
  }

  return (
    <div className="drawer-backdrop">
      <div
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="editor-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="drawer-head">
          <div>
            <p className="drawer-kicker">Gestion du parc</p>
            <h2 className="drawer-title" id="editor-title">
              {draft.brand || draft.model
                ? `${draft.brand} ${draft.model}`.trim()
                : "Nouvelle voiture"}
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fermer">
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="drawer-body">
          <fieldset className="form-section">
            <legend className="form-section-title">Identité</legend>
            <div className="form-grid">
              <label className="form-field">
                <span className="form-label">Marque</span>
                <input
                  className={errors.brand ? "form-input has-error" : "form-input"}
                  value={draft.brand}
                  onChange={(event) => set("brand", event.target.value)}
                  placeholder="Vexa"
                />
                {errors.brand && <span className="form-error">{errors.brand}</span>}
              </label>

              <label className="form-field">
                <span className="form-label">Modèle</span>
                <input
                  className={errors.model ? "form-input has-error" : "form-input"}
                  value={draft.model}
                  onChange={(event) => set("model", event.target.value)}
                  placeholder="Halo GT"
                />
                {errors.model && <span className="form-error">{errors.model}</span>}
              </label>

              <label className="form-field">
                <span className="form-label">Année</span>
                <input
                  className="form-input"
                  type="number"
                  value={draft.year}
                  onChange={(event) => set("year", Number(event.target.value))}
                />
              </label>

              <label className="form-field">
                <span className="form-label">Catégorie</span>
                <select
                  className="form-input"
                  value={draft.category}
                  onChange={(event) => set("category", event.target.value)}
                >
                  {categoryOptions.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-field">
                <span className="form-label">Couleur</span>
                <input
                  className="form-input"
                  value={draft.color}
                  onChange={(event) => set("color", event.target.value)}
                  placeholder="Blanc nacré"
                />
              </label>

              <label className="form-field">
                <span className="form-label">Tag</span>
                <select
                  className="form-input"
                  value={draft.rarity}
                  onChange={(event) => set("rarity", event.target.value)}
                >
                  <option value="">Aucun tag</option>
                  {tagOptions.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-field form-span">
                <span className="form-label">Kilométrage</span>
                <input
                  className="form-input"
                  type="number"
                  min={0}
                  value={draft.mileage}
                  onChange={(event) => set("mileage", Number(event.target.value))}
                />
              </label>
            </div>
          </fieldset>

          <fieldset className="form-section">
            <legend className="form-section-title">Vente et mise en avant</legend>
            <div className="form-grid">
              <label className="form-field">
                <span className="form-label">Prix (€)</span>
                <input
                  className={errors.price ? "form-input has-error" : "form-input"}
                  type="number"
                  min={0}
                  step={1000}
                  value={draft.price}
                  onChange={(event) => set("price", Number(event.target.value))}
                />
                {errors.price && <span className="form-error">{errors.price}</span>}
              </label>

              <div className="form-field">
                <span className="form-label">Visibilité</span>
                <div className="switch-stack">
                  <Switch
                    label="À vendre"
                    checked={draft.forSale}
                    onChange={() => {
                      setDraft((current) => {
                        const forSale = !current.forSale;
                        return {
                          ...current,
                          forSale,
                          featured: forSale ? current.featured : false,
                          hero: forSale ? current.hero : false,
                        };
                      });
                    }}
                  />
                  <Switch
                    label="En vitrine sur l'accueil"
                    checked={draft.featured}
                    disabled={!draft.forSale}
                    onChange={() => set("featured", !draft.featured)}
                  />
                  <Switch
                    label="En vedette dans le bandeau d'accueil"
                    checked={draft.hero}
                    disabled={!draft.forSale}
                    onChange={() => set("hero", !draft.hero)}
                  />
                </div>
                <span className="form-help">
                  Une voiture hors vente apparaît uniquement dans la collection.
                </span>
              </div>
            </div>
          </fieldset>

          <fieldset className="form-section">
            <legend className="form-section-title">Présentation</legend>
            <div className="form-grid">
              <label className="form-field form-span">
                <span className="form-label">Accroche</span>
                <input
                  className="form-input"
                  value={draft.tagline}
                  onChange={(event) => set("tagline", event.target.value)}
                  placeholder="Une phrase courte, affichée sous le nom."
                />
              </label>

            </div>
          </fieldset>

          <fieldset className="form-section">
            <legend className="form-section-title">Caractéristiques</legend>
            <div className="form-grid">
              <label className="form-field">
                <span className="form-label">Puissance (ch)</span>
                <input
                  className="form-input"
                  type="number"
                  min={0}
                  value={draft.specs.power}
                  onChange={(event) => setSpec("power", Number(event.target.value))}
                />
              </label>

              <label className="form-field">
                <span className="form-label">Vitesse max (km/h)</span>
                <input
                  className="form-input"
                  type="number"
                  min={0}
                  value={draft.specs.topSpeed}
                  onChange={(event) => setSpec("topSpeed", Number(event.target.value))}
                />
              </label>

              <label className="form-field">
                <span className="form-label">Nombre de sièges</span>
                <input
                  className={errors.seats ? "form-input has-error" : "form-input"}
                  type="number"
                  min={1}
                  value={draft.specs.seats}
                  onChange={(event) => setSpec("seats", Number(event.target.value))}
                />
                {errors.seats && <span className="form-error">{errors.seats}</span>}
              </label>

              <label className="form-field">
                <span className="form-label">Coffre (litres)</span>
                <input
                  className="form-input"
                  type="number"
                  min={0}
                  value={draft.specs.trunk}
                  onChange={(event) => setSpec("trunk", Number(event.target.value))}
                />
              </label>
            </div>
          </fieldset>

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
