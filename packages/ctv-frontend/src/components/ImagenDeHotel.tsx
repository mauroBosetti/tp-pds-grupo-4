import { useState } from 'react'
import { Plane } from 'lucide-react'
import type { HotelDePaquete } from '@/api/paquetes'

interface PropiedadesImagenDeHotel {
  hotel: HotelDePaquete
}

export default function ImagenDeHotel({ hotel }: Readonly<PropiedadesImagenDeHotel>) {
  const [noSeCarga, setNoSeCarga] = useState(false)

  if (hotel.imagen === '' || noSeCarga) {
    return (
      <div
        role="img"
        aria-label={`Sin foto de ${hotel.nombre}`}
        className="flex h-44 w-full items-center justify-center bg-celeste-nube text-azul-ruta"
      >
        <Plane className="size-10" />
      </div>
    )
  }

  return (
    <img
      src={hotel.imagen}
      alt={`Hotel ${hotel.nombre}`}
      loading="lazy"
      onError={() => setNoSeCarga(true)}
      className="h-44 w-full object-cover"
    />
  )
}
