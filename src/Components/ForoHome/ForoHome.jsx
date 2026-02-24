import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  collection, addDoc, getDocs, query, where, orderBy,
  onSnapshot, updateDoc, doc, arrayUnion, arrayRemove, serverTimestamp
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../../firebase";
import NavBar from "../NavBar/NavBar";
import "./ForoHome.css";

const ForoHome = () => {
  const { idcliente } = useParams();
  const navigate = useNavigate();
  const userId = parseInt(idcliente);

  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [showCommentsFor, setShowCommentsFor] = useState({});
  const [commentTexts, setCommentTexts] = useState({});
  const [submittingComment, setSubmittingComment] = useState({});

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [desc, setDesc] = useState("");
  const [imageFiles, setImageFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [imagePreviews, setImagePreviews] = useState([]);

  // Fetch current user
  useEffect(() => {
    const fetchUser = async () => {
      const q = query(collection(db, "decoar"), where("idcliente", "==", userId));
      const snap = await getDocs(q);
      if (!snap.empty) setUser(snap.docs[0].data());
    };
    fetchUser();
  }, [userId]);

  // Subscribe to posts
  useEffect(() => {
    const q = query(
      collection(db, "decoar_posts"),
      orderBy("fecha", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setPosts(snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(p => p.estado === 1));
      setLoadingPosts(false);
    });
    return () => unsub();
  }, []);

  const handleImageSelect = (e) => {
    const newFiles = Array.from(e.target.files);
    const combined = [...imageFiles, ...newFiles].slice(0, 3);
    setImageFiles(combined);
    setImagePreviews(combined.map(f => URL.createObjectURL(f)));
    e.target.value = "";
  };

  const removeImage = (index) => {
    const newFiles = imageFiles.filter((_, i) => i !== index);
    const newPreviews = imagePreviews.filter((_, i) => i !== index);
    setImageFiles(newFiles);
    setImagePreviews(newPreviews);
  };

  const resetModal = () => {
    setTitulo("");
    setDesc("");
    setImageFiles([]);
    setImagePreviews([]);
    setShowModal(false);
  };

  const handleSubmitPost = async () => {
    if (!titulo.trim() || !desc.trim()) return;
    setSubmitting(true);
    try {
      // Upload images
      const imageUrls = [];
      for (const file of imageFiles) {
        const storageRef = ref(storage, `posts/${userId}/${Date.now()}_${file.name}`);
        await uploadBytes(storageRef, file);
        const url = await getDownloadURL(storageRef);
        imageUrls.push(url);
      }
      await addDoc(collection(db, "decoar_posts"), {
        idcliente: userId,
        userName: user?.nombre || "Usuario",
        userImgPerfil: user?.imgPerfil || "",
        titulo: titulo.trim(),
        desc: desc.trim(),
        imagenes: imageUrls,
        likes: [],
        fecha: serverTimestamp(),
        estado: 1,
      });
      resetModal();
    } catch (err) {
      console.error("Error creating post:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleComments = (postId) => {
    setShowCommentsFor(prev => ({ ...prev, [postId]: !prev[postId] }));
  };

  const handleComment = async (post) => {
    const text = commentTexts[post.id]?.trim();
    if (!text || !user) return;
    setSubmittingComment(prev => ({ ...prev, [post.id]: true }));
    const postRef = doc(db, "decoar_posts", post.id);
    await updateDoc(postRef, {
      comentarios: arrayUnion({ userId, userName: user.nombre, texto: text, fecha: Date.now() })
    });
    // Notify post owner (only if different user)
    if (post.idcliente !== userId) {
      await addDoc(collection(db, "decoar_notificaciones"), {
        para: post.idcliente,
        tipo: "comentario",
        de: user.nombre,
        deId: userId,
        postId: post.id,
        postTitulo: post.titulo,
        leido: false,
        fecha: serverTimestamp(),
      });
    }
    setCommentTexts(prev => ({ ...prev, [post.id]: "" }));
    setSubmittingComment(prev => ({ ...prev, [post.id]: false }));
  };

  const handleLike = async (post) => {
    const postRef = doc(db, "decoar_posts", post.id);
    const alreadyLiked = post.likes?.includes(userId);
    await updateDoc(postRef, {
      likes: alreadyLiked ? arrayRemove(userId) : arrayUnion(userId),
    });
    // Notify post owner on new like only (not unlike), only if different user
    if (!alreadyLiked && post.idcliente !== userId) {
      await addDoc(collection(db, "decoar_notificaciones"), {
        para: post.idcliente,
        tipo: "like",
        de: user?.nombre || "Alguien",
        deId: userId,
        postId: post.id,
        postTitulo: post.titulo,
        leido: false,
        fecha: serverTimestamp(),
      });
    }
  };

  const formatDate = (ts) => {
    if (!ts?.toDate) return "";
    const d = ts.toDate();
    return d.toLocaleDateString("es-AR", { day: "2-digit", month: "short", year: "numeric" });
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  };

  return (
    <div className="page">
      <NavBar idcliente={idcliente} />
      <div className="page__content">

        {/* Greeting */}
        <div className="foro__greeting">
          <div>
            <p className="foro__greeting-sub">Bienvenida</p>
            <h1 className="foro__greeting-name">{user?.nombre || "..."}</h1>
          </div>
          <button className="foro__new-btn" onClick={() => setShowModal(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Nuevo post
          </button>
        </div>

        {/* Feed */}
        {loadingPosts ? (
          <div className="foro__feed">
            {[1, 2, 3].map(i => (
              <div key={i} className="post__card">
                <div className="skeleton skeleton__img-block" />
                <div className="post__header">
                  <div className="skeleton skeleton__avatar" />
                  <div className="skeleton__text-group">
                    <div className="skeleton skeleton__line skeleton__line--name" />
                    <div className="skeleton skeleton__line skeleton__line--date" />
                  </div>
                </div>
                <div className="post__body">
                  <div className="skeleton skeleton__line skeleton__line--title" />
                  <div className="skeleton skeleton__line" />
                  <div className="skeleton skeleton__line skeleton__line--short" />
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="foro__empty">
            <p>Todavía no hay posts.</p>
            <p>¡Sé la primera en compartir tu proyecto!</p>
          </div>
        ) : (
          <div className="foro__feed">
            {posts.map(post => (
              <article key={post.id} className="post__card">
                {post.imagenes?.length > 0 && (
                  <div className={`post__images post__images--${Math.min(post.imagenes.length, 3)}`}>
                    {post.imagenes.slice(0, 3).map((url, i) => (
                      <img key={i} src={url} alt={`imagen ${i + 1}`} className="post__img" onClick={() => setLightboxImg(url)} />
                    ))}
                  </div>
                )}

                <div className="post__header">
                  <button
                    className="post__author"
                    onClick={() =>
                      post.idcliente === userId
                        ? navigate(`/perfil/${idcliente}`)
                        : navigate(`/perfil/${idcliente}/ver/${post.idcliente}`)
                    }
                  >
                    {post.userImgPerfil ? (
                      <img src={post.userImgPerfil} alt={post.userName} className="post__avatar" />
                    ) : (
                      <div className="post__avatar post__avatar--initials">
                        {getInitials(post.userName)}
                      </div>
                    )}
                    <div className="post__author-info">
                      <span className="post__author-name">{post.userName}</span>
                      <span className="post__date">{formatDate(post.fecha)}</span>
                    </div>
                  </button>
                </div>

                <div className="post__body">
                  <h2 className="post__titulo">{post.titulo}</h2>
                  <p className="post__desc">{post.desc}</p>
                </div>

                <div className="post__footer">
                  <button
                    className={`post__like-btn ${post.likes?.includes(userId) ? "liked" : ""}`}
                    onClick={() => handleLike(post)}
                  >
                    <svg viewBox="0 0 24 24" fill={post.likes?.includes(userId) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                    </svg>
                    <span>{post.likes?.length || 0}</span>
                  </button>
                  <button className="post__comments-btn" onClick={() => toggleComments(post.id)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                    <span>{post.comentarios?.length || 0}</span>
                  </button>
                </div>

                {showCommentsFor[post.id] && (
                  <div className="post__comments">
                    {post.comentarios?.length > 0 && (
                      <div className="comments__list">
                        {post.comentarios.map((c, i) => (
                          <div key={i} className="comment__item">
                            <span className="comment__author">{c.userName}</span>
                            <span className="comment__text">{c.texto}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="comment__input-row">
                      <input
                        className="comment__input"
                        placeholder="Escribí un comentario..."
                        value={commentTexts[post.id] || ""}
                        onChange={e => setCommentTexts(prev => ({ ...prev, [post.id]: e.target.value }))}
                        onKeyDown={e => e.key === "Enter" && handleComment(post)}
                      />
                      <button
                        className="comment__send-btn"
                        onClick={() => handleComment(post)}
                        disabled={submittingComment[post.id] || !commentTexts[post.id]?.trim()}
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <line x1="22" y1="2" x2="11" y2="13"/>
                          <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxImg && (
        <div className="lightbox__overlay" onClick={() => setLightboxImg(null)}>
          <button className="lightbox__close" onClick={() => setLightboxImg(null)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
          <img src={lightboxImg} alt="foto completa" className="lightbox__img" onClick={e => e.stopPropagation()} />
        </div>
      )}

      {/* Modal crear post */}
      {showModal && (
        <div className="modal__overlay" onClick={(e) => { if (e.target === e.currentTarget) resetModal(); }}>
          <div className="modal__box">
            <div className="modal__header">
              <h2>Nuevo post</h2>
              <button className="modal__close" onClick={resetModal}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <div className="modal__body">
              <div className="form__group">
                <label className="form__label-text">Título del proyecto *</label>
                <input
                  type="text"
                  className="form__input"
                  placeholder="¿Cómo se llama este proyecto?"
                  value={titulo}
                  onChange={e => setTitulo(e.target.value)}
                />
              </div>
              <div className="form__group">
                <label className="form__label-text">Descripción *</label>
                <textarea
                  className="form__textarea"
                  placeholder="Contá sobre este proyecto, materiales, inspiración..."
                  rows="4"
                  value={desc}
                  onChange={e => setDesc(e.target.value)}
                />
              </div>
              <div className="form__group">
                <label className="form__label-text">
                  Imágenes ({imagePreviews.length}/3)
                </label>

                {imagePreviews.length > 0 && (
                  <div className="upload__previews">
                    {imagePreviews.map((src, i) => (
                      <div key={i} className="upload__preview-wrap">
                        <img src={src} alt="preview" className="upload__preview-img" />
                        <button
                          type="button"
                          className="upload__remove-btn"
                          onClick={() => removeImage(i)}
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="18" y1="6" x2="6" y2="18"/>
                            <line x1="6" y1="6" x2="18" y2="18"/>
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {imagePreviews.length < 3 && (
                  <label className="upload__label">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                      <circle cx="8.5" cy="8.5" r="1.5"/>
                      <polyline points="21 15 16 10 5 21"/>
                    </svg>
                    {imagePreviews.length === 0 ? "Agregar fotos" : `Agregar otra (${imagePreviews.length}/3)`}
                    <input type="file" accept="image/*" multiple onChange={handleImageSelect} style={{ display: "none" }} />
                  </label>
                )}
              </div>
            </div>

            <div className="modal__footer">
              <button className="btn btn--secondary" onClick={resetModal}>Cancelar</button>
              <button
                className="btn btn--primary"
                onClick={handleSubmitPost}
                disabled={submitting || !titulo.trim() || !desc.trim()}
              >
                {submitting ? "Publicando..." : "Publicar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ForoHome;
