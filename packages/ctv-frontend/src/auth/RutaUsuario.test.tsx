import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { AuthUsuarioProvider } from './AuthUsuarioContext'
import RutaUsuario from './RutaUsuario'
import { guardarTokenUsuario, guardarUsuario } from './tokenUsuario'

function renderizarEn(rutaInicial: string, rolesPermitidos?: Array<'cliente' | 'agencia'>) {
  return render(
    <AuthUsuarioProvider>
      <MemoryRouter initialEntries={[rutaInicial]}>
        <Routes>
          <Route path="/login" element={<p>Pantalla de login</p>} />
          <Route path="/catalogo" element={<p>Catálogo público</p>} />
          <Route element={<RutaUsuario rolesPermitidos={rolesPermitidos} />}>
            <Route path="/protegida" element={<p>Contenido protegido</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthUsuarioProvider>,
  )
}

describe('RutaUsuario', () => {
  afterEach(() => {
    localStorage.clear()
  })

  it('redirige a /login cuando no hay sesión', () => {
    renderizarEn('/protegida')
    expect(screen.getByText('Pantalla de login')).toBeInTheDocument()
  })

  it('muestra el contenido protegido cuando hay sesión válida', () => {
    guardarTokenUsuario('jwt-cli')
    guardarUsuario({ nombre: 'Ana', email: 'ana@demo.com', rol: 'cliente' })

    renderizarEn('/protegida')
    expect(screen.getByText('Contenido protegido')).toBeInTheDocument()
  })
})
