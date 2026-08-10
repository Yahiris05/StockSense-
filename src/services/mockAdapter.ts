import type { AxiosRequestConfig, AxiosResponse } from 'axios'
import { dbMock } from '@/data/mockDataExtended'

export async function mockAdapter(config: AxiosRequestConfig): Promise<AxiosResponse> {
  const method = config.method?.toLowerCase() || 'get'
  let url = config.url || ''

  // Limpiar el path para quitar baseURL y query params
  if (config.baseURL && url.startsWith(config.baseURL)) {
    url = url.slice(config.baseURL.length)
  }
  
  const queryIndex = url.indexOf('?')
  let path = queryIndex !== -1 ? url.slice(0, queryIndex) : url
  if (!path.startsWith('/')) {
    path = '/' + path
  }

  // Parsear query params
  const queryParams: Record<string, string> = {}
  if (queryIndex !== -1) {
    const search = url.slice(queryIndex + 1)
    const pairs = search.split('&')
    for (const pair of pairs) {
      const [key, val] = pair.split('=')
      if (key) {
        queryParams[decodeURIComponent(key)] = decodeURIComponent(val || '')
      }
    }
  }
  // Agregar también los params de Axios
  if (config.params) {
    for (const [key, val] of Object.entries(config.params)) {
      if (val !== undefined && val !== null) {
        queryParams[key] = String(val)
      }
    }
  }

  // Parsear body data
  let body: any = {}
  if (config.data) {
    try {
      body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data
    } catch {
      body = config.data
    }
  }

  console.log(`[MOCK API] ${method.toUpperCase()} ${path}`, { queryParams, body })

  // Rutas de respuesta simulada
  let responseData: any = null
  let responseStatus = 200
  let responseStatusText = 'OK'

  // --- AUTENTICACIÓN ---
  if (path === '/auth/login' && method === 'post') {
    responseData = {
      usuario: {
        id: 'usr_admin',
        nombreUsuario: body.identificador || 'admin',
        nombre: 'Admin',
        apellido: 'StockSense',
        correo: 'admin@stocksense.com',
        debeCambiarPassword: false,
        mfaHabilitado: false,
      },
      requiereSeleccionContexto: true,
      tokenSeleccionContexto: 'token_seleccion_simulado_123',
      tokenSeleccionExpiraUtc: new Date(Date.now() + 3600000).toISOString(),
      contextosDisponibles: {
        accesoPlataforma: true,
        empresas: [
          {
            empresaId: 'emp_1',
            nombreComercial: 'Mi Colmado Local',
            esPropietario: true,
            roles: ['Administrador'],
          },
        ],
      },
    }
  } else if (path === '/auth/seleccionar-contexto' && method === 'post') {
    responseData = {
      sesion: {
        accessToken: 'jwt_token_simulado_abc123',
        accessTokenExpiraUtc: new Date(Date.now() + 86400000).toISOString(),
        refreshToken: 'refresh_token_simulado_xyz789',
        refreshTokenExpiraUtc: new Date(Date.now() + 86400000 * 7).toISOString(),
        contexto: body.contexto === 'plataforma' ? 'Plataforma' : 'Empresa',
        empresaId: body.empresaId || 'emp_1',
        roles: ['Administrador'],
        permisos: ['*'],
      },
    }
  } else if (path === '/auth/me' && method === 'get') {
    responseData = {
      usuarioId: 'usr_admin',
      nombreUsuario: 'admin',
      nombreCompleto: 'Admin StockSense',
      correo: 'admin@stocksense.com',
      contexto: 'Empresa',
      empresaId: 'emp_1',
      roles: ['Administrador'],
      permisos: ['*'],
      debeCambiarPassword: false,
    }
  } else if (path === '/auth/logout' && method === 'post') {
    responseData = { message: 'Sesión cerrada exitosamente.' }
  }

  // --- CATÁLOGOS ---
  // Categorías
  else if (path === '/company/categories' && method === 'get') {
    const list = dbMock.getCategorias()
    responseData = {
      items: list,
      page: 1,
      pageSize: 100,
      totalItems: list.length,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false,
    }
  }
  // Unidades de medida
  else if (path === '/company/measurement-units' && method === 'get') {
    const list = dbMock.getUnidades()
    responseData = {
      items: list,
      page: 1,
      pageSize: 100,
      totalItems: list.length,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false,
    }
  }
  // Almacenes
  else if (path === '/company/warehouses' && method === 'get') {
    const list = dbMock.getAlmacenes()
    responseData = {
      items: list,
      page: 1,
      pageSize: 100,
      totalItems: list.length,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false,
    }
  }
  // Proveedores
  else if (path === '/company/suppliers' && method === 'get') {
    const list = dbMock.getProveedores()
    responseData = {
      items: list,
      page: 1,
      pageSize: 100,
      totalItems: list.length,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false,
    }
  }

  // --- PRODUCTOS CRUD ---
  else if (path === '/company/products' && method === 'get') {
    const search = (queryParams.searchTerm || '').toLowerCase()
    const catId = queryParams.categoriaProductoId
    let list = dbMock.getProductos()

    if (search) {
      list = list.filter((p) => p.nombre.toLowerCase().includes(search) || p.codigo.toLowerCase().includes(search))
    }
    if (catId) {
      list = list.filter((p) => p.categoriaProductoId === catId)
    }

    const page = parseInt(queryParams.page || '1', 10)
    const limit = parseInt(queryParams.limit || queryParams.pageSize || '10', 10)
    const start = (page - 1) * limit
    const pagedItems = list.slice(start, start + limit)

    responseData = {
      items: pagedItems,
      page,
      pageSize: limit,
      totalItems: list.length,
      totalPages: Math.ceil(list.length / limit),
      hasPreviousPage: page > 1,
      hasNextPage: start + limit < list.length,
    }
  } else if (path === '/company/products' && method === 'post') {
    const list = dbMock.getProductos()
    const cats = dbMock.getCategorias()
    const unds = dbMock.getUnidades()

    const cat = cats.find((c) => c.id === body.categoriaProductoId)
    const und = unds.find((u) => u.id === body.unidadMedidaId)

    const newProd = {
      id: 'prod_' + (list.length + 1),
      codigo: body.codigo || `PRD${String(list.length + 1).padStart(3, '0')}`,
      codigoBarras: body.codigoBarras || '',
      nombre: body.nombre,
      descripcion: body.descripcion || '',
      categoriaProductoId: body.categoriaProductoId,
      categoriaNombre: cat ? cat.nombre : 'Alimentos',
      unidadMedidaId: body.unidadMedidaId,
      unidadNombre: und ? und.nombre : 'Unidades',
      unidadSimbolo: und ? und.simbolo : 'und',
      costo: body.costo || 0,
      precioVenta: body.precioVenta || 0,
      stockMinimo: body.stockMinimo || 0,
      stockMaximo: body.stockMaximo || 0,
      puntoReorden: body.puntoReorden || 0,
      activo: true,
      rowVersion: 'v1',
    }

    list.push(newProd)
    dbMock.saveProductos(list)

    // Crear stock inicial para el almacén principal
    const warehouses = dbMock.getAlmacenes()
    const mainWh = warehouses.find((w) => w.esPrincipal) || warehouses[0]
    if (mainWh) {
      const stockList = dbMock.getStock()
      stockList.push({
        id: 'stock_' + (stockList.length + 1),
        productoId: newProd.id,
        productoCodigo: newProd.codigo,
        productoNombre: newProd.nombre,
        productoActivo: true,
        almacenId: mainWh.id,
        almacenCodigo: mainWh.codigo,
        almacenNombre: mainWh.nombre,
        almacenActivo: true,
        cantidad: 0,
        cantidadReservada: 0,
        cantidadDisponible: 0,
        costoPromedio: newProd.costo,
        valorInventario: 0,
        stockMinimo: newProd.stockMinimo,
        bajoMinimo: newProd.stockMinimo > 0,
        fechaUltimoMovimientoUtc: new Date().toISOString(),
        rowVersion: 'v1',
      })
      dbMock.saveStock(stockList)
    }

    responseData = newProd
    responseStatus = 201
  } else if (path.startsWith('/company/products/') && method === 'put') {
    const prodId = path.split('/').pop()
    const list = dbMock.getProductos()
    const index = list.findIndex((p) => p.id === prodId)

    if (index !== -1) {
      const cats = dbMock.getCategorias()
      const unds = dbMock.getUnidades()
      const cat = cats.find((c) => c.id === body.categoriaProductoId)
      const und = unds.find((u) => u.id === body.unidadMedidaId)

      list[index] = {
        ...list[index],
        nombre: body.nombre,
        codigoBarras: body.codigoBarras,
        categoriaProductoId: body.categoriaProductoId,
        categoriaNombre: cat ? cat.nombre : list[index].categoriaNombre,
        unidadMedidaId: body.unidadMedidaId,
        unidadNombre: und ? und.nombre : list[index].unidadNombre,
        unidadSimbolo: und ? und.simbolo : list[index].unidadSimbolo,
        costo: body.costo,
        precioVenta: body.precioVenta,
        stockMinimo: body.stockMinimo,
        stockMaximo: body.stockMaximo,
        puntoReorden: body.puntoReorden,
        rowVersion: String(parseInt(list[index].rowVersion || '1', 10) + 1),
      }
      dbMock.saveProductos(list)
      responseData = list[index]
    } else {
      responseStatus = 404
      responseStatusText = 'Not Found'
    }
  } else if (path.startsWith('/company/products/') && path.endsWith('/status') && method === 'patch') {
    const parts = path.split('/')
    const prodId = parts[parts.length - 2]
    const list = dbMock.getProductos()
    const index = list.findIndex((p) => p.id === prodId)

    if (index !== -1) {
      list[index].activo = body.activo
      dbMock.saveProductos(list)
      responseData = { message: 'Estado actualizado correctamente.' }
    } else {
      responseStatus = 404
    }
  } else if (path.startsWith('/company/products/') && method === 'get') {
    const prodId = path.split('/').pop()
    const list = dbMock.getProductos()
    const prod = list.find((p) => p.id === prodId)
    if (prod) {
      responseData = {
        ...prod,
        descripcion: 'Descripción simulada para ' + prod.nombre,
        categoriaCodigo: 'CAT',
        unidadCodigo: 'UND',
        fechaCreacionUtc: new Date().toISOString(),
      }
    } else {
      responseStatus = 404
    }
  }

  // --- INVENTARIO ---
  else if (path === '/company/inventory/stock' && method === 'get') {
    const search = (queryParams.search || '').toLowerCase()
    const bajoMin = queryParams.bajoMinimo === 'true'
    let list = dbMock.getStock()

    if (search) {
      list = list.filter((s) => s.productoNombre.toLowerCase().includes(search) || s.productoCodigo.toLowerCase().includes(search))
    }
    if (bajoMin) {
      list = list.filter((s) => s.cantidad <= s.stockMinimo)
    }

    const page = parseInt(queryParams.page || '1', 10)
    const limit = parseInt(queryParams.pageSize || '10', 10)
    const start = (page - 1) * limit
    const pagedItems = list.slice(start, start + limit)

    responseData = {
      items: pagedItems,
      page,
      pageSize: limit,
      totalItems: list.length,
      totalPages: Math.ceil(list.length / limit),
      hasPreviousPage: page > 1,
      hasNextPage: start + limit < list.length,
    }
  } else if (path.startsWith('/company/inventory/stock/') && method === 'get') {
    const parts = path.split('/')
    const prodId = parts[parts.length - 1]
    const list = dbMock.getStock()
    const stockItems = list.filter((s) => s.productoId === prodId)
    responseData = stockItems
  }

  // --- DASHBOARD ---
  else if (path === '/dashboard/summary' && method === 'get') {
    const stock = dbMock.getStock()
    const lowStockCount = stock.filter((s) => s.cantidad <= s.stockMinimo).length

    responseData = {
      totalVentas: 153200,
      totalCompras: 94800,
      cantidadProductos: dbMock.getProductos().length,
      cantidadAlertasActivas: lowStockCount,
    }
  } else if (path === '/dashboard/sales-metrics' && method === 'get') {
    responseData = {
      totalFacturado: 153200,
      cantidadVentas: 52,
      serie: [
        { periodoUtc: 'Lun 03', valor: 18500 },
        { periodoUtc: 'Mar 04', valor: 22000 },
        { periodoUtc: 'Mie 05', valor: 14300 },
        { periodoUtc: 'Jue 06', valor: 29000 },
        { periodoUtc: 'Vie 07', valor: 25400 },
        { periodoUtc: 'Sab 08', valor: 31000 },
        { periodoUtc: 'Dom 09', valor: 13000 },
      ],
    }
  } else if (path === '/dashboard/inventory-metrics' && method === 'get') {
    const stock = dbMock.getStock()
    const totalVal = stock.reduce((sum, s) => sum + s.valorInventario, 0)
    const lowStock = stock.filter((s) => s.cantidad <= s.stockMinimo).length
    const emptyStock = stock.filter((s) => s.cantidad === 0).length

    responseData = {
      valorTotalInventario: totalVal,
      productosStockBajo: lowStock,
      productosAgotados: emptyStock,
    }
  } else if (path === '/dashboard/purchases-metrics' && method === 'get') {
    responseData = {
      totalGastado: 94800,
      cantidadCompras: 14,
      serie: [
        { periodoUtc: 'Lun 03', valor: 25000 },
        { periodoUtc: 'Mar 04', valor: 15000 },
        { periodoUtc: 'Mie 05', valor: 20000 },
        { periodoUtc: 'Jue 06', valor: 10000 },
        { periodoUtc: 'Vie 07', valor: 12000 },
        { periodoUtc: 'Sab 08', valor: 8000 },
        { periodoUtc: 'Dom 09', valor: 4800 },
      ],
    }
  } else if (path === '/dashboard/forecast-metrics' && method === 'get') {
    responseData = {
      accuracyScore: 89.4,
      predictedStockouts: 3,
      recommendedPurchasesCount: 4,
    }
  }

  // --- ASISTENTE DE IA GENERATIVA ---
  else if (path === '/company/ai-assistant' && method === 'post') {
    const userPrompt = (body.prompt || '').toLowerCase()
    let responseText =
      'Hola, soy el asistente predictivo inteligente de StockSense. ¿En qué puedo ayudarte hoy?'

    if (userPrompt.includes('hola') || userPrompt.includes('saludos')) {
      responseText =
        '¡Hola! Soy tu asistente inteligente de StockSense. Puedo darte resúmenes de inventario, productos bajo mínimos de stock, sugerencias de compras o predicciones de demanda.'
    } else if (userPrompt.includes('stock') || userPrompt.includes('inventario') || userPrompt.includes('bajo')) {
      const stock = dbMock.getStock()
      const low = stock.filter((s) => s.cantidad <= s.stockMinimo)
      if (low.length > 0) {
        responseText = `Actualmente hay ${low.length} productos con stock bajo o agotado:\n` +
          low.map((s) => `- **${s.productoNombre}**: ${s.cantidad} ${s.almacenNombre === 'Almacén Central' ? '' : 'en ' + s.almacenNombre} (Min: ${s.stockMinimo})`).join('\n') +
          '\n\nTe sugiero generar órdenes de compra para reabastecerlos a la brevedad.'
      } else {
        responseText = '¡Buenas noticias! Todos tus productos se encuentran por encima de los límites mínimos de stock establecidos.'
      }
    } else if (userPrompt.includes('compra') || userPrompt.includes('proveedor') || userPrompt.includes('sugerencia')) {
      responseText = 'He analizado la demanda semanal. Sugiero realizar los siguientes pedidos:\n- **Arroz Selecto** (Mercasid S.A.): Comprar 30 Sacos.\n- **Leche Entera** (Distribuidora Corripio): Comprar 15 Cajas.\n\nEsto prevendría quiebres de stock en los próximos 14 días.'
    } else if (userPrompt.includes('predic') || userPrompt.includes('demanda') || userPrompt.includes('ventas')) {
      responseText = 'El modelo predictivo estima un incremento del **12%** en las ventas de la categoría **Bebidas** para el próximo fin de semana debido a factores estacionales. Recomiendo asegurar el stock de refrescos y jugos.'
    }

    responseData = {
      response: responseText,
      confidence: 0.95,
      timestamp: new Date().toISOString(),
    }
  }

  // Ruta fallback por defecto para otras llamadas REST
  else {
    console.warn(`[MOCK API] Ruta no simulada de forma explícita: ${method.toUpperCase()} ${path}. Retornando vacío.`);
    responseData = { items: [], totalItems: 0 }
  }

  // Devolver formato de AxiosResponse
  return {
    data: responseData,
    status: responseStatus,
    statusText: responseStatusText,
    headers: {},
    config: config as any,
  }
}
