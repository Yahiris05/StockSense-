# StockSense — Primer Prototipo Funcional

Prototipo funcional (SPA) de **StockSense**, la plataforma SaaS de análisis predictivo de
inventario para PYMEs del **Grupo #6 — Proyecto Integrador II**.

El prototipo es totalmente navegable, responsivo y trabaja con **datos simulados en memoria**
(sin base de datos real), pero estructurados con **TypeScript estricto**. Su objetivo es demostrar
dos funcionalidades reales aplicando dos patrones de diseño documentados por el equipo.

## Stack tecnológico

| Capa | Tecnología |
|------|------------|
| Framework | Vue 3 (Composition API con `<script setup>`) |
| Lenguaje | TypeScript (tipado estricto) |
| UI / Componentes | PrimeVue 4 (tema Aura) |
| Estilos | Tailwind CSS 3 |
| Iconos | PrimeIcons |
| Gráficos | Chart.js (vía `primevue/chart`) |
| Ruteo | Vue Router 4 |
| Build | Vite 6 |

## Cómo ejecutar

```bash
npm install
npm run dev
```

Luego abre la URL que muestra Vite (por defecto `http://localhost:5173`).

Otros scripts:

```bash
npm run build     # Verificación de tipos (vue-tsc) + build de producción
npm run preview   # Sirve el build de producción
```

## Estructura del proyecto

```
src/
├── components/        # Componentes reutilizables (layout, sidebar, tarjetas)
│   ├── AppLayout.vue      # Sidebar + topbar + puente Observador→Toast
│   ├── AppSidebar.vue     # Navegación con resaltado de ruta activa
│   └── StatCard.vue       # Tarjeta de métrica del dashboard
├── views/             # Vistas mapeadas a rutas
│   ├── DashboardView.vue      # Métricas clave + gráficos
│   ├── VentasView.vue         # Módulo 1: Registro de Ventas (Observer)
│   └── PrediccionesView.vue   # Módulo 2: Predicciones (Strategy)
├── patterns/          # Implementación de los patrones de diseño
│   ├── observer.ts        # Sujeto/Observador genérico + evento de venta
│   └── strategies.ts      # Estrategias de predicción intercambiables
├── store/
│   └── useStore.ts        # Estado reactivo en memoria (singleton) + observadores
├── data/
│   └── mockData.ts        # Catálogo y ventas semilla
├── types/
│   └── index.ts           # Interfaces de dominio (Producto, Venta, Alerta, etc.)
├── utils/
│   └── format.ts          # Helpers de formato (moneda, número, hora)
└── router/
    └── index.ts           # Definición de rutas
```

## Funcionalidades y patrones de diseño

### Módulo 1 — Registro de Ventas · **Patrón Observador**

En `VentasView.vue` se registra una venta mediante un formulario. Al confirmar, el store crea la
transacción y notifica al sujeto global `ventaSubject` (`src/patterns/observer.ts`). Tres
**observadores** reaccionan de forma independiente y desacoplada:

1. **Inventario** — reduce el stock del producto vendido.
2. **Alertas** — si el stock queda en o por debajo del mínimo, genera una alerta que se muestra
   como **Toast instantáneo** de PrimeVue.
3. **Estadísticas** — acumula las unidades vendidas que alimentan el gráfico del Dashboard.

El módulo de ventas no conoce estas responsabilidades: solo emite el evento.

### Módulo 2 — Predicciones y Compras · **Patrón Estrategia**

En `PrediccionesView.vue` un `Dropdown` permite cambiar la **estrategia de predicción** en tiempo
de ejecución (`src/patterns/strategies.ts`):

- **Promedio Histórico Lineal** — modelo conservador basado en el promedio mensual.
- **Algoritmo Predictivo IA (Simulado)** — ajusta el histórico con tendencia y estacionalidad.

Al cambiar la estrategia, la columna **"Demanda Predicha"** y las **recomendaciones automáticas de
compra** (ej. *"Comprar 50 sacos de Harina de Trigo"*) se recalculan dinámicamente sin modificar la
vista, gracias a que esta depende de la abstracción `EstrategiaPrediccion`.

## Notas

- Todos los datos viven en memoria y se reinician al recargar la página.
- En PrimeVue 4 el componente *Dropdown* se denomina `Select`; es el equivalente directo.
- El proyecto es la base para conectar, en fases siguientes, la API real (ASP.NET Core) descrita en
  la documentación del proyecto.
