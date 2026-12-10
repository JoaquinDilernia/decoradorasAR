import React, { useState, useEffect } from 'react';
import { getFirestore, collection, getDocs, updateDoc, doc } from 'firebase/firestore';
import Swal from 'sweetalert2';
import './Admin.css';
import logo1 from '../../assets/logo1.png';

const db = getFirestore();

const Clientes = () => {
  const [clientes, setClientes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEstado, setFilterEstado] = useState('all');
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchClientes = async () => {
    setLoading(true);
    try {
      const clientesCollection = collection(db, 'decoar');
      const clientesSnapshot = await getDocs(clientesCollection);
      const clientesData = clientesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const sortedClientes = clientesData.sort((a, b) => a.estado - b.estado);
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

  const handleApprove = async (id) => {
    try {
      const clienteRef = doc(db, 'decoar', id);
      const fechaAprobacion = new Date().toISOString();
      await updateDoc(clienteRef, { estado: 1, fechaAprobacion });
      Swal.fire('¡Aprobado!', 'El cliente ha sido activado correctamente.', 'success');
      fetchClientes();
    } catch (error) {
      console.error("Error approving client: ", error);
      Swal.fire('Error', 'Hubo un problema al aprobar el cliente.', 'error');
    }
  };

  const handleReject = async (id) => {
    try {
      const clienteRef = doc(db, 'decoar', id);
      const fechaRechazo = new Date().toISOString();
      await updateDoc(clienteRef, { estado: 2, fechaRechazo });
      Swal.fire('Rechazado!', 'El cliente ha sido rechazado.', 'error');
      fetchClientes();
    } catch (error) {
      console.error("Error rejecting client: ", error);
      Swal.fire('Error', 'Hubo un problema al rechazar el cliente.', 'error');
    }
  };

  // Filter clients based on search term and status
  const filteredClientes = clientes.filter(cliente => {
    if (!cliente) return false; // Validar que el cliente existe
    
    const matchesSearch = 
      (cliente.nombre && cliente.nombre.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (cliente.email && cliente.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (cliente.dni && cliente.dni.includes(searchTerm)) ||
      (cliente.razonSocial && cliente.razonSocial.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesFilter = filterEstado === 'all' || (cliente.estado !== undefined && cliente.estado.toString() === filterEstado);
    
    return matchesSearch && matchesFilter;
  });

  // Calculate stats
  const stats = {
    total: clientes.length,
    pendientes: clientes.filter(c => c && c.estado === 0).length,
    activos: clientes.filter(c => c && c.estado === 1).length,
    rechazados: clientes.filter(c => c && c.estado === 2).length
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
  }, [searchTerm, filterEstado]);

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

  return (
    <div className="admin-container">
      {/* Header */}
      <div className="admin-header">
        <img src={logo1} alt="Logo" className="logo1" />
        <h1 className="admin-title">DECO / ARQ - Gestión de Clientes</h1>
      </div>

      {/* Stats */}
      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-number">{stats.total}</div>
          <div className="stat-label">Total Clientes</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.pendientes}</div>
          <div className="stat-label">Pendientes</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.activos}</div>
          <div className="stat-label">Activos</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.rechazados}</div>
          <div className="stat-label">Rechazados</div>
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
          value={filterEstado}
          onChange={(e) => setFilterEstado(e.target.value)}
        >
          <option value="all">Todos los estados</option>
          <option value="0">Pendientes</option>
          <option value="1">Activos</option>
          <option value="2">Rechazados</option>
        </select>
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
                    <th>Matrícula</th>
                    <th>Estado</th>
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
                          backgroundColor: cliente.estado === 2 ? '#f8d7da' : cliente.estado === 1 ? '#d4edda' : 'white',
                          color: cliente.estado === 2 ? '#721c24' : cliente.estado === 1 ? '#155724' : 'black'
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
                        <td>{cliente.matricula || '-'}</td>
                        <td>
                          <span className={`status-badge ${
                            cliente.estado === 0 ? 'status-pendiente' :
                            cliente.estado === 1 ? 'status-activo' : 'status-rechazado'
                          }`}>
                            {cliente.estado === 0 ? 'Pendiente' : 
                             cliente.estado === 1 ? 'Activo' : 'Rechazado'}
                          </span>
                        </td>
                        <td>
                          {cliente.estado === 0 && (
                            <div className="action-buttons">
                              <button
                                className="approve"
                                onClick={() => handleApprove(cliente.id)}
                              >
                                Aprobar
                              </button>
                              <button
                                className="reject"
                                onClick={() => handleReject(cliente.id)}
                              >
                                Rechazar
                              </button>
                            </div>
                          )}
                          {cliente.estado === 1 && (
                            <div className="client-id">
                              ID: {cliente.id && typeof cliente.id === 'string' ? cliente.id.substring(0, 8) + '...' : cliente.id || 'N/A'}
                            </div>
                          )}
                          {cliente.estado === 2 && (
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

export default Clientes;