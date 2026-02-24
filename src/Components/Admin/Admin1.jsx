import React, { useEffect, useState } from 'react';
import { getFirestore, collection, getDocs, updateDoc, doc } from 'firebase/firestore';
import Swal from 'sweetalert2';
import './Admin.css';
import logo1 from '../../assets/logo1.png';

const db = getFirestore();

const Admin1 = () => {
  const [clientes, setClientes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterContabilium, setFilterContabilium] = useState('all');
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchClientes = async () => {
    setLoading(true);
    try {
      const clientesCollection = collection(db, 'decoar');
      const clientesSnapshot = await getDocs(clientesCollection);
      const clientesData = clientesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Filter only approved clients (estado = 1) and sort by contabilium and dates
      const approvedClientes = clientesData.filter(cliente => cliente.estado === 1);
      const sortedClientes = approvedClientes.sort((a, b) => {
        // First sort by contabilium (0 first, then 1)
        if (a.contabilium !== b.contabilium) {
          return a.contabilium - b.contabilium;
        }
        
        // For pending (contabilium = 0), sort by approval date - newer first
        if (a.contabilium === 0) {
          if (!a.fechaAprobacion) return 1;
          if (!b.fechaAprobacion) return -1;
          return new Date(b.fechaAprobacion) - new Date(a.fechaAprobacion); // Newer first for pending
        } 
        
        // For processed (contabilium = 1), sort by fechaCargado - newer first
        if (a.contabilium === 1) {
          // If both have fechaCargado, sort by it (newer first)
          if (a.fechaCargado && b.fechaCargado) {
            return new Date(b.fechaCargado) - new Date(a.fechaCargado); // Newer first for processed
          }
          // If only one has fechaCargado, prioritize it
          if (a.fechaCargado && !b.fechaCargado) return -1;
          if (!a.fechaCargado && b.fechaCargado) return 1;
          // If neither has fechaCargado, fallback to approval date (older first)
          if (!a.fechaAprobacion) return 1;
          if (!b.fechaAprobacion) return -1;
          return new Date(a.fechaAprobacion) - new Date(b.fechaAprobacion); // Older first as fallback
        }
        
        return 0;
      });
      
      setClientes(sortedClientes);
    } catch (error) {
      console.error("Error fetching clients: ", error);
      Swal.fire('Error', 'Hubo un problema al cargar los clientes.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClientes();
  }, []);

  const handleSetContabilium = async (id) => {
    try {
      const clienteRef = doc(db, 'decoar', id);
      const fechaCargado = new Date().toISOString(); // Fecha actual cuando se marca como cargado
      await updateDoc(clienteRef, { 
        contabilium: 1,
        fechaCargado: fechaCargado // Nueva fecha de cuando fue cargado
      });
      Swal.fire('Actualizado!', 'El cliente ha sido marcado como "Cargado".', 'success');
      fetchClientes();
    } catch (error) {
      console.error('Error al actualizar el cliente:', error);
      Swal.fire('Error', 'Hubo un problema al actualizar el cliente.', 'error');
    }
  };

  const handleSetAllContabilium = async () => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: 'Se marcarán todos los clientes activos como "Cargado"',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, continuar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        const fechaCargado = new Date().toISOString(); // Fecha actual para todos
        const batchUpdates = clientes.map(async (cliente) => {
          const clienteRef = doc(db, 'decoar', cliente.id);
          await updateDoc(clienteRef, { 
            contabilium: 1,
            fechaCargado: fechaCargado // Misma fecha para todos los cargados en lote
          });
        });

        await Promise.all(batchUpdates);
        Swal.fire('Actualizado!', 'Todos los clientes han sido marcados como "Cargado".', 'success');
        fetchClientes();
      } catch (error) {
        console.error('Error al actualizar los clientes:', error);
        Swal.fire('Error', 'Hubo un problema al actualizar los clientes.', 'error');
      }
    }
  };

  // Filter clients
  const filteredClientes = clientes.filter(cliente => {
    if (!cliente) return false; // Validar que el cliente existe
    
    const matchesSearch = 
      (cliente.nombre && cliente.nombre.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (cliente.email && cliente.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (cliente.dni && cliente.dni.includes(searchTerm)) ||
      (cliente.razonSocial && cliente.razonSocial.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesFilter = filterContabilium === 'all' || (cliente.contabilium !== undefined && cliente.contabilium.toString() === filterContabilium);
    
    return matchesSearch && matchesFilter;
  });

  // Calculate stats
  const stats = {
    total: clientes.length,
    pendientes: clientes.filter(c => c && c.contabilium === 0).length,
    cargados: clientes.filter(c => c && c.contabilium === 1).length
  };

  // Pagination
  const totalPages = Math.ceil(filteredClientes.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentClientes = filteredClientes.slice(startIndex, endIndex);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  // Reset page when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterContabilium]);

  // Smart pagination - only show relevant pages
  const getVisiblePages = () => {
    const delta = 2;
    const range = [];
    const rangeWithDots = [];

    for (let i = Math.max(2, currentPage - delta); i <= Math.min(totalPages - 1, currentPage + delta); i++) {
      range.push(i);
    }

    if (currentPage - delta > 2) {
      rangeWithDots.push(1, '...');
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (currentPage + delta < totalPages - 1) {
      rangeWithDots.push('...', totalPages);
    } else {
      if (totalPages > 1) rangeWithDots.push(totalPages);
    }

    return rangeWithDots.filter((page, index, arr) => arr.indexOf(page) === index);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return 'N/A';
    }
  };

  return (
    <div className="admin-container">
      {/* Header */}
      <div className="admin-header">
        <img src={logo1} alt="Logo" className="logo1" />
        <h1 className="admin-title">DECO / ARQ - Gestión Contabilium</h1>
      </div>

      {/* Stats */}
      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-number">{stats.total}</div>
          <div className="stat-label">Total Activos</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.pendientes}</div>
          <div className="stat-label">Pendientes</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.cargados}</div>
          <div className="stat-label">Cargados</div>
        </div>
      </div>

      {/* Controls */}
      <div className="admin-controls">
        <div className="search-container">
          <input
            type="text"
            placeholder="Buscar por nombre, email, DNI o razón social..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="filter-select"
          value={filterContabilium}
          onChange={(e) => setFilterContabilium(e.target.value)}
        >
          <option value="all">Todos</option>
          <option value="0">Pendientes</option>
          <option value="1">Cargados</option>
        </select>
        <button className="update-all" onClick={handleSetAllContabilium}>
          Marcar todos como "Cargado"
        </button>
      </div>

      {/* Table */}
      <div className="table-container">
        <div className="table-wrapper">
          {loading ? (
            <div className="loading">Cargando clientes...</div>
          ) : filteredClientes.length === 0 ? (
            <div className="empty-state">
              <h3>No se encontraron clientes</h3>
              <p>Ajusta los filtros de búsqueda para ver más resultados.</p>
            </div>
          ) : (
            <>
              <table>
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>DNI / CUIT</th>
                    <th>Razón Social</th>
                    <th>Email</th>
                    <th>Teléfono</th>
                    <th>Web</th>
                    <th>Instagram</th>
                    <th>Observación</th>
                    <th>Fecha Aprobación</th>
                    <th>Fecha Cargado</th>
                    <th>Contabilium</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {currentClientes.map(cliente => {
                    if (!cliente || !cliente.id) return null; // Validación adicional
                    
                    return (
                      <tr
                        key={cliente.id}
                        style={{
                          backgroundColor: cliente.contabilium === 0 ? '#fff3cd' : '#d4edda',
                          color: cliente.contabilium === 0 ? '#856404' : '#155724'
                        }}
                      >
                        <td>{cliente.nombre || '-'}</td>
                        <td>{cliente.dni || '-'}</td>
                        <td className="truncate-text" title={cliente.razonSocial}>{cliente.razonSocial || '-'}</td>
                        <td className="email-cell">{cliente.email || '-'}</td>
                        <td>{cliente.celular || '-'}</td>
                        <td className="url-cell truncate-text" title={cliente.sitioWeb}>{cliente.sitioWeb || '-'}</td>
                        <td className="url-cell truncate-text" title={cliente.instagram}>{cliente.instagram || '-'}</td>
                        <td className="truncate-text" title={cliente.observacion}>{cliente.observacion || '-'}</td>
                        <td>{formatDate(cliente.fechaAprobacion)}</td>
                        <td>{cliente.contabilium === 1 ? formatDate(cliente.fechaCargado) : '-'}</td>
                        <td>
                          <span className={`status-badge ${cliente.contabilium === 0 ? 'status-pendiente' : 'status-cargado'}`}>
                            {cliente.contabilium === 0 ? 'Pendiente' : 'Cargado'}
                          </span>
                        </td>
                        <td>
                          {cliente.contabilium === 0 && (
                            <button
                              className="update-contabilium"
                              onClick={() => handleSetContabilium(cliente.id)}
                            >
                              Marcar Cargado
                            </button>
                          )}
                          {cliente.contabilium === 1 && (
                            <div className="client-id">
                              ID: {cliente.id && typeof cliente.id === 'string' ? cliente.id.substring(0, 8) + '...' : cliente.id || 'N/A'}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination-container">
                  <div className="pagination-info">
                    Mostrando {startIndex + 1} - {Math.min(endIndex, filteredClientes.length)} de {filteredClientes.length} resultados
                  </div>
                  <div className="pagination">
                    <button
                      className="pagination-btn"
                      onClick={handlePreviousPage}
                      disabled={currentPage === 1}
                    >
                      ‹ Anterior
                    </button>
                    
                    {getVisiblePages().map((page, index) => (
                      page === '...' ? (
                        <span key={`ellipsis-${index}`} className="pagination-ellipsis">...</span>
                      ) : (
                        <button
                          key={page}
                          className={`pagination-btn ${currentPage === page ? 'active' : ''}`}
                          onClick={() => handlePageChange(page)}
                        >
                          {page}
                        </button>
                      )
                    ))}
                    
                    <button
                      className="pagination-btn"
                      onClick={handleNextPage}
                      disabled={currentPage === totalPages}
                    >
                      Siguiente ›
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Admin1;