import { useState } from "react";
import { useParams } from "react-router-dom";
import NavBar from "../NavBar/NavBar";
import "./Informacion.css";

const Informacion = () => {
  const { idcliente } = useParams();

  return (
    <div className="page">
      <NavBar idcliente={idcliente} />
      <div className="page__content">

        <div className="info__header">
          <h1 className="info__title">Información</h1>
          <p className="info__subtitle">Todo lo que necesitás saber sobre el beneficio Altorancho</p>
        </div>

        {/* Beneficio */}
        <section className="info__section">
          <div className="info__card info__card--highlight">
            <div className="info__badge">Beneficio exclusivo</div>
            <h2>5% OFF + atención personalizada</h2>
            <p>Como profesional registrada en Altorancho, accedés a un descuento exclusivo en todas tus compras y atención diferenciada en nuestros locales.</p>
          </div>
        </section>

        {/* Cómo funciona */}
        <section className="info__section">
          <h2 className="info__section-title">¿Cómo funciona?</h2>
          <div className="info__steps">
            {[
              { n: "01", title: "Registrate", desc: "Completá el formulario de registro con tus datos personales y profesionales." },
              { n: "02", title: "Aprobación", desc: "Nuestro equipo revisa tu solicitud en 24-48 horas hábiles y te notifica por email." },
              { n: "03", title: "Visitá el local", desc: "Presentate en cualquiera de nuestros locales y mostrá tu código de decoradora." },
              { n: "04", title: "Disfrutá el beneficio", desc: "Aplicamos tu descuento del 5% y te brindamos atención personalizada." },
            ].map(step => (
              <div key={step.n} className="info__step">
                <div className="info__step-num">{step.n}</div>
                <div className="info__step-content">
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Locales */}
        <section className="info__section">
          <h2 className="info__section-title">Nuestros locales</h2>
          <div className="info__locations">
            <a className="info__location-card" href="https://maps.app.goo.gl/nBRDRJ6tuw8AXjPi6" target="_blank" rel="noopener noreferrer">
              <div className="info__location-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
              </div>
              <div>
                <h3>San Isidro</h3>
                <p>Domingo Savio 3011</p>
              </div>
            </a>
            <a className="info__location-card" href="https://maps.app.goo.gl/9LfeXRLGRmwEe5XJ6" target="_blank" rel="noopener noreferrer">
              <div className="info__location-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
              </div>
              <div>
                <h3>Nordelta</h3>
                <p>José M. Paiva 5668</p>
              </div>
            </a>
            <a className="info__location-card" href="https://maps.app.goo.gl/LnZDtW2i2KXpP8Dv6" target="_blank" rel="noopener noreferrer">
              <div className="info__location-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
              </div>
              <div>
                <h3>Belgrano</h3>
                <p>Av. del Libertador 5926</p>
              </div>
            </a>
          </div>
        </section>

        {/* Políticas */}
        <section className="info__section">
          <h2 className="info__section-title">Políticas de uso</h2>
          <div className="info__card">
            <ul className="info__list">
              <li>El beneficio es personal e intransferible.</li>
              <li>Es necesario presentar DNI al momento de la compra.</li>
              <li>El descuento aplica sobre el precio de lista al contado.</li>
              <li>Aceptamos efectivo, transferencia y tarjetas.</li>
              <li>La cuenta debe estar activa y aprobada para usar el beneficio.</li>
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section className="info__section">
          <h2 className="info__section-title">Preguntas frecuentes</h2>
          <div className="info__faqs">
            {[
              {
                q: "¿Cuánto tarda la aprobación de la cuenta?",
                a: "El proceso de revisión tarda entre 24 y 48 horas hábiles. Te avisamos por email cuando tu cuenta esté activa."
              },
              {
                q: "¿Necesito el código cada vez que compro?",
                a: "Sí. Al ingresar a la plataforma encontrás tu código QR vigente para presentar en el local."
              },
              {
                q: "¿El descuento aplica a todos los productos?",
                a: "El 5% aplica a toda la línea de productos disponibles en los locales, salvo excepciones indicadas en góndola."
              },
              {
                q: "¿Puedo traer a mis clientes con mi descuento?",
                a: "No. El beneficio es personal. Tu cliente puede acompañarte pero la factura debe estar a tu nombre."
              },
              {
                q: "¿Cómo actualizo mis datos de perfil?",
                a: "Ingresá a la sección 'Perfil' desde el menú superior y actualizá nombre, foto y descripción."
              },
              {
                q: "¿Cómo funciona el foro?",
                a: "En la sección Home podés compartir tus proyectos con fotos y descripción. Otras decoradoras pueden darle 'me gusta' y ver tu perfil."
              },
            ].map((item, i) => (
              <FaqItem key={i} question={item.q} answer={item.a} />
            ))}
          </div>
        </section>

        {/* Plataforma */}
        <section className="info__section">
          <h2 className="info__section-title">Sobre la plataforma</h2>
          <div className="info__card">
            <ul className="info__list">
              <li><strong>Home:</strong> Publicá y explorá proyectos de decoradoras. Podés dar me gusta a los que te inspiran.</li>
              <li><strong>Novedades:</strong> Altorancho sube lanzamientos, tendencias e inspiración para mantenerte al día.</li>
              <li><strong>Información:</strong> Aquí encontrás todo sobre el beneficio y la plataforma.</li>
              <li><strong>Perfil:</strong> Editá tu nombre, foto y descripción profesional. Otras decoradoras pueden ver tu perfil desde tus posts.</li>
            </ul>
          </div>
        </section>

      </div>
    </div>
  );
};

const FaqItem = ({ question, answer }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className={`faq__item ${open ? "open" : ""}`}>
      <button className="faq__question" onClick={() => setOpen(!open)}>
        <span>{question}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </button>
      {open && <p className="faq__answer">{answer}</p>}
    </div>
  );
};

export default Informacion;
