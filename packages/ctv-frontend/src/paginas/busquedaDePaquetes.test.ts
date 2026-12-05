import { describe, expect, it } from 'vitest'
import { destinosDisponibles, filtrarPorDestino } from './busquedaDePaquetes'
import type { PaqueteDeCatalogo } from '@/api/paquetes'

function paqueteA(destino: string): PaqueteDeCatalogo {
  return {
    id: destino,
    nombre: `Viaje a ${destino}`,
    precio: 100,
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

const paquetes = [paqueteA('Bariloche'), paqueteA('Mar del Plata'), paqueteA('Madrid'), paqueteA('Bariloche')]

describe('filtrarPorDestino', () => {
  it('devuelve todos los paquetes cuando la búsqueda está vacía o son solo espacios', () => {
    expect(filtrarPorDestino(paquetes, '')).toHaveLength(4)
    expect(filtrarPorDestino(paquetes, '   ')).toHaveLength(4)
  })

  it('ignora mayúsculas y acentos', () => {
    expect(filtrarPorDestino(paquetes, 'MAR DEL PLATA').map((p) => p.destino)).toEqual(['Mar del Plata'])
    expect(filtrarPorDestino([paqueteA('Córdoba')], 'cordoba')).toHaveLength(1)
  })

  it('encuentra destinos que contienen el texto buscado', () => {
    expect(filtrarPorDestino(paquetes, 'bari').map((p) => p.destino)).toEqual(['Bariloche', 'Bariloche'])
  })

  it('devuelve una lista vacía cuando ningún destino coincide', () => {
    expect(filtrarPorDestino(paquetes, 'Tokio')).toEqual([])
  })
})

describe('destinosDisponibles', () => {
  it('lista cada destino una sola vez, ordenado alfabéticamente', () => {
    expect(destinosDisponibles(paquetes)).toEqual(['Bariloche', 'Madrid', 'Mar del Plata'])
  })
})
