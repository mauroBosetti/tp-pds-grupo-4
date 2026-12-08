import { test, expect } from '@playwright/test'

test.describe('Flujo completo de cliente: registro, compra de paquete y calificación', () => {
  test('un cliente se registra, compra un paquete y le pone una calificación', async ({ page }) => {
    const emailUnico = `lucia-${Date.now()}@cliente.com`

    // 1. Registro de cliente
    await page.goto('/login')
    await page.getByRole('tab', { name: /^registrarse$/i }).click()
    await page.getByLabel(/nombre/i).fill('Lucía')
    await page.getByLabel(/^email$/i).fill(emailUnico)
    await page.getByLabel(/^contraseña$/i).fill('clave123')
    await page.getByRole('button', { name: /crear cuenta/i }).click()

    await expect(page).toHaveURL(/\/catalogo$/)

    // 2. Compra del primer paquete disponible en el catálogo
    const botonComprar = page.getByRole('button', { name: /^comprar$/i }).first()
    await expect(botonComprar).toBeVisible()

    const respuestaCompra = page.waitForResponse(
      (res) => res.url().includes('/api/package/') && res.url().endsWith('/comprar') && res.request().method() === 'POST',
    )
    await botonComprar.click()
    expect((await respuestaCompra).status()).toBe(201)

    // 3. Navegar a Mis compras y calificar el paquete comprado
    await page.getByRole('link', { name: /compras/i }).click()
    await expect(page).toHaveURL(/\/compras$/)

    await page.getByRole('button', { name: '5 estrellas' }).first().click()
    await page.getByLabel(/comentario/i).first().fill('Excelente viaje, muy recomendable')

    const respuestaOpinion = page.waitForResponse(
      (res) => res.url().includes('/api/review/') && res.request().method() === 'PUT',
    )
    await page.getByRole('button', { name: /guardar opinión/i }).first().click()
    expect((await respuestaOpinion).ok()).toBe(true)
  })
})

test.describe('Flujo completo de agencia: admin crea agencia, usuario se registra y crea paquete', () => {
  test('admin crea agencia, usuario de agencia se registra con el código de grupo y crea un paquete', async ({
    page,
  }) => {
    const timestamp = Date.now()
    const emailAdmin = process.env.ADMIN1_EMAIL ?? 'admin1@ctv.com'
    const passwordAdmin = process.env.ADMIN1_PASSWORD ?? 'admin1234'
    const emailAgencia = `agencia-${timestamp}@test.com`
    const nombrePaquete = `Escapada E2E ${timestamp}`

    // 1. Login de administrador
    await page.goto('/admin/login')
    await page.getByLabel(/^email$/i).fill(emailAdmin)
    await page.getByLabel(/^contraseña$/i).fill(passwordAdmin)
    await page.getByRole('button', { name: /^ingresar$/i }).click()
    await page.waitForResponse((a) => true)
    await expect(page).toHaveURL(/\/admin/)

    // 2. Crear agencia y obtener su código de grupo
    await page.goto('/admin/agencias/nueva')
    await page.getByLabel(/^nombre$/i).fill(`Agencia E2E ${timestamp}`)

    const respuestaAgencia = page.waitForResponse(
      (res) => res.url().endsWith('/api/agencias') && res.request().method() === 'POST',
    )
    await page.getByRole('button', { name: 'Crear', exact: true }).click()
    const agenciaCreada = (await (await respuestaAgencia).json()) as { codigoDeGrupo: string }
    expect(agenciaCreada.codigoDeGrupo).toBeTruthy()

    // 3. Registro de usuario de agencia usando el código de grupo
    await page.goto('/login')
    await page.getByRole('tab', { name: /^agencia$/i }).click()
    await page.getByRole('tab', { name: /^registrarse$/i }).click()
    await page.getByLabel(/^nombre$/i).fill('Agente E2E')
    await page.getByLabel(/^email$/i).fill(emailAgencia)
    await page.getByLabel(/^contraseña$/i).fill('clave123')
    await page.getByLabel(/código de grupo/i).fill(agenciaCreada.codigoDeGrupo)
    await page.getByRole('button', { name: /crear cuenta/i }).click()

    await expect(page).toHaveURL(/\/agencia$/)

    // 4. Crear paquete
    await page.getByTestId('crear-paquete').click()

    await page.getByLabel(/^nombre$/i).fill(nombrePaquete)
    await page.getByLabel(/^precio$/i).fill('150000')
    await page.getByLabel(/^origen$/i).fill('Buenos Aires')
    await page.getByLabel(/^destino$/i).fill('Madrid')
    await page.getByLabel(/^hotel/i).selectOption({ index: 1 })
    await page.getByText(/^Buscar vuelos/i).click()
    await page.getByText(/^Buenos Aires/i).last().click()
    await page.getByText(/^Madrid/i).last().click()

    const respuestaCreacion = page.waitForResponse(
      (res) => res.url().endsWith('/api/package') && res.request().method() === 'POST',
    )
    await page.getByRole('button', { name: /crear paquete/i }).click()
    expect((await respuestaCreacion).status()).toBe(201)

    await expect(page).toHaveURL(/\/agencia$/)
    await expect(page.getByText(nombrePaquete)).toBeVisible()
  })
})
