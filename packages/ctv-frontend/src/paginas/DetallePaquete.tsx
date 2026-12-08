import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Plane, Star } from 'lucide-react'
import {
  comprarPaquete,
  obtenerDetalleDePaquete,
  SinAutorizacion,
  type ComentarioDePaquete,
  type DetalleDePaquete,
  type HotelDePaquete,
  type Vuelo,
} from '@/api/paquetes'
import { useAuthUsuario } from '@/auth/AuthUsuarioContext'
import ImagenDeHotel from '@/components/ImagenDeHotel'
import PuntajePromedio from '@/components/PuntajePromedio'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

function ListaDeComentarios({ comentarios }: { comentarios: ComentarioDePaquete[] }) {
  if (comentarios.length === 0) {
    return (
      <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground text-center">
        Todavía no hay comentarios para este paquete.
      </p>
    )
  }
  return (
    <ul className="flex flex-col gap-2">
      {comentarios.map(({ autor, puntaje, comentario }, indice) => (
        <li key={indice} className="flex flex-col gap-1 rounded-md border p-3 text-sm">
          <span className="flex items-center justify-between">
            <span className="font-medium">{autor}</span>
            {puntaje !== null && (
              <span className="flex items-center gap-1 text-xs">
                <Star className="size-3.5 fill-amber-400 text-amber-400" />
                {puntaje}
              </span>
            )}
          </span>
          <span>{comentario}</span>
        </li>
      ))}
    </ul>
  )
}

function SeccionDeHotel({ hotel }: Readonly<{ hotel: HotelDePaquete }>) {
  return (
    <section className="overflow-hidden rounded-xl border border-linea-suave">
      <ImagenDeHotel hotel={hotel} />
      <div className="flex flex-col gap-1 p-4">
        <h2 className="font-heading text-lg font-bold text-azul-despegue">{hotel.nombre}</h2>
        <p className="text-sm text-gris-pista">
          {hotel.direccion} · {hotel.ciudad}, {hotel.pais}
        </p>
      </div>
    </section>
  )
}

function TarjetaDeVuelo({ titulo, vuelo }: Readonly<{ titulo: string; vuelo: Vuelo | null }>) {
  return (
    <div className="flex flex-1 flex-col gap-1 rounded-md border p-3 text-sm">
      <span className="text-xs font-medium uppercase text-gris-pista">{titulo}</span>
      {vuelo ? (
        <>
          <span className="font-medium">{vuelo.aerolinea}</span>
          <span>
            {vuelo.origen} → {vuelo.destino}
          </span>
          <span className="text-gris-pista">
            {vuelo.fecha} · {vuelo.hora}
          </span>
        </>
      ) : (
        <span className="text-gris-pista">Sin datos de vuelo disponibles.</span>
      )}
    </div>
  )
}

function SeccionDeVuelos({ paquete }: Readonly<{ paquete: DetalleDePaquete }>) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="flex items-center gap-2 text-sm font-medium">
        <Plane className="size-4" />
        Vuelos del paquete
      </h2>
      <div className="flex flex-col gap-2 md:flex-row">
        <TarjetaDeVuelo titulo="Ida" vuelo={paquete.vuelos.ida} />
        <TarjetaDeVuelo titulo="Vuelta" vuelo={paquete.vuelos.vuelta} />
      </div>
    </section>
  )
}

export default function DetallePaquete() {
  const { id } = useParams()
  const { cerrarSesion } = useAuthUsuario()
  const navegar = useNavigate()
  const [paquete, setPaquete] = useState<DetalleDePaquete | null>(null)
  const [error, setError] = useState('')
  const [confirmacion, setConfirmacion] = useState('')
  const [comprando, setComprando] = useState(false)

  function salir() {
    cerrarSesion()
    void navegar('/login')
  }

  async function comprar() {
    if (!paquete) return
    setError('')
    setConfirmacion('')
    setComprando(true)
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
      setComprando(false)
    }
  }

  useEffect(() => {
    if (!id) return
    obtenerDetalleDePaquete(id)
      .then(setPaquete)
      .catch((fallo) => {
        if (fallo instanceof SinAutorizacion) {
          salir()
          return
        }
        setError('No se pudo cargar el paquete.')
      })
  }, [id])

  return (
    <main className="flex flex-1 items-start justify-center bg-celeste-nube/40 p-4">
      <Card className="w-full max-w-4xl">
        <CardHeader>
          <Link to="/catalogo" className="text-xs text-muted-foreground hover:text-foreground">
            ← Volver al catálogo
          </Link>
          <CardTitle>{paquete?.nombre ?? 'Paquete'}</CardTitle>
          {paquete && (
            <CardDescription>
              {paquete.origen} → {paquete.destino} · {paquete.agencia.nombre}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {confirmacion && (
            <output className="block text-sm text-verde-confirmacion">{confirmacion}</output>
          )}
          {paquete === null && !error && (
            <p className="text-sm text-muted-foreground">Cargando paquete...</p>
          )}
          {paquete && (
            <>
              <SeccionDeHotel hotel={paquete.hotel} />
              <SeccionDeVuelos paquete={paquete} />
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-celeste-nube p-4">
                <span className="font-heading text-2xl font-bold text-azul-despegue">${paquete.precio}</span>
                <Button type="button" disabled={comprando} onClick={comprar}>
                  {comprando ? 'Comprando...' : 'Comprar'}
                </Button>
              </div>
              <PuntajePromedio
                puntajePromedio={paquete.puntajePromedio}
                cantidadDePuntajes={paquete.cantidadDePuntajes}
              />
              <h2 className="text-sm font-medium">Comentarios</h2>
              <ListaDeComentarios comentarios={paquete.comentarios} />
            </>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
