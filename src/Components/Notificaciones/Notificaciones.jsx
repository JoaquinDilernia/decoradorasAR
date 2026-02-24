import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  collection, query, where, onSnapshot,
  updateDoc, doc, arrayUnion
} from "firebase/firestore";
import { db } from "../../firebase";
import NavBar from "../NavBar/NavBar";
import "./Notificaciones.css";

const Notificaciones = () => {
  const { idcliente } = useParams();
  const userId = parseInt(idcliente);

  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    const q = query(
      collection(db, "decoar_notificaciones"),
      where("para", "in", [userId, 0])
    );
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => {
          const ta = a.fecha?.toDate?.() || new Date(0);
          const tb = b.fecha?.toDate?.() || new Date(0);
          return tb - ta;
        });
      setNotifs(list);
      setLoading(false);

      // Mark personal notifications as read
      snap.docs.forEach(d => {
        const n = d.data();
        if (n.para === userId && !n.leido) {
          updateDoc(doc(db, "decoar_notificaciones", d.id), { leido: true });
        }
        if (n.para === 0 && !n.leidoPor?.includes(userId)) {
          updateDoc(doc(db, "decoar_notificaciones", d.id), {
            leidoPor: arrayUnion(userId)
          });
        }
      });
    });
    return () => unsub();
  }, [userId]);

  const isUnread = (n) => {
    if (n.para === userId) return !n.leido;
    if (n.para === 0) return !n.leidoPor?.includes(userId);
    return false;
  };

  const formatDate = (ts) => {
    if (!ts?.toDate) return "";
    const d = ts.toDate();
    const now = new Date();
    const diffMs = now - d;
    const diffMin = Math.floor(diffMs / 60000);
    const diffH = Math.floor(diffMs / 3600000);
    const diffD = Math.floor(diffMs / 86400000);
    if (diffMin < 1) return "ahora";
    if (diffMin < 60) return `hace ${diffMin} min`;
    if (diffH < 24) return `hace ${diffH} h`;
    if (diffD === 1) return "ayer";
    return d.toLocaleDateString("es-AR", { day: "2-digit", month: "short" });
  };

  const renderIcon = (tipo) => {
    if (tipo === "like") {
      return (
        <div className="notif__icon notif__icon--like">
          <svg viewBox="0 0 24 24" fill="currentColor" stroke="none">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </div>
      );
    }
    if (tipo === "comentario") {
      return (
        <div className="notif__icon notif__icon--comment">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
        </div>
      );
    }
    if (tipo === "novedad") {
      return (
        <div className="notif__icon notif__icon--novedad">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26 12,2"/>
          </svg>
        </div>
      );
    }
    return null;
  };

  const renderText = (n) => {
    if (n.tipo === "like") {
      return (
        <>
          <strong>{n.de}</strong> le dio me gusta a tu post{" "}
          <span className="notif__post-title">"{n.postTitulo}"</span>
        </>
      );
    }
    if (n.tipo === "comentario") {
      return (
        <>
          <strong>{n.de}</strong> comentó en tu post{" "}
          <span className="notif__post-title">"{n.postTitulo}"</span>
        </>
      );
    }
    if (n.tipo === "novedad") {
      return (
        <>
          <strong>Altorancho</strong> publicó una novedad:{" "}
          <span className="notif__post-title">"{n.titulo}"</span>
        </>
      );
    }
    return null;
  };

  return (
    <div className="page">
      <NavBar idcliente={idcliente} />
      <div className="page__content">
        <div className="notif__heading">
          <h1>Notificaciones</h1>
        </div>

        {loading ? (
          <div className="notif__loading">
            {[1, 2, 3].map(i => (
              <div key={i} className="notif__item">
                <div className="skeleton notif__icon-skeleton" />
                <div className="notif__body">
                  <div className="skeleton skeleton__line skeleton__line--name" />
                  <div className="skeleton skeleton__line skeleton__line--date" />
                </div>
              </div>
            ))}
          </div>
        ) : notifs.length === 0 ? (
          <div className="notif__empty">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <p>No tenés notificaciones todavía</p>
          </div>
        ) : (
          <div className="notif__list">
            {notifs.map(n => (
              <div key={n.id} className={`notif__item ${isUnread(n) ? "notif__item--unread" : ""}`}>
                {renderIcon(n.tipo)}
                <div className="notif__body">
                  <p className="notif__text">{renderText(n)}</p>
                  <span className="notif__time">{formatDate(n.fecha)}</span>
                </div>
                {isUnread(n) && <div className="notif__dot" />}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notificaciones;
