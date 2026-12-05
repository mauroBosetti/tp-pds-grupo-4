import { NavLink, useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAuthUsuario } from '@/auth/AuthUsuarioContext'
import { Button } from '@/components/ui/button'

const enlacesDeCliente = [
  { ruta: '/catalogo', etiqueta: 'Catálogo' },
  { ruta: '/compras', etiqueta: 'Mis compras' },
]

const etiquetaDeRol = { agencia: 'Agencia', cliente: 'Cliente' } as const

export default function BarraDeNavegacion() {
  const { usuario, cerrarSesion } = useAuthUsuario()
  const navegar = useNavigate()

  function salir() {
    cerrarSesion()
    navegar('/login')
  }

  return (
    <header className="bg-azul-despegue text-white">
      <nav className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-6 px-4">
        <span className="flex items-center gap-8">
          <span className="flex items-center gap-2.5">
            <img src="/logo-icono.svg" alt="" className="size-8" />
            <span className="font-heading text-base font-bold">
              Compra <span className="text-amarillo-sol">Tu Viaje</span>
            </span>
          </span>
          {usuario?.rol === 'cliente' &&
            enlacesDeCliente.map(({ ruta, etiqueta }) => (
              <NavLink
                key={ruta}
                to={ruta}
                className={({ isActive }) =>
                  `border-b-2 pb-1 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border-amarillo-sol text-white'
                      : 'border-transparent text-celeste-nube hover:text-white'
                  }`
                }
              >
                {etiqueta}
              </NavLink>
            ))}
        </span>
        <span className="flex items-center gap-3 text-sm">
          {usuario && (
            <span className="flex flex-col items-end leading-tight">
              <span className="font-medium">{usuario.nombre}</span>
              <span className="text-xs text-celeste-nube">
                {etiquetaDeRol[usuario.rol as keyof typeof etiquetaDeRol] ?? usuario.rol}
              </span>
            </span>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={salir}
            className="text-white hover:bg-white/10 hover:text-white"
          >
            <LogOut />
            Cerrar sesión
          </Button>
        </span>
      </nav>
    </header>
  )
}
