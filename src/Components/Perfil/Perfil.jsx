import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  collection, query, where, getDocs, updateDoc, doc, deleteDoc
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { db, storage } from "../../firebase";
import NavBar from "../NavBar/NavBar";
import "./Perfil.css";

const Perfil = () => {
  const { idcliente } = useParams();
  const navigate = useNavigate();
  const userId = parseInt(idcliente);

  const [user, setUser] = useState(null);
  const [userDocId, setUserDocId] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  // Edit fields
  const [editNombre, setEditNombre] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editImgFile, setEditImgFile] = useState(null);
  const [editImgPreview, setEditImgPreview] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      // User data
      const uq = query(collection(db, "decoar"), where("idcliente", "==", userId));
      const uSnap = await getDocs(uq);
      if (!uSnap.empty) {
        const d = uSnap.docs[0];
        setUser(d.data());
        setUserDocId(d.id);
        setEditNombre(d.data().nombre || "");
        setEditBio(d.data().bio || "");
      }
      // Posts
      const pq = query(
        collection(db, "decoar_posts"),
        where("idcliente", "==", userId),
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
  }, [userId]);

  const handleImgSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditImgFile(file);
      setEditImgPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    if (!userDocId) return;
    setSaving(true);
    try {
      let imgUrl = user?.imgPerfil || "";
      if (editImgFile) {
        const storageRef = ref(storage, `perfiles/${userId}_${Date.now()}`);
        await uploadBytes(storageRef, editImgFile);
        imgUrl = await getDownloadURL(storageRef);
      }
      await updateDoc(doc(db, "decoar", userDocId), {
        nombre: editNombre.trim(),
        bio: editBio.trim(),
        imgPerfil: imgUrl,
      });
      setUser(prev => ({ ...prev, nombre: editNombre.trim(), bio: editBio.trim(), imgPerfil: imgUrl }));
      setEditing(false);
      setEditImgFile(null);
      setEditImgPreview(null);
    } catch (err) {
      console.error("Error saving profile:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePost = async (postId, imagenes) => {
    if (!window.confirm("¿Eliminar esta publicación? Esta acción no se puede deshacer.")) return;
    try {
      await deleteDoc(doc(db, "decoar_posts", postId));
      if (imagenes?.length) {
        for (const url of imagenes) {
          try {
            const path = decodeURIComponent(url.split("/o/")[1].split("?")[0]);
            await deleteObject(ref(storage, path));
          } catch (_) { /* ignorar si la imagen ya no existe */ }
        }
      }
      setPosts(prev => prev.filter(p => p.id !== postId));
    } catch (err) {
      console.error("Error eliminando post:", err);
      alert("No se pudo eliminar la publicación.");
    }
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  };

  if (loading) return (
    <div className="page">
      <NavBar idcliente={idcliente} />
      <div className="page__content">
        <div className="perfil__header">
          <div className="perfil__avatar-wrap">
            <div className="skeleton perfil__avatar" />
          </div>
          <div className="perfil__info">
            <div className="skeleton skeleton__line skeleton__line--title" style={{ marginBottom: "0.6rem" }} />
            <div className="skeleton skeleton__line" style={{ marginBottom: "0.4rem" }} />
            <div className="skeleton skeleton__line skeleton__line--short" style={{ marginBottom: "0.75rem" }} />
            <div className="skeleton skeleton__line skeleton__line--date" style={{ width: "90px" }} />
          </div>
        </div>
        <div className="perfil__posts-header">
          <div className="skeleton skeleton__line skeleton__line--name" />
        </div>
        <div className="perfil__posts-grid">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="perfil__post-card">
              <div className="skeleton perfil__skeleton-img" />
              <div className="perfil__post-info">
                <div className="skeleton skeleton__line" style={{ marginBottom: "0.3rem" }} />
                <div className="skeleton skeleton__line skeleton__line--date" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="page">
      <NavBar idcliente={idcliente} />
      <div className="page__content">

        {/* Profile header */}
        <div className="perfil__header">
          <div className="perfil__avatar-wrap">
            {(editImgPreview || user?.imgPerfil) ? (
              <img
                src={editImgPreview || user.imgPerfil}
                alt={user?.nombre}
                className="perfil__avatar"
              />
            ) : (
              <div className="perfil__avatar perfil__avatar--initials">
                {getInitials(user?.nombre)}
              </div>
            )}
            {editing && (
              <label className="perfil__avatar-edit">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                <input type="file" accept="image/*" onChange={handleImgSelect} style={{ display: "none" }} />
              </label>
            )}
          </div>

          <div className="perfil__info">
            {editing ? (
              <>
                <input
                  className="form__input perfil__edit-name"
                  value={editNombre}
                  onChange={e => setEditNombre(e.target.value)}
                  placeholder="Tu nombre"
                />
                <textarea
                  className="form__textarea perfil__edit-bio"
                  value={editBio}
                  onChange={e => setEditBio(e.target.value)}
                  placeholder="Contá algo sobre vos, tu especialidad..."
                  rows="3"
                />
                <div className="perfil__edit-actions">
                  <button className="btn btn--secondary" onClick={() => { setEditing(false); setEditImgFile(null); setEditImgPreview(null); }}>
                    Cancelar
                  </button>
                  <button className="btn btn--primary" onClick={handleSave} disabled={saving || !editNombre.trim()}>
                    {saving ? "Guardando..." : "Guardar"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <h1 className="perfil__name">{user?.nombre}</h1>
                {user?.razonSocial && <p className="perfil__razon">{user.razonSocial}</p>}
                <p className="perfil__bio">{user?.bio || "Sin descripción aún."}</p>
                <div className="perfil__meta">
                  {user?.instagram && (
                    <span className="perfil__meta-item">@{user.instagram.replace("@", "")}</span>
                  )}
                  {user?.sitioWeb && (
                    <span className="perfil__meta-item">{user.sitioWeb}</span>
                  )}
                </div>
                <div className="perfil__actions">
                  <button className="btn btn--secondary perfil__edit-btn" onClick={() => setEditing(true)}>
                    Editar perfil
                  </button>
                  <button className="perfil__logout-btn" onClick={() => navigate("/")}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                      <polyline points="16 17 21 12 16 7"/>
                      <line x1="21" y1="12" x2="9" y2="12"/>
                    </svg>
                    Cerrar sesión
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Posts */}
        <div className="perfil__posts-header">
          <h2>Mis publicaciones</h2>
          <span className="perfil__posts-count">{posts.length}</span>
        </div>

        {posts.length === 0 ? (
          <div className="foro__empty">
            <p>Todavía no publicaste proyectos.</p>
          </div>
        ) : (
          <div className="perfil__posts-grid">
            {posts.map(post => (
              <article key={post.id} className="perfil__post-card">
                <div className="perfil__post-img-wrap">
                  {post.imagenes?.[0] ? (
                    <img src={post.imagenes[0]} alt={post.titulo} className="perfil__post-img" />
                  ) : (
                    <div className="perfil__post-img perfil__post-img--placeholder" />
                  )}
                  <button
                    className="perfil__post-delete-btn"
                    onClick={() => handleDeletePost(post.id, post.imagenes)}
                    title="Eliminar publicación"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                      <path d="M10 11v6M14 11v6"/>
                      <path d="M9 6V4h6v2"/>
                    </svg>
                  </button>
                </div>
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

export default Perfil;
