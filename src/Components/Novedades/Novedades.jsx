import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  collection, query, where, orderBy, onSnapshot,
  addDoc, getDocs, serverTimestamp, deleteDoc, doc
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { db, storage } from "../../firebase";
import NavBar from "../NavBar/NavBar";
import "./Novedades.css";

const Novedades = () => {
  const { idcliente } = useParams();
  const userId = parseInt(idcliente);

  const [novedades, setNovedades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [desc, setDesc] = useState("");
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Lightbox
  const [lightbox, setLightbox] = useState(null); // { images: [], index: number }
  const openLightbox = (images, index) => setLightbox({ images, index });
  const closeLightbox = () => setLightbox(null);
  const lbPrev = () => setLightbox(lb => ({ ...lb, index: (lb.index - 1 + lb.images.length) % lb.images.length }));
  const lbNext = () => setLightbox(lb => ({ ...lb, index: (lb.index + 1) % lb.images.length }));

  useEffect(() => {
    if (!lightbox) return;
    const handler = (e) => {
      if (e.key === "ArrowLeft") lbPrev();
      else if (e.key === "ArrowRight") lbNext();
      else if (e.key === "Escape") closeLightbox();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightbox]);

  // Check if current user is admin
  useEffect(() => {
    const checkAdmin = async () => {
      const q = query(collection(db, "decoar"), where("idcliente", "==", userId));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const data = snap.docs[0].data();
        setIsAdmin(data.rol === "admin");
      }
    };
    checkAdmin();
  }, [userId]);

  // Subscribe to novedades
  useEffect(() => {
    const q = query(
      collection(db, "decoar_novedades"),
      orderBy("fecha", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setNovedades(snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(n => n.estado === 1));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleImageSelect = (e) => {
    const newFiles = Array.from(e.target.files);
    const combined = [...imageFiles, ...newFiles].slice(0, 6);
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

  const handleDeleteNovedad = async (novedadId, imagenes) => {
    if (!window.confirm("¿Eliminar esta novedad? Esta acción no se puede deshacer.")) return;
    try {
      await deleteDoc(doc(db, "decoar_novedades", novedadId));
      if (imagenes?.length) {
        for (const url of imagenes) {
          try {
            const path = decodeURIComponent(url.split("/o/")[1].split("?")[0]);
            await deleteObject(ref(storage, path));
          } catch (_) { /* ignorar si la imagen ya no existe */ }
        }
      }
    } catch (err) {
      console.error("Error eliminando novedad:", err);
      alert("No se pudo eliminar la novedad.");
    }
  };

  const resetModal = () => {
    setTitulo("");
    setDesc("");
    setImageFiles([]);
    setImagePreviews([]);
    setShowModal(false);
  };

  const handleSubmit = async () => {
    if (!titulo.trim() || !desc.trim()) return;
    setSubmitting(true);
    try {
      const imageUrls = [];
      for (const file of imageFiles) {
        const storageRef = ref(storage, `novedades/${Date.now()}_${file.name}`);
        await uploadBytes(storageRef, file);
        const url = await getDownloadURL(storageRef);
        imageUrls.push(url);
      }
      await addDoc(collection(db, "decoar_novedades"), {
        titulo: titulo.trim(),
        desc: desc.trim(),
        imagenes: imageUrls,
        fecha: serverTimestamp(),
        estado: 1,
      });
      // Broadcast notification to all users
      await addDoc(collection(db, "decoar_notificaciones"), {
        para: 0,
        tipo: "novedad",
        titulo: titulo.trim(),
        leidoPor: [],
        fecha: serverTimestamp(),
      });
      resetModal();
    } catch (err) {
      console.error("Error creating novedad:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (ts) => {
    if (!ts?.toDate) return "";
    return ts.toDate().toLocaleDateString("es-AR", { day: "2-digit", month: "long", year: "numeric" });
  };

  return (
    <div className="page">
      <NavBar idcliente={idcliente} />
      <div className="page__content">

        <div className="novedades__header">
          <div>
            <h1 className="novedades__title">Novedades</h1>
            <p className="novedades__subtitle">Lanzamientos, tendencias e inspiración de Altorancho</p>
          </div>
          {isAdmin && (
            <button className="foro__new-btn" onClick={() => setShowModal(true)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Nueva novedad
            </button>
          )}
        </div>

        {loading ? (
          <div className="novedades__grid">
            {[1, 2, 3].map(i => (
              <div key={i} className="novedad__card">
                <div className="skeleton skeleton__nov-img" />
                <div className="novedad__body">
                  <div className="skeleton skeleton__line skeleton__line--date" style={{ marginBottom: "0.5rem" }} />
                  <div className="skeleton skeleton__line skeleton__line--title" style={{ marginBottom: "0.75rem" }} />
                  <div className="skeleton skeleton__line" style={{ marginBottom: "0.35rem" }} />
                  <div className="skeleton skeleton__line skeleton__line--short" />
                </div>
              </div>
            ))}
          </div>
        ) : novedades.length === 0 ? (
          <div className="foro__empty">
            <p>Próximamente novedades de Altorancho.</p>
          </div>
        ) : (
          <div className="novedades__grid">
            {novedades.map((n, index) => (
              <article
                key={n.id}
                className="novedad__card novedad__card--anim"
                style={{ animationDelay: `${index * 0.07}s` }}
              >
                {n.imagenes?.length > 0 && (
                  <div className="novedad__img-wrap">
                    <img
                      src={n.imagenes[0]}
                      alt={n.titulo}
                      className="novedad__img novedad__img--clickable"
                      onClick={() => openLightbox(n.imagenes, 0)}
                    />
                    {n.imagenes.length > 1 && (
                      <div className="novedad__img-count">+{n.imagenes.length - 1}</div>
                    )}
                    {isAdmin && (
                      <button
                        className="novedad__delete-btn"
                        onClick={() => handleDeleteNovedad(n.id, n.imagenes)}
                        title="Eliminar novedad"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"/>
                          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                          <path d="M10 11v6M14 11v6"/>
                          <path d="M9 6V4h6v2"/>
                        </svg>
                      </button>
                    )}
                  </div>
                )}
                {!n.imagenes?.length && isAdmin && (
                  <div style={{ padding: "0.75rem 1.25rem 0", textAlign: "right" }}>
                    <button
                      className="novedad__delete-btn novedad__delete-btn--inline"
                      onClick={() => handleDeleteNovedad(n.id, n.imagenes)}
                      title="Eliminar novedad"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                        <path d="M10 11v6M14 11v6"/>
                        <path d="M9 6V4h6v2"/>
                      </svg>
                    </button>
                  </div>
                )}
                <div className="novedad__body">
                  <span className="novedad__date">{formatDate(n.fecha)}</span>
                  <h2 className="novedad__titulo">{n.titulo}</h2>
                  <p className="novedad__desc">{n.desc}</p>

                  {n.imagenes?.length > 1 && (
                    <div className="novedad__extra-imgs">
                      {n.imagenes.slice(1).map((url, i) => (
                        <img
                          key={i}
                          src={url}
                          alt=""
                          className="novedad__extra-img novedad__img--clickable"
                          onClick={() => openLightbox(n.imagenes, i + 1)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Modal - solo admin */}
      {showModal && (
        <div className="modal__overlay" onClick={(e) => { if (e.target === e.currentTarget) resetModal(); }}>
          <div className="modal__box">
            <div className="modal__header">
              <h2>Nueva novedad</h2>
              <button className="modal__close" onClick={resetModal}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            <div className="modal__body">
              <div className="form__group">
                <label className="form__label-text">Título *</label>
                <input className="form__input" type="text" placeholder="Nombre del lanzamiento o tema" value={titulo} onChange={e => setTitulo(e.target.value)} />
              </div>
              <div className="form__group">
                <label className="form__label-text">Descripción *</label>
                <textarea className="form__textarea" rows="5" placeholder="Detallá la novedad, características, inspiración..." value={desc} onChange={e => setDesc(e.target.value)} />
              </div>
              <div className="form__group">
                <label className="form__label-text">Imágenes ({imagePreviews.length}/6)</label>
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
                {imagePreviews.length < 6 && (
                  <label className="upload__label">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                    {imagePreviews.length === 0 ? "Agregar fotos" : `Agregar otra (${imagePreviews.length}/6)`}
                    <input type="file" accept="image/*" multiple onChange={handleImageSelect} style={{ display: "none" }} />
                  </label>
                )}
              </div>
            </div>
            <div className="modal__footer">
              <button className="btn btn--secondary" onClick={resetModal}>Cancelar</button>
              <button className="btn btn--primary" onClick={handleSubmit} disabled={submitting || !titulo.trim() || !desc.trim()}>
                {submitting ? "Publicando..." : "Publicar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div className="lb__overlay" onClick={closeLightbox}>
          <button className="lb__close" onClick={closeLightbox}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>

          {lightbox.images.length > 1 && (
            <button className="lb__arrow lb__arrow--left" onClick={e => { e.stopPropagation(); lbPrev(); }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="15 18 9 12 15 6"/>
              </svg>
            </button>
          )}

          <img
            src={lightbox.images[lightbox.index]}
            alt=""
            className="lb__img"
            onClick={e => e.stopPropagation()}
          />

          {lightbox.images.length > 1 && (
            <button className="lb__arrow lb__arrow--right" onClick={e => { e.stopPropagation(); lbNext(); }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </button>
          )}

          {lightbox.images.length > 1 && (
            <div className="lb__thumbs" onClick={e => e.stopPropagation()}>
              {lightbox.images.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt=""
                  className={`lb__thumb${i === lightbox.index ? " lb__thumb--active" : ""}`}
                  onClick={() => setLightbox(lb => ({ ...lb, index: i }))}
                />
              ))}
            </div>
          )}

          {lightbox.images.length > 1 && (
            <div className="lb__counter">{lightbox.index + 1} / {lightbox.images.length}</div>
          )}
        </div>
      )}
    </div>
  );
};

export default Novedades;
