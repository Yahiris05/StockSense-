/**
 * StockSense - Configuracion de rutas (Vue Router)
 * --------------------------------------------------------------
 * Define las tres vistas navegables del prototipo. Las vistas se
 * cargan de forma diferida (lazy loading) para optimizar el bundle.
 */

import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { titulo: 'Dashboard', icono: 'pi-chart-line' },
  },
  {
    path: '/ventas',
    name: 'ventas',
    component: () => import('@/views/VentasView.vue'),
    meta: { titulo: 'Registro de Ventas', icono: 'pi-shopping-cart' },
  },
  {
    path: '/predicciones',
    name: 'predicciones',
    component: () => import('@/views/PrediccionesView.vue'),
    meta: { titulo: 'Predicciones y Compras', icono: 'pi-sparkles' },
  },
  // Cualquier ruta desconocida redirige al Dashboard.
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

export default router
