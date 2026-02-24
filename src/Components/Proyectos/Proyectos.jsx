import React from 'react'
import { useState, useEffect } from 'react'
import Navbar from '../NavBar/NavBar'
import { Link, useParams } from 'react-router-dom'

import './Proyectos.css'

import {
    getFirestore,
    collection,
    getDocs,
    query,
    where,
    updateDoc,
} from "firebase/firestore";
import { initializeApp } from "firebase/app";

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

const Proyectos = () => {

    const [proyectos, setProyectos] = useState([]);
    const { idcliente } = useParams();


    useEffect(() => {
        const obtenerProyectos = async () => {
            const q = query(collection(db, "decoar_proyectos"), where("estado", "==", 1));
            const querySnapshot = await getDocs(q);
            setProyectos(querySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
        };

        obtenerProyectos();
    }, []);


    return (
        <>

            <Navbar
                idcliente={idcliente}
            />
            <div className='proyectos'>

                <div className='proyecto_titulo'>
                    <h1>PROYECTOS</h1>
                </div>

   <div className='proyecto_contenedor_card'>
                {proyectos.map(proyecto => (
                    
                    <div className="card" key={proyecto.id}>
                        <Link  to={`/proyecto/${idcliente}/${proyecto.id}`} className='proyecto_card' key={proyecto.id}>
                        <div className='card_img'>
                        <img src={proyecto.imgPrincipal} alt={proyecto.titulo} />
                        </div>
                        <div className="card-body">
                            <h5 className="card-title">{proyecto.titulo}</h5>
                            <p className="card-text">{proyecto.desc}</p>
                          
                        </div>
                        </Link>
                    </div>
                    
                ))}
            </div>
            </div>
        </>
    );
};


export default Proyectos