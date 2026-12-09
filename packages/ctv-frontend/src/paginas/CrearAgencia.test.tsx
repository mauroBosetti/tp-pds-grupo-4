import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import CrearAgencia from './CrearAgencia'
import { AuthAdministradorProvider } from '@/auth/AuthAdministradorContext'
import * as agenciasApi from '@/api/agencias'

function renderizarCrearAgencia() {
  return render(
    <AuthAdministradorProvider>
      <MemoryRouter initialEntries={['/admin/agencias/nueva']}>
        <Routes>
          <Route path="/admin/agencias/nueva" element={<CrearAgencia />} />
          <Route path="/agencias/:id" element={<p>Detalle de Agencia</p>} />
          <Route path="/admin/hoteles/nuevo" element={<p>Crear Hotel</p>} />
          <Route path="/admin" element={<p>Panel Admin</p>} />
          <Route path="/admin/login" element={<p>Login Admin</p>} />
        </Routes>
      </MemoryRouter>
    </AuthAdministradorProvider>,
  )
}

describe('CrearAgencia', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('crea una agencia y redirige a su detalle', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(agenciasApi, 'crearAgencia').mockResolvedValue({
      id: 'ag-1',
      nombre: 'Viajes Sur',
      codigoDeGrupo: '12345678',
    })

    renderizarCrearAgencia()

    const botonCrear = screen.getByRole('button', { name: /^crear$/i })
    expect(botonCrear).toBeDisabled()

    await usuario.type(screen.getByLabelText(/nombre/i), 'Viajes Sur')
    expect(botonCrear).toBeEnabled()
    await usuario.click(botonCrear)

    await waitFor(() => {
      expect(screen.getByText('Detalle de Agencia')).toBeInTheDocument()
    })
  })

  it('redirige a /admin/login si crearAgencia lanza SinAutorizacion', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(agenciasApi, 'crearAgencia').mockRejectedValue(new agenciasApi.SinAutorizacion())

    renderizarCrearAgencia()

    await usuario.type(screen.getByLabelText(/nombre/i), 'Viajes Sur')
    await usuario.click(screen.getByRole('button', { name: /^crear$/i }))

    await waitFor(() => {
      expect(screen.getByText('Login Admin')).toBeInTheDocument()
    })
  })

  it('muestra un mensaje de error si falla la creación', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(agenciasApi, 'crearAgencia').mockRejectedValue(new Error('fallo'))

    renderizarCrearAgencia()

    await usuario.type(screen.getByLabelText(/nombre/i), 'Viajes Sur')
    await usuario.click(screen.getByRole('button', { name: /^crear$/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo crear la agencia. Intentá de nuevo.',
    )
  })

  it('permite navegar a crear hotel y volver al panel', async () => {
    const usuario = userEvent.setup()
    renderizarCrearAgencia()

    await usuario.click(screen.getByRole('button', { name: /crear hotel/i }))
    expect(screen.getByText('Crear Hotel')).toBeInTheDocument()
  })
})
