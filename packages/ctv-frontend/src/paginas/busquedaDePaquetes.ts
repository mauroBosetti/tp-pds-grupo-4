import type { PaqueteDeCatalogo } from '@/api/paquetes'

export function normalizarDestino(texto: string): string {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase()
}

export function filtrarPorDestino(paquetes: PaqueteDeCatalogo[], destino: string): PaqueteDeCatalogo[] {
  const buscado = normalizarDestino(destino)
  if (buscado === '') return paquetes
  return paquetes.filter((paquete) => normalizarDestino(paquete.destino).includes(buscado))
}

export function destinosDisponibles(paquetes: PaqueteDeCatalogo[]): string[] {
  return [...new Set(paquetes.map((paquete) => paquete.destino))].sort((a, b) => a.localeCompare(b, 'es'))
}
