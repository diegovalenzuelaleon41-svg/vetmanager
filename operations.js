const productOptions = (items = demo.products) => items.map((item) => [item.id,`${item.sku} · ${item.name}`]);
const providerOptions = () => demo.providers.map((item) => [item.id,item.name]);
const productCell = (item) => `<div class="row">${tile('box')}<strong>${esc(item.name)}</strong></div>`;
const movements = (id) => table(['Fecha','Producto','Unidades','Movimiento'],demo.movements.filter((item) => !id || item.product === id).map((item) => [date(item.date),esc(product(item.product).name),signed(item.qty),item.reason]));
const signed = (value,formatter = num) => value === 0 ? formatter(0) : `${value > 0 ? '+' : '−'}${formatter(Math.abs(value))}`;
const priceDelta = (item,percent=false) => {
  const diff = item.after-item.before;
  const text = percent ? (item.before ? `${signed(diff / item.before * 100)}%` : 'Sin base') : signed(diff,clp);
  return `<strong class="${diff > 0 ? 'up' : diff < 0 ? 'down' : ''}">${diff > 0 ? '↑' : diff < 0 ? '↓' : ''} ${text}</strong>`;
};
const toolsFor = (controls,buttons='') => `<div class="toolbar"><div class="actions">${controls}</div><div class="actions">${buttons}</div></div>`;
const filteredProducts = (items) => items.filter((item) => matches(item.name,item.sku,provider(item.provider),item.category,item.lot) && (!filters().category || item.category === filters().category) && (!filters().status || stock(item) === filters().status) && (!filters().provider || item.provider === filters().provider) && (!filters().available || item.stock > 0));
const orderTotal = (item) => item.lines.reduce((sum,line) => sum + line.cost * line.qty,0);
const orderRows = (items) => table(['Orden','Proveedor','Productos','Unidades','Total estimado','Fecha','Estado','Acciones'],items.map((item) => [
  `<strong>${item.id}</strong>`,provider(item.provider),item.lines.map((line) => `${esc(product(line.product).name)} × ${num(line.qty)}`).join('<br>'),
  num(item.lines.reduce((sum,line) => sum + line.qty,0)),clp(orderTotal(item)),date(item.date),status(item.status),action(`order|${item.id}`,'Ver orden')
]));
const priceRows = (items,review=true) => table(['Producto','Proveedor','Costo anterior','Costo nuevo','Diferencia','Variación','Fecha','Estado',...(review ? ['Acciones'] : [])],items.map((item) => [
  `<strong>${esc(product(item.product).name)}</strong>`,provider(item.provider),clp(item.before),clp(item.after),priceDelta(item),priceDelta(item,true),date(item.date),status(item.status),
  ...(review ? [item.status === 'Pendiente' ? action(`price|${item.id}`,'Revisar') : '—'] : [])
]));
const stockFilters = () => search('Buscar producto o SKU') + filter('category','Todas las categorías',['Farmacia','Insumos','Nutrición','Cuidado animal']) + filter('status','Todos los estados',['Disponible','Stock crítico','Agotado']) + filter('provider','Todos los proveedores',providerOptions());
const inventoryRows = (items) => table(['Producto','SKU','Categoría','Stock actual','Stock mínimo','Proveedor','Costo de compra','Precio de venta','Estado','Acciones'],items.map((item) => [
  productCell(item),esc(item.sku),item.category,num(item.stock),num(item.min),provider(item.provider),clp(item.cost),clp(item.sale),status(stock(item)),action(`product|${item.id}`,'Ver detalle')
]));
const expiresSoon = (item) => {
  const days = (new Date(item.expires) - new Date(demo.today)) / 86400000;
  return days >= 0 && days <= 30;
};
const expiryRows = (items) => table(['Producto','Lote','Existencias','Vencimiento','Proveedor','Acciones'],items
  .filter(expiresSoon).sort((a,b) => a.expires.localeCompare(b.expires)).map((item) => [
    productCell(item),esc(item.lot),num(item.stock),pill(date(item.expires),'warn'),provider(item.provider),action(`product|${item.id}`,'Ver detalle')
  ]));
layouts.inventario = () => head('Inventario inteligente','Controla existencias, vencimientos y costos desde un mismo registro.',action('reconcile','Conciliar inventario','arrows','primary'))
  + metrics(
    metric('box','Productos registrados',demo.products.length,'Catálogo de la clínica'),
    metric('alert','Stock crítico',demo.products.filter((item) => stock(item) === 'Stock crítico').length,'Con unidades disponibles'),
    metric('box','Agotados',demo.products.filter((item) => item.stock === 0).length,'Sin unidades disponibles'),
    metric('calendar','Próximos vencimientos',demo.products.filter(expiresSoon).length,'Dentro de 30 días'),
    metric('card','Valor estimado',clp(demo.products.reduce((sum,item) => sum + item.cost*item.stock,0)),'Valorizado al costo de compra')
  ) + tabs('inventario',['Productos','Conciliación física','Vencimientos','Movimientos']) + inventoryView();
function inventoryView() {
  if (state.tab.inventario === 'Movimientos') return panel('Historial de movimientos',movements());
  if (state.tab.inventario === 'Vencimientos') return panel('Vencimientos en los próximos 30 días',expiryRows(demo.products));
  if (state.tab.inventario === 'Conciliación física') return panel('Conteo físico y digital',reconcileRows(),action('reconcile','Registrar conteo','arrows'));
  return toolsFor(stockFilters()) + panel('Catálogo de inventario',inventoryRows(filteredProducts(demo.products)));
}
function reconcileRows() {
  return table(['Producto','SKU','Digital','Físico','Diferencia','Estado','Acciones'],demo.products.map((item) => [
    esc(item.name),esc(item.sku),item.stock,item.physical,signed(item.physical-item.stock),item.stock === item.physical ? pill('Coincide','good') : pill('Por conciliar','warn'),action(`reconcile|${item.id}`,'Registrar conteo')
  ]));
}
layouts.proveedores = () => head('Proveedores','Consulta catálogos, ofertas y cambios de costo en un solo lugar.',link('ordenes','Órdenes de compra'))
  + '<p class="notice">Vista de una futura integración. Los catálogos, ofertas y estados comerciales son simulados.</p>'
  + `<div class="cards">${demo.providers.map((item) => panel(item.name,body(`<p>${item.category}</p><p><strong>Oferta simulada</strong><br>${item.offer}</p><p class="muted">Actualizado el ${date(item.updated)}</p>${action(`provider|${item.id}`,'Abrir catálogo','chevron')}`),status(item.status))).join('')}</div>`
  + tabs('proveedores',['Comparar costos','Historial de precios','Órdenes de compra']) + providerView();
function providerView() {
  if (state.tab.proveedores === 'Historial de precios') return panel('Historial de costos',priceRows(demo.changes,false));
  if (state.tab.proveedores === 'Órdenes de compra') return panel('Órdenes por proveedor',orderRows(demo.orders));
  return panel('Comparación ilustrativa',table(['Producto',...demo.providers.map((item) => item.name),'Menor costo'],demo.products.slice(0,4).map((item,index) => {
    const prices = demo.providers.map((entry,i) => entry.id === item.provider ? item.cost : Math.round(item.cost*(1.04+(i+index)%3*.06)));
    const best = prices.indexOf(Math.min(...prices));
    return [esc(item.name),...prices.map((value,i) => i === best ? pill(clp(value),'good') : clp(value)),demo.providers[best].name];
  })));
}
layouts.precios = () => head('Actualización de precios','Revisa listas de costos y aprueba los cambios de compra.',action('price-import','Importar lista','upload','primary'))
  + '<p class="notice">La aprobación actualiza el costo de compra de la muestra. El precio de venta se consulta en Inventario.</p>'
  + metrics(metric('arrows','Pendientes',pendingPrices().length,'Requieren revisión'),metric('check','Aprobados',demo.changes.filter((item) => item.status === 'Aprobado').length,'Ya aplicados al inventario'),metric('close','Rechazados',demo.changes.filter((item) => item.status === 'Rechazado').length,'Descartados de la lista'))
  + toolsFor(search('Buscar producto o proveedor')+filter('provider','Todos los proveedores',providerOptions())+filter('status','Todos los estados',['Pendiente','Aprobado','Rechazado']))
  + panel('Cambios de costo',priceRows(demo.changes.filter((item) => matches(product(item.product).name,provider(item.provider)) && (!filters().provider || item.provider === filters().provider) && (!filters().status || item.status === filters().status))));
layouts.ordenes = () => head('Órdenes de compra','Revisa pedidos y simula la recepción de unidades en inventario.',action('order-new','Crear orden','plus','primary'))
  + metrics(metric('bag','Órdenes abiertas',openOrders().length,'Por recibir'),metric('truck','En tránsito',demo.orders.filter((item) => item.status === 'En tránsito').length,'Despachos simulados'),metric('card','Total abierto',clp(openOrders().reduce((sum,item) => sum + orderTotal(item),0)),'Costo estimado'))
  + toolsFor(search('Buscar orden o proveedor')+filter('provider','Todos los proveedores',providerOptions())+filter('status','Todos los estados',['Pendiente','En tránsito','Recibida']))
  + panel('Registro de órdenes',orderRows(demo.orders.filter((item) => matches(item.id,provider(item.provider),...item.lines.map((line) => product(line.product).name)) && (!filters().provider || item.provider === filters().provider) && (!filters().status || item.status === filters().status))));
