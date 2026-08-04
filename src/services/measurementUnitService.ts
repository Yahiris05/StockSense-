import apiClient from './api'
import type {
  CatalogQueryDto,
  ChangeCatalogStatusRequestDto,
  CreateMeasurementUnitRequestDto,
  MeasurementUnitDto,
  PagedResult,
  UpdateMeasurementUnitRequestDto,
} from '@/types'

export const measurementUnitService = {
  /** Obtiene el listado paginado de unidades de medida */
  async getPaged(params?: CatalogQueryDto): Promise<PagedResult<MeasurementUnitDto>> {
    const res = await apiClient.get<PagedResult<MeasurementUnitDto>>('/company/measurement-units', { params })
    return res.data
  },

  /** Obtiene el detalle de una unidad de medida por su ID */
  async getById(unidadId: string): Promise<MeasurementUnitDto> {
    const res = await apiClient.get<MeasurementUnitDto>(`/company/measurement-units/${unidadId}`)
    return res.data
  },

  /** Crea una nueva unidad de medida */
  async create(data: CreateMeasurementUnitRequestDto): Promise<MeasurementUnitDto> {
    const res = await apiClient.post<MeasurementUnitDto>('/company/measurement-units', data)
    return res.data
  },

  /** Actualiza una unidad de medida existente */
  async update(unidadId: string, data: UpdateMeasurementUnitRequestDto): Promise<MeasurementUnitDto> {
    const res = await apiClient.put<MeasurementUnitDto>(`/company/measurement-units/${unidadId}`, data)
    return res.data
  },

  /** Cambia el estado (Activa / Inactiva) de una unidad de medida */
  async changeStatus(unidadId: string, data: ChangeCatalogStatusRequestDto): Promise<void> {
    await apiClient.patch(`/company/measurement-units/${unidadId}/status`, data)
  },
}
