import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import LoginAdministrador from './LoginAdministrador'
import { AuthAdministradorProvider } from '@/auth/AuthAdministradorContext'
import * as autenticacionApi from '@/api/autenticacion'

function renderizarLogin() {
  return render(
    <AuthAdministradorProvider>
      <MemoryRouter initialEntries={['/admin/login']}>
        <Routes>
          <Route path="/admin/login" element={<LoginAdministrador />} />
          <Route path="/admin" element={<p>Panel Admin</p>} />
        </Routes>
      </MemoryRouter>
    </AuthAdministradorProvider>,
  )
}

describe('LoginAdministrador', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('deshabilita el botón Ingresar si faltan datos y habilita al completarlos', async () => {
    const usuario = userEvent.setup()
    renderizarLogin()

    const boton = screen.getByRole('button', { name: /ingresar/i })
    expect(boton).toBeDisabled()

    await usuario.type(screen.getByLabelText(/email/i), 'admin1@ctv.com')
    expect(boton).toBeDisabled()

    await usuario.type(screen.getByLabelText(/contraseña/i), 'admin1234')
    expect(boton).toBeEnabled()
  })

  it('inicia sesión correctamente y redirige a /admin', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(autenticacionApi, 'loginAdministrador').mockResolvedValue({ token: 'jwt-admin' })

    renderizarLogin()

    await usuario.type(screen.getByLabelText(/email/i), 'admin1@ctv.com')
    await usuario.type(screen.getByLabelText(/contraseña/i), 'admin1234')
    await usuario.click(screen.getByRole('button', { name: /ingresar/i }))

    await waitFor(() => {
      expect(screen.getByText('Panel Admin')).toBeInTheDocument()
    })
  })

  it('muestra error de credenciales inválidas cuando loginAdministrador lanza CredencialesInvalidas', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(autenticacionApi, 'loginAdministrador').mockRejectedValue(
      new autenticacionApi.CredencialesInvalidas(),
    )

    renderizarLogin()

    await usuario.type(screen.getByLabelText(/email/i), 'admin1@ctv.com')
    await usuario.type(screen.getByLabelText(/contraseña/i), 'malaclave')
    await usuario.click(screen.getByRole('button', { name: /ingresar/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Email o contraseña incorrectos.')
  })

  it('muestra error genérico ante otro fallo', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(autenticacionApi, 'loginAdministrador').mockRejectedValue(new Error('red'))

    renderizarLogin()

    await usuario.type(screen.getByLabelText(/email/i), 'admin1@ctv.com')
    await usuario.type(screen.getByLabelText(/contraseña/i), 'admin1234')
    await usuario.click(screen.getByRole('button', { name: /ingresar/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo iniciar sesión. Intentá de nuevo.',
    )
  })
})
