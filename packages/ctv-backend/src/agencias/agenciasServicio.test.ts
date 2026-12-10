import { afterEach, describe, expect, it, vi } from 'vitest'
import * as repo from './agenciasRepositorio.js'
import {
  NombreDeAgenciaInvalido,
  obtenerAgencia,
  obtenerTodasLasAgencias,
  registrarAgencia,
} from './agenciasServicio.js'

describe('agenciasServicio', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('lanza NombreDeAgenciaInvalido si el nombre está vacío o no es string', () => {
    expect(() => registrarAgencia('')).toThrow(NombreDeAgenciaInvalido)
    expect(() => registrarAgencia('   ')).toThrow(NombreDeAgenciaInvalido)
    expect(() => registrarAgencia(123)).toThrow(NombreDeAgenciaInvalido)
  })

  it('registra la agencia recortando espacios', async () => {
    const spy = vi.spyOn(repo, 'crearAgencia').mockResolvedValue({
      id: 'ag-1',
      nombre: 'Viajes Sur',
      codigoDeGrupo: '12345678',
    } as never)

    const resultado = await registrarAgencia('  Viajes Sur  ')
    expect(spy).toHaveBeenCalledWith('Viajes Sur')
    expect(resultado).toMatchObject({ id: 'ag-1', nombre: 'Viajes Sur' })
  })

  it('obtiene una agencia por id y lista todas las agencias', async () => {
    const spyPorId = vi.spyOn(repo, 'buscarAgenciaPorId').mockResolvedValue({ id: 'ag-1' } as never)
    const spyTodas = vi.spyOn(repo, 'buscarTodasLasAgencias').mockResolvedValue([] as never)

    await obtenerAgencia('ag-1')
    await obtenerTodasLasAgencias()

    expect(spyPorId).toHaveBeenCalledWith('ag-1')
    expect(spyTodas).toHaveBeenCalled()
  })
})
