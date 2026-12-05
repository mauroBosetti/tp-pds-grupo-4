import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Catalogo from './Catalogo'
import { AuthUsuarioProvider } from '@/auth/AuthUsuarioContext'
import * as apiPaquetes from '@/api/paquetes'
import type { PaqueteDeCatalogo } from '@/api/paquetes'

function paquete(id: string, destino: string): PaqueteDeCatalogo {
  return {
    id,
    nombre: `Escapada a ${destino}`,
    precio: 1000,
    origen: 'Buenos Aires',
    destino,
    vueloIdaId: 1,
    vueloVueltaId: 2,
    agenciaId: 'ag-1',
    agencia: { id: 'ag-1', nombre: 'Turismo Sur' },
    hotel: { id: 'h-ag-1', nombre: 'Hotel de prueba', direccion: 'Av. Prueba 123', pais: 'Argentina', ciudad: 'Madrid', imagen: '' },
    puntajePromedio: null,
    cantidadDePuntajes: 0,
  }
}

function renderizar() {
  return render(
    <AuthUsuarioProvider>
      <MemoryRouter initialEntries={['/catalogo']}>
        <Routes>
          <Route path="/catalogo" element={<Catalogo />} />
        </Routes>
      </MemoryRouter>
    </AuthUsuarioProvider>,
  )
}

describe('Catalogo: buscador por destino', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('muestra solo los paquetes del destino buscado', async () => {
    vi.spyOn(apiPaquetes, 'listarCatalogo').mockResolvedValue([
      paquete('p-1', 'Madrid'),
      paquete('p-2', 'Bariloche'),
    ])
    renderizar()
    await waitFor(() => expect(screen.getByText('Escapada a Madrid')).toBeInTheDocument())

    await userEvent.type(screen.getByLabelText('Destino'), 'bariloche')
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(screen.getByText('Escapada a Bariloche')).toBeInTheDocument()
    expect(screen.queryByText('Escapada a Madrid')).not.toBeInTheDocument()
    expect(screen.getByText('Paquetes a bariloche')).toBeInTheDocument()
  })

  it('avisa cuando no hay paquetes para el destino buscado', async () => {
    vi.spyOn(apiPaquetes, 'listarCatalogo').mockResolvedValue([paquete('p-1', 'Madrid')])
    renderizar()
    await waitFor(() => expect(screen.getByText('Escapada a Madrid')).toBeInTheDocument())

    await userEvent.type(screen.getByLabelText('Destino'), 'Tokio')
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(screen.getByText('No hay paquetes a Tokio por ahora.')).toBeInTheDocument()
  })

  it('ofrece como sugerencias los destinos disponibles', async () => {
    vi.spyOn(apiPaquetes, 'listarCatalogo').mockResolvedValue([
      paquete('p-1', 'Madrid'),
      paquete('p-2', 'Bariloche'),
    ])
    renderizar()
    await waitFor(() => expect(screen.getByText('Escapada a Madrid')).toBeInTheDocument())

    const sugerencias = document.querySelectorAll('#destinos-disponibles option')
    expect(Array.from(sugerencias).map((opcion) => opcion.getAttribute('value'))).toEqual([
      'Bariloche',
      'Madrid',
    ])
  })

  it('muestra el precio y el botón de compra de cada resultado', async () => {
    vi.spyOn(apiPaquetes, 'listarCatalogo').mockResolvedValue([paquete('p-1', 'Madrid')])
    renderizar()
    await waitFor(() => expect(screen.getByText('Escapada a Madrid')).toBeInTheDocument())

    const fila = screen.getByText('Escapada a Madrid').closest('li') as HTMLElement
    expect(within(fila).getByRole('button', { name: 'Comprar' })).toBeEnabled()
  })
})
