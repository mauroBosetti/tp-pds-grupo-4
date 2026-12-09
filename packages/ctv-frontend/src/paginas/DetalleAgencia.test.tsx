import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import DetalleAgencia from './DetalleAgencia'
import * as agenciasApi from '@/api/agencias'

function renderizarDetalle(id = 'ag-1') {
  return render(
    <MemoryRouter initialEntries={[`/agencias/${id}`]}>
      <Routes>
        <Route path="/agencias/:id" element={<DetalleAgencia />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('DetalleAgencia', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('muestra el nombre y el código de grupo de la agencia', async () => {
    vi.spyOn(agenciasApi, 'obtenerAgencia').mockResolvedValue({
      id: 'ag-1',
      nombre: 'Agencia Norte',
      codigoDeGrupo: '12345678',
    })

    renderizarDetalle()

    expect(await screen.findByText('Agencia Norte')).toBeInTheDocument()
    expect(screen.getByText('12345678')).toBeInTheDocument()
  })

  it('muestra mensaje de error si no se encuentra la agencia', async () => {
    vi.spyOn(agenciasApi, 'obtenerAgencia').mockRejectedValue(new Error('404'))

    renderizarDetalle()

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('No se encontró la agencia.')
    })
  })
})
