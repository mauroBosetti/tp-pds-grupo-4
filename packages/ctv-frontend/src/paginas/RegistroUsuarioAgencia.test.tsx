import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import RegistroUsuarioAgencia from './RegistroUsuarioAgencia'
import * as usuariosAgenciaApi from '@/api/usuariosAgencia'

function renderizarRegistro() {
  return render(
    <MemoryRouter initialEntries={['/registro-agencia']}>
      <Routes>
        <Route path="/registro-agencia" element={<RegistroUsuarioAgencia />} />
        <Route path="/login" element={<p>Login</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('RegistroUsuarioAgencia', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('registra el usuario de agencia y redirige a /login', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(usuariosAgenciaApi, 'registrarUsuarioAgencia').mockResolvedValue({
      id: 'u-1',
      nombre: 'Agente',
      email: 'ag@demo.com',
      agenciaId: 'ag-1',
    })

    renderizarRegistro()

    await usuario.type(screen.getByLabelText(/nombre/i), 'Agente')
    await usuario.type(screen.getByLabelText(/email/i), 'ag@demo.com')
    await usuario.type(screen.getByLabelText(/contraseña/i), 'clave123')
    await usuario.type(screen.getByLabelText(/código de grupo/i), '12345678')
    await usuario.click(screen.getByRole('button', { name: /crear cuenta/i }))

    await waitFor(() => {
      expect(screen.getByText('Login')).toBeInTheDocument()
    })
  })

  it('muestra error cuando el código de grupo es inválido', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(usuariosAgenciaApi, 'registrarUsuarioAgencia').mockRejectedValue(
      new usuariosAgenciaApi.CodigoDeGrupoInvalido(),
    )

    renderizarRegistro()

    await usuario.type(screen.getByLabelText(/nombre/i), 'Agente')
    await usuario.type(screen.getByLabelText(/email/i), 'ag@demo.com')
    await usuario.type(screen.getByLabelText(/contraseña/i), 'clave123')
    await usuario.type(screen.getByLabelText(/código de grupo/i), '00000000')
    await usuario.click(screen.getByRole('button', { name: /crear cuenta/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El código de grupo no corresponde a ninguna agencia.',
    )
  })

  it('muestra error cuando el email ya está registrado', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(usuariosAgenciaApi, 'registrarUsuarioAgencia').mockRejectedValue(
      new usuariosAgenciaApi.EmailYaRegistrado(),
    )

    renderizarRegistro()

    await usuario.type(screen.getByLabelText(/nombre/i), 'Agente')
    await usuario.type(screen.getByLabelText(/email/i), 'ag@demo.com')
    await usuario.type(screen.getByLabelText(/contraseña/i), 'clave123')
    await usuario.type(screen.getByLabelText(/código de grupo/i), '12345678')
    await usuario.click(screen.getByRole('button', { name: /crear cuenta/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Ya existe una cuenta con ese email.',
    )
  })
})
