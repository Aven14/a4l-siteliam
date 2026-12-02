import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Car, CustomPage, SiteSettings, SiteState } from "../types";
import * as api from "../lib/api";

interface DataContextValue {
  state: SiteState;
  addCar: (car: Car) => Promise<void>;
  updateCar: (car: Car) => Promise<void>;
  deleteCar: (id: string) => Promise<void>;
  resetStock: () => Promise<void>;
  addCategory: (name: string) => Promise<void>;
  renameCategory: (from: string, to: string) => Promise<void>;
  deleteCategory: (name: string) => Promise<void>;
  addTag: (name: string) => Promise<void>;
  renameTag: (from: string, to: string) => Promise<void>;
  deleteTag: (name: string) => Promise<void>;
  addPage: (page: CustomPage) => Promise<void>;
  updatePage: (page: CustomPage) => Promise<void>;
  deletePage: (id: string) => Promise<void>;
  saveSettings: (settings: SiteSettings) => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

function BootScreen({
  error,
  onRetry,
}: {
  error: string;
  onRetry: () => void;
}) {
  return (
    <div className="boot">
      {error ? (
        <div className="boot-box">
          <p className="boot-title">Le site n'a pas pu charger ses données</p>
          <p className="boot-text">{error}</p>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onRetry}>
            Réessayer
          </button>
        </div>
      ) : (
        <p className="boot-text">Chargement du site…</p>
      )}
    </div>
  );
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SiteState | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setError("");
    api
      .fetchState()
      .then((next) => {
        if (active) setState(next);
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(reason instanceof Error ? reason.message : "Erreur inconnue.");
        }
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const apply = useCallback(async (pending: Promise<SiteState>) => {
    setState(await pending);
  }, []);

  const addCar = useCallback((car: Car) => apply(api.saveCar(car)), [apply]);
  const updateCar = useCallback((car: Car) => apply(api.saveCar(car)), [apply]);
  const deleteCar = useCallback((id: string) => apply(api.deleteCar(id)), [apply]);
  const resetStock = useCallback(() => apply(api.resetStock()), [apply]);

  const addCategory = useCallback(
    (name: string) => apply(api.saveCategory("add", name)),
    [apply],
  );
  const renameCategory = useCallback(
    (from: string, to: string) => apply(api.saveCategory("rename", from, to)),
    [apply],
  );
  const deleteCategory = useCallback(
    (name: string) => apply(api.saveCategory("delete", name)),
    [apply],
  );

  const addTag = useCallback((name: string) => apply(api.saveTag("add", name)), [apply]);
  const renameTag = useCallback(
    (from: string, to: string) => apply(api.saveTag("rename", from, to)),
    [apply],
  );
  const deleteTag = useCallback((name: string) => apply(api.saveTag("delete", name)), [apply]);

  const addPage = useCallback((page: CustomPage) => apply(api.savePage(page)), [apply]);
  const updatePage = useCallback((page: CustomPage) => apply(api.savePage(page)), [apply]);
  const deletePage = useCallback((id: string) => apply(api.deletePage(id)), [apply]);

  const saveSettings = useCallback(
    (settings: SiteSettings) => apply(api.saveSettings(settings)),
    [apply],
  );

  const value = useMemo(() => {
    if (!state) return null;
    return {
      state,
      addCar,
      updateCar,
      deleteCar,
      resetStock,
      addCategory,
      renameCategory,
      deleteCategory,
      addTag,
      renameTag,
      deleteTag,
      addPage,
      updatePage,
      deletePage,
      saveSettings,
    };
  }, [
    state,
    addCar,
    updateCar,
    deleteCar,
    resetStock,
    addCategory,
    renameCategory,
    deleteCategory,
    addTag,
    renameTag,
    deleteTag,
    addPage,
    updatePage,
    deletePage,
    saveSettings,
  ]);

  if (!value) {
    return (
      <BootScreen
        error={error}
        onRetry={() => setAttempt((current) => current + 1)}
      />
    );
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData doit être utilisé dans un DataProvider");
  }
  return context;
}
