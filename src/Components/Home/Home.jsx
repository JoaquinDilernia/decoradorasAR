import React, { useState } from 'react';
import './Home.css';
import { Link } from 'react-router-dom';
import { useParams } from 'react-router-dom';
import QRCode from 'qrcode.react';
import {
  getFirestore,
  collection,
  getDocs,
  query,
  where,
  updateDoc,
} from "firebase/firestore";
import { initializeApp } from "firebase/app";

import Navbar from '../NavBar/NavBar';
import Header from '../Header/Header';

import banner from '../../assets/banner.jpg';
import banner2 from '../../assets/banner2.jpg';
import banner3 from '../../assets/banner6.jpg';
import banner4 from '../../assets/banner5.jpg';

const firebaseConfig = {
  apiKey: "AIzaSyA3hK_dngP0EX1goxTYupHZCDWYHFHKKAI",
  authDomain: "pedidos-lett-2.firebaseapp.com",
  projectId: "pedidos-lett-2",
  storageBucket: "pedidos-lett-2.appspot.com",
  messagingSenderId: "459720672669",
  appId: "1:459720672669:web:9cdbd5329a4cc1c7219b74",
};

// Initialize Firebase
const db = getFirestore(initializeApp(firebaseConfig));

const Home = () => {
  const { idcliente } = useParams();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false);
  const [isFaqModalOpen, setIsFaqModalOpen] = useState(false);
  const [qrCode, setQrCode] = useState("");

  const generateRandomQrCode = () => {
    let result = '';
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 6; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
  }

  const handleGenerateQrClick = async () => {
    const newQrCode = generateRandomQrCode();
    setQrCode(newQrCode);
    setIsModalOpen(true);
  
    const usersRef = collection(db, "decoar");
    const q = query(usersRef, where("idcliente", "==", Number(idcliente)));
    const querySnapshot = await getDocs(q);
  
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 15);
  
    querySnapshot.forEach((doc) => {
      updateDoc(doc.ref, {
        code: newQrCode,
        expiresAt: expiresAt.getTime(),
      });
    });
  };

  const handleCloseModal = () => {
    const modal = document.querySelector('.modal-content');
    modal.classList.add('closed');

    setTimeout(() => {
      setIsModalOpen(false);
      modal.classList.remove('closed');
    }, 500);
  };

  const handleOpenInfoModal = () => {
    setIsInfoModalOpen(true);
  };

  const handleCloseInfoModal = () => {
    setIsInfoModalOpen(false);
  };

  const handleOpenPolicyModal = () => {
    setIsPolicyModalOpen(true);
  }

  const handleClosePolicyModal = () => {
    setIsPolicyModalOpen(false);
  }

  const handleOpenFaqModal = () => {
    setIsFaqModalOpen(true);
  }

  const handleCloseFaqModal = () => {
    setIsFaqModalOpen(false);
  }
  
  return (
    <>
      <Header idcliente={idcliente} />
    
      <div className='home'>
        <div className='home_generar'>
          <div className='home_generar_img'>
            <img src={banner} alt="Banner principal" />
          </div>
          <div className='home_generar_texto'>
            <h1>Beneficio Exclusivo</h1>
            <p>Accede a descuentos especiales y atención personalizada en nuestros locales</p>
            <button onClick={handleGenerateQrClick}>Generar QR</button>
          </div>
        </div>

        <div className='home_botones'>
          <h2>Información y Soporte</h2>
          <div className='home_botones_container'>
            <div
              className='home_botones_item'
              onClick={handleOpenInfoModal}
              style={{ backgroundColor: '#566461' }}
            >
              <p>¿CÓMO FUNCIONA?</p>
            </div>

            <div
              className='home_botones_item'
              onClick={handleOpenPolicyModal}
              style={{ backgroundColor: '#5E1F2B' }}
            >
              <p>POLÍTICAS DE USO</p>
            </div>

            <div
              className='home_botones_item'
              onClick={handleOpenFaqModal}
              style={{ backgroundColor: '#8E8E8E' }}
            >
              <p>PREGUNTAS FRECUENTES</p>
            </div>
          </div>
        </div>

        {isModalOpen && (
          <div 
            className="modal"
            onClick={(e) => {
              if (e.target.className === 'modal') {
                handleCloseModal();
              }
            }}
          >
            <div className="modal-content">
              <span className="close" onClick={handleCloseModal}>&times;</span>
              <p className='titulo_qr'>{qrCode}</p>
              
              <QRCode value={qrCode}
                size={256}
                bgColor={"#ffffff"}
                fgColor={"#000000"}
                level={"L"}
                includeMargin={false}
                renderAs={"svg"}
              />
              <p className='text_qr'>Mostra este codigo a la vendedora del local</p>
            </div>
          </div>
        )}

        {isInfoModalOpen && (
          <div 
            className="modal"
            onClick={(e) => {
              if (e.target.className === 'modal') {
                handleCloseInfoModal();
              }
            }}
          >
            <div className="modal-content1">
              <span className="close" onClick={handleCloseInfoModal}>&times;</span>
              <h2 className="benefit-title">Beneficio exclusivo para Decoradores & Arquitectos</h2>

              <ol className="benefit-list">
                <li>
                  <strong>Pasá por cualquiera de nuestros locales:</strong>
                  <ul className="benefit-sublist">
                    <li><strong>San Isidro:</strong> Domingo Savio 3011, Las Lomas de San Isidro</li>
                    <li><strong>Nordelta:</strong> José M. Paiva 5668, Rincón de Milberg</li>
                  </ul>
                </li>
                <li><strong>Generá tu QR:</strong> iniciá sesión en tu cuenta y descargá el código que aparece en el inicio.</li>
                <li><strong>Mostralo con tu DNI en caja:</strong> validamos que sos profesional y activamos el beneficio.</li>
                <li><strong>Disfrutá tu ventaja:</strong> atención personalizada + 5 % OFF extra sobre el total de tu compra, acumulable con todos los descuentos y beneficios de pago vigentes.</li>
              </ol>

              <p className="benefit-footer">¡Te esperamos para que lleves tus proyectos al próximo nivel!</p>
            </div>
          </div>
        )}

        {isPolicyModalOpen && (
          <div 
            className="modal"
            onClick={(e) => {
              if (e.target.className === 'modal') {
                handleClosePolicyModal();
              }
            }}
          >
            <div className="modal-content1">
              <span className="close" onClick={handleClosePolicyModal}>&times;</span>

              <h2 className="benefit-title">Políticas de Uso del Beneficio Exclusivo para Decoradores &amp; Arquitectos</h2>

              <ol className="benefit-list">
                <li>
                  <strong>Identificación obligatoria:</strong>
                  <ul className="benefit-sublist">
                    <li>El titular de la cuenta debe presentarse en nuestro local con su DNI para hacer uso del beneficio.</li>
                    <li>No se permite que otra persona utilice el beneficio en su nombre.</li>
                  </ul>
                </li>

                <li>
                  <strong>Forma de pago:</strong>
                  <ul className="benefit-sublist">
                    <li>El descuento exclusivo se aplica al abonar en efectivo <em>o</em> con tarjetas de débito y crédito.</li>
                  </ul>
                </li>
              </ol>

              <p className="benefit-footer">¡Gracias por tu comprensión y colaboración! Esperamos verte pronto en nuestros locales para que disfrutes de estos beneficios.</p>
            </div>
          </div>
        )}

        {isFaqModalOpen && (
          <div 
            className="modal"
            onClick={(e) => {
              if (e.target.className === 'modal') {
                handleCloseFaqModal();
              }
            }}
          >
            <div className="modal-content1">
              <span className="close" onClick={handleCloseFaqModal}>&times;</span>
              <h2 className="benefit-title">Preguntas Frecuentes sobre el Beneficio Exclusivo</h2>

              <ul className="benefit-list">
                <li>
                  <strong>¿Puede otra persona usar mi beneficio?</strong><br />
                  Solo si presenta tu DNI físico; de lo contrario, el beneficio es estrictamente personal.
                </li>

                <li>
                  <strong>¿Puedo comprar en línea con el beneficio?</strong><br />
                  No, el beneficio aplica únicamente en nuestros locales físicos.
                </li>

                <li>
                  <strong>¿Puedo encargar un mueble y pagar con el beneficio?</strong><br />
                  Sí. Siempre que abones tu pedido (efectivo, débito o crédito) en el momento, podés encargar productos a fabricar.
                </li>

                <li>
                  <strong>¿Hay límite de uso?</strong><br />
                  No, podés usarlo tantas veces como quieras mientras cumplas las condiciones.
                </li>

                <li>
                  <strong>¿Puedo solicitar productos sin stock?</strong><br />
                  Claro. Podemos fabricar a pedido; solo debés completar el pago para confirmar la orden.
                </li>

                <li>
                  <strong>¿Ofrecen atención personalizada o cotizaciones para compras grandes?</strong><br />
                  Sí, acercate con tu QR y nuestro equipo te brindará asesoramiento y una cotización a medida.
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Home;