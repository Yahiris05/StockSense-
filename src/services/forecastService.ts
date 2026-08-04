import apiClient from './api'
import type {
  ChangeRecommendationStatusRequestDto,
  ConvertRecommendationToPurchaseRequestDto,
  ConvertedPurchaseDto,
  CreateForecastRunRequestDto,
  DemandForecastDto,
  ForecastQueryDto,
  ForecastRunDto,
  PagedResult,
  PurchaseRecommendationDto,
  RecommendationQueryDto,
} from '@/types'

export const forecastService = {
  /** Inicia una nueva ejecución del modelo predictivo */
  async createRun(data: CreateForecastRunRequestDto): Promise<ForecastRunDto> {
    const res = await apiClient.post<ForecastRunDto>('/company/forecast/runs', data)
    return res.data
  },

  /** Obtiene las ejecuciones históricas del modelo predictivo */
  async getRuns(params?: ForecastQueryDto): Promise<PagedResult<ForecastRunDto>> {
    const res = await apiClient.get<PagedResult<ForecastRunDto>>('/company/forecast/runs', { params })
    return res.data
  },

  /** Obtiene el detalle de una ejecución de predicción */
  async getRunById(ejecucionId: string): Promise<ForecastRunDto> {
    const res = await apiClient.get<ForecastRunDto>(`/company/forecast/runs/${ejecucionId}`)
    return res.data
  },

  /** Obtiene los resultados de predicción de demanda por producto */
  async getProductForecasts(params?: ForecastQueryDto): Promise<PagedResult<DemandForecastDto>> {
    const res = await apiClient.get<PagedResult<DemandForecastDto>>('/company/forecast/products', { params })
    return res.data
  },

  /** Obtiene la predicción de demanda específica de un producto */
  async getProductForecast(productoId: string): Promise<DemandForecastDto> {
    const res = await apiClient.get<DemandForecastDto>(`/company/forecast/products/${productoId}`)
    return res.data
  },

  /** Obtiene el historial de ventas usado para la predicción */
  async getProductForecastHistory(productoId: string): Promise<any[]> {
    const res = await apiClient.get<any[]>(`/company/forecast/history/${productoId}`)
    return res.data
  },

  // RECOMENDACIONES DE COMPRA (`api/company/forecast/recommendations`)
  async getRecommendations(params?: RecommendationQueryDto): Promise<PagedResult<PurchaseRecommendationDto>> {
    const res = await apiClient.get<PagedResult<PurchaseRecommendationDto>>('/company/forecast/recommendations', { params })
    return res.data
  },

  async getRecommendationById(recomendacionId: string): Promise<PurchaseRecommendationDto> {
    const res = await apiClient.get<PurchaseRecommendationDto>(`/company/forecast/recommendations/${recomendacionId}`)
    return res.data
  },

  async changeRecommendationStatus(recomendacionId: string, data: ChangeRecommendationStatusRequestDto): Promise<void> {
    await apiClient.patch(`/company/forecast/recommendations/${recomendacionId}/status`, data)
  },

  async convertToPurchase(recomendacionId: string, data: ConvertRecommendationToPurchaseRequestDto): Promise<ConvertedPurchaseDto> {
    const res = await apiClient.post<ConvertedPurchaseDto>(`/company/forecast/recommendations/${recomendacionId}/convert-to-purchase`, data)
    return res.data
  },
}
