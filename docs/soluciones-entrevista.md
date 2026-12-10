# Soluciones derivadas de la entrevista en terreno

La entrevista identificó dificultades operativas y oportunidades en una clínica veterinaria chilena. Los procesos de este documento son **hipótesis de solución**, pendientes de validar con la clínica y sus usuarios. Los nombres Deprovet, Corso y Jacolen proceden de la entrevista. Su identificación comercial y la posibilidad de integrarlos quedan por verificar. Los precios, contactos y registros de la demostración son ficticios.

## 1. Inventario inteligente

- **Hallazgo.** El personal realiza verificaciones físicas cuando desconfía de las existencias del sistema.
- **Necesidad.** Consultar saldos confiables y explicar las diferencias.
- **Causas por validar.** Salidas sin registrar, desfases en recepciones, errores de conteo y falta de responsables definidos.
- **Propuesta.** Inventario central con registro de entradas, consumo, salidas, ajustes, devoluciones, pérdidas, vencimientos y traslados. Las diferencias se justifican antes de la conciliación. Una atención puede registrar materiales utilizados.
- **Usuarios.** Administración, veterinarios y personal de bodega.
- **Beneficio esperado.** Menos verificaciones manuales y mayor trazabilidad.
- **Indicadores.** Diferencias por SKU, porcentaje de conteos conciliados, tiempo de ajuste y porcentaje de consumos registrados.
- **Integraciones pendientes.** Lectores de códigos, registros clínicos y criterios de ubicación.
- **Límite.** El escaneo y los datos físicos se simulan en memoria.

```mermaid
flowchart LR
  A[Detectar diferencia] --> B[Seleccionar productos y contar]
  B --> C[Revisar discrepancias]
  C --> D[Justificar y confirmar]
  D --> E[Actualizar stock e historial]
  F[Recepción o consumo] --> E
```

## 2. Actualización de precios

- **Hallazgo.** La actualización manual de precios requiere tareas repetitivas.
- **Necesidad.** Revisar cambios comerciales antes de aplicarlos y medir su impacto.
- **Causas por validar.** Formatos heterogéneos, códigos incompletos y falta de un proceso común de aprobación.
- **Propuesta.** Recepción de muestras Excel, CSV o del portal, mapeo de columnas, validación de SKU, revisión individual o masiva e historial. El precio público tiene aprobación propia.
- **Usuarios.** Proveedores, administración y responsables de farmacia.
- **Beneficio esperado.** Menos reingreso manual y decisiones con visibilidad del margen.
- **Indicadores.** Tiempo por lista, porcentaje de coincidencias, errores por importación y tiempo hasta la revisión.
- **Integraciones pendientes.** Formatos reales, equivalencia de SKU, reglas de margen, fuentes y APIs disponibles.
- **Límite.** La lectura de Excel y CSV está representada mediante una muestra ficticia.

```mermaid
flowchart LR
  A[Recibir lista] --> B[Mapear y validar SKU]
  B --> C[Revisar diferencias y margen]
  C --> D{Decisión}
  D -->|Aprobar| E[Actualizar costo y registrar historial]
  D -->|Rechazar| F[Registrar rechazo]
  E --> G[Proponer precio público por separado]
```

## 3. Ecosistema de proveedores

- **Hallazgo.** Hay dificultades para recibir novedades comerciales y existe interés en una mayor presencia de agentes en terreno.
- **Necesidad.** Centralizar catálogos, ofertas, consultas y visitas.
- **Causas por validar.** Canales fragmentados, falta de periodicidad y escasa visibilidad de las condiciones comerciales.
- **Propuesta.** Portal de proveedores, ofertas ficticias, comparación por referencia equivalente, órdenes, bandeja comercial y calendario de visitas.
- **Usuarios.** Administración, proveedor y agentes comerciales.
- **Beneficio esperado.** Reducir el tiempo de comparación y seguimiento.
- **Indicadores.** Tiempo de respuesta, visitas confirmadas, ofertas revisadas y órdenes originadas en el comparador.
- **Integraciones pendientes.** Verificación de participantes, formatos de catálogos, condiciones de despacho e intercambio de mensajes.
- **Límite.** Ofertas, documentos, pedidos y visitas son registros internos de demostración.

```mermaid
flowchart TD
  A[Proveedor publica catálogo u oferta] --> B[Clínica recibe notificación]
  B --> C[Comparar referencias equivalentes]
  C --> D[Crear orden]
  D --> E[Recepcionar y actualizar inventario]
  B --> F[Solicitar visita o información]
  F --> G[Proveedor responde o confirma]
  G --> H[Consultar calendario y bandeja]
```

## 4. Farmacia y transparencia

- **Hallazgo.** La clínica manifestó interés en incorporar una farmacia veterinaria.
- **Necesidad.** Evaluar la operación de una farmacia y explorar la transparencia para el propietario.
- **Causas o hipótesis por validar.** La falta de precio, presentación o disponibilidad podría aumentar las consultas y dificultar la planificación del gasto.
- **Propuesta.** Catálogo compartido con inventario y revisión de publicaciones. El portal muestra precios públicos, presentación, disponibilidad agregada y condiciones de dispensación.
- **Usuarios.** Administración, profesional revisor y propietario de mascotas.
- **Beneficio esperado.** Mejor comprensión de los precios y menos consultas repetitivas.
- **Indicadores.** Porcentaje de fichas completas, tiempo de publicación y comprensión de precios en una prueba con propietarios.
- **Integraciones pendientes.** Requisitos sanitarios y regulatorios, fuentes oficiales, revisión profesional y mecanismos de consulta.
- **Límite.** Precios y productos ficticios. Las solicitudes y presupuestos representan consultas de demostración.

```mermaid
flowchart LR
  A[Guardar ficha en borrador] --> B[Enviar a revisión]
  B --> C[Representar revisión profesional]
  C --> D[Publicar ficha]
  D --> E[Consultar precio y disponibilidad en el portal]
  E --> F[Solicitar información a la clínica]
  D --> G[Ocultar ficha y retirar del catálogo público]
```

## Alcance de la validación futura

La maqueta usa HTML, CSS y JavaScript nativos. Los cambios se guardan en memoria durante la sesión. Para validar el diseño se propone observar a los usuarios resolviendo los cinco escenarios, registrar el tiempo y los errores, y contrastar los resultados con el proceso actual de la clínica.
