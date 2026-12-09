import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import CrearPaquete from './CrearPaquete'
import { AuthUsuarioProvider } from '@/auth/AuthUsuarioContext'
import * as hotelesApi from '@/api/hoteles'
import * as paquetesApi from '@/api/paquetes'

function renderizarCrearPaquete() {
  return render(
    <AuthUsuarioProvider>
      <MemoryRouter initialEntries={['/agencia/paquetes/nuevo']}>
        <Routes>
          <Route path="/agencia/paquetes/nuevo" element={<CrearPaquete />} />
          <Route path="/agencia" element={<p>Home Agencia</p>} />
          <Route path="/login" element={<p>Login</p>} />
        </Routes>
      </MemoryRouter>
    </AuthUsuarioProvider>,
  )
}

describe('CrearPaquete', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('busca vuelos, selecciona hotel y vuelos, y crea el paquete', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(hotelesApi, 'listarHoteles').mockResolvedValue([
      {
        id: 'h-1',
        nombre: 'Hotel Sol',
        direccion: 'Av. 1',
        pais: 'Argentina',
        ciudad: 'Mendoza',
        imagen: 'https://example.com/h.jpg',
      },
    ])
    vi.spyOn(paquetesApi, 'buscarVuelos')
      .mockResolvedValueOnce([
        {
          id_vuelo: 10,
          origen: 'Buenos Aires',
          destino: 'Mendoza',
          fecha: '2026-10-01',
          hora: '10:00',
          aerolinea: 'Aerolíneas',
        },
      ])
      .mockResolvedValueOnce([
        {
          id_vuelo: 20,
          origen: 'Mendoza',
          destino: 'Buenos Aires',
          fecha: '2026-10-05',
          hora: '18:00',
          aerolinea: 'Aerolíneas',
        },
      ])
    vi.spyOn(paquetesApi, 'crearPaquete').mockResolvedValue({
      id: 'p-1',
      nombre: 'Escapada Mendoza',
      precio: 150000,
      origen: 'Buenos Aires',
      destino: 'Mendoza',
      hotelId: 'h-1',
      vueloIdaId: 10,
      vueloVueltaId: 20,
    })

    renderizarCrearPaquete()

    await screen.findByRole('option', { name: /Hotel Sol/i })

    await usuario.type(screen.getByLabelText(/^nombre$/i), 'Escapada Mendoza')
    await usuario.type(screen.getByLabelText(/^precio$/i), '150000')
    await usuario.type(screen.getByLabelText(/^origen$/i), 'Buenos Aires')
    await usuario.type(screen.getByLabelText(/^destino$/i), 'Mendoza')
    await usuario.selectOptions(screen.getByLabelText(/^hotel/i), 'h-1')

    await usuario.click(screen.getByRole('button', { name: /buscar vuelos/i }))

    await screen.findByText(/Buenos Aires → Mendoza/)
    await usuario.click(screen.getByText(/Buenos Aires → Mendoza/))
    await usuario.click(screen.getByText(/Mendoza → Buenos Aires/))

    await usuario.click(screen.getByRole('button', { name: /crear paquete/i }))

    await waitFor(() => {
      expect(screen.getByText('Home Agencia')).toBeInTheDocument()
    })
  })

  it('redirige a /login si listarHoteles lanza SinAutorizacion', async () => {
    vi.spyOn(hotelesApi, 'listarHoteles').mockRejectedValue(
      new paquetesApi.SinAutorizacion(),
    )

    renderizarCrearPaquete()

    await waitFor(() => {
      expect(screen.getByText('Login')).toBeInTheDocument()
    })
  })

  it('muestra error si falla la búsqueda de vuelos', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(hotelesApi, 'listarHoteles').mockResolvedValue([])
    vi.spyOn(paquetesApi, 'buscarVuelos').mockRejectedValue(new Error('fallo'))

    renderizarCrearPaquete()

    await usuario.type(screen.getByLabelText(/^origen$/i), 'Buenos Aires')
    await usuario.type(screen.getByLabelText(/^destino$/i), 'Mendoza')
    await usuario.click(screen.getByRole('button', { name: /buscar vuelos/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudieron obtener los vuelos. Intentá de nuevo.',
    )
  })
})
