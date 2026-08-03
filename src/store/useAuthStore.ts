import { computed, ref } from 'vue'
import { authService } from '@/services/authService'
import type {
  ContextoAccesoDisponibleDto,
  CurrentUserDto,
  LoginRequestDto,
} from '@/types'

// Estado reactivo singleton para Autenticación y Contexto
const user = ref<CurrentUserDto | null>(null)
const accessToken = ref<string | null>(localStorage.getItem('stocksense_access_token'))
const refreshToken = ref<string | null>(localStorage.getItem('stocksense_refresh_token'))
const tokenSeleccionContexto = ref<string | null>(null)
const contextosDisponibles = ref<ContextoAccesoDisponibleDto | null>(null)
const cargando = ref<boolean>(false)
const errorAuth = ref<string | null>(null)
const inicializado = ref<boolean>(false)

if (typeof window !== 'undefined') {
  window.addEventListener('stocksense_logout', () => {
    limpiarEstadoLocal()
    window.location.href = '/login'
  })
}

function limpiarEstadoLocal() {
  user.value = null
  accessToken.value = null
  refreshToken.value = null
  tokenSeleccionContexto.value = null
  contextosDisponibles.value = null
  localStorage.removeItem('stocksense_access_token')
  localStorage.removeItem('stocksense_refresh_token')
  localStorage.removeItem('stocksense_user')
  localStorage.removeItem('stocksense_force_password_change')
}

function guardarTokens(access?: string | null, refresh?: string | null) {
  if (access) {
    accessToken.value = access
    localStorage.setItem('stocksense_access_token', access)
  }
  if (refresh) {
    refreshToken.value = refresh
    localStorage.setItem('stocksense_refresh_token', refresh)
  }
}

function aplicarBanderaCambioPasswordObligatorio(perfil: CurrentUserDto): CurrentUserDto {
  const esRequerido = localStorage.getItem('stocksense_force_password_change') === 'true'
  return {
    ...perfil,
    debeCambiarPassword: esRequerido || perfil.debeCambiarPassword || false,
  }
}

export function useAuthStore() {
  const estaAutenticado = computed(() => !!accessToken.value && !!user.value)
  const esModoPlataforma = computed(() => user.value?.contexto?.toLowerCase() === 'plataforma')
  const empresaIdActiva = computed(() => user.value?.empresaId)

  async function initAuth(): Promise<void> {
    if (inicializado.value) return
    const token = localStorage.getItem('stocksense_access_token')
    if (token) {
      try {
        cargando.value = true
        const datosUsuario = await authService.getMe()
        user.value = aplicarBanderaCambioPasswordObligatorio(datosUsuario)
        localStorage.setItem('stocksense_user', JSON.stringify(user.value))
      } catch (err) {
        limpiarEstadoLocal()
      } finally {
        cargando.value = false
      }
    }
    inicializado.value = true
  }

  async function login(credenciales: LoginRequestDto) {
    cargando.value = true
    errorAuth.value = null
    try {
      const res = await authService.login(credenciales)

      if (res.usuario?.debeCambiarPassword) {
        localStorage.setItem('stocksense_force_password_change', 'true')
      } else {
        localStorage.removeItem('stocksense_force_password_change')
      }

      if (res.requiereSeleccionContexto && res.tokenSeleccionContexto) {
        tokenSeleccionContexto.value = res.tokenSeleccionContexto
        contextosDisponibles.value = res.contextosDisponibles || null
        return {
          requiereContexto: true,
          tokenSeleccion: res.tokenSeleccionContexto,
          contextos: res.contextosDisponibles,
          debeCambiarPassword: res.usuario?.debeCambiarPassword || false,
        }
      }

      if (res.sesion) {
        guardarTokens(res.sesion.accessToken, res.sesion.refreshToken)
      }

      const perfil = await authService.getMe()
      user.value = aplicarBanderaCambioPasswordObligatorio(perfil)
      localStorage.setItem('stocksense_user', JSON.stringify(user.value))

      return {
        requiereContexto: false,
        debeCambiarPassword: res.usuario?.debeCambiarPassword || false,
      }
    } catch (err: any) {
      const mensaje =
        err.response?.data?.detail ||
        err.response?.data?.title ||
        err.response?.data?.message ||
        'Credenciales inválidas o error de conexión.'
      errorAuth.value = mensaje
      throw new Error(mensaje)
    } finally {
      cargando.value = false
    }
  }

  async function seleccionarContexto(req: { contexto: string; empresaId?: string | null }) {
    if (!tokenSeleccionContexto.value) {
      throw new Error('No hay token de selección de contexto activo.')
    }
    cargando.value = true
    errorAuth.value = null
    try {
      const sesion = await authService.seleccionarContexto({
        tokenSeleccionContexto: tokenSeleccionContexto.value,
        contexto: req.contexto,
        empresaId: req.empresaId,
      })

      guardarTokens(sesion.accessToken, sesion.refreshToken)
      const perfil = await authService.getMe()
      user.value = aplicarBanderaCambioPasswordObligatorio(perfil)
      localStorage.setItem('stocksense_user', JSON.stringify(user.value))
      tokenSeleccionContexto.value = null
      contextosDisponibles.value = null
    } catch (err: any) {
      const mensaje =
        err.response?.data?.detail || err.response?.data?.message || 'Error seleccionando contexto.'
      errorAuth.value = mensaje
      throw new Error(mensaje)
    } finally {
      cargando.value = false
    }
  }

  function marcarPasswordCambiada() {
    localStorage.removeItem('stocksense_force_password_change')
    if (user.value) {
      user.value = {
        ...user.value,
        debeCambiarPassword: false,
      }
      localStorage.setItem('stocksense_user', JSON.stringify(user.value))
    }
  }

  async function logout(): Promise<void> {
    cargando.value = true
    try {
      if (refreshToken.value) {
        await authService.logout(refreshToken.value)
      }
    } catch (e) {
      // Ignorar errores al revocar en backend
    } finally {
      limpiarEstadoLocal()
      cargando.value = false
      if (typeof window !== 'undefined') {
        window.location.href = '/login'
      }
    }
  }

  async function recargarPerfil(): Promise<void> {
    try {
      const datos = await authService.getMe()
      user.value = aplicarBanderaCambioPasswordObligatorio(datos)
      localStorage.setItem('stocksense_user', JSON.stringify(user.value))
    } catch (e) {
      // Silencioso
    }
  }

  return {
    user,
    accessToken,
    refreshToken,
    tokenSeleccionContexto,
    contextosDisponibles,
    cargando,
    errorAuth,
    inicializado,
    estaAutenticado,
    esModoPlataforma,
    empresaIdActiva,
    initAuth,
    login,
    seleccionarContexto,
    marcarPasswordCambiada,
    logout,
    recargarPerfil,
  }
}
