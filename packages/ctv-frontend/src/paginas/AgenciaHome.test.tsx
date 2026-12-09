import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AgenciaHome from './AgenciaHome'
import { AuthUsuarioProvider } from '@/auth/AuthUsuarioContext'
import * as paquetesApi from '@/api/paquetes'

function renderizarAgenciaHome() {
  return render(
    <AuthUsuarioProvider>
      <MemoryRouter initialEntries={['/agencia']}>
        <Routes>
          <Route path="/agencia" element={<AgenciaHome />} />
          <Route path="/login" element={<p>Login</p>} />
        </Routes>
      </MemoryRouter>
    </AuthUsuarioProvider>,
  )
}

describe('AgenciaHome', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('muestra la lista de paquetes de la agencia', async () => {
    vi.spyOn(paquetesApi, 'listarPaquetes').mockResolvedValue([
      {
        id: 'p-1',
        nombre: 'Escapada a Mendoza',
        precio: 120000,
        origen: 'Buenos Aires',
        destino: 'Mendoza',
        hotelId: 'h-1',
        vueloIdaId: 'v-1',
        vueloVueltaId: 'v-2',
      },
    ])

    renderizarAgenciaHome()

    expect(await screen.findByText('Escapada a Mendoza')).toBeInTheDocument()
    expect(screen.getByText('Buenos Aires → Mendoza')).toBeInTheDocument()
    expect(screen.getByText('$120000')).toBeInTheDocument()
  })

  it('muestra mensaje vacío cuando no hay paquetes', async () => {
    vi.spyOn(paquetesApi, 'listarPaquetes').mockResolvedValue([])

    renderizarAgenciaHome()

    expect(
      await screen.findByText(/creá un paquete con el botón \+/i),
    ).toBeInTheDocument()
  })

  it('redirige a /login si listarPaquetes lanza SinAutorizacion', async () => {
    vi.spyOn(paquetesApi, 'listarPaquetes').mockRejectedValue(
      new paquetesApi.SinAutorizacion(),
    )

    renderizarAgenciaHome()

    await waitFor(() => {
      expect(screen.getByText('Login')).toBeInTheDocument()
    })
  })

  it('muestra error si falla la carga de paquetes', async () => {
    vi.spyOn(paquetesApi, 'listarPaquetes').mockRejectedValue(new Error('fallo'))

    renderizarAgenciaHome()

    expect(await screen.findByText('No se pudieron cargar los paquetes.')).toBeInTheDocument()
  })
})
