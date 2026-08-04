import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/store/useAuthStore'

const routes: RouteRecordRaw[] = [
  // RUTAS PÚBLICAS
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

  // RUTAS PRINCIPALES DE EMPRESA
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
    meta: { titulo: 'Catálogo de Productos', icono: 'pi-box' },
  },
  {
    path: '/categorias',
    name: 'categorias',
    component: () => import('@/views/CategoriasView.vue'),
    meta: { titulo: 'Categorías de Productos', icono: 'pi-tags' },
  },
  {
    path: '/unidades-medida',
    name: 'unidades-medida',
    component: () => import('@/views/UnidadesMedidaView.vue'),
    meta: { titulo: 'Unidades de Medida', icono: 'pi-calculator' },
  },
  {
    path: '/proveedores',
    name: 'proveedores',
    component: () => import('@/views/ProveedoresView.vue'),
    meta: { titulo: 'Gestión de Proveedores', icono: 'pi-truck' },
  },
  {
    path: '/almacenes',
    name: 'almacenes',
    component: () => import('@/views/AlmacenesView.vue'),
    meta: { titulo: 'Almacenes y Bodegas', icono: 'pi-home' },
  },

  // OPERACIONES
  {
    path: '/inventario',
    name: 'inventario',
    component: () => import('@/views/InventarioView.vue'),
    meta: { titulo: 'Stock y Movimientos', icono: 'pi-database' },
  },
  {
    path: '/ventas',
    name: 'ventas',
    component: () => import('@/views/VentasView.vue'),
    meta: { titulo: 'Registro de Ventas', icono: 'pi-shopping-cart' },
  },
  {
    path: '/compras',
    name: 'compras',
    component: () => import('@/views/ComprasView.vue'),
    meta: { titulo: 'Gestión de Compras', icono: 'pi-shopping-bag' },
  },
  {
    path: '/transferencias',
    name: 'transferencias',
    component: () => import('@/views/TransferenciasView.vue'),
    meta: { titulo: 'Transferencias entre Almacenes', icono: 'pi-arrows-h' },
  },
  {
    path: '/devoluciones',
    name: 'devoluciones',
    component: () => import('@/views/DevolucionesView.vue'),
    meta: { titulo: 'Devoluciones', icono: 'pi-undo' },
  },

  // INTELIGENCIA Y PREDUCCIÓN
  {
    path: '/predicciones',
    name: 'predicciones',
    component: () => import('@/views/PrediccionesView.vue'),
    meta: { titulo: 'Predicciones y Compras', icono: 'pi-sparkles' },
  },
  {
    path: '/alertas',
    name: 'alertas',
    component: () => import('@/views/AlertasView.vue'),
    meta: { titulo: 'Alertas del Sistema', icono: 'pi-bell' },
  },
  {
    path: '/notificaciones',
    name: 'notificaciones',
    component: () => import('@/views/NotificacionesView.vue'),
    meta: { titulo: 'Notificaciones', icono: 'pi-inbox' },
  },
  {
    path: '/importaciones',
    name: 'importaciones',
    component: () => import('@/views/ImportacionesView.vue'),
    meta: { titulo: 'Importación CSV', icono: 'pi-upload' },
  },
  {
    path: '/asistente-ia',
    name: 'asistente-ia',
    component: () => import('@/views/AsistenteIaView.vue'),
    meta: { titulo: 'Asistente IA Generativa', icono: 'pi-comments' },
  },

  // ADMINISTRACIÓN DE EMPRESA
  {
    path: '/usuarios-empresa',
    name: 'usuarios-empresa',
    component: () => import('@/views/UsuariosEmpresaView.vue'),
    meta: { titulo: 'Usuarios y Colaboradores', icono: 'pi-users' },
  },
  {
    path: '/roles-empresa',
    name: 'roles-empresa',
    component: () => import('@/views/RolesEmpresaView.vue'),
    meta: { titulo: 'Roles y Permisos de Empresa', icono: 'pi-shield' },
  },
  {
    path: '/configuracion',
    name: 'configuracion',
    component: () => import('@/views/ConfiguracionEmpresaView.vue'),
    meta: { titulo: 'Configuración de Empresa', icono: 'pi-cog' },
  },

  // ADMINISTRACIÓN PLATAFORMA (Sólo SuperAdmin/Auditor de Plataforma)
  {
    path: '/empresas',
    name: 'empresas',
    component: () => import('@/views/EmpresasView.vue'),
    meta: { titulo: 'Gestión de Empresas', icono: 'pi-building', soloPlataforma: true },
  },
  {
    path: '/usuarios-plataforma',
    name: 'usuarios-plataforma',
    component: () => import('@/views/UsuariosPlataformaView.vue'),
    meta: { titulo: 'Usuarios de Plataforma', icono: 'pi-users', soloPlataforma: true },
  },
  {
    path: '/tipos-negocio',
    name: 'tipos-negocio',
    component: () => import('@/views/TiposNegocioView.vue'),
    meta: { titulo: 'Tipos de Negocio', icono: 'pi-briefcase', soloPlataforma: true },
  },
  {
    path: '/roles-plataforma',
    name: 'roles-plataforma',
    component: () => import('@/views/RolesPlataformaView.vue'),
    meta: { titulo: 'Roles de Plataforma', icono: 'pi-lock', soloPlataforma: true },
  },

  // MI CUENTA
  {
    path: '/perfil',
    name: 'perfil',
    component: () => import('@/views/PerfilView.vue'),
    meta: { titulo: 'Mi Perfil de Usuario', icono: 'pi-user' },
  },

  // Redirección por defecto para rutas no encontradas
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

  if (!authStore.inicializado.value) {
    await authStore.initAuth()
  }

  const esRutaPublica = to.meta.publica === true

  if (!esRutaPublica && !authStore.estaAutenticado.value) {
    next({ name: 'login' })
  } else if (esRutaPublica && authStore.estaAutenticado.value && to.name === 'login') {
    if (authStore.user.value?.debeCambiarPassword) {
      next({ name: 'perfil', query: { forced: 'true' } })
    } else {
      next({ name: 'dashboard' })
    }
  } else if (!esRutaPublica && authStore.user.value?.debeCambiarPassword && to.name !== 'perfil') {
    next({ name: 'perfil', query: { forced: 'true' } })
  } else {
    next()
  }
})

export default router
