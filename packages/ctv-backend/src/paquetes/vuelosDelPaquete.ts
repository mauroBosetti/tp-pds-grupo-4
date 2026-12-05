import { ApiVuelosNoDisponible, buscarVuelos, type Vuelo } from '../vuelos/clienteVuelos.js'

interface RutaDePaquete {
  origen: string
  destino: string
  vueloIdaId: number
  vueloVueltaId: number
}

export interface VuelosDelPaquete {
  ida: Vuelo | null
  vuelta: Vuelo | null
}

const SIN_VUELOS: VuelosDelPaquete = { ida: null, vuelta: null }

async function buscarVueloPorId(origen: string, destino: string, idVuelo: number): Promise<Vuelo | null> {
  const vuelos = await buscarVuelos(origen, destino)
  return vuelos.find(({ id_vuelo }) => id_vuelo === idVuelo) ?? null
}

export async function obtenerVuelosDelPaquete(paquete: RutaDePaquete): Promise<VuelosDelPaquete> {
  try {
    const [ida, vuelta] = await Promise.all([
      buscarVueloPorId(paquete.origen, paquete.destino, paquete.vueloIdaId),
      buscarVueloPorId(paquete.destino, paquete.origen, paquete.vueloVueltaId),
    ])
    return { ida, vuelta }
  } catch (error) {
    if (error instanceof ApiVuelosNoDisponible) {
      return SIN_VUELOS
    }
    throw error
  }
}
