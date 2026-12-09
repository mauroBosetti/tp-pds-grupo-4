import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import LoginUsuario from './LoginUsuario'
import { AuthUsuarioProvider } from '@/auth/AuthUsuarioContext'
import * as autenticacionApi from '@/api/autenticacion'
import * as usuariosClienteApi from '@/api/usuariosCliente'
import * as usuariosAgenciaApi from '@/api/usuariosAgencia'

function renderizarLogin(rutaInicial = '/login') {
  return render(
    <AuthUsuarioProvider>
      <MemoryRouter initialEntries={[rutaInicial]}>
        <Routes>
          <Route path="/login" element={<LoginUsuario />} />
          <Route path="/catalogo" element={<p>Catálogo</p>} />
          <Route path="/agencia" element={<p>Home Agencia</p>} />
        </Routes>
      </MemoryRouter>
    </AuthUsuarioProvider>,
  )
}

describe('LoginUsuario', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('inicia sesión como cliente y redirige a /catalogo', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(autenticacionApi, 'loginCliente').mockResolvedValue({
      token: 'jwt-cli',
      usuario: { nombre: 'Ana', email: 'ana@demo.com', rol: 'cliente' },
    })

    renderizarLogin()

    await usuario.type(screen.getByLabelText(/^email$/i), 'ana@demo.com')
    await usuario.type(screen.getByLabelText(/^contraseña$/i), '123456')
    await usuario.click(screen.getByRole('button', { name: /^ingresar$/i }))

    await waitFor(() => {
      expect(screen.getByText('Catálogo')).toBeInTheDocument()
    })
  })

  it('inicia sesión como agencia y redirige a /agencia', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(autenticacionApi, 'loginAgencia').mockResolvedValue({
      token: 'jwt-ag',
      usuario: { nombre: 'Agente', email: 'ag@demo.com', rol: 'agencia' },
    })

    renderizarLogin()

    await usuario.click(screen.getByRole('tab', { name: /^agencia$/i }))
    await usuario.type(screen.getByLabelText(/^email$/i), 'ag@demo.com')
    await usuario.type(screen.getByLabelText(/^contraseña$/i), '123456')
    await usuario.click(screen.getByRole('button', { name: /^ingresar$/i }))

    await waitFor(() => {
      expect(screen.getByText('Home Agencia')).toBeInTheDocument()
    })
  })

  it('muestra error de credenciales inválidas', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(autenticacionApi, 'loginCliente').mockRejectedValue(
      new autenticacionApi.CredencialesInvalidas(),
    )

    renderizarLogin()

    await usuario.type(screen.getByLabelText(/^email$/i), 'ana@demo.com')
    await usuario.type(screen.getByLabelText(/^contraseña$/i), 'malaclave')
    await usuario.click(screen.getByRole('button', { name: /^ingresar$/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Email o contraseña incorrectos.')
  })

  it('registra un cliente nuevo e inicia sesión', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(usuariosClienteApi, 'registrarUsuarioCliente').mockResolvedValue({
      id: 'c-1',
      nombre: 'Ana',
      email: 'ana@demo.com',
    })
    vi.spyOn(autenticacionApi, 'loginCliente').mockResolvedValue({
      token: 'jwt-cli',
      usuario: { nombre: 'Ana', email: 'ana@demo.com', rol: 'cliente' },
    })

    renderizarLogin()

    await usuario.click(screen.getByRole('tab', { name: /^registrarse$/i }))
    await usuario.type(screen.getByLabelText(/^nombre$/i), 'Ana')
    await usuario.type(screen.getByLabelText(/^email$/i), 'ana@demo.com')
    await usuario.type(screen.getByLabelText(/^contraseña$/i), '123456')
    await usuario.click(screen.getByRole('button', { name: /crear cuenta/i }))

    await waitFor(() => {
      expect(screen.getByText('Catálogo')).toBeInTheDocument()
    })
  })

  it('registra una agencia nueva con código de grupo', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(usuariosAgenciaApi, 'registrarUsuarioAgencia').mockResolvedValue({
      id: 'a-1',
      nombre: 'Agente',
      email: 'ag@demo.com',
      agenciaId: 'ag-1',
    })
    vi.spyOn(autenticacionApi, 'loginAgencia').mockResolvedValue({
      token: 'jwt-ag',
      usuario: { nombre: 'Agente', email: 'ag@demo.com', rol: 'agencia' },
    })

    renderizarLogin('/login?rol=agencia&modo=registro')

    await usuario.type(screen.getByLabelText(/^nombre$/i), 'Agente')
    await usuario.type(screen.getByLabelText(/^email$/i), 'ag@demo.com')
    await usuario.type(screen.getByLabelText(/^contraseña$/i), '123456')
    await usuario.type(screen.getByLabelText(/código de grupo/i), '12345678')
    await usuario.click(screen.getByRole('button', { name: /crear cuenta/i }))

    await waitFor(() => {
      expect(screen.getByText('Home Agencia')).toBeInTheDocument()
    })
  })
})
