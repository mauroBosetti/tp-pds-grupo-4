import { beforeEach, describe, expect, it, vi } from 'vitest'
import { buscarTodosLosUsuarios } from './usuariosRepositorio.js'

const cliente = vi.hoisted(() => ({
  usuarioCliente: { findMany: vi.fn() },
  usuarioAgencia: { findMany: vi.fn() },
  usuarioAdministrador: { findMany: vi.fn() },
}))

vi.mock('../db/cliente.js', () => ({ cliente }))

const usuario = (id: string, nombre: string) => ({
  id,
  nombre,
  cuenta: { email: `${id}@mail.com` },
})

beforeEach(() => {
  vi.resetAllMocks()
  cliente.usuarioCliente.findMany.mockResolvedValue([])
  cliente.usuarioAgencia.findMany.mockResolvedValue([])
  cliente.usuarioAdministrador.findMany.mockResolvedValue([])
})

describe('buscarTodosLosUsuarios', () => {
  it('devuelve vacío cuando no hay usuarios', async () => {
    expect(await buscarTodosLosUsuarios()).toEqual([])
  })

  it('unifica los tres tipos con su rol, en orden cliente, agencia y administrador', async () => {
    cliente.usuarioCliente.findMany.mockResolvedValue([usuario('c1', 'Zoe')])
    cliente.usuarioAgencia.findMany.mockResolvedValue([
      { ...usuario('a1', 'Mario'), agencia: { id: 'ag1', nombre: 'Viajes Sur' } },
    ])
    cliente.usuarioAdministrador.findMany.mockResolvedValue([usuario('adm1', 'Ana')])

    expect(await buscarTodosLosUsuarios()).toEqual([
      { id: 'c1', nombre: 'Zoe', email: 'c1@mail.com', rol: 'cliente', agencia: null },
      { id: 'a1', nombre: 'Mario', email: 'a1@mail.com', rol: 'agencia', agencia: 'Viajes Sur' },
      { id: 'adm1', nombre: 'Ana', email: 'adm1@mail.com', rol: 'administrador', agencia: null },
    ])
  })

  it('no expone otros campos de la base, como el hash de la contraseña', async () => {
    cliente.usuarioCliente.findMany.mockResolvedValue([
      { ...usuario('c1', 'Zoe'), passwordHash: 'secreto' },
    ])

    const [resultado] = await buscarTodosLosUsuarios()

    expect(resultado).not.toHaveProperty('passwordHash')
    expect(resultado).not.toHaveProperty('cuenta')
  })

  it('pide cada listado ordenado por nombre y solo el email de la cuenta', async () => {
    await buscarTodosLosUsuarios()

    for (const modelo of Object.values(cliente)) {
      expect(modelo.findMany).toHaveBeenCalledWith(
          expect.objectContaining({
            orderBy: { nombre: 'asc' },
            include: expect.objectContaining({ cuenta: { select: { email: true } } }),
          }),
      )
    }
  })
})