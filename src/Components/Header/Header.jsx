import React from 'react'
import './Header.css'
import logo from '../../assets/logo.png'

import {
    getFirestore,
    collection,
    getDocs,
    query,
    where,
  } from "firebase/firestore";
  import { initializeApp } from "firebase/app";
import { Link } from 'react-router-dom';
  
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

const Header = ({idcliente}) => {

    const [nombre, setNombre] = React.useState('') 
    const [img, setImg] = React.useState('')

    React.useEffect(() => {
        const getNombre = async () => {
            const usersRef = collection(db, "decoar");
            const q = query(usersRef, where("idcliente", "==", Number(idcliente)));
            const querySnapshot = await getDocs(q);
            querySnapshot.forEach((doc) => {
                setNombre(doc.data().nombre);
                setImg(doc.data().img);
            });
        }
        getNombre()
    }
    , [idcliente])


  return (
    <div className='header'>
        <div className='header_logo'>
            <img src={logo} alt="logo" />
        </div>
        <div className='usuario'>
            <div className='usuario_text'>
            <h3>Hola, {nombre}</h3>            
            </div>

        </div>


    </div>
  )
}

export default Header