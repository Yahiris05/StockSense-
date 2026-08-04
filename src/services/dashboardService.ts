import apiClient from './api'
import type {
  DashboardFilterDto,
  DashboardForecastDto,
  DashboardInventoryDto,
  DashboardPurchasesDto,
  DashboardSalesDto,
  DashboardSummaryDto,
} from '@/types'

export const dashboardService = {
  /** Obtiene el resumen general de KPIs del dashboard */
  async getSummary(params?: DashboardFilterDto): Promise<DashboardSummaryDto> {
    const res = await apiClient.get<DashboardSummaryDto>('/company/dashboard/summary', { params })
    return res.data
  },

  /** Obtiene métricas y series de ventas para el gráfico */
  async getSalesMetrics(params?: DashboardFilterDto): Promise<DashboardSalesDto> {
    const res = await apiClient.get<DashboardSalesDto>('/company/dashboard/sales', { params })
    return res.data
  },

  /** Obtiene métricas de inventario y rotación */
  async getInventoryMetrics(params?: DashboardFilterDto): Promise<DashboardInventoryDto> {
    const res = await apiClient.get<DashboardInventoryDto>('/company/dashboard/inventory', { params })
    return res.data
  },

  /** Obtiene métricas de compras y gasto por proveedor */
  async getPurchasesMetrics(params?: DashboardFilterDto): Promise<DashboardPurchasesDto> {
    const res = await apiClient.get<DashboardPurchasesDto>('/company/dashboard/purchases', { params })
    return res.data
  },

  /** Obtiene métricas del modelo predictivo */
  async getForecastMetrics(params?: DashboardFilterDto): Promise<DashboardForecastDto> {
    const res = await apiClient.get<DashboardForecastDto>('/company/dashboard/forecast', { params })
    return res.data
  },
}
