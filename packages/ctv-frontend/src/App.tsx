import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom'
import { AuthAdministradorProvider } from './auth/AuthAdministradorContext'
import { AuthUsuarioProvider } from './auth/AuthUsuarioContext'
import RutaAdministrador from './auth/RutaAdministrador'
import RutaUsuario from './auth/RutaUsuario'
import LayoutUsuario from './auth/LayoutUsuario'
import LayoutAdministrador from './auth/LayoutAdministrador'
import LoginAdministrador from './paginas/LoginAdministrador'
import LoginUsuario from './paginas/LoginUsuario'
import Catalogo from './paginas/Catalogo'
import DetallePaquete from './paginas/DetallePaquete'
import MisCompras from './paginas/MisCompras'
import AgenciaHome from './paginas/AgenciaHome'
import CrearPaquete from './paginas/CrearPaquete'
import CrearAgencia from './paginas/CrearAgencia'
import CrearHotel from './paginas/CrearHotel'
import DetalleAgencia from './paginas/DetalleAgencia'
import AdminDashboard from './paginas/AdminDashboard'

export default function App() {
  return (
    <AuthAdministradorProvider>
      <AuthUsuarioProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/catalogo" replace />} />
            <Route path="/admin/login" element={<LoginAdministrador />} />
            <Route element={<RutaAdministrador />}>
              <Route element={<LayoutAdministrador />}>
                <Route path="/admin" element={ null } />
                <Route path="/admin/consultas" element={<AdminDashboard />} />
                <Route path="/admin/agencias/nueva" element={<CrearAgencia />} />
                <Route path="/admin/hoteles/nuevo" element={<CrearHotel />} />
              </Route>
            </Route>
            <Route path="/login" element={<LoginUsuario />} />
            <Route path="/registro" element={<Navigate to="/login?modo=registro" replace />} />
            <Route element={<RutaUsuario />}>
              <Route element={<LayoutUsuario />}>
                <Route path="/agencia" element={<AgenciaHome />} />
                <Route path="/agencia/paquetes/nuevo" element={<CrearPaquete />} />
                <Route path="/catalogo" element={<Catalogo />} />
                <Route path="/paquetes/:id" element={<DetallePaquete />} />
                <Route path="/compras" element={<MisCompras />} />
              </Route>
            </Route>
            <Route path="/agencias/:id" element={<DetalleAgencia />} />
          </Routes>
        </BrowserRouter>
      </AuthUsuarioProvider>
    </AuthAdministradorProvider>
  )
}
