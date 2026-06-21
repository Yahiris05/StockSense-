Universidad Iberoamericana

C1 Actividad – Aplicación de Patrones de Diseño

Materia:

TI3631-02-2026-3-PROYECTO INTEGRADOR II

Sección:

02

Miembros del grupo #6:

Yahiris Encarnación | 24-1045

Adan Reyes | 25-1551

Enmanuel Fabian | 25-1565

Docente:

Julissa Margarita Mateo Abad

Fecha de entrega:

14/06/2026

1. Introducción

Durante el desarrollo de software es común encontrar problemas que se repiten en

diferentes proyectos. A medida que una aplicación crece, se vuelve más difícil agregar

nuevas funcionalidades, mantener el código organizado y realizar cambios sin afectar

otras partes del sistema.

Los patrones de diseño surgen como soluciones reutilizables a estos problemas. Su

propósito es proporcionar estructuras y buenas prácticas que permitan desarrollar

aplicaciones más organizadas, mantenibles y escalables.

Para esta actividad analizamos diferentes patrones de diseño presentados en

Refactoring Guru y evaluamos cuáles podrían aplicarse de manera práctica a nuestro

proyecto StockSense.

StockSense es una plataforma web orientada a pequeños negocios que permitirá

gestionar productos, inventario y ventas, además de generar recomendaciones

inteligentes basadas en información histórica y análisis de demanda.

Luego del análisis realizado, seleccionamos los siguientes patrones:

•  Patrón Estrategia (Strategy Pattern)

•  Patrón Observador (Observer Pattern)

•  Patrón Cadena de Responsabilidad (Chain of Responsibility Pattern)

Consideramos que estos patrones se adaptan a necesidades reales del proyecto y

pueden aportar beneficios importantes a la arquitectura de la solución.

2. Patrón Estrategia (Strategy Pattern)

Problema que resuelve

El Patrón Estrategia permite utilizar diferentes formas de ejecutar una misma

funcionalidad sin modificar la lógica principal del sistema.

Cuando una aplicación necesita realizar una tarea de varias maneras distintas, es

común terminar utilizando múltiples condiciones que hacen el código más complejo y

difícil de mantener.

Aplicación en StockSense

Uno de los objetivos principales de StockSense es generar recomendaciones para

ayudar a los negocios a tomar mejores decisiones sobre compras e inventario.

Actualmente contemplamos utilizar una API de Inteligencia Artificial para realizar estas

predicciones, pero en el futuro podrían incorporarse otros métodos, como:

•  Análisis basado en promedios históricos de ventas.

•  Reglas de negocio configuradas por el usuario.

•  Nuevos proveedores de Inteligencia Artificial.

Cada uno de estos métodos representa una estrategia diferente para generar

recomendaciones.

Ventajas para el proyecto

•  Facilita incorporar nuevas formas de predicción.

•  Reduce la dependencia de una única tecnología.

•  Mejora la mantenibilidad del sistema.

•  Permite evolucionar el módulo inteligente sin afectar otras áreas de la aplicación.

3. Patrón Observador (Observer Pattern)

Problema que resuelve

El Patrón Observador permite que distintos componentes reaccionen automáticamente

cuando ocurre un evento dentro del sistema.

Sin este patrón, una sola operación puede terminar ejecutando múltiples

responsabilidades dentro de una misma clase, generando un código difícil de mantener

y ampliar.

Aplicación en StockSense

Identificamos que este patrón encaja especialmente bien en el proceso de registro de

ventas.

Cuando una venta es registrada, no solamente se almacena la información de la

transacción. También deben ejecutarse otras acciones relacionadas, como:

•  Actualizar el inventario.

•  Actualizar estadísticas de ventas.

•  Generar alertas de stock bajo.

•  Actualizar reportes.

•  Registrar información para futuras predicciones.

En lugar de centralizar toda esta lógica en el módulo de ventas, cada componente

podrá reaccionar de forma independiente cuando ocurra el evento de venta registrada.

Ventajas para el proyecto

•  Reduce el acoplamiento entre módulos.

•  Facilita agregar nuevas funcionalidades.

•  Permite automatizar procesos internos.

•  Mejora la organización general del sistema.

4. Patrón Cadena de Responsabilidad (Chain of Responsibility Pattern)

Problema que resuelve

Este patrón permite procesar una solicitud mediante una secuencia de validaciones o

pasos independientes.

Su objetivo es evitar grandes bloques de validaciones anidadas y permitir que cada

regla tenga una responsabilidad específica dentro del proceso.

Aplicación en StockSense

Consideramos que este patrón puede utilizarse principalmente en los procesos

relacionados con autenticación, autorización y validación de operaciones importantes.

Por ejemplo, antes de registrar una venta el sistema debe verificar:

•  Que el usuario esté autenticado.

•  Que el token de acceso sea válido.

•  Que el usuario tenga permisos suficientes.

•  Que los datos enviados sean correctos.

•  Que exista inventario disponible para la venta.

Cada una de estas verificaciones puede formar parte de una cadena de validaciones.

Si una validación falla, el proceso se detiene y no continúa con la siguiente etapa.

Ventajas para el proyecto

•  Facilita la organización de reglas de negocio.

•  Permite agregar nuevas validaciones fácilmente.

•  Mejora la legibilidad del código.

•  Contribuye a mantener la seguridad y consistencia del sistema.

5. Actualización de la Herramienta de Gestión

Como parte de esta actividad se actualizó el tablero de Jira agregando tareas

relacionadas con el análisis e implementación de los patrones seleccionados.

Entre las tareas registradas se encuentran:

•  Diseño del módulo de predicciones utilizando el Patrón Estrategia.

•

Implementación de eventos relacionados con el registro de ventas utilizando el

Patrón Observador.

•  Diseño de la cadena de validaciones para autenticación y autorización utilizando

el Patrón Cadena de Responsabilidad.

•  Documentación técnica de los patrones seleccionados.

•  Actualización de la arquitectura propuesta para el proyecto.

Estas tareas permiten relacionar directamente los patrones estudiados con

funcionalidades reales que formarán parte de StockSense.

6. Conclusión

Luego de analizar distintos patrones de diseño, concluimos que su utilización puede

aportar beneficios importantes al desarrollo de StockSense.

Los patrones seleccionados responden a necesidades concretas identificadas dentro

del proyecto, especialmente en áreas relacionadas con la generación de

recomendaciones inteligentes, la automatización de procesos y la validación segura de

operaciones.

Además de mejorar la organización del código, estos patrones permiten construir una

arquitectura más flexible y preparada para futuras ampliaciones.

Como equipo consideramos que la aplicación de estas prácticas contribuirá al

desarrollo de una solución más mantenible, escalable y alineada con buenas prácticas

de ingeniería de software.

Adjunto Imagenes de prueba actualizacion en las tareas de Jira, divididas en epicas, historias

y subtarreas.

