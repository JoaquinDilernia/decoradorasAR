import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  collection, query, where, orderBy, onSnapshot,
  addDoc, getDocs, serverTimestamp
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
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
    const files = Array.from(e.target.files).slice(0, 6);
    setImageFiles(files);
    setImagePreviews(files.map(f => URL.createObjectURL(f)));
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
          <div className="foro__loading">Cargando novedades...</div>
        ) : novedades.length === 0 ? (
          <div className="foro__empty">
            <p>Próximamente novedades de Altorancho.</p>
          </div>
        ) : (
          <div className="novedades__grid">
            {novedades.map(n => (
              <article key={n.id} className="novedad__card">
                {n.imagenes?.length > 0 && (
                  <div className="novedad__img-wrap">
                    <img src={n.imagenes[0]} alt={n.titulo} className="novedad__img" />
                    {n.imagenes.length > 1 && (
                      <div className="novedad__img-count">+{n.imagenes.length - 1}</div>
                    )}
                  </div>
                )}
                <div className="novedad__body">
                  <span className="novedad__date">{formatDate(n.fecha)}</span>
                  <h2 className="novedad__titulo">{n.titulo}</h2>
                  <p className="novedad__desc">{n.desc}</p>

                  {n.imagenes?.length > 1 && (
                    <div className="novedad__extra-imgs">
                      {n.imagenes.slice(1).map((url, i) => (
                        <img key={i} src={url} alt="" className="novedad__extra-img" />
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
                <label className="form__label-text">Imágenes (hasta 6)</label>
                <label className="upload__label">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                  Seleccionar imágenes
                  <input type="file" accept="image/*" multiple onChange={handleImageSelect} style={{ display: "none" }} />
                </label>
                {imagePreviews.length > 0 && (
                  <div className="upload__previews">
                    {imagePreviews.map((src, i) => <img key={i} src={src} alt="preview" className="upload__preview-img" />)}
                  </div>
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
    </div>
  );
};

export default Novedades;
