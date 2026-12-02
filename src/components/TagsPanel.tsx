import { useState, type FormEvent } from "react";
import { useCars } from "../store/cars";
import Icon from "./Icon";

export default function TagsPanel({ onChanged }: { onChanged: (message: string) => void }) {
  const { cars, tags, addTag, renameTag, deleteTag } = useCars();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  async function create(event: FormEvent) {
    event.preventDefault();
    const cleaned = value.trim();
    if (!cleaned) {
      setError("Indiquez un nom de tag.");
      return;
    }
    try {
      await addTag(cleaned);
      setValue("");
      setError("");
      onChanged(`Tag « ${cleaned} » créé.`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Création impossible.");
    }
  }

  function startRename(tag: string) {
    setRenaming(tag);
    setRenameValue(tag);
    setError("");
  }

  async function submitRename(event: FormEvent) {
    event.preventDefault();
    if (!renaming) return;
    try {
      await renameTag(renaming, renameValue);
      onChanged(`Tag « ${renaming} » renommé.`);
      setRenaming(null);
      setRenameValue("");
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Renommage impossible.");
    }
  }

  async function remove(tag: string) {
    try {
      await deleteTag(tag);
      setError("");
      onChanged(`Tag « ${tag} » supprimé.`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Suppression impossible.");
    }
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel-head">
        <div>
          <h2 className="admin-panel-title">Tags</h2>
          <p className="admin-panel-sub">
            Vos propres étiquettes, proposées dans les fiches voitures à la place de la
            rareté. Renommer met à jour toutes les voitures concernées.
          </p>
        </div>
        <form className="cat-add" onSubmit={create}>
          <input
            className="form-input"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Nouveau tag"
            aria-label="Nom du nouveau tag"
          />
          <button className="btn btn-solid btn-sm" type="submit">
            <Icon name="plus" size={15} />
            Ajouter
          </button>
        </form>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {tags.length ? (
        <ul className="cat-list">
          {tags.map((tag) => {
            const count = cars.filter((car) => car.rarity === tag).length;
            return (
              <li className="cat-row" key={tag}>
                {renaming === tag ? (
                  <form className="cat-rename" onSubmit={submitRename}>
                    <input
                      className="form-input"
                      value={renameValue}
                      onChange={(event) => setRenameValue(event.target.value)}
                      aria-label={`Nouveau nom pour ${tag}`}
                    />
                    <button className="btn btn-sm btn-solid" type="submit">
                      Valider
                    </button>
                    <button
                      className="icon-btn"
                      type="button"
                      onClick={() => {
                        setRenaming(null);
                        setError("");
                      }}
                      aria-label="Annuler le renommage"
                    >
                      <Icon name="close" size={15} />
                    </button>
                  </form>
                ) : (
                  <>
                    <span className="cat-name">{tag}</span>
                    <span className="cat-count">
                      {count} voiture{count > 1 ? "s" : ""}
                    </span>
                    <div className="cat-actions">
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => startRename(tag)}
                      >
                        Renommer
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => remove(tag)}
                        aria-label={`Supprimer ${tag}`}
                        title={
                          count ? "Tag utilisé par une voiture" : "Supprimer le tag"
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
      ) : (
        <p className="admin-note">
          Aucun tag pour l'instant. Les voitures peuvent rester sans tag.
        </p>
      )}
    </div>
  );
}
