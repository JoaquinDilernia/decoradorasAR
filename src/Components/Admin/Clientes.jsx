import React, { useState, useEffect } from 'react';
import './Admin.css';

import { getFirestore, collection, getDocs, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { Link } from 'react-router-dom';
import "../../firebase";

const Clientes = () => {

    const [clientes, setClientes] = useState([]);

    useEffect(() => {
        const obtenerClientes = async () => {
            const db = getFirestore();
            const clientesCollection = collection(db, 'decoar');
            const clientesSnapshot = await getDocs(clientesCollection);
            const clientesData = clientesSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
            const sortedClientes = clientesData.sort((a, b) => a.estado - b.estado);
            setClientes(sortedClientes);
        };
        obtenerClientes();
    }, []);

    const cambiarEstadoCliente = async (id, estado) => {
        const db = getFirestore();
        const cliente = doc(db, 'decoar', id);
        await updateDoc(cliente, { estado: estado === 0 ? 1 : 0 });
        window.location.reload();
    };

    const rechazarCliente = async (id) => {
        const db = getFirestore();
        const cliente = doc(db, 'decoar', id);
        await updateDoc(cliente, { estado: 2 });
        window.location.reload();
    };
    const modificarContabilium = async (id, contabilium) => {

        const db = getFirestore();
        const cliente = doc(db, 'decoar', id);
        await updateDoc(cliente, { contabilium: contabilium === 0 ? 1 : 0 });
        window.location.reload();

    };

    // funcion para que cuente los clientes activos y los muestre en el panel
    const clientesActivos = clientes.filter(cliente => cliente.estado === 1);
    const cantidadClientesActivos = clientesActivos.length;

    // funcion para que cuente los clientes inactivos y los muestre en el panel
    const clientesInactivos = clientes.filter(cliente => cliente.estado === 0);
    const cantidadClientesInactivos = clientesInactivos.length;

    // funcion para que cuente los clientes rechazados y los muestre en el panel
    const clientesRechazados = clientes.filter(cliente => cliente.estado === 2);
    const cantidadClientesRechazados = clientesRechazados.length;


    return (
        <div className="admin-panel">
            <h1 className="admin-title">Panel Administrativo</h1>
            <h2 className="admin-subtitle">Clientes</h2>
            <div className="admin-panel-info">
                <div className="admin-panel-info-item">
                    <p className="admin-panel-info-item-title">Clientes Activos</p>
                    <p className="admin-panel-info-item-number">{cantidadClientesActivos}</p>
                </div>
                <div className="admin-panel-info-item">
                    <p className="admin-panel-info-item-title">Clientes Pendientes</p>
                    <p className="admin-panel-info-item-number">{cantidadClientesInactivos}</p>
                </div>
                <div className="admin-panel-info-item">
                    <p className="admin-panel-info-item-title">Clientes Rechazados</p>
                    <p className="admin-panel-info-item-number">{cantidadClientesRechazados}</p>
                </div>
            </div>
            {clientes.map(cliente => (
                <div key={cliente.id} className={`cliente ${cliente.estado === 0 ? 'inactive' : cliente.estado === 1 ? 'active' : 'rechazado'}`}>                    <p className="cliente-name">Nombre: <span>{cliente.nombre}</span></p>
                    <p className="cliente-dni">Dni / Cuit: <span>{cliente.dni}</span></p>
                    <p className="cliente-razon">Razon Social: <span>{cliente.razonSocial}</span></p>
                    <p className="cliente-email">Email: <span>{cliente.email}</span></p>
                    <p className="cliente-phone">Telefono: <span>{cliente.celular}</span></p>
                    <p className="cliente-web">Web: <span>{cliente.sitioWeb}</span></p>
                    <p className="cliente-instagram">Instagram: <span>{cliente.instagram}</span> </p>
                    <p className='cliente-contra'>  Contraseña: <span>{cliente.contra}</span></p>
                     
                    <button className="estado-btn" onClick={() => cambiarEstadoCliente(cliente.id, cliente.estado)}>
                        {cliente.estado === 0 ? 'Activar' : 'Desactivar'}
                    </button>
                    <button className="estado-btn" onClick={() => rechazarCliente(cliente.id)}>
                        Rechazar
                    </button>

                    <button className="estado-btn" onClick={() => modificarContabilium(cliente.id, cliente.contabilium)}>
                        {cliente.contabilium === 0 ? 'contabilium' : null}
                    </button>
                </div>
            ))}
        </div>
    )
}

export default Clientes;