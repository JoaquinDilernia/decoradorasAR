import { useState, useEffect } from 'react';
import logo from "../../assets/logo.png";
import { collection, addDoc, getFirestore, query, where, getDocs } from 'firebase/firestore';
import { initializeApp } from 'firebase/app';
import Swal from 'sweetalert2';
import './Registro.css';
import { Link, useNavigate } from 'react-router-dom';


const firebaseConfig = {
    apiKey: "AIzaSyA3hK_dngP0EX1goxTYupHZCDWYHFHKKAI",
    authDomain: "pedidos-lett-2.firebaseapp.com",
    projectId: "pedidos-lett-2",
    storageBucket: "pedidos-lett-2.appspot.com",
    messagingSenderId: "459720672669",
    appId: "1:459720672669:web:9cdbd5329a4cc1c7219b74",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);




const Registro = () => {
    // Estados del formulario
    const [nombre, setNombre] = useState("");
    const [razonSocial, setRazonSocial] = useState("");
    const [dni, setDni] = useState("");
    const [tipoPersona, setTipoPersona] = useState("M");
    const [cuil, setCuil] = useState("");
    const [email, setEmail] = useState("");
    const [celular, setCelular] = useState("");
    const [sitioWeb, setSitioWeb] = useState("");
    const [instagram, setInstagram] = useState("");
    const [contra, setContra] = useState("");
    const [confirmarContra, setConfirmarContra] = useState("");
    const [matricula, setMatriculam] = useState("");
    const [observaciones, setObservaciones] = useState("");
    
    // Estados de UI
    const [currentStep, setCurrentStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [formErrors, setFormErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    
    const navigate = useNavigate();
    const totalSteps = 3;

    // Validaciones
    const validateStep = (step) => {
        const errors = {};
        
        switch(step) {
            case 1:
                if (!nombre.trim()) errors.nombre = "El nombre es requerido";
                if (!email.trim()) errors.email = "El email es requerido";
                else if (!/\S+@\S+\.\S+/.test(email)) errors.email = "Formato de email inválido";
                if (!dni.trim()) errors.dni = "El DNI es requerido";
                else if (!/^\d{7,8}$/.test(dni.replace(/\D/g, ''))) errors.dni = "DNI debe tener 7-8 dígitos";
                if (!celular.trim()) errors.celular = "El celular es requerido";
                else if (!/^\d{10,}$/.test(celular.replace(/\D/g, ''))) errors.celular = "Formato de celular inválido";
                break;
                
            case 2:
                if (!contra.trim()) errors.contra = "La contraseña es requerida";
                else if (contra.length < 6) errors.contra = "Mínimo 6 caracteres";
                if (!confirmarContra.trim()) errors.confirmarContra = "Confirma tu contraseña";
                else if (contra !== confirmarContra) errors.confirmarContra = "Las contraseñas no coinciden";
                break;
                
            case 3:
                if (!sitioWeb.trim()) errors.sitioWeb = "El sitio web es requerido";
                if (!instagram.trim()) errors.instagram = "El Instagram es requerido";
                if (!matricula.trim()) errors.matricula = "La matrícula profesional es requerida";
                if (!observaciones.trim()) errors.observaciones = "Las observaciones son requeridas";
                break;
        }
        
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const nextStep = () => {
        if (validateStep(currentStep)) {
            setCurrentStep(prev => Math.min(prev + 1, totalSteps));
        }
    };

    const prevStep = () => {
        setCurrentStep(prev => Math.max(prev - 1, 1));
    };

    const checkEmailExists = async (email) => {
        const usersRef = collection(db, "decoar");
        const q = query(usersRef, where("email", "==", email.toLowerCase()));
        const querySnapshot = await getDocs(q);
        return !querySnapshot.empty;
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        
        // Solo procesar el submit si estamos en el paso 3
        if (currentStep < totalSteps) {
            return;
        }
        
        if (!validateStep(currentStep)) return;
        
        setIsLoading(true);
        
        try {
            // Verificar si el email ya existe
            const emailExists = await checkEmailExists(email);
            if (emailExists) {
                Swal.fire({
                    title: 'Email ya registrado',
                    text: 'Este email ya está registrado. Intenta iniciar sesión o usa otro email.',
                    icon: 'warning',
                    confirmButtonColor: '#f39c12',
                    confirmButtonText: 'Entendido'
                });
                setIsLoading(false);
                return;
            }

            const idcliente = Math.floor(Math.random() * 1000000);

            const docRef = await addDoc(collection(db, "decoar"), {
                idcliente,
                nombre: nombre.trim(),
                razonSocial: razonSocial.trim(),
                dni: dni.replace(/\D/g, ''),
                cuil: cuil,
                tipoPersona,
                email: email.toLowerCase().trim(),
                celular: celular.replace(/\D/g, ''),
                sitioWeb: sitioWeb.trim(),
                instagram: instagram.trim(),
                matricula: matricula.trim(),
                contra,
                estado: 0,
                observaciones: observaciones.trim(),
                contabilium: 0,
                fechaRegistro: new Date().toISOString(),
            });

            Swal.fire({
                title: '¡Solicitud enviada exitosamente!',
                html: `
                    <div style="text-align: left; line-height: 1.6;">
                        <p><strong>✅ Tu solicitud ha sido recibida</strong></p>
                        <p>📧 Recibirás una notificación por email cuando sea aprobada</p>
                        <p>⏱️ Tiempo estimado: <strong>24-48 horas hábiles</strong></p>
                        <p>🔑 Podrás iniciar sesión una vez aprobada tu cuenta</p>
                    </div>
                `,
                icon: 'success',
                confirmButtonColor: '#27ae60',
                confirmButtonText: 'Entendido'
            }).then((result) => {
                if (result.isConfirmed) {
                    navigate('/');
                }
            });
        } catch (error) {
            console.error("Error during registration:", error);
            Swal.fire({
                title: 'Error al registrar',
                text: 'Hubo un problema al procesar tu solicitud. Intenta nuevamente.',
                icon: 'error',
                confirmButtonColor: '#d33',
                confirmButtonText: 'Reintentar'
            });
        } finally {
            setIsLoading(false);
        }
    };

    const calcularCUIL = (dniVal, tipo) => {
        const dniClean = dniVal.replace(/\D/g, '');
        if (dniClean.length < 7 || dniClean.length > 8) return '';

        const prefijos = { M: 20, F: 27, E: 30 };
        let prefijo = prefijos[tipo];
        const dniPad = dniClean.padStart(8, '0');
        const base = `${prefijo}${dniPad}`;
        const mult = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
        const suma = base.split('').reduce((acc, d, i) => acc + parseInt(d) * mult[i], 0);
        const resto = suma % 11;

        let digito;
        if (resto === 0) {
            digito = 0;
        } else if (resto === 1) {
            // Dígito inválido con prefijo estándar → cambiar prefijo
            if (tipo === 'M') prefijo = 23;
            else if (tipo === 'F') prefijo = 23;
            else if (tipo === 'E') prefijo = 33;
            // Recalcular con nuevo prefijo
            const base2 = `${prefijo}${dniPad}`;
            const suma2 = base2.split('').reduce((acc, d, i) => acc + parseInt(d) * mult[i], 0);
            const resto2 = suma2 % 11;
            digito = resto2 === 0 ? 0 : 11 - resto2;
        } else {
            digito = 11 - resto;
        }

        return `${prefijo}-${dniPad}-${digito}`;
    };

    const handleDniChange = (val, tipo) => {
        const clean = val.replace(/\D/g, '');
        setDni(clean);
        setCuil(calcularCUIL(clean, tipo));
        if (formErrors.dni) setFormErrors(prev => ({ ...prev, dni: '' }));
    };

    return (
        <div className="registro">
            <div className="registro__background">
                <div className="registro__container">
                    <div className="registro__header">
                        <Link to="/" className="registro__logo">
                            <img src={logo} alt="logo" />
                        </Link>
                        <h1>Crear Cuenta</h1>
                        <p>Únete a nuestra comunidad de profesionales</p>
                    </div>

                    {/* Progress Bar */}
                    <div className="progress__container">
                        <div className="progress__bar">
                            <div 
                                className="progress__fill" 
                                style={{ width: `${(currentStep / totalSteps) * 100}%` }}
                            ></div>
                        </div>
                        <div className="progress__steps">
                            {[1, 2, 3].map((step) => (
                                <div 
                                    key={step}
                                    className={`progress__step ${currentStep >= step ? 'active' : ''}`}
                                >
                                    <span>{step}</span>
                                </div>
                            ))}
                        </div>
                        <div className="progress__labels">
                            <span className={currentStep >= 1 ? 'active' : ''}>Datos Personales</span>
                            <span className={currentStep >= 2 ? 'active' : ''}>Seguridad</span>
                            <span className={currentStep >= 3 ? 'active' : ''}>Información Adicional</span>
                        </div>
                    </div>

                    <form className="registro__form" onSubmit={(e) => {
                        e.preventDefault();
                        // No hacer nada aquí - el submit solo se maneja desde el botón
                    }}>
                        {/* Step 1: Datos Personales */}
                        {currentStep === 1 && (
                            <div className="form__step active">
                                <h2 className="step__title">Datos Personales</h2>
                                
                                <div className="form__row">
                                    <div className="form__group">
                                        <div className="input__wrapper">
                                            <input
                                                type="text"
                                                id="nombre"
                                                className={`form__input ${formErrors.nombre ? 'error' : ''}`}
                                                placeholder="Tu nombre completo"
                                                value={nombre}
                                                onChange={(e) => {
                                                    setNombre(e.target.value);
                                                    if (formErrors.nombre) {
                                                        setFormErrors(prev => ({ ...prev, nombre: '' }));
                                                    }
                                                }}
                                                required
                                            />
                                            <label htmlFor="nombre" className="form__label">Nombre Completo *</label>
                                        </div>
                                        {formErrors.nombre && <span className="error__message">{formErrors.nombre}</span>}
                                    </div>

                                    <div className="form__group">
                                        <div className="input__wrapper">
                                            <input
                                                type="text"
                                                id="razonSocial"
                                                className="form__input"
                                                placeholder="Nombre de tu empresa o estudio"
                                                value={razonSocial}
                                                onChange={(e) => setRazonSocial(e.target.value)}
                                                required
                                            />
                                            <label htmlFor="razonSocial" className="form__label">Razón Social</label>
                                        </div>
                                    </div>
                                </div>

                                <div className="form__row">
                                    <div className="form__group">
                                        <div className="input__wrapper">
                                            <input
                                                type="text"
                                                id="dni"
                                                className={`form__input ${formErrors.dni ? 'error' : ''}`}
                                                placeholder="12345678"
                                                value={dni}
                                                onChange={(e) => handleDniChange(e.target.value, tipoPersona)}
                                                required
                                            />
                                            <label htmlFor="dni" className="form__label">DNI *</label>
                                        </div>
                                        {formErrors.dni && <span className="error__message">{formErrors.dni}</span>}
                                    </div>

                                    <div className="form__group">
                                        <div className="input__wrapper">
                                            <select
                                                id="tipoPersona"
                                                className="form__input form__select"
                                                value={tipoPersona}
                                                onChange={(e) => {
                                                    setTipoPersona(e.target.value);
                                                    setCuil(calcularCUIL(dni, e.target.value));
                                                }}
                                            >
                                                <option value="M">Masculino</option>
                                                <option value="F">Femenino</option>
                                                <option value="E">Empresa / Sociedad</option>
                                            </select>
                                            <label htmlFor="tipoPersona" className="form__label">Tipo *</label>
                                        </div>
                                    </div>
                                </div>

                                {cuil && (
                                    <div className="form__group">
                                        <div className="input__wrapper cuil__display">
                                            <input
                                                type="text"
                                                id="cuil"
                                                className="form__input cuil__input"
                                                value={cuil}
                                                readOnly
                                            />
                                            <label htmlFor="cuil" className="form__label">CUIL / CUIT (calculado)</label>
                                        </div>
                                    </div>
                                )}

                                <div className="form__group">
                                    <div className="input__wrapper">
                                        <input
                                            type="text"
                                            id="celular"
                                            className={`form__input ${formErrors.celular ? 'error' : ''}`}
                                            placeholder="11 1234 5678"
                                            value={celular}
                                            onChange={(e) => {
                                                setCelular(e.target.value);
                                                if (formErrors.celular) {
                                                    setFormErrors(prev => ({ ...prev, celular: '' }));
                                                }
                                            }}
                                            required
                                        />
                                        <label htmlFor="celular" className="form__label">Celular *</label>
                                    </div>
                                    {formErrors.celular && <span className="error__message">{formErrors.celular}</span>}
                                </div>

                                <div className="form__group">
                                    <div className="input__wrapper">
                                        <input
                                            type="email"
                                            id="email"
                                            className={`form__input ${formErrors.email ? 'error' : ''}`}
                                            placeholder="tu@email.com"
                                            value={email}
                                            onChange={(e) => {
                                                setEmail(e.target.value.toLowerCase());
                                                if (formErrors.email) {
                                                    setFormErrors(prev => ({ ...prev, email: '' }));
                                                }
                                            }}
                                            required
                                        />
                                        <label htmlFor="email" className="form__label">Email *</label>
                                    </div>
                                    {formErrors.email && <span className="error__message">{formErrors.email}</span>}
                                </div>
                            </div>
                        )}

                        {/* Step 2: Seguridad */}
                        {currentStep === 2 && (
                            <div className="form__step active">
                                <h2 className="step__title">Configuración de Seguridad</h2>
                                
                                <div className="form__group">
                                    <div className="input__wrapper">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            id="contra"
                                            className={`form__input ${formErrors.contra ? 'error' : ''}`}
                                            placeholder="Mínimo 6 caracteres"
                                            value={contra}
                                            onChange={(e) => {
                                                setContra(e.target.value);
                                                if (formErrors.contra) {
                                                    setFormErrors(prev => ({ ...prev, contra: '' }));
                                                }
                                            }}
                                            required
                                        />
                                        <label htmlFor="contra" className="form__label">Contraseña *</label>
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
                                    {formErrors.contra && <span className="error__message">{formErrors.contra}</span>}
                                </div>

                                <div className="form__group">
                                    <div className="input__wrapper">
                                        <input
                                            type={showConfirmPassword ? "text" : "password"}
                                            id="confirmarContra"
                                            className={`form__input ${formErrors.confirmarContra ? 'error' : ''}`}
                                            placeholder="Repite tu contraseña"
                                            value={confirmarContra}
                                            onChange={(e) => {
                                                setConfirmarContra(e.target.value);
                                                if (formErrors.confirmarContra) {
                                                    setFormErrors(prev => ({ ...prev, confirmarContra: '' }));
                                                }
                                            }}
                                            required
                                        />
                                        <label htmlFor="confirmarContra" className="form__label">Confirmar Contraseña *</label>
                                        <button
                                            type="button"
                                            className="password__toggle"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        >
                                            {showConfirmPassword ? (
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
                                    {formErrors.confirmarContra && <span className="error__message">{formErrors.confirmarContra}</span>}
                                </div>

                                <div className="password__strength">
                                    <div className="strength__bar">
                                        <div 
                                            className={`strength__fill ${
                                                contra.length === 0 ? '' :
                                                contra.length < 6 ? 'weak' :
                                                contra.length < 8 ? 'medium' : 'strong'
                                            }`}
                                        ></div>
                                    </div>
                                    <span className="strength__text">
                                        {contra.length === 0 ? 'Ingresa una contraseña' :
                                         contra.length < 6 ? 'Débil' :
                                         contra.length < 8 ? 'Media' : 'Fuerte'}
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Step 3: Información Adicional */}
                        {currentStep === 3 && (
                            <div className="form__step active">
                                <h2 className="step__title">Información Profesional</h2>
                                
                                <div className="form__row">
                                    <div className="form__group">
                                        <div className="input__wrapper">
                                            <input
                                                type="text"
                                                id="sitioWeb"
                                                className={`form__input ${formErrors.sitioWeb ? 'error' : ''}`}
                                                placeholder="www.tuweb.com"
                                                value={sitioWeb}
                                                onChange={(e) => {
                                                    setSitioWeb(e.target.value);
                                                    if (formErrors.sitioWeb) {
                                                        setFormErrors(prev => ({ ...prev, sitioWeb: '' }));
                                                    }
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                    }
                                                }}
                                                required
                                            />
                                            <label htmlFor="sitioWeb" className="form__label">Sitio Web *</label>
                                        </div>
                                        {formErrors.sitioWeb && <span className="error__message">{formErrors.sitioWeb}</span>}
                                    </div>

                                    <div className="form__group">
                                        <div className="input__wrapper">
                                            <input
                                                type="text"
                                                id="instagram"
                                                className={`form__input ${formErrors.instagram ? 'error' : ''}`}
                                                placeholder="@tuinstagram"
                                                value={instagram}
                                                onChange={(e) => {
                                                    setInstagram(e.target.value);
                                                    if (formErrors.instagram) {
                                                        setFormErrors(prev => ({ ...prev, instagram: '' }));
                                                    }
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                    }
                                                }}
                                                required
                                            />
                                            <label htmlFor="instagram" className="form__label">Instagram *</label>
                                        </div>
                                        {formErrors.instagram && <span className="error__message">{formErrors.instagram}</span>}
                                    </div>
                                </div>

                                <div className="form__group">
                                    <div className="input__wrapper">
                                        <input
                                            type="text"
                                            id="matricula"
                                            className={`form__input ${formErrors.matricula ? 'error' : ''}`}
                                            placeholder="Número de matrícula profesional"
                                            value={matricula}
                                            onChange={(e) => {
                                                setMatriculam(e.target.value);
                                                if (formErrors.matricula) {
                                                    setFormErrors(prev => ({ ...prev, matricula: '' }));
                                                }
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                }
                                            }}
                                            required
                                        />
                                        <label htmlFor="matricula" className="form__label">Matrícula Profesional *</label>
                                    </div>
                                    {formErrors.matricula && <span className="error__message">{formErrors.matricula}</span>}
                                </div>

                                <div className="form__group">
                                    <div className="textarea__wrapper">
                                        <textarea
                                            id="observaciones"
                                            className={`form__textarea ${formErrors.observaciones ? 'error' : ''}`}
                                            placeholder="Cuéntanos sobre tu experiencia profesional, especialidades, proyectos destacados..."
                                            value={observaciones}
                                            onChange={(e) => {
                                                setObservaciones(e.target.value);
                                                if (formErrors.observaciones) {
                                                    setFormErrors(prev => ({ ...prev, observaciones: '' }));
                                                }
                                            }}
                                            rows="4"
                                            required
                                        />
                                        <label htmlFor="observaciones" className="form__label">Observaciones *</label>
                                    </div>
                                    {formErrors.observaciones && <span className="error__message">{formErrors.observaciones}</span>}
                                </div>
                            </div>
                        )}

                        {/* Navigation Buttons */}
                        <div className="form__navigation">
                            {currentStep > 1 && (
                                <button
                                    type="button"
                                    className="btn btn--secondary"
                                    onClick={prevStep}
                                >
                                    Anterior
                                </button>
                            )}
                            
                            {currentStep < totalSteps ? (
                                <button
                                    type="button"
                                    className="btn btn--primary"
                                    onClick={nextStep}
                                >
                                    Siguiente
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    className={`btn btn--primary ${isLoading ? 'loading' : ''}`}
                                    disabled={isLoading}
                                    onClick={handleSubmit}
                                >
                                    {isLoading ? (
                                        <>
                                            <div className="spinner"></div>
                                            <span>Enviando solicitud...</span>
                                        </>
                                    ) : (
                                        <span>Enviar Solicitud</span>
                                    )}
                                </button>
                            )}
                        </div>
                    </form>

                    <div className="registro__footer">
                        <p>¿Ya tienes una cuenta?</p>
                        <Link to="/" className="login__link">
                            Iniciar Sesión
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Registro;