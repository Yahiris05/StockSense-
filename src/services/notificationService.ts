import apiClient from './api'
import type {
  NotificationDto,
  NotificationQueryDto,
  NotificationStateRequestDto,
  PagedResult,
  UnreadNotificationCountDto,
} from '@/types'

export const notificationService = {
  /** Obtiene las notificaciones paginadas del usuario en el contexto actual */
  async getPaged(params?: NotificationQueryDto): Promise<PagedResult<NotificationDto>> {
    const res = await apiClient.get<PagedResult<NotificationDto>>('/company/notifications', { params })
    return res.data
  },

  /** Obtiene la cantidad de notificaciones no leídas */
  async getUnreadCount(): Promise<UnreadNotificationCountDto> {
    const res = await apiClient.get<UnreadNotificationCountDto>('/company/notifications/unread-count')
    return res.data
  },

  /** Marca una notificación como leída */
  async markAsRead(notificacionId: string, data: NotificationStateRequestDto): Promise<void> {
    await apiClient.patch(`/company/notifications/${notificacionId}/read`, data)
  },

  /** Archiva una notificación */
  async archive(notificacionId: string, data: NotificationStateRequestDto): Promise<void> {
    await apiClient.patch(`/company/notifications/${notificacionId}/archive`, data)
  },

  /** Marca todas las notificaciones pendientes como leídas */
  async markAllAsRead(): Promise<void> {
    await apiClient.post('/company/notifications/mark-all-read')
  },
}
