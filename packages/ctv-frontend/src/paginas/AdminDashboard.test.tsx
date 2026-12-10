import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AdminDashboard from './AdminDashboard'
import { AuthAdministradorProvider } from '@/auth/AuthAdministradorContext'
import * as apiAdmin from '@/api/admin'

// Referencias estables: ambas son dependencias del useEffect
const { navegar, cerrarSesion } = vi.hoisted(() => ({
  navegar: vi.fn(),
  cerrarSesion: vi.fn(),
}))

// Mocks parciales: MemoryRouter y AuthAdministradorProvider siguen siendo los reales
vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router-dom')>()),
  useNavigate: () => navegar,
}))

vi.mock('@/auth/AuthAdministradorContext', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/auth/AuthAdministradorContext')>()),
  useAuthAdministrador: () => ({ cerrarSesion }),
}))

const CARGANDO = 'Cargando datos del panel...'

function renderizar() {
  return render(
    <AuthAdministradorProvider>
      <MemoryRouter initialEntries={['/admin']}>
        <AdminDashboard />
      </MemoryRouter>
    </AuthAdministradorProvider>,
  )
}

const reportesMock = {
  topCompradores: [{ id: 'u1', nombre: 'Carlos Cliente', email: 'carlos@mail.com', cantidadCompras: 3 }],
  topDestinosRankeados: [{ destino: 'Cancún', puntajePromedio: 4.9, cantidadOpiniones: 12 }],
  topAgencias: [{ id: 'ag1', nombre: 'Turismo Sol', cantidadVentas: 8 }],
  topDestinosVendidos: [{ destino: 'Bariloche', cantidadVentas: 15 }],
}

const usuariosMock: apiAdmin.UsuarioRegistrado[] = [
  { id: '1', nombre: 'Carlos Cliente', email: 'carlos@mail.com', rol: 'cliente', agencia: null },
  { id: '2', nombre: 'Agente Bruno', email: 'bruno@mail.com', rol: 'agencia', agencia: 'Turismo Sol' },
]

const agenciasMock: apiAdmin.AgenciaRegistrada[] = [
  { id: 'ag1', nombre: 'Turismo Sol', codigoDeGrupo: 'SOL12345' },
]

const comprasMock: apiAdmin.CompraRegistrada[] = [
  {
    id: 'c1',
    fecha: '2026-11-10T12:00:00Z',
    usuarioCliente: { nombre: 'Carlos Cliente', cuenta: { email: 'carlos@mail.com' } },
    paquete: {
      id: 'p1',
      nombre: 'Semana en Cancún',
      precio: 2000,
      destino: 'Cancún',
      agencia: { id: 'ag1', nombre: 'Turismo Sol' },
    },
  },
]

const paquetesInteresMock: apiAdmin.PaqueteDeInteres[] = [
  {
    usuarioClienteId: 'u1',
    paqueteId: 'p1',
    favorito: true,
    usuarioCliente: { nombre: 'Carlos Cliente', cuenta: { email: 'carlos@mail.com' } },
    paquete: {
      id: 'p1',
      nombre: 'Semana en Cancún',
      precio: 2000,
      destino: 'Cancún',
      agencia: { nombre: 'Turismo Sol' },
    },
  },
]

const opinionesMock: apiAdmin.OpinionDetalle[] = [
  {
    usuarioClienteId: 'u1',
    paqueteId: 'p1',
    puntaje: 5,
    comentario: 'Increíble viaje',
    usuarioCliente: { nombre: 'Carlos Cliente', cuenta: { email: 'carlos@mail.com' } },
    paquete: {
      id: 'p1',
      nombre: 'Semana en Cancún',
      destino: 'Cancún',
      agencia: { id: 'ag1', nombre: 'Turismo Sol' },
    },
  },
]

function mockearApi() {
  vi.spyOn(apiAdmin, 'obtenerReportes').mockResolvedValue(reportesMock)
  vi.spyOn(apiAdmin, 'obtenerUsuarios').mockResolvedValue(usuariosMock)
  vi.spyOn(apiAdmin, 'obtenerAgencias').mockResolvedValue(agenciasMock)
  vi.spyOn(apiAdmin, 'obtenerTodasLasCompras').mockResolvedValue(comprasMock)
  vi.spyOn(apiAdmin, 'obtenerPaquetesDeInteres').mockResolvedValue(paquetesInteresMock)
  vi.spyOn(apiAdmin, 'obtenerPuntajesYObservaciones').mockResolvedValue(opinionesMock)
}

async function abrirPestana(nombre: RegExp) {
  renderizar()
  await userEvent.click(await screen.findByRole('button', { name: nombre }))
}

beforeEach(() => {
  mockearApi()
})

afterEach(() => {
  vi.restoreAllMocks()
  navegar.mockReset()
  cerrarSesion.mockReset()
})

describe('AdminDashboard', () => {
  it('muestra el panel y carga los reportes de utilización (Top 5)', async () => {
    renderizar()

    expect(await screen.findByText('Panel de Administración')).toBeInTheDocument()
    expect(screen.getByText('Usuarios con más compras (Top 5)')).toBeInTheDocument()
    expect(screen.getByText('Destinos mejores rankeados (Top 5)')).toBeInTheDocument()
    expect(screen.getByText('Agencias con más ventas (Top 5)')).toBeInTheDocument()
    expect(screen.getByText('Destinos más vendidos (Top 5)')).toBeInTheDocument()
    expect(screen.getByText('Bariloche')).toBeInTheDocument()
    expect(screen.getByText('Cancún')).toBeInTheDocument()
    expect(screen.getByText('Turismo Sol')).toBeInTheDocument()
  })

  it('permite cambiar a la pestaña de Usuarios y Agencias', async () => {
    await abrirPestana(/Usuarios y Agencias/i)

    expect(screen.getByText('Usuarios Registrados (2)')).toBeInTheDocument()
    expect(screen.getByText('Agencias Registradas (1)')).toBeInTheDocument()
    expect(screen.getByText('Agente Bruno')).toBeInTheDocument()
    expect(screen.getByText('SOL12345')).toBeInTheDocument()
  })

  it('permite cambiar a la pestaña de Compras', async () => {
    await abrirPestana(/Compras/i)

    expect(screen.getByText('Compras Realizadas (1)')).toBeInTheDocument()
    expect(screen.getByText('Semana en Cancún')).toBeInTheDocument()
    expect(screen.getByText('$2000')).toBeInTheDocument()
  })

  it('permite cambiar a la pestaña de Paquetes de Interés', async () => {
    await abrirPestana(/Paquetes de Interés/i)

    expect(screen.getByText('Paquetes de Interés Guardados (1)')).toBeInTheDocument()
    expect(screen.getByText('Semana en Cancún')).toBeInTheDocument()
  })

  it('permite cambiar a la pestaña de Puntajes y Observaciones', async () => {
    await abrirPestana(/Puntajes y Observaciones/i)

    expect(screen.getAllByText('Puntajes y Observaciones (1)')).toHaveLength(2)
    expect(screen.getByText('"Increíble viaje"')).toBeInTheDocument()
    expect(screen.getByText('5 / 5')).toBeInTheDocument()
  })
})

describe('AdminDashboard: carga de datos', () => {
  it('muestra el estado de carga hasta que llegan los datos', async () => {
    renderizar()

    expect(screen.getByText(CARGANDO)).toBeInTheDocument()
    expect(await screen.findByText('Panel de Administración')).toBeInTheDocument()
    expect(screen.queryByText(CARGANDO)).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('muestra el error si cargarDatos falla por otro motivo', async () => {
    vi.spyOn(apiAdmin, 'obtenerUsuarios').mockRejectedValue(new Error('fallo'))

    renderizar()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudieron cargar los datos del panel de administración.',
    )
    expect(cerrarSesion).not.toHaveBeenCalled()
    expect(navegar).not.toHaveBeenCalled()
  })

  it('ante SinAutorizacion cierra sesión y espera a que termine navegar', async () => {
    vi.spyOn(apiAdmin, 'obtenerUsuarios').mockRejectedValue(new apiAdmin.SinAutorizacion())
    let terminarNavegacion = () => {}
    navegar.mockReturnValue(
      new Promise<void>((resolve) => {
        terminarNavegacion = resolve
      }),
    )

    renderizar()

    await waitFor(() => expect(navegar).toHaveBeenCalledWith('/admin/login'))
    expect(cerrarSesion).toHaveBeenCalledTimes(1)
    // Mientras navegar no termine, no se ejecuta el finally
    expect(screen.getByText(CARGANDO)).toBeInTheDocument()

    terminarNavegacion()

    await waitFor(() => expect(screen.queryByText(CARGANDO)).not.toBeInTheDocument())
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})