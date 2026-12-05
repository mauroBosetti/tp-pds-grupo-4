import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ImagenDeHotel from './ImagenDeHotel'
import type { HotelDePaquete } from '@/api/paquetes'

function hotelcon(imagen: string): HotelDePaquete {
  return { id: 'h-1', nombre: 'Alvear', direccion: 'Av. Test 1', pais: 'Argentina', ciudad: 'Madrid', imagen }
}

describe('ImagenDeHotel', () => {
  it('muestra la foto del hotel cuando tiene imagen', () => {
    render(<ImagenDeHotel hotel={hotelcon('https://example.com/alvear.jpg')} />)

    expect(screen.getByRole('img', { name: 'Hotel Alvear' })).toHaveAttribute(
      'src',
      'https://example.com/alvear.jpg',
    )
  })

  it('muestra un marcador cuando el hotel no tiene imagen', () => {
    render(<ImagenDeHotel hotel={hotelcon('')} />)

    expect(screen.getByRole('img', { name: 'Sin foto de Alvear' })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Hotel Alvear' })).not.toBeInTheDocument()
  })

  it('reemplaza la foto por el marcador cuando no se puede cargar', () => {
    render(<ImagenDeHotel hotel={hotelcon('https://ejemplo.invalido/roto.jpg')} />)

    fireEvent.error(screen.getByRole('img', { name: 'Hotel Alvear' }))

    expect(screen.getByRole('img', { name: 'Sin foto de Alvear' })).toBeInTheDocument()
  })
})
