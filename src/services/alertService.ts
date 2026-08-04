import apiClient from './api'
import type {
  AlertDto,
  AlertGenerationResultDto,
  AlertQueryDto,
  ChangeAlertStatusRequestDto,
  PagedResult,
} from '@/types'

export const alertService = {
  /** Obtiene las alertas paginadas de la empresa */
  async getPaged(params?: AlertQueryDto): Promise<PagedResult<AlertDto>> {
    const res = await apiClient.get<PagedResult<AlertDto>>('/company/alerts', { params })
    return res.data
  },

  /** Obtiene el detalle de una alerta por ID */
  async getById(alertaId: string): Promise<AlertDto> {
    const res = await apiClient.get<AlertDto>(`/company/alerts/${alertaId}`)
    return res.data
  },

  /** Cambia el estado de una alerta (Leída, Resuelta, Ignorada) */
  async changeStatus(alertaId: string, data: ChangeAlertStatusRequestDto): Promise<void> {
    await apiClient.patch(`/company/alerts/${alertaId}/status`, data)
  },

  /** Ejecuta manualmente el motor de generación de alertas */
  async generate(): Promise<AlertGenerationResultDto> {
    const res = await apiClient.post<AlertGenerationResultDto>('/company/alerts/generate')
    return res.data
  },
}
