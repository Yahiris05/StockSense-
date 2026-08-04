import apiClient from './api'
import type {
  CreateInventoryAdjustmentRequestDto,
  InventoryMovementDto,
  InventoryMovementQueryDto,
  InventoryStockDto,
  InventoryStockQueryDto,
  PagedResult,
} from '@/types'

export const inventoryService = {
  /** Obtiene las existencias físicas de inventario paginadas por producto y almacén */
  async getStockPaged(params?: InventoryStockQueryDto): Promise<PagedResult<InventoryStockDto>> {
    const res = await apiClient.get<PagedResult<InventoryStockDto>>('/company/inventory/stock', { params })
    return res.data
  },

  /** Obtiene el stock consolidado de un producto en todos los almacenes */
  async getProductStock(productoId: string): Promise<InventoryStockDto[]> {
    const res = await apiClient.get<InventoryStockDto[]>(`/company/inventory/stock/${productoId}`)
    return res.data
  },

  /** Obtiene la existencia específica de un producto en un almacén */
  async getWarehouseStock(productoId: string, almacenId: string): Promise<InventoryStockDto> {
    const res = await apiClient.get<InventoryStockDto>(`/company/inventory/stock/${productoId}/warehouses/${almacenId}`)
    return res.data
  },

  /** Obtiene el historial de movimientos de inventario paginado */
  async getMovementsPaged(params?: InventoryMovementQueryDto): Promise<PagedResult<InventoryMovementDto>> {
    const res = await apiClient.get<PagedResult<InventoryMovementDto>>('/company/inventory/movements', { params })
    return res.data
  },

  /** Obtiene el detalle de un movimiento de inventario por ID */
  async getMovementById(movimientoId: string): Promise<InventoryMovementDto> {
    const res = await apiClient.get<InventoryMovementDto>(`/company/inventory/movements/${movimientoId}`)
    return res.data
  },

  /** Registra un ajuste de inventario (Entrada/Salida manual) */
  async createAdjustment(data: CreateInventoryAdjustmentRequestDto): Promise<InventoryMovementDto> {
    const res = await apiClient.post<InventoryMovementDto>('/company/inventory/adjustments', data)
    return res.data
  },
}
