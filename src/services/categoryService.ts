import apiClient from './api'
import type {
  CatalogQueryDto,
  CategoryDto,
  ChangeCatalogStatusRequestDto,
  CreateCategoryRequestDto,
  PagedResult,
  UpdateCategoryRequestDto,
} from '@/types'

export const categoryService = {
  /** Obtiene el listado paginado de categorías de la empresa activa */
  async getPaged(params?: CatalogQueryDto): Promise<PagedResult<CategoryDto>> {
    const res = await apiClient.get<PagedResult<CategoryDto>>('/company/categories', { params })
    return res.data
  },

  /** Obtiene el detalle de una categoría por su ID */
  async getById(categoriaId: string): Promise<CategoryDto> {
    const res = await apiClient.get<CategoryDto>(`/company/categories/${categoriaId}`)
    return res.data
  },

  /** Crea una nueva categoría */
  async create(data: CreateCategoryRequestDto): Promise<CategoryDto> {
    const res = await apiClient.post<CategoryDto>('/company/categories', data)
    return res.data
  },

  /** Actualiza una categoría existente */
  async update(categoriaId: string, data: UpdateCategoryRequestDto): Promise<CategoryDto> {
    const res = await apiClient.put<CategoryDto>(`/company/categories/${categoriaId}`, data)
    return res.data
  },

  /** Cambia el estado (Activa / Inactiva) de una categoría */
  async changeStatus(categoriaId: string, data: ChangeCatalogStatusRequestDto): Promise<void> {
    await apiClient.patch(`/company/categories/${categoriaId}/status`, data)
  },
}
