import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import CrearHotel from './CrearHotel'
import { AuthAdministradorProvider } from '@/auth/AuthAdministradorContext'
import * as hotelesApi from '@/api/hoteles'

function renderizarCrearHotel() {
  return render(
    <AuthAdministradorProvider>
      <MemoryRouter initialEntries={['/admin/hoteles/nuevo']}>
        <Routes>
          <Route path="/admin/hoteles/nuevo" element={<CrearHotel />} />
          <Route path="/admin" element={<p>Panel Admin</p>} />
          <Route path="/admin/login" element={<p>Login Admin</p>} />
        </Routes>
      </MemoryRouter>
    </AuthAdministradorProvider>,
  )
}

describe('CrearHotel', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('crea un hotel y redirige a /admin', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(hotelesApi, 'crearHotel').mockResolvedValue({
      id: 'hot-1',
      nombre: 'Hotel Sol',
      direccion: 'Av. 123',
      pais: 'Argentina',
      ciudad: 'Mendoza',
      imagen: 'https://example.com/h.jpg',
    })

    renderizarCrearHotel()

    const botonCrear = screen.getByRole('button', { name: /^crear$/i })
    expect(botonCrear).toBeDisabled()

    await usuario.type(screen.getByLabelText(/nombre/i), 'Hotel Sol')
    await usuario.type(screen.getByLabelText(/dirección/i), 'Av. 123')
    await usuario.type(screen.getByLabelText(/país/i), 'Argentina')
    await usuario.type(screen.getByLabelText(/ciudad/i), 'Mendoza')
    await usuario.type(screen.getByLabelText(/imagen/i), 'https://example.com/h.jpg')
    expect(botonCrear).toBeEnabled()

    await usuario.click(botonCrear)

    await waitFor(() => {
      expect(screen.getByText('Panel Admin')).toBeInTheDocument()
    })
  })

  it('redirige a /admin/login si crearHotel lanza SinAutorizacion', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(hotelesApi, 'crearHotel').mockRejectedValue(new hotelesApi.SinAutorizacion())

    renderizarCrearHotel()

    await usuario.type(screen.getByLabelText(/nombre/i), 'Hotel Sol')
    await usuario.type(screen.getByLabelText(/dirección/i), 'Av. 123')
    await usuario.type(screen.getByLabelText(/país/i), 'Argentina')
    await usuario.type(screen.getByLabelText(/ciudad/i), 'Mendoza')
    await usuario.type(screen.getByLabelText(/imagen/i), 'https://example.com/h.jpg')
    await usuario.click(screen.getByRole('button', { name: /^crear$/i }))

    await waitFor(() => {
      expect(screen.getByText('Login Admin')).toBeInTheDocument()
    })
  })

  it('muestra error si falla la creación del hotel', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(hotelesApi, 'crearHotel').mockRejectedValue(new Error('fallo'))

    renderizarCrearHotel()

    await usuario.type(screen.getByLabelText(/nombre/i), 'Hotel Sol')
    await usuario.type(screen.getByLabelText(/dirección/i), 'Av. 123')
    await usuario.type(screen.getByLabelText(/país/i), 'Argentina')
    await usuario.type(screen.getByLabelText(/ciudad/i), 'Mendoza')
    await usuario.type(screen.getByLabelText(/imagen/i), 'https://example.com/h.jpg')
    await usuario.click(screen.getByRole('button', { name: /^crear$/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo crear el hotel. Intentá de nuevo.',
    )
  })
})
