import { afterEach, describe, expect, it, vi } from 'vitest'
import * as repo from './hotelesRepositorio.js'
import {
  DatosDeHotelInvalidos,
  listarHoteles,
  obtenerHotel,
  registrarHotel,
} from './hotelesServicio.js'

describe('hotelesServicio', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('lanza DatosDeHotelInvalidos si faltan campos o no es un objeto', () => {
    expect(() => registrarHotel(null)).toThrow(DatosDeHotelInvalidos)
    expect(() => registrarHotel({ nombre: 'H' })).toThrow(DatosDeHotelInvalidos)
    expect(() =>
      registrarHotel({
        nombre: 'Hotel',
        direccion: ' ',
        pais: 'Argentina',
        ciudad: 'Salta',
        imagen: 'https://img.com/1.jpg',
      }),
    ).toThrow(DatosDeHotelInvalidos)
  })

  it('registra un hotel válido recortando espacios', async () => {
    const spy = vi.spyOn(repo, 'crearHotel').mockResolvedValue({ id: 'h-1' } as never)

    await registrarHotel({
      nombre: ' Hotel Sol ',
      direccion: ' Av. 1 ',
      pais: ' Argentina ',
      ciudad: ' Salta ',
      imagen: ' https://img.com/1.jpg ',
    })

    expect(spy).toHaveBeenCalledWith({
      nombre: 'Hotel Sol',
      direccion: 'Av. 1',
      pais: 'Argentina',
      ciudad: 'Salta',
      imagen: 'https://img.com/1.jpg',
    })
  })

  it('obtiene un hotel por id y lista todos los hoteles', async () => {
    const spyPorId = vi.spyOn(repo, 'buscarHotelPorId').mockResolvedValue({ id: 'h-1' } as never)
    const spyTodos = vi.spyOn(repo, 'buscarTodosLosHoteles').mockResolvedValue([] as never)

    await obtenerHotel('h-1')
    await listarHoteles()

    expect(spyPorId).toHaveBeenCalledWith('h-1')
    expect(spyTodos).toHaveBeenCalled()
  })
})
