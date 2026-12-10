import { Routes, Route } from "react-router-dom";
import './App.css'

import Login from './Components/Login/Login'
import Registro from './Components/Registro/Registro'

// Authenticated user sections
import ForoHome from './Components/ForoHome/ForoHome'
import Novedades from './Components/Novedades/Novedades'
import Informacion from './Components/Informacion/Informacion'
import Perfil from './Components/Perfil/Perfil'
import PerfilUsuario from './Components/Perfil/PerfilUsuario'
import Notificaciones from './Components/Notificaciones/Notificaciones'

// Admin
import Admin from './Components/Admin/Admin'
import Admin1 from './Components/Admin/Admin1'
import Clientes from './Components/Admin/Clientes'
import Scan from './Components/Admin/Scan'

function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Login />} />
      <Route path="/registro" element={<Registro />} />

      {/* Authenticated - main sections */}
      <Route path="/home/:idcliente" element={<ForoHome />} />
      <Route path="/novedades/:idcliente" element={<Novedades />} />
      <Route path="/informacion/:idcliente" element={<Informacion />} />
      <Route path="/perfil/:idcliente" element={<Perfil />} />
      <Route path="/perfil/:idcliente/ver/:userId" element={<PerfilUsuario />} />
      <Route path="/notificaciones/:idcliente" element={<Notificaciones />} />

      {/* Admin */}
      <Route path="/admin" element={<Admin />} />
      <Route path="/adminpedro" element={<Admin />} />
      <Route path="/solicitudes" element={<Admin1 />} />
      <Route path="/admin/clientes" element={<Clientes />} />
      <Route path="/scan" element={<Scan />} />

      {/* Fallback */}
      <Route path="*" element={<Login />} />
    </Routes>
  )
}

export default App
