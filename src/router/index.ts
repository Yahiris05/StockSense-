import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/store/useAuthStore'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { titulo: 'Iniciar Sesión', publica: true },
  },
  {
    path: '/forgot-password',
    name: 'forgot-password',
    component: () => import('@/views/ForgotPasswordView.vue'),
    meta: { titulo: 'Recuperar Contraseña', publica: true },
  },
  {
    path: '/reset-password',
    name: 'reset-password',
    component: () => import('@/views/ResetPasswordView.vue'),
    meta: { titulo: 'Restablecer Contraseña', publica: true },
  },
  {
    path: '/',
    name: 'dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { titulo: 'Dashboard General', icono: 'pi-chart-line' },
  },
  {
    path: '/productos',
    name: 'productos',
    component: () => import('@/views/ProductosView.vue'),
    meta: { titulo: 'Inventario y Productos', icono: 'pi-box' },
  },
  {
    path: '/ventas',
    name: 'ventas',
    component: () => import('@/views/VentasView.vue'),
    meta: { titulo: 'Registro de Ventas (Observador)', icono: 'pi-shopping-cart' },
  },
  {
    path: '/predicciones',
    name: 'predicciones',
    component: () => import('@/views/PrediccionesView.vue'),
    meta: { titulo: 'Predicciones y Compras (Estrategia)', icono: 'pi-sparkles' },
  },
  {
    path: '/perfil',
    name: 'perfil',
    component: () => import('@/views/PerfilView.vue'),
    meta: { titulo: 'Mi Perfil de Usuario', icono: 'pi-user' },
  },
  {
    path: '/empresas',
    name: 'empresas',
    component: () => import('@/views/EmpresasView.vue'),
    meta: { titulo: 'Gestión de Empresas', icono: 'pi-building' },
  },
  {
    path: '/usuarios-plataforma',
    name: 'usuarios-plataforma',
    component: () => import('@/views/UsuariosPlataformaView.vue'),
    meta: { titulo: 'Usuarios de Plataforma', icono: 'pi-users' },
  },
  // Redirección por defecto para cualquier otra ruta
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

// Navigation Guard de Seguridad
router.beforeEach(async (to, _from, next) => {
  const authStore = useAuthStore()

  // Inicializar estado de autenticación desde el token en localStorage si no se ha hecho
  if (!authStore.inicializado.value) {
    await authStore.initAuth()
  }

  const esRutaPublica = to.meta.publica === true

  if (!esRutaPublica && !authStore.estaAutenticado.value) {
    // Si no está autenticado y la ruta es privada -> Redirigir a Login
    next({ name: 'login' })
  } else if (esRutaPublica && authStore.estaAutenticado.value && to.name === 'login') {
    // Si ya está autenticado e intenta ir a login
    if (authStore.user.value?.debeCambiarPassword) {
      next({ name: 'perfil', query: { forced: 'true' } })
    } else {
      next({ name: 'dashboard' })
    }
  } else if (!esRutaPublica && authStore.user.value?.debeCambiarPassword && to.name !== 'perfil') {
    // Si el usuario requiere cambio obligatorio de contraseña -> Forzar navegación a Perfil
    next({ name: 'perfil', query: { forced: 'true' } })
  } else {
    next()
  }
})

export default router
