import apiClient from './api'
import type {
  ImportErrorDto,
  ImportProcessDetailDto,
  ImportProcessListItemDto,
  ImportProcessQueryDto,
  PagedResult,
} from '@/types'

export const importService = {
  /** Sube un archivo CSV de catálogo de productos */
  async importProducts(file: File): Promise<ImportProcessDetailDto> {
    const formData = new FormData()
    formData.append('archivo', file)
    const res = await apiClient.post<ImportProcessDetailDto>('/company/imports/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  /** Sube un archivo CSV de existencias de inventario iniciales */
  async importOpeningStock(file: File): Promise<ImportProcessDetailDto> {
    const formData = new FormData()
    formData.append('archivo', file)
    const res = await apiClient.post<ImportProcessDetailDto>('/company/imports/opening-stock', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  /** Sube un archivo CSV de ventas históricas para alimentar el modelo predictivo */
  async importHistoricalSales(file: File): Promise<ImportProcessDetailDto> {
    const formData = new FormData()
    formData.append('archivo', file)
    const res = await apiClient.post<ImportProcessDetailDto>('/company/imports/historical-sales', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  /** Obtiene la lista paginada de procesos de importación realizados */
  async getPaged(params?: ImportProcessQueryDto): Promise<PagedResult<ImportProcessListItemDto>> {
    const res = await apiClient.get<PagedResult<ImportProcessListItemDto>>('/company/imports', { params })
    return res.data
  },

  /** Obtiene el detalle de un proceso de importación */
  async getById(procesoId: string): Promise<ImportProcessDetailDto> {
    const res = await apiClient.get<ImportProcessDetailDto>(`/company/imports/${procesoId}`)
    return res.data
  },

  /** Obtiene la lista de errores encontrados en un proceso de importación CSV */
  async getErrors(procesoId: string): Promise<ImportErrorDto[]> {
    const res = await apiClient.get<ImportErrorDto[]>(`/company/imports/${procesoId}/errors`)
    return res.data
  },
}
