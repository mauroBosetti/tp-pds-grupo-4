import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import BarraDeNavegacionAdmin from './BarraDeNavegacionAdmin'
import { AuthAdministradorProvider } from '@/auth/AuthAdministradorContext'
import { guardarTokenAdministrador, leerTokenAdministrador } from '@/auth/tokenAdministrador'

function renderizarBarra(rutaInicial = '/admin/consultas') {
  guardarTokenAdministrador('admin.jwt')
  return render(
    <AuthAdministradorProvider>
      <MemoryRouter initialEntries={[rutaInicial]}>
        <Routes>
          <Route path="/admin/consultas" element={<BarraDeNavegacionAdmin />} />
          <Route path="/admin/agencias/nueva" element={<BarraDeNavegacionAdmin />} />
          <Route path="/admin/hoteles/nuevo" element={<BarraDeNavegacionAdmin />} />
          <Route path="/admin/login" element={<p>Login Admin</p>} />
        </Routes>
      </MemoryRouter>
    </AuthAdministradorProvider>,
  )
}

describe('BarraDeNavegacionAdmin', () => {
  afterEach(() => {
    localStorage.clear()
  })

  it('muestra los enlaces de navegación de administración', () => {
    renderizarBarra()

    expect(screen.getByText('CTV Admin')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Consultas' })).toHaveAttribute('href', '/admin/consultas')
    expect(screen.getByRole('link', { name: 'Nueva agencia' })).toHaveAttribute('href', '/admin/agencias/nueva')
    expect(screen.getByRole('link', { name: 'Hotel' })).toHaveAttribute('href', '/admin/hoteles/nuevo')
  })

  it('cierra sesión y redirige a /admin/login al hacer click en Cerrar sesión', async () => {
    const usuario = userEvent.setup()
    renderizarBarra()

    await usuario.click(screen.getByRole('button', { name: /cerrar sesión/i }))

    expect(screen.getByText('Login Admin')).toBeInTheDocument()
    expect(leerTokenAdministrador()).toBeNull()
  })
})
