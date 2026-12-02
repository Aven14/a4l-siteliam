import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Stock from "./pages/Stock";
import Collection from "./pages/Collection";
import CarPage from "./pages/CarPage";
const Admin = lazy(() => import("./pages/Admin"));
import CustomPageView from "./pages/CustomPageView";
import NotFound from "./pages/NotFound";
import { useSite } from "./store/site";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);
  return null;
}

export default function App() {
  const { settings } = useSite();

  useEffect(() => {
    const name = settings.name.trim();
    const tagline = settings.tagline.trim();
    document.title = name
      ? tagline
        ? `${name} — ${tagline.charAt(0).toUpperCase()}${tagline.slice(1)}`
        : name
      : "Hall 9";
  }, [settings.name, settings.tagline]);

  return (
    <div className="app">
      <ScrollToTop />
      <Header />
      <main id="contenu">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/stock" element={<Stock />} />
          <Route path="/collection" element={<Collection />} />
          <Route path="/voiture/:id" element={<CarPage />} />
          <Route path="/page/:slug" element={<CustomPageView />} />
          <Route
            path="/admin"
            element={
              <Suspense
                fallback={
                  <div className="boot">
                    <p className="boot-text">Chargement de l'administration…</p>
                  </div>
                }
              >
                <Admin />
              </Suspense>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
