import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  collection, query, where, getDocs
} from "firebase/firestore";
import { db } from "../../firebase";
import NavBar from "../NavBar/NavBar";
import "./Perfil.css";

const PerfilUsuario = () => {
  const { idcliente, userId } = useParams();
  const navigate = useNavigate();
  const targetId = parseInt(userId);

  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const uq = query(collection(db, "decoar"), where("idcliente", "==", targetId));
      const uSnap = await getDocs(uq);
      if (!uSnap.empty) setUser(uSnap.docs[0].data());

      const pq = query(
        collection(db, "decoar-posts"),
        where("idcliente", "==", targetId),
        where("estado", "==", 1)
      );
      const pSnap = await getDocs(pq);
      setPosts(pSnap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => {
        const ta = a.fecha?.toDate?.() || 0;
        const tb = b.fecha?.toDate?.() || 0;
        return tb - ta;
      }));
      setLoading(false);
    };
    fetchData();
  }, [targetId]);

  const getInitials = (name) => {
    if (!name) return "?";
    return name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  };

  if (loading) return (
    <div className="page">
      <NavBar idcliente={idcliente} />
      <div className="page__content"><p className="foro__loading">Cargando perfil...</p></div>
    </div>
  );

  return (
    <div className="page">
      <NavBar idcliente={idcliente} />
      <div className="page__content">

        <button className="perfil__back-btn" onClick={() => navigate(-1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Volver
        </button>

        <div className="perfil__header">
          <div className="perfil__avatar-wrap">
            {user?.imgPerfil ? (
              <img src={user.imgPerfil} alt={user?.nombre} className="perfil__avatar" />
            ) : (
              <div className="perfil__avatar perfil__avatar--initials">
                {getInitials(user?.nombre)}
              </div>
            )}
          </div>
          <div className="perfil__info">
            <h1 className="perfil__name">{user?.nombre}</h1>
            {user?.razonSocial && <p className="perfil__razon">{user.razonSocial}</p>}
            <p className="perfil__bio">{user?.bio || "Sin descripción."}</p>
            <div className="perfil__meta">
              {user?.instagram && (
                <span className="perfil__meta-item">@{user.instagram.replace("@", "")}</span>
              )}
              {user?.sitioWeb && (
                <span className="perfil__meta-item">{user.sitioWeb}</span>
              )}
            </div>
          </div>
        </div>

        <div className="perfil__posts-header">
          <h2>Publicaciones</h2>
          <span className="perfil__posts-count">{posts.length}</span>
        </div>

        {posts.length === 0 ? (
          <div className="foro__empty"><p>Todavía no hay publicaciones.</p></div>
        ) : (
          <div className="perfil__posts-grid">
            {posts.map(post => (
              <article key={post.id} className="perfil__post-card">
                {post.imagenes?.[0] ? (
                  <img src={post.imagenes[0]} alt={post.titulo} className="perfil__post-img" />
                ) : (
                  <div className="perfil__post-img perfil__post-img--placeholder" />
                )}
                <div className="perfil__post-info">
                  <h3>{post.titulo}</h3>
                  <span>{post.likes?.length || 0} me gusta</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PerfilUsuario;
