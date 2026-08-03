import { test, expect } from '@playwright/test'

test.describe('StockSense E2E Suite - Verificación de Flujos y Módulos', () => {

  test.beforeEach(async ({ page }) => {
    // Interceptar y simular la API REST de Autenticación para pruebas E2E determinísticas
    await page.route('**/api/auth/login', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          usuario: {
            id: '11111111-1111-1111-1111-111111111111',
            nombreUsuario: 'admin',
            nombre: 'Administrador',
            apellido: 'StockSense',
            correo: 'admin@stocksense.com',
            debeCambiarPassword: false,
            mfaHabilitado: false,
          },
          requiereSeleccionContexto: true,
          tokenSeleccionContexto: 'token-multitenant-demo',
          contextosDisponibles: {
            accesoPlataforma: true,
            empresas: [
              {
                id: '33333333-3333-3333-3333-333333333333',
                nombreComercial: 'Minimarket San José Demo',
              },
            ],
          },
        }),
      })
    })

    await page.route('**/api/auth/seleccionar-contexto', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          sesion: {
            accessToken: 'mock-jwt-access-token',
            accessTokenExpiraUtc: '2026-12-31T23:59:59Z',
            refreshToken: 'mock-jwt-refresh-token',
            refreshTokenExpiraUtc: '2026-12-31T23:59:59Z',
            contexto: 'Plataforma',
            roles: ['SUPERADMIN_PLATAFORMA'],
            permisos: ['platform.companies.view', 'platform.users.view'],
          },
        }),
      })
    })

    await page.route('**/api/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          usuarioId: '11111111-1111-1111-1111-111111111111',
          nombreUsuario: 'admin',
          nombreCompleto: 'Administrador StockSense',
          correo: 'admin@stocksense.com',
          contexto: 'Plataforma',
          roles: ['SUPERADMIN_PLATAFORMA'],
          permisos: ['platform.companies.view', 'platform.users.view'],
        }),
      })
    })

    await page.route('**/api/auth/logout', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Sesión cerrada exitosamente' }),
      })
    })

    await page.route('**/api/platform/companies*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          items: [
            {
              id: '33333333-3333-3333-3333-333333333333',
              nombreLegal: 'San José Comercial SRL',
              nombreComercial: 'Minimarket San José Demo',
              rnc: '130123456',
              tipoNegocio: 'Minimarket',
              estaActiva: true,
              creadoEn: '2026-01-01T00:00:00Z',
            },
          ],
          pageNumber: 1,
          pageSize: 20,
          totalCount: 1,
          totalPages: 1,
          hasPreviousPage: false,
          hasNextPage: false,
        }),
      })
    })

    await page.route('**/api/platform/users*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          items: [
            {
              id: '11111111-1111-1111-1111-111111111111',
              nombreUsuario: 'admin',
              nombreCompleto: 'Administrador StockSense',
              correo: 'admin@stocksense.com',
              estaActivo: true,
              correoConfirmado: true,
              roles: ['SuperAdmin Plataforma'],
              creadoEn: '2026-01-01T00:00:00Z',
            },
          ],
          pageNumber: 1,
          pageSize: 20,
          totalCount: 1,
          totalPages: 1,
          hasPreviousPage: false,
          hasNextPage: false,
        }),
      })
    })
  })

  test('1. Carga de vista de Login y verificación de formulario', async ({ page }) => {
    await page.goto('/login')
    await expect(page.locator('h1')).toContainText('StockSense')
    await expect(page.locator('input[placeholder*="admin"]')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()
    await expect(page.locator('button[type="submit"]')).toBeVisible()
  })

  test('2. Flujo completo de Login, Selección de Contexto y Navegación entre Módulos', async ({ page }) => {
    await page.goto('/login')

    // Llenar datos de prueba
    await page.fill('input[placeholder*="admin"]', 'admin@stocksense.com')
    await page.fill('input[type="password"]', 'Admin123!')
    await page.click('button[type="submit"]')

    // Confirmar en el modal de contexto multitenant
    const modalContexto = page.locator('.p-dialog')
    await expect(modalContexto).toBeVisible()
    await page.click('button:has-text("Continuar")')

    // Verificar llegada al Dashboard
    await page.waitForURL('http://localhost:5173/')
    await expect(page.locator('body')).toContainText(/Resumen General|Dashboard|StockSense/i)

    // Navegar al módulo de Productos (Inventario)
    await page.click('a[href="/productos"]')
    await page.waitForURL('**/productos')
    await expect(page.locator('body')).toContainText(/Productos|Inventario/i)

    // Navegar al módulo de Ventas
    await page.click('a[href="/ventas"]')
    await page.waitForURL('**/ventas')
    await expect(page.locator('body')).toContainText(/Ventas|Transacciones/i)

    // Navegar al módulo de Predicciones
    await page.click('a[href="/predicciones"]')
    await page.waitForURL('**/predicciones')
    await expect(page.locator('body')).toContainText(/Predicciones|Demanda/i)

    // Navegar a Usuarios de Plataforma
    await page.click('a[href="/usuarios-plataforma"]')
    await page.waitForURL('**/usuarios-plataforma')
    await expect(page.locator('body')).toContainText(/Usuarios de Plataforma/i)

    // Navegar a Mi Perfil
    await page.goto('/perfil')
    await expect(page.locator('body')).toContainText(/Perfil|Seguridad|Sesiones/i)
  })

  test('3. Verificación de Cierre de Sesión y Redirección al Login', async ({ page }) => {
    await page.goto('/login')

    await page.fill('input[placeholder*="admin"]', 'admin@stocksense.com')
    await page.fill('input[type="password"]', 'Admin123!')
    await page.click('button[type="submit"]')

    const modalContexto = page.locator('.p-dialog')
    await expect(modalContexto).toBeVisible()
    await page.click('button:has-text("Continuar")')

    await page.waitForURL('http://localhost:5173/')

    // Hacer clic en el botón de cerrar sesión
    await page.click('button[title="Cerrar Sesión"]')

    // Verificar redirección automática al Login
    await page.waitForURL('**/login')
    await expect(page).toHaveURL(/.*login/)
  })
})
