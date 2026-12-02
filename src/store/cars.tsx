import { useData } from "./data";

export function useCars() {
  const {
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
  } = useData();

  return {
    cars: state.cars,
    categories: state.categories,
    tags: state.tags,
    pages: state.pages,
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
  };
}
