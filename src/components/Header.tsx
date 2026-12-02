import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useCars } from "../store/cars";
import { useSite } from "../store/site";
import Icon from "./Icon";

const baseLinks = [
  { to: "/", label: "Accueil", end: true },
  { to: "/stock", label: "Stock" },
  { to: "/collection", label: "Collection perso" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { pages } = useCars();
  const { settings } = useSite();

  const links = [
    ...baseLinks,
    ...pages
      .filter((page) => page.inNav)
      .map((page) => ({ to: `/page/${page.slug}`, label: page.title })),
  ];

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link to="/" className="wordmark" aria-label={`${settings.name}, accueil`}>
          <span className="wordmark-text">{settings.name}</span>
          {settings.tagline && (
            <span className="wordmark-sub">{settings.tagline}</span>
          )}
        </Link>

        <nav className="nav" aria-label="Navigation principale">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={(link as { end?: boolean }).end ?? false}
              className={({ isActive }) => (isActive ? "nav-link is-active" : "nav-link")}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="menu-mobile"
          onClick={() => setOpen((value) => !value)}
        >
          <Icon name={open ? "close" : "menu"} size={22} />
          <span>{open ? "Fermer" : "Menu"}</span>
        </button>
      </div>

      {open && (
        <div className="mobile-menu" id="menu-mobile">
          <div className="shell">
            {links.map((link) => (
              <Link key={link.to} to={link.to} className="mobile-link">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
