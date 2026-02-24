import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase";
import logo from "../../assets/logo.png";
import "./NavBar.css";

const NavBar = ({ idcliente }) => {
  const location = useLocation();
  const path = location.pathname;
  const userId = parseInt(idcliente);

  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!userId) return;
    const q = query(
      collection(db, "decoar_notificaciones"),
      where("para", "in", [userId, 0])
    );
    const unsub = onSnapshot(q, (snap) => {
      const count = snap.docs.filter(d => {
        const n = d.data();
        if (n.para === userId) return !n.leido;
        if (n.para === 0) return !n.leidoPor?.includes(userId);
        return false;
      }).length;
      setUnreadCount(count);
    });
    return () => unsub();
  }, [userId]);

  const isActive = (section) => {
    if (section === "home") return path.startsWith("/home/");
    if (section === "novedades") return path.startsWith("/novedades/");
    if (section === "informacion") return path.startsWith("/informacion/");
    if (section === "perfil") return path.startsWith("/perfil/");
    if (section === "notificaciones") return path.startsWith("/notificaciones/");
    return false;
  };

  return (
    <>
      <header className="navbar__top">
        <div className="navbar__top-inner">
          <Link to={`/home/${idcliente}`} className="navbar__logo">
            <img src={logo} alt="Altorancho" />
          </Link>
        </div>
      </header>

      <nav className="navbar__bottom">
        <Link
          to={`/home/${idcliente}`}
          className={`navbar__btn ${isActive("home") ? "active" : ""}`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9,22 9,12 15,12 15,22"/>
          </svg>
          <span>Home</span>
        </Link>
        <Link
          to={`/novedades/${idcliente}`}
          className={`navbar__btn ${isActive("novedades") ? "active" : ""}`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26 12,2"/>
          </svg>
          <span>Novedades</span>
        </Link>
        <Link
          to={`/notificaciones/${idcliente}`}
          className={`navbar__btn ${isActive("notificaciones") ? "active" : ""}`}
        >
          <span className="navbar__bell-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            {unreadCount > 0 && (
              <span className="navbar__badge">{unreadCount > 9 ? "9+" : unreadCount}</span>
            )}
          </span>
          <span>Alertas</span>
        </Link>
        <Link
          to={`/informacion/${idcliente}`}
          className={`navbar__btn ${isActive("informacion") ? "active" : ""}`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="16" x2="12" y2="12"/>
            <line x1="12" y1="8" x2="12.01" y2="8"/>
          </svg>
          <span>Info</span>
        </Link>
        <Link
          to={`/perfil/${idcliente}`}
          className={`navbar__btn ${isActive("perfil") ? "active" : ""}`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
          <span>Perfil</span>
        </Link>
      </nav>
    </>
  );
};

export default NavBar;
