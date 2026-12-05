import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import DetallePaquete from './DetallePaquete'
import { AuthUsuarioProvider } from '@/auth/AuthUsuarioContext'
import * as apiPaquetes from '@/api/paquetes'
import { SinAutorizacion, type DetalleDePaquete } from '@/api/paquetes'

function renderizar() {
  return render(
    <AuthUsuarioProvider>
      <MemoryRouter initialEntries={['/paquetes/p-1']}>
        <Routes>
          <Route path="/paquetes/:id" element={<DetallePaquete />} />
          <Route path="/login" element={<p>Pantalla de login</p>} />
        </Routes>
      </MemoryRouter>
    </AuthUsuarioProvider>,
  )
}

const paquete: DetalleDePaquete = {
  id: 'p-1',
  nombre: 'Escapada a Madrid',
  precio: 1500,
  origen: 'Buenos Aires',
  destino: 'Madrid',
  vueloIdaId: 1,
  vueloVueltaId: 2,
  hotelId: 'hotel-1',
  agenciaId: 'ag-1',
  agencia: { id: 'ag-1', nombre: 'Turismo Sur' },
  hotel: { id: 'hotel-1', nombre: 'Hotel Plaza', direccion: 'Gran Vía 1', pais: 'España', ciudad: 'Madrid', imagen: 'https://ejemplo.com/hotel.jpg' },
  puntajePromedio: 4.5,
  cantidadDePuntajes: 2,
  comentarios: [{ autor: 'Clara', puntaje: 5, comentario: 'Genial' }],
  vuelos: { ida: null, vuelta: null },
}

describe('DetallePaquete', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('muestra el paquete, su promedio y los comentarios', async () => {
    const obtener = vi.spyOn(apiPaquetes, 'obtenerDetalleDePaquete').mockResolvedValue(paquete)

    renderizar()

    expect(await screen.findByText('Escapada a Madrid')).toBeInTheDocument()
    expect(obtener).toHaveBeenCalledWith('p-1')
    expect(screen.getByText('4.5')).toBeInTheDocument()
    expect(screen.getByText('Clara')).toBeInTheDocument()
    expect(screen.getByText('Genial')).toBeInTheDocument()
  })

  it('avisa cuando el paquete todavía no tiene comentarios', async () => {
    vi.spyOn(apiPaquetes, 'obtenerDetalleDePaquete').mockResolvedValue({
      ...paquete,
      comentarios: [],
    })

    renderizar()

    expect(await screen.findByText(/todavía no hay comentarios/i)).toBeInTheDocument()
  })

  it('muestra un error cuando falla la carga', async () => {
    vi.spyOn(apiPaquetes, 'obtenerDetalleDePaquete').mockRejectedValue(new Error('falló'))

    renderizar()

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar el paquete.')
  })

  it('muestra aerolínea y fechas de ida y vuelta cuando hay datos de vuelo', async () => {
    const vuelo = { id_vuelo: 1, aerolinea: 'Aerolíneas Test', origen: 'Buenos Aires', destino: 'Madrid', fecha: '2027-01-10', hora: '08:00', capacidad: 100, disponibilidad: 5 }
    vi.spyOn(apiPaquetes, 'obtenerDetalleDePaquete').mockResolvedValue({
      ...paquete,
      vuelos: { ida: vuelo, vuelta: { ...vuelo, id_vuelo: 2, origen: 'Madrid', destino: 'Buenos Aires', fecha: '2027-01-20' } },
    })

    renderizar()

    expect(await screen.findByText('2027-01-10 · 08:00')).toBeInTheDocument()
    expect(screen.getByText('2027-01-20 · 08:00')).toBeInTheDocument()
    expect(screen.getAllByText('Aerolíneas Test')).toHaveLength(2)
  })

  it('avisa cuando no hay datos de vuelo', async () => {
    vi.spyOn(apiPaquetes, 'obtenerDetalleDePaquete').mockResolvedValue(paquete)

    renderizar()

    expect(await screen.findAllByText('Sin datos de vuelo disponibles.')).toHaveLength(2)
  })

  it('muestra la imagen y el nombre del hotel', async () => {
    vi.spyOn(apiPaquetes, 'obtenerDetalleDePaquete').mockResolvedValue(paquete)

    renderizar()

    expect(await screen.findByRole('heading', { name: 'Hotel Plaza' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Plaza/ })).toHaveAttribute('src', 'https://ejemplo.com/hotel.jpg')
  })

  it('compra el paquete al presionar Comprar', async () => {
    vi.spyOn(apiPaquetes, 'obtenerDetalleDePaquete').mockResolvedValue(paquete)
    const comprar = vi.spyOn(apiPaquetes, 'comprarPaquete').mockResolvedValue({ id_venta: 1, pasajero: 'Ana', ids_vuelo: [1, 2] })

    renderizar()
    await userEvent.click(await screen.findByRole('button', { name: 'Comprar' }))

    expect(comprar).toHaveBeenCalledWith('p-1')
    expect(await screen.findByText('¡Compraste "Escapada a Madrid"!')).toBeInTheDocument()
  })

  it('redirige al login cuando la sesión expiró', async () => {
    vi.spyOn(apiPaquetes, 'obtenerDetalleDePaquete').mockRejectedValue(new SinAutorizacion('vencido'))

    renderizar()

    expect(await screen.findByText('Pantalla de login')).toBeInTheDocument()
  })
})
