import type { SubmitEvent } from 'react'
import { Button } from '@/components/ui/button'

interface PropiedadesBuscadorDePaquetes {
  destinos: string[]
  destinoEscrito: string
  alEscribir: (destino: string) => void
  alBuscar: () => void
}

export default function BuscadorDePaquetes({
  destinos,
  destinoEscrito,
  alEscribir,
  alBuscar,
}: Readonly<PropiedadesBuscadorDePaquetes>) {
  function enviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault()
    alBuscar()
  }

  return (
    <section className="bg-azul-despegue px-4 pb-14 pt-10 text-white">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
        <p className="font-heading text-xs font-bold tracking-[0.2em] text-amarillo-sol uppercase">
          Paquetes de viaje
        </p>
        <h1 className="font-heading text-3xl font-bold md:text-4xl">Encontrá tu próximo destino</h1>
        <p className="text-celeste-nube">Vuelos de ida y vuelta, todo en un mismo paquete.</p>
        <form
          onSubmit={enviar}
          className="flex w-full flex-col gap-2 rounded-xl border border-linea-suave bg-white p-3 text-left text-tinta md:flex-row md:items-end"
        >
          <label className="flex flex-1 flex-col gap-1 text-xs font-medium text-gris-pista">
            <span>Destino</span>
            <input
              type="text"
              list="destinos-disponibles"
              value={destinoEscrito}
              onChange={(evento) => alEscribir(evento.target.value)}
              placeholder="¿A dónde querés viajar?"
              className="h-10 rounded-md border border-linea-suave px-3 text-sm text-tinta outline-none focus-visible:ring-3 focus-visible:ring-azul-ruta/50"
            />
          </label>
          <datalist id="destinos-disponibles">
            {destinos.map((destino) => (
              <option key={destino} value={destino} />
            ))}
          </datalist>
          <Button type="submit" className="h-10 px-6 font-heading font-bold">
            Buscar
          </Button>
        </form>
      </div>
    </section>
  )
}
