import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  buscarTopAgenciasConMasVentas,
  buscarTopCompradores,
  buscarTopDestinosMasVendidos,
  buscarTopDestinosRankeados,
} from './reportesRepositorio.js'

const cliente = vi.hoisted(() => ({
  compra: { groupBy: vi.fn(), findMany: vi.fn() },
  usuarioCliente: { findMany: vi.fn() },
  opinion: { findMany: vi.fn() },
}))

vi.mock('../db/cliente.js', () => ({ cliente }))

beforeEach(() => {
  vi.resetAllMocks()
})

const opinion = (destino: string, puntaje: number | null) => ({ puntaje, paquete: { destino } })
const venta = (destino: string) => ({ paquete: { destino } })
const ventaDeAgencia = (id: string) => ({
  paquete: { agencia: { id, nombre: `Agencia ${id}` } },
})
const repetir = <T>(veces: number, valor: T): T[] => Array<T>(veces).fill(valor)

describe('buscarTopCompradores', () => {
  it('devuelve vacío sin buscar usuarios cuando no hay compras', async () => {
    cliente.compra.groupBy.mockResolvedValue([])

    expect(await buscarTopCompradores()).toEqual([])
    expect(cliente.usuarioCliente.findMany).not.toHaveBeenCalled()
  })

  it('pide los 5 con más compras y busca solo esos usuarios', async () => {
    cliente.compra.groupBy.mockResolvedValue([{ usuarioClienteId: 'u1', _count: { id: 3 } }])
    cliente.usuarioCliente.findMany.mockResolvedValue([])

    await buscarTopCompradores()

    expect(cliente.compra.groupBy).toHaveBeenCalledWith(
        expect.objectContaining({ orderBy: { _count: { id: 'desc' } }, take: 5 }),
    )
    expect(cliente.usuarioCliente.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: { in: ['u1'] } } }),
    )
  })

  it('respeta el orden del ranking aunque los usuarios vengan desordenados', async () => {
    cliente.compra.groupBy.mockResolvedValue([
      { usuarioClienteId: 'u1', _count: { id: 7 } },
      { usuarioClienteId: 'u2', _count: { id: 2 } },
    ])
    cliente.usuarioCliente.findMany.mockResolvedValue([
      { id: 'u2', nombre: 'Beto', cuenta: { email: 'beto@mail.com' } },
      { id: 'u1', nombre: 'Ana', cuenta: { email: 'ana@mail.com' } },
    ])

    expect(await buscarTopCompradores()).toEqual([
      { id: 'u1', nombre: 'Ana', email: 'ana@mail.com', cantidadCompras: 7 },
      { id: 'u2', nombre: 'Beto', email: 'beto@mail.com', cantidadCompras: 2 },
    ])
  })

  it('usa valores por defecto si no encuentra el usuario', async () => {
    cliente.compra.groupBy.mockResolvedValue([{ usuarioClienteId: 'u9', _count: { id: 1 } }])
    cliente.usuarioCliente.findMany.mockResolvedValue([])

    expect(await buscarTopCompradores()).toEqual([
      { id: 'u9', nombre: 'Desconocido', email: '', cantidadCompras: 1 },
    ])
  })
})

describe('buscarTopDestinosRankeados', () => {
  it('promedia por destino con dos decimales y ordena de mayor a menor', async () => {
    cliente.opinion.findMany.mockResolvedValue([
      opinion('Salta', 3),
      opinion('Bariloche', 5),
      opinion('Bariloche', 4),
      opinion('Bariloche', 4),
    ])

    expect(await buscarTopDestinosRankeados()).toEqual([
      { destino: 'Bariloche', puntajePromedio: 4.33, cantidadOpiniones: 3 },
      { destino: 'Salta', puntajePromedio: 3, cantidadOpiniones: 1 },
    ])
  })

  it('desempata por cantidad de opiniones', async () => {
    cliente.opinion.findMany.mockResolvedValue([
      opinion('Salta', 4),
      opinion('Iguazú', 4),
      opinion('Iguazú', 4),
    ])

    const ranking = await buscarTopDestinosRankeados()

    expect(ranking.map((r) => r.destino)).toEqual(['Iguazú', 'Salta'])
  })

  it('cuenta como 0 un puntaje nulo', async () => {
    cliente.opinion.findMany.mockResolvedValue([opinion('Salta', null)])

    expect(await buscarTopDestinosRankeados()).toEqual([
      { destino: 'Salta', puntajePromedio: 0, cantidadOpiniones: 1 },
    ])
  })

  it('devuelve como máximo los 5 mejores', async () => {
    cliente.opinion.findMany.mockResolvedValue(
        [1, 2, 3, 4, 5, 6].map((n) => opinion(`D${n}`, n)),
    )

    const ranking = await buscarTopDestinosRankeados()

    expect(ranking.map((r) => r.destino)).toEqual(['D6', 'D5', 'D4', 'D3', 'D2'])
  })
})

describe('buscarTopAgenciasConMasVentas', () => {
  it('agrupa las ventas por agencia y devuelve las 5 con más', async () => {
    cliente.compra.findMany.mockResolvedValue(
        [1, 2, 3, 4, 5, 6].flatMap((n) => repetir(n, ventaDeAgencia(`a${n}`))),
    )

    const top = await buscarTopAgenciasConMasVentas()

    expect(top.map((a) => a.id)).toEqual(['a6', 'a5', 'a4', 'a3', 'a2'])
    expect(top[0]).toEqual({ id: 'a6', nombre: 'Agencia a6', cantidadVentas: 6 })
  })

  it('devuelve vacío cuando no hay compras', async () => {
    cliente.compra.findMany.mockResolvedValue([])

    expect(await buscarTopAgenciasConMasVentas()).toEqual([])
  })
})

describe('buscarTopDestinosMasVendidos', () => {
  it('agrupa las ventas por destino y devuelve los 5 con más', async () => {
    cliente.compra.findMany.mockResolvedValue(
        [1, 2, 3, 4, 5, 6].flatMap((n) => repetir(n, venta(`D${n}`))),
    )

    const top = await buscarTopDestinosMasVendidos()

    expect(top.map((d) => d.destino)).toEqual(['D6', 'D5', 'D4', 'D3', 'D2'])
    expect(top[0]).toEqual({ destino: 'D6', cantidadVentas: 6 })
  })

  it('devuelve vacío cuando no hay compras', async () => {
    cliente.compra.findMany.mockResolvedValue([])

    expect(await buscarTopDestinosMasVendidos()).toEqual([])
  })
})