import React, { useState } from 'react';
import BarcodeScannerComponent from "react-webcam-barcode-scanner";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../../firebase";

import logo from "../../assets/logo.png";

const Scan = () => {
  const [result, setResult] = useState("no encotrado");
  const [userData, setUserData] = useState(null);
  const [modalIsOpen, setModalIsOpen] = useState(false);


  const handleScan = async data => {
    if (data) {
      setResult(data);
      const usersRef = collection(db, "decoar");
      const q = query(usersRef, where("code", "==", data));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        setUserData(querySnapshot.docs[0].data());
        setModalIsOpen(true);
      }
    }
  }

  const handleError = err => {
    console.error(err);
  }

  return (
    <div className='scan'>

<div className="login__logo">
                      <img src={logo} alt="logo" />
            </div>


      <BarcodeScannerComponent 
        width={350}
        height={400}
        facingMode="environment"
        onUpdate={(err, result) => {
          if (result) handleScan(result.text);
          else handleError(err);
        }}
      />
       
      <p>{result}</p>
      {modalIsOpen && <div className="modal">
        <div className="modal-content">
          <button onClick={() => setModalIsOpen(false)}>Close</button>
          {userData && <div>
            <p className="cliente-name">Nombre: <span>{userData.nombre}</span></p>
            <p className="cliente-dni">Dni / Cuit: <span>{userData.dni}</span></p>
            <p className="cliente-email">Email: <span>{userData.email}</span></p>
            <p className="cliente-phone">Telefono: <span>{userData.celular}</span></p>
            <p className="cliente-web">Web: <span>{userData.sitioWeb}</span></p>
            <p className="cliente-instagram">Instagram: <span>{userData.instagram}</span> </p>
          </div>}
        </div>
      </div>}
    </div>
  );
}

export default Scan;