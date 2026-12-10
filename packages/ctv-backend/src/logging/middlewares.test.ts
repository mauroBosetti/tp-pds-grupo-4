import express, { type Request, type Response } from 'express'
import request from 'supertest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { obtenerRequestId } from './contexto.js'
import { logger } from './logger.js'
import {
  contextoDePeticion,
  manejarErrores,
  registrarPeticiones,
} from './middleware.js'

function crearApp({ conContexto = true } = {}) {
  const app = express()
  if (conContexto) app.use(contextoDePeticion)
  app.use(registrarPeticiones)
  app.use(express.json())
  app.get('/id', (_req, res) => {
    res.json({ requestId: obtenerRequestId() })
  })
  app.post('/eco', (req, res) => {
    res.json(req.body)
  })
  app.get('/falla', async () => {
    throw new Error('detalle interno')
  })
  app.get('/estado/:codigo', (req, _res, next) => {
    next(Object.assign(new Error('con estado'), { status: Number(req.params.codigo) }))
  })
  const router = express.Router()
  router.get('/:id', (_req, res) => {
    res.sendStatus(200)
  })
  app.use('/items', router)
  app.use(manejarErrores)
  return app
}

type Nivel = 'info' | 'warn' | 'error'
let registros: { nivel: Nivel; datos: any; requestId: string | undefined }[]

beforeEach(() => {
  registros = []
  for (const nivel of ['info', 'warn', 'error'] as const) {
    vi.spyOn(logger, nivel).mockImplementation((datos: unknown, mensaje?: string) => {
      if (mensaje === 'peticion_finalizada') {
        registros.push({ nivel, datos, requestId: obtenerRequestId() })
      }
    })
  }
})

afterEach(() => {
  vi.restoreAllMocks()
})

async function registroDePeticion() {
  await vi.waitFor(() => expect(registros).toHaveLength(1))
  return registros[0]!
}

describe('contextoDePeticion', () => {
  it('genera un request id cuando no viene uno', async () => {
    const respuesta = await request(crearApp()).get('/id')

    expect(respuesta.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/)
    expect(respuesta.body.requestId).toBe(respuesta.headers['x-request-id'])
  })

  it('reutiliza el request id entrante', async () => {
    const respuesta = await request(crearApp()).get('/id').set('x-request-id', 'abc-123')

    expect(respuesta.headers['x-request-id']).toBe('abc-123')
    expect(respuesta.body.requestId).toBe('abc-123')
  })

  it.each(['a b;c', 'a'.repeat(101)])('descarta el request id inválido %s', async (id) => {
    const respuesta = await request(crearApp()).get('/id').set('x-request-id', id)

    expect(respuesta.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/)
  })
})

describe('registrarPeticiones', () => {
  it('registra método, ruta, status y duración con el request id', async () => {
    await request(crearApp()).get('/id').set('x-request-id', 'abc-123')

    const registro = await registroDePeticion()
    expect(registro.nivel).toBe('info')
    expect(registro.requestId).toBe('abc-123')
    expect(registro.datos).toEqual({
      metodo: 'GET',
      ruta: '/id',
      status: 200,
      duracionMs: expect.any(Number),
    })
  })

  it('usa el patrón de la ruta, incluyendo el prefijo del router', async () => {
    await request(crearApp()).get('/items/42')

    expect((await registroDePeticion()).datos.ruta).toBe('/items/:id')
  })

  it('registra como warn y sin_ruta una ruta inexistente', async () => {
    await request(crearApp()).get('/no-existe')

    const registro = await registroDePeticion()
    expect(registro.nivel).toBe('warn')
    expect(registro.datos).toMatchObject({ ruta: 'sin_ruta', status: 404 })
  })

  it('registra como error las respuestas 500', async () => {
    await request(crearApp()).get('/falla')

    expect((await registroDePeticion()).nivel).toBe('error')
  })

  it('registra también cuando no hay request id', async () => {
    await request(crearApp({ conContexto: false })).get('/id')

    expect((await registroDePeticion()).requestId).toBeUndefined()
  })
})

describe('manejarErrores', () => {
  it('responde 500 sin exponer el detalle del error', async () => {
    const respuesta = await request(crearApp()).get('/falla')

    expect(respuesta.status).toBe(500)
    expect(respuesta.body).toEqual({ error: 'Error interno del servidor' })
  })

  it('responde 400 ante un JSON mal formado', async () => {
    const respuesta = await request(crearApp())
        .post('/eco')
        .set('Content-Type', 'application/json')
        .send('{malo')

    expect(respuesta.status).toBe(400)
    expect(respuesta.body).toEqual({ error: 'Petición inválida' })
  })

  it.each([
    [404, 404],
    [499, 499],
    [302, 500],
    [503, 500],
  ])('ante un error con status %i responde %i', async (estado, esperado) => {
    const respuesta = await request(crearApp()).get(`/estado/${estado}`)

    expect(respuesta.status).toBe(esperado)
  })

  it('delega en next si la respuesta ya se empezó a enviar', () => {
    const error = new Error('tarde')
    const res = { headersSent: true, status: vi.fn() }
    const next = vi.fn()

    manejarErrores(error, {} as Request, res as unknown as Response, next)

    expect(next).toHaveBeenCalledWith(error)
    expect(res.status).not.toHaveBeenCalled()
  })
})