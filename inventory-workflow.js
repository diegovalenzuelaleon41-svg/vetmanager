const inventoryTypes = ['Entrada por compra','Salida por consumo interno','Salida comercial autorizada','Ajuste de inventario','Devolución','Pérdida','Vencimiento','Traslado entre ubicaciones'];
const inventoryLocations = ['Bodega','Sala clínica'];
const operator = () => state.role === 'Veterinario' ? demo.staff[0].name : state.role;
function recordStock(item,delta,type,reason,document='',transfer=null) {
  const before = item.stock;
  if (!Number.isInteger(delta) || before+delta < 0) return false;
  item.locations ||= {Bodega:before,'Sala clínica':0};
  if (transfer) {
    if (item.locations[transfer.from] < transfer.qty) return false;
    item.locations[transfer.from] -= transfer.qty;
    item.locations[transfer.to] += transfer.qty;
  } else if (delta < 0) {
    const take = Math.min(item.locations.Bodega,-delta);
    item.locations.Bodega -= take;
    item.locations['Sala clínica'] += delta+take;
  } else item.locations.Bodega += delta;
  item.stock += delta;
  if (delta && item.catalog) item.catalog.updated = demo.today;
  demo.movements.unshift({product:item.id,date:demo.today,qty:transfer?.qty ?? delta,type,before,after:item.stock,reason,document,responsible:operator(),review:false});
  if ((before > item.min && item.stock <= item.min) || (before > 0 && item.stock === 0)) {
    announce('Inventario',item.name+' · '+stock(item),'inventario','Alertas','product|'+item.id);
  }
  return true;
}
const inventoryHistory = (id,review=false) => table(['Fecha','Producto','Tipo','Cantidad','Anterior','Posterior','Responsable','Motivo','Documento','Revisión'],
  demo.movements.filter((entry) => (!id || entry.product === id) && (!review || entry.review)).map((entry,i) => [
    date(entry.date),esc(product(entry.product).name),esc(entry.type || 'Movimiento registrado'),signed(entry.qty),entry.before ?? '—',entry.after ?? '—',esc(entry.responsible || 'Equipo de la clínica'),esc(entry.reason),esc(entry.document || '—'),
    entry.review ? action('stock-review|'+demo.movements.indexOf(entry),'Marcar revisado') : '—'
  ]));
const discrepancies = () => demo.products.filter((item) => item.stock !== item.physical);
const inventoryTabs = ['Productos','Conciliación de inventario','Vencimientos','Movimientos','Alertas'];
const moduleLink = (id,label) => action('work-link|'+id,label,'chevron');
const inventoryMetric = (glyph,label,value,note,tab,filter='') => `<a class="metric work-metric" href="#inventario" data-work="inventario|${tab}|${filter}"><div class="row"><span>${label}</span>${tile(glyph)}</div><strong>${value}</strong><small>${note}</small></a>`;
layouts.inventario = () => {
  const tab = state.tab.inventario || inventoryTabs[0];
  let content;
  if (tab === 'Conciliación de inventario') content = panel('Conciliación de inventario',table(['Producto','SKU','Digital','Físico','Diferencia','Estado','Última revisión','Responsable'],demo.products.map((item) => [
    esc(item.name),esc(item.sku),num(item.stock),num(item.physical),signed(item.physical-item.stock),item.lastCount ? pill(item.stock === item.physical ? 'Conciliado' : 'Diferencia','warn') : pill(item.stock === item.physical ? 'Conteo pendiente' : 'Por conciliar','warn'),
    date(item.lastCount?.date),esc(item.lastCount?.person || '—')
  ])),action('reconcile','Iniciar revisión','arrows','primary'));
  else if (tab === 'Vencimientos') content = panel('Vencimientos en los próximos 30 días',expiryRows(demo.products));
  else if (tab === 'Movimientos') content = panel('Historial de movimientos',inventoryHistory(null,Boolean(state.reviewMovements)),state.reviewMovements ? action('stock-all','Ver todos') : action('stock-movement','Registrar movimiento','plus'));
  else if (tab === 'Alertas') content = panel('Centro de alertas',body([
    ['Stock crítico',demo.products.filter((p)=>stock(p)==='Stock crítico').length,'Productos','Stock crítico'],
    ['Productos agotados',demo.products.filter((p)=>p.stock===0).length,'Productos','Agotado'],
    ['Vencimientos próximos',demo.products.filter(expiresSoon).length,'Vencimientos',''],
    ['Diferencias detectadas',discrepancies().length,'Conciliación de inventario',''],
    ['Conteos pendientes',demo.products.filter((p)=>!p.lastCount).length,'Conciliación de inventario',''],
    ['Movimientos por revisar',demo.movements.filter((m)=>m.review).length,'Movimientos','review']
  ].map(([label,count,target,filter])=>`<a class="list-row" href="#inventario" data-work="inventario|${target}|${filter}">${tile('alert')}<div><strong>${label}</strong></div>${pill(count,'warn')}${icon('chevron')}</a>`).join('')));
  else content = toolsFor(stockFilters())+panel('Catálogo de inventario',inventoryRows(filteredProducts(demo.products)));
  return head('Inventario inteligente','Sigue las existencias desde la compra hasta el consumo y el conteo físico.',action('stock-scan','Escanear producto','search')+action('stock-movement','Registrar movimiento','plus','primary'))
    + '<div class="inventory-overview">'+metrics(
      inventoryMetric('box','Registrados',demo.products.length,'Catálogo central','Productos'),
      inventoryMetric('check','Unidades disponibles',num(demo.products.reduce((sum,p)=>sum+p.stock,0)),'Stock positivo','Productos','available'),
      inventoryMetric('alert','Stock crítico',demo.products.filter((p)=>stock(p)==='Stock crítico').length,'Revisar existencias','Productos','Stock crítico'),
      inventoryMetric('box','Agotados',demo.products.filter((p)=>!p.stock).length,'Sin unidades','Productos','Agotado'),
      inventoryMetric('calendar','Vencimientos',demo.products.filter(expiresSoon).length,'Próximos 30 días','Vencimientos'),
      inventoryMetric('arrows','Diferencias',discrepancies().length,'Conteo por conciliar','Conciliación de inventario'),
      inventoryMetric('card','Valor estimado',clp(demo.products.reduce((sum,p)=>sum+p.cost*p.stock,0)),'Al costo de compra','Productos'),
      inventoryMetric('file','Movimientos',demo.movements.length,'Historial de la sesión','Movimientos'))
    +'</div>'+tabs('inventario',inventoryTabs)+content;
};
commands['stock-all'] = () => { state.reviewMovements=false; refresh(); };
commands['stock-review'] = (index) => { demo.movements[index].review=false; complete('Movimiento revisado.'); };

screens['stock-movement'] = (id,appointment='') => {
  const items = appointment ? demo.products.filter((item)=>item.category==='Insumos') : demo.products;
  show(appointment ? 'Consumo de insumos' : 'Registrar movimiento',form('stock-movement',existing('appointment',appointment)
    + field('Producto',select('product',productOptions(items),id))
    + (appointment ? '<p class="notice">Registra únicamente los materiales utilizados en esta atención de demostración.</p>' : field('Tipo de movimiento',select('type',inventoryTypes)))
    + field('Cantidad',input('quantity','number','','step="1"'))
    + (appointment ? '' : '<div data-stock-direction hidden>'+field('Dirección para ajuste o devolución',select('direction',[['1','Entrada'],['-1','Salida']]))+'</div>'+
      '<div data-stock-transfer class="form-grid" hidden>'+field('Origen de traslado',select('from',inventoryLocations))+field('Destino de traslado',select('to',inventoryLocations,inventoryLocations[1]))+'</div>')
    + field('Motivo',input('reason','text','','maxlength="120"'))
    + '<label>Documento asociado (opcional)<input name="document" maxlength="60"></label>','Registrar movimiento'),true);
};
document.addEventListener('change',(event)=>{
  const field=event.target;
  if (field.name!=='type' || field.form?.dataset.form!=='stock-movement') return;
  field.form.querySelector('[data-stock-direction]').hidden=![inventoryTypes[3],inventoryTypes[4]].includes(field.value);
  field.form.querySelector('[data-stock-transfer]').hidden=field.value!==inventoryTypes[7];
});
forms['stock-movement'] = (values) => {
  const appointment = valueText(values,'appointment');
  const item = product(valueText(values,'product'));
  const type = appointment ? inventoryTypes[1] : valueText(values,'type');
  const quantity = Number(values.get('quantity'));
  const reason = valueText(values,'reason');
  if (!item || !reason || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 100000) return 'Ingresa una cantidad entera positiva y un motivo.';
  if (appointment && (item.category !== 'Insumos' || !get('appointments',appointment)?.finished)) return 'Finaliza primero la atención simulada.';
  const transfer = type === inventoryTypes[7];
  const from = valueText(values,'from');
  const to = valueText(values,'to');
  if (transfer && from === to) return 'Selecciona ubicaciones distintas.';
  const sign = [inventoryTypes[3],inventoryTypes[4]].includes(type) ? Number(values.get('direction')) : type === inventoryTypes[0] ? 1 : -1;
  if (!recordStock(item,transfer ? 0 : quantity*sign,type,transfer ? reason+' · '+from+' → '+to : reason,appointment || valueText(values,'document'),transfer ? {from,to,qty:quantity} : null)) return 'La ubicación o el producto no tiene unidades suficientes.';
  demo.movements[0].review = [inventoryTypes[3],inventoryTypes[5],inventoryTypes[6]].includes(type);
  if (demo.movements[0].review) announce('Inventario',item.name+' · Movimiento por revisar','inventario','Alertas');
  complete('Movimiento registrado en el historial.');
};
commands['finish-attention'] = (id) => {
  const item = get('appointments',id);
  if (!item || state.role === 'Cliente' || item.status !== 'Confirmada') return;
  item.finished = true;
  screens['stock-movement']('',id);
};
screens['stock-scan'] = () => show('Escanear producto',form('stock-scan',
  '<div class="scan-demo">'+icon('search')+'<span>Escaneo de demostración</span></div>'+field('Producto a identificar',select('product',productOptions())),'Simular lectura'));
forms['stock-scan'] = (values) => {
  const item = product(valueText(values,'product'));
  show('Producto identificado',details([['SKU',esc(item.sku)],['Producto',esc(item.name)],['Stock',num(item.stock)]])
    + buttons(action('product|'+item.id,'Ver existencias'),action('stock-movement|'+item.id,'Registrar movimiento','plus','primary')));
};

screens.reconcile = (id) => {
  show('Conciliación de inventario',form('stock-scope','<p class="process-step">1 de 3 · Seleccionar productos</p>'
    + field('Producto o categoría',select('scope',[['all','Todos los productos'],...catalogCategories.concat('Insumos').map((category)=>['category:'+category,category]),...productOptions()],id || 'all')),'Registrar conteo'));
};
forms['stock-scope'] = (values) => {
  const scope = valueText(values,'scope');
  const items = demo.products.filter((item) => scope === 'all' || scope === item.id || scope === 'category:'+item.category);
  show('Registrar conteo físico',form('stock-count','<p class="process-step">2 de 3 · Registrar conteos</p>'
    + items.map((item) => existing('product',item.id)+field(esc(item.name)+' · Stock digital '+num(item.stock),input('physical','number',item.physical,'min="0" max="100000" step="1"'))).join(''),'Revisar diferencias'),true);
};
forms['stock-count'] = (values) => {
  const quantities = values.getAll('physical');
  const rows = values.getAll('product').map((id,i) => ({id,before:product(id).stock,count:Number(quantities[i])}));
  if (rows.some((row)=>!Number.isSafeInteger(row.count) || row.count < 0 || row.count > 100000)) return 'Revisa las cantidades informadas.';
  state.stockReview = rows;
  show('Revisar discrepancias',form('stock-confirm','<p class="process-step">3 de 3 · Justificar y confirmar</p>'
    + table(['Producto','Digital','Físico','Diferencia'],rows.map((row)=>[esc(product(row.id).name),row.before,row.count,signed(row.count-row.before)]))
    + field('Justificación del conteo o ajuste',input('reason','text','','maxlength="120"')),'Confirmar conciliación'),true);
};
forms['stock-confirm'] = (values) => {
  const rows = state.stockReview;
  const reason = valueText(values,'reason');
  if (!rows || !reason) return 'Indica la justificación antes de confirmar.';
  if (rows.some((row)=>product(row.id).stock !== row.before)) return 'El stock cambió. Inicia otra revisión para usar el saldo vigente.';
  for (const row of rows) {
    const item = product(row.id);
    recordStock(item,row.count-row.before,'Conciliación física',reason);
    item.physical = row.count;
    item.lastCount = {date:demo.today,person:operator()};
  }
  state.stockReview = null;
  complete('Conciliación registrada y existencias actualizadas.');
};
