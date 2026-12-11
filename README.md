# VetManager

Maqueta académica de una clínica veterinaria chilena. Las fichas clínicas, cifras, contactos, ofertas comerciales e integraciones son ficticios.

## Cómo abrir la demostración

Abre `index.html` en un navegador moderno. El portal de clientes usa React, Tailwind CSS y Lucide. Los demás roles usan HTML, CSS y JavaScript nativos. Los archivos compilados de `dist/` permiten abrir la demo directamente y deben acompañar a `index.html`. Las fotografías ilustrativas se cargan desde Unsplash y muestran un icono alternativo si fallan.

Puedes registrar una cuenta local de prueba e iniciar sesión con correo y contraseña. Las cuentas se guardan en el navegador con un verificador de contraseña, y la recuperación solo se simula. El acceso rápido a la demo sigue disponible para recorrer los perfiles ficticios. La sesión se recuerda en la pestaña.

Para recompilar el portal tras editar `portal.jsx` o `portal.css`, ejecuta `npm ci` y luego `npm run build` desde el directorio del proyecto.

En el rol **Cliente**, usa los avatares de Luna y Oliva para cambiar de mascota. Puedes añadir una desde el inicio del portal o desde **Mis mascotas**. Las altas y las fotos de la demostración quedan en la pestaña hasta recargarla.

Abre `index.html#vista-portal` para recorrer la vista de referencia del dashboard. Las tarjetas muestran los datos de la maqueta y el menú lleva al portal de clientes de la demo.

## Recorrido para la presentación

Las hipótesis de solución y sus diagramas están en [docs/soluciones-entrevista.md](docs/soluciones-entrevista.md). Para recorrer el intercambio comercial, cambia de **Proveedor** a **Administrador** después de publicar una lista. Puedes seguir las listas y ofertas en **Centro de proveedores**, las decisiones en **Actualización de precios** y las recepciones en **Inventario**.

1. Abre el panel general y revisa las alertas de stock, precios y órdenes.
2. En Inventario, abre **Conciliación física**. Registra un conteo y verifica el cambio en **Movimientos**.
3. En Actualización de precios, selecciona un archivo CSV o Excel para recorrer la vista previa con filas ficticias. Aprueba un cambio y compara el costo de compra con el precio de venta en Inventario.
4. Crea una orden y confirma su recepción. Revisa el saldo y el movimiento asociado al producto.
5. Prueba las cuatro vistas del calendario y reprograma una reserva. Abre el perfil de una mascota para consultar sus fichas de ejemplo.
6. En **Acceso de demostración**, recorre el registro, inicio de sesión y recuperación. También puedes cambiar de rol desde el encabezado para abrir un panel diferente con su propia navegación. Administrador muestra la operación de la clínica, Veterinario muestra su turno y las fichas, Recepcionista coordina citas y clientes, y Cliente accede al portal ficticio de Camila.
7. Como **Cliente**, abre **Mis citas** y solicita una hora para Luna. Cambia a **Recepcionista** para confirmarla desde las reservas pendientes. Regresa al portal para consultar el estado, solicitar otro horario o cancelar la cita.
8. En **Clientes**, registra un propietario ficticio y abre su ficha desde la tabla.
9. En **Farmacia** como administrador, registra un producto, envíalo a revisión, márcalo como revisado y publícalo. Usa **Ver como cliente** para abrir su ficha pública. En **Precios**, propone y aprueba un precio antes de volver a consultar el catálogo.
10. Desde una ficha pública, envía una consulta. Vuelve al rol Administrador y abre **Farmacia → Solicitudes** para cambiar su estado y asignar un presupuesto simulado. En el portal, consulta el resultado en **Mis solicitudes** y **Mis presupuestos**.
11. Como Camila, en **Solicitar cita**, compara **Consulta general** con **Vacuna**. La vacuna parte en $15.000 y se estima en $18.000 para los 12 kg ficticios de Luna. Envía la solicitud para ver el desglose en **Mis presupuestos**. En Farmacia, el filtro de tipo de precio distingue montos fijos, precios por peso y rangos según el origen del abastecimiento.

La agenda parte el 10/12/2026 para que el recorrido sea reproducible. Los cambios viven en la memoria del navegador durante la sesión de la página. Al recargar, vuelven los datos iniciales de `data.js`.

La entrega ya está en el formato HTML, CSS y JavaScript solicitado. Para presentar la maqueta, conserva los archivos juntos y abre `index.html`. La conciliación, la revisión de costos y la recepción de órdenes comparten los mismos datos ficticios en memoria, por lo que sus cambios se pueden seguir entre pantallas durante la presentación.

## Archivos

- `index.html` carga la demostración.
- `styles.css` contiene la paleta, el diseño adaptable y los componentes visuales.
- `data.js` define la muestra y su fecha de referencia.
- `app.js` reúne el layout general y el panel.
- `operations.js` y `clinic.js` definen las vistas de los módulos.
- `roles.js` define los paneles y la navegación de cada rol.
- `pharmacy.js` y `pharmacy-workflow.js` reúnen el catálogo público, la administración de farmacia y los flujos de publicación, precios y solicitudes. Las dos vistas comparten `demo.products`.
- `interactions.js` maneja formularios, paneles de detalle y cambios simulados.
