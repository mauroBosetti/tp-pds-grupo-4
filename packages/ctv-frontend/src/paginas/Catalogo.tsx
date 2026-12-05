import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { comprarPaquete, listarCatalogo, SinAutorizacion, type PaqueteDeCatalogo } from '@/api/paquetes'
import { useAuthUsuario } from '@/auth/AuthUsuarioContext'
import BuscadorDePaquetes from '@/components/BuscadorDePaquetes'
import ImagenDeHotel from '@/components/ImagenDeHotel'
import PuntajePromedio from '@/components/PuntajePromedio'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { destinosDisponibles, filtrarPorDestino } from './busquedaDePaquetes'

interface PropiedadesListaDePaquetes {
  paquetes: PaqueteDeCatalogo[]
  mensajeSiVacio: string
  paqueteComprandoId: string | null
  alComprar: (paquete: PaqueteDeCatalogo) => void
  alVerMas: (paquete: PaqueteDeCatalogo) => void
}

function ListaDePaquetes({
  paquetes,
  mensajeSiVacio,
  paqueteComprandoId,
  alComprar,
  alVerMas,
}: PropiedadesListaDePaquetes) {
  if (paquetes.length === 0) {
    return (
      <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground text-center">
        {mensajeSiVacio}
      </p>
    )
  }
  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {paquetes.map((paquete) => (
        <li
          key={paquete.id}
          className="flex flex-col overflow-hidden rounded-xl border border-linea-suave bg-white"
        >
          <ImagenDeHotel hotel={paquete.hotel} />
          <span className="flex flex-1 flex-col gap-2 p-4 text-sm">
            <span className="font-heading text-base font-bold text-azul-despegue">{paquete.nombre}</span>
            <span className="text-xs text-gris-pista">
              {paquete.origen} → {paquete.destino}
            </span>
            <span className="text-xs text-gris-pista">
              {paquete.hotel.nombre} · {paquete.hotel.ciudad}
            </span>
            <span className="text-xs text-gris-pista">{paquete.agencia.nombre}</span>
            <PuntajePromedio
              puntajePromedio={paquete.puntajePromedio}
              cantidadDePuntajes={paquete.cantidadDePuntajes}
            />
            <span className="mt-auto flex items-center justify-between gap-2 pt-3">
              <span className="font-heading text-lg font-bold text-azul-despegue">${paquete.precio}</span>
              <span className="flex gap-2">
                <Button type="button" size="sm" variant="outline" onClick={() => alVerMas(paquete)}>
                  Ver más
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={paqueteComprandoId !== null}
                  onClick={() => alComprar(paquete)}
                >
                  {paqueteComprandoId === paquete.id ? 'Comprando...' : 'Comprar'}
                </Button>
              </span>
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}

export default function Catalogo() {
  const { cerrarSesion } = useAuthUsuario()
  const navegar = useNavigate()
  const [paquetes, setPaquetes] = useState<PaqueteDeCatalogo[] | null>(null)
  const [error, setError] = useState('')
  const [confirmacion, setConfirmacion] = useState('')
  const [paqueteComprandoId, setPaqueteComprandoId] = useState<string | null>(null)
  const [destinoEscrito, setDestinoEscrito] = useState('')
  const [destinoBuscado, setDestinoBuscado] = useState('')

  function salir() {
    cerrarSesion()
    navegar('/login')
  }

  async function comprar(paquete: PaqueteDeCatalogo) {
    setError('')
    setConfirmacion('')
    setPaqueteComprandoId(paquete.id)
    try {
      await comprarPaquete(paquete.id)
      setConfirmacion(`¡Compraste "${paquete.nombre}"!`)
    } catch (fallo) {
      if (fallo instanceof SinAutorizacion) {
        salir()
        return
      }
      setError(fallo instanceof Error ? fallo.message : 'No se pudo completar la compra')
    } finally {
      setPaqueteComprandoId(null)
    }
  }

  useEffect(() => {
    listarCatalogo()
      .then(setPaquetes)
      .catch((fallo) => {
        if (fallo instanceof SinAutorizacion) {
          salir()
          return
        }
        setError('No se pudo cargar el catálogo.')
      })
  }, [])

  const paquetesDelDestino = paquetes ? filtrarPorDestino(paquetes, destinoBuscado) : null
  const hayBusquedaActiva = destinoBuscado.trim() !== ''

  return (
    <>
      <BuscadorDePaquetes
        destinos={paquetes ? destinosDisponibles(paquetes) : []}
        destinoEscrito={destinoEscrito}
        alEscribir={setDestinoEscrito}
        alBuscar={() => setDestinoBuscado(destinoEscrito)}
      />
      <main className="flex flex-1 items-start justify-center bg-celeste-nube/40 p-4">
        <Card className="w-full max-w-6xl">
          <CardHeader>
            <CardTitle>{hayBusquedaActiva ? `Paquetes a ${destinoBuscado.trim()}` : 'Paquetes disponibles'}</CardTitle>
            <CardDescription>Elegí un paquete para comprar sus vuelos de ida y vuelta</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            {confirmacion && (
              <p role="status" className="text-sm text-verde-confirmacion">
                {confirmacion}
              </p>
            )}
            {paquetesDelDestino === null ? (
              <p className="text-sm text-muted-foreground">Cargando catálogo...</p>
            ) : (
              <ListaDePaquetes
                paquetes={paquetesDelDestino}
                mensajeSiVacio={
                  hayBusquedaActiva
                    ? `No hay paquetes a ${destinoBuscado.trim()} por ahora.`
                    : 'Todavía no hay paquetes disponibles.'
                }
                paqueteComprandoId={paqueteComprandoId}
                alComprar={comprar}
                alVerMas={(paquete) => navegar(`/paquetes/${paquete.id}`)}
              />
            )}
          </CardContent>
        </Card>
      </main>
    </>
  )
}
