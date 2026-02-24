import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../../assets/logo.png";
import Swal from 'sweetalert2';
import "./Login.css";

import { db } from "../../firebase";
import { collection, getDocs, query, where, updateDoc, doc } from "firebase/firestore";

// Cuando tengas la imagen, importala aquí:
// import loginBg from "../../assets/login-bg.jpg";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  // Recovery state
  const [showRecovery, setShowRecovery] = useState(false);
  const [recEmail, setRecEmail] = useState("");
  const [recPassword, setRecPassword] = useState("");
  const [recConfirm, setRecConfirm] = useState("");
  const [recLoading, setRecLoading] = useState(false);
  const [recErrors, setRecErrors] = useState({});

  const handleRecovery = async (e) => {
    e.preventDefault();
    const errors = {};
    if (!recEmail) errors.email = "El email es requerido";
    if (!recPassword || recPassword.length < 6) errors.password = "Mínimo 6 caracteres";
    if (recPassword !== recConfirm) errors.confirm = "Las contraseñas no coinciden";
    setRecErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setRecLoading(true);
    try {
      const q = query(collection(db, "decoar"), where("email", "==", recEmail.toLowerCase()));
      const snap = await getDocs(q);
      if (snap.empty) {
        setRecErrors({ email: "No existe una cuenta con ese email" });
      } else {
        await updateDoc(doc(db, "decoar", snap.docs[0].id), { contra: recPassword });
        Swal.fire({
          title: '¡Contraseña actualizada!',
          text: 'Ya podés iniciar sesión con tu nueva contraseña.',
          icon: 'success',
          confirmButtonColor: '#353434',
          confirmButtonText: 'Ir al login',
        });
        setShowRecovery(false);
        setRecEmail(""); setRecPassword(""); setRecConfirm("");
      }
    } catch {
      setRecErrors({ email: "Error al conectar. Intentá de nuevo." });
    } finally {
      setRecLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!email) {
      errors.email = "El email es requerido";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errors.email = "Formato de email inválido";
    }
    if (!password) {
      errors.password = "La contraseña es requerida";
    } else if (password.length < 6) {
      errors.password = "La contraseña debe tener al menos 6 caracteres";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);

    try {
      const usersRef = collection(db, "decoar");
      const q = query(
        usersRef,
        where("email", "==", email.toLowerCase()),
        where("contra", "==", password)
      );
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const userData = querySnapshot.docs[0].data();
        const userId = userData.idcliente;

        if (userData.estado === 2) {
          Swal.fire({
            title: 'Solicitud rechazada',
            text: 'Lo sentimos, tu solicitud ha sido rechazada. Para más información contactá al administrador.',
            icon: 'error',
            confirmButtonColor: '#353434',
            confirmButtonText: 'Entendido',
          });
        } else if (userData.estado === 0) {
          Swal.fire({
            title: 'Cuenta en revisión',
            text: 'Tu cuenta está siendo revisada. Te avisamos por email cuando sea aprobada.',
            icon: 'info',
            confirmButtonColor: '#353434',
            confirmButtonText: 'Entendido',
          });
        } else if (userData.estado === 1) {
          if (email === "joaquin.dilernia@altorancho.com") {
            navigate("/adminpedro");
          } else {
            navigate(`/home/${userId}`);
          }
        }
      } else {
        Swal.fire({
          title: 'Credenciales incorrectas',
          text: 'El email o la contraseña son incorrectos.',
          icon: 'error',
          confirmButtonColor: '#353434',
          confirmButtonText: 'Reintentar',
        });
      }
    } catch (error) {
      console.error("Error during login:", error);
      Swal.fire({
        title: 'Error de conexión',
        text: 'Hubo un problema al conectar. Intentá nuevamente.',
        icon: 'error',
        confirmButtonColor: '#353434',
        confirmButtonText: 'Reintentar',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login">
      {/* Panel izquierdo - imagen de fondo */}
      <div className="login__panel--left">
        {/* Cuando tengas la imagen descomentar:
        <img src={loginBg} alt="" className="login__bg-image" />
        */}
        <div className="login__bg-overlay" />
        <div className="login__brand">
          <p className="login__brand-tagline">Plataforma Exclusiva</p>
          <h2 className="login__brand-title">
            Beneficios para<br />Profesionales
          </h2>
          <p className="login__brand-desc">
            Accedé a descuentos exclusivos, novedades de productos y conectate con la comunidad Altorancho.
          </p>
        </div>
      </div>

      {/* Panel derecho - formulario */}
      <div className="login__panel--right">
        <div className="login__logo">
          <img src={logo} alt="Altorancho" />
        </div>

        {!showRecovery ? (
          <>
            <div className="login__heading">
              <h1>Iniciar sesión</h1>
              <p>Accedé a tu cuenta de profesional</p>
            </div>

            <form className="login__form" onSubmit={handleSubmit}>
              <div className="form__group">
                <label htmlFor="email" className="form__label-text">Email</label>
                <div className="input__wrapper">
                  <input
                    type="email"
                    id="email"
                    className={`form__input ${formErrors.email ? 'error' : ''}`}
                    placeholder="tu@email.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value.toLowerCase());
                      if (formErrors.email) setFormErrors(prev => ({ ...prev, email: '' }));
                    }}
                  />
                </div>
                {formErrors.email && <span className="error__message">{formErrors.email}</span>}
              </div>

              <div className="form__group">
                <label htmlFor="password" className="form__label-text">Contraseña</label>
                <div className="input__wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    className={`form__input ${formErrors.password ? 'error' : ''}`}
                    placeholder="Tu contraseña"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (formErrors.password) setFormErrors(prev => ({ ...prev, password: '' }));
                    }}
                  />
                  <button
                    type="button"
                    className="password__toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    )}
                  </button>
                </div>
                {formErrors.password && <span className="error__message">{formErrors.password}</span>}
              </div>

              <button
                type="submit"
                className="login__button"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <div className="spinner" />
                    <span>Iniciando sesión...</span>
                  </>
                ) : (
                  <span>Iniciar sesión</span>
                )}
              </button>

              <div className="login__recovery-link">
                <button type="button" onClick={() => setShowRecovery(true)}>
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            </form>

            <div className="login__footer">
              <p>¿No tenés cuenta aún?</p>
              <Link to="/registro" className="register__link">
                Registrate aquí
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="login__heading">
              <h1>Nueva contraseña</h1>
              <p>Ingresá tu email y elegí una nueva contraseña</p>
            </div>

            <form className="login__form" onSubmit={handleRecovery}>
              <div className="form__group">
                <label className="form__label-text">Email</label>
                <input
                  type="email"
                  className={`form__input ${recErrors.email ? 'error' : ''}`}
                  placeholder="tu@email.com"
                  value={recEmail}
                  onChange={e => { setRecEmail(e.target.value.toLowerCase()); setRecErrors(prev => ({ ...prev, email: '' })); }}
                />
                {recErrors.email && <span className="error__message">{recErrors.email}</span>}
              </div>

              <div className="form__group">
                <label className="form__label-text">Nueva contraseña</label>
                <input
                  type="password"
                  className={`form__input ${recErrors.password ? 'error' : ''}`}
                  placeholder="Mínimo 6 caracteres"
                  value={recPassword}
                  onChange={e => { setRecPassword(e.target.value); setRecErrors(prev => ({ ...prev, password: '' })); }}
                />
                {recErrors.password && <span className="error__message">{recErrors.password}</span>}
              </div>

              <div className="form__group">
                <label className="form__label-text">Confirmar contraseña</label>
                <input
                  type="password"
                  className={`form__input ${recErrors.confirm ? 'error' : ''}`}
                  placeholder="Repetí la contraseña"
                  value={recConfirm}
                  onChange={e => { setRecConfirm(e.target.value); setRecErrors(prev => ({ ...prev, confirm: '' })); }}
                />
                {recErrors.confirm && <span className="error__message">{recErrors.confirm}</span>}
              </div>

              <button type="submit" className="login__button" disabled={recLoading}>
                {recLoading ? (
                  <><div className="spinner" /><span>Actualizando...</span></>
                ) : (
                  <span>Actualizar contraseña</span>
                )}
              </button>

              <div className="login__recovery-link">
                <button type="button" onClick={() => { setShowRecovery(false); setRecErrors({}); }}>
                  ← Volver al login
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default Login;
