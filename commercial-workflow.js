const supplierNavigation = [['Cuenta comercial',[
  ['inicio','Panel comercial','home'],['supplier-catalog','Mi catálogo','box'],['supplier-prices','Actualización de precios','arrows'],['supplier-offers','Ofertas','card'],['supplier-requests','Solicitudes comerciales','file'],['supplier-orders','Órdenes de compra','bag'],['supplier-visits','Agenda de visitas','calendar'],['supplier-messages','Mensajes','bell']
]]];
const supplierId = () => state.supplier || 'dp';
const commercialAgents = [
  {id:'dp',name:'Paula Ríos',focus:'Farmacia y cuidado',zone:'Santiago Oriente'},
  {id:'co',name:'Felipe Soto',focus:'Insumos y equipamiento',zone:'Santiago Centro'},
  {id:'ja',name:'Daniela Vera',focus:'Nutrición veterinaria',zone:'Santiago Sur'}
];
const stockProducts = ['p1','p2','p3'];
demo.tradeCatalog = demo.providers.flatMap((vendor,index) => stockProducts.map((id,i) => ({
  id:vendor.id+'-'+id,provider:vendor.id,product:id,name:product(id).name,sku:product(id).sku,cost:Math.round(product(id).cost*(1+((index+i)%3)*.08)),
  min:index+1,days:index+1,availability:index===2 && i===1 ? 'Por confirmar' : 'Disponible',updated:demo.today
})));
demo.tradeOffers = demo.providers.map((vendor,i) => ({
  id:'OF-'+(i+1),provider:vendor.id,catalog:vendor.id+'-'+stockProducts[i],name:'Condición comercial de demostración',discount:10+i*2,date:demo.today,expires:'2026-12-28',conditions:'Precio por unidad sujeto al mínimo del catálogo.',status:'Disponible'
}));
demo.tradeLists = [];
demo.tradeVisits = [];
demo.tradeMessages = [];
demo.workNotifications = [];
const announce = (category,title,route,tab='',record='') => {
  demo.workNotifications.unshift({id:cryptoId('n'),category,title,route,tab,record,read:false});
  if (state.role==='Administrador') state.read=false;
};
const tradeCatalog = (id) => demo.tradeCatalog.find((item)=>item.id===id);
const tradeOffer = (id) => demo.tradeOffers.find((item)=>item.id===id);
const vendorName = (id) => provider(id);
const vendorChoices = () => providerOptions();
const tabRoute = (id,tab) => action('work-link|'+id+'|'+tab,tab,'chevron');
const goWork = (target,tab='',filter='') => {
  if (tab) state.tab[target==='proveedores' ? 'commercial' : target==='precios' ? 'priceCenter' : target] = tab;
  if (target === 'inventario') {
    state.reviewMovements = filter==='review';
    state.filters.inventario = filter==='available' ? {available:true} : filter && filter!=='review' ? {status:filter} : {};
  }
  if (route() === target) refresh();
  else location.hash = target;
};
commands['work-link'] = goWork;
document.addEventListener('click',(event)=>{
  const link = event.target.closest('[data-work]');
  if (!link) return;
  event.preventDefault();
  goWork(...link.dataset.work.split('|'));
});
const contactKinds = ['Visita de agente','Reunión con proveedor','Revisión de catálogo','Presentación de productos','Solicitud de cotización','Solicitud de información'];
const visitStates = ['Solicitada','Pendiente','Confirmada','Realizada','Cancelada'];
const tradeOffersFor = () => state.role==='Proveedor' ? demo.tradeOffers.filter((item)=>item.provider===supplierId()) : demo.tradeOffers;
const offerCost = (offer) => Math.round(tradeCatalog(offer.catalog).cost*(100-offer.discount)/100);
const visitRows = (items) => table(['Fecha','Hora','Proveedor','Actividad','Estado','Acciones'],items.map((item)=>[
  date(item.date),item.time,vendorName(item.provider),esc(item.kind),pill(item.status,'info'),action('visit-detail|'+item.id,'Abrir')
]));
const visitsFor = () => state.role==='Proveedor' ? demo.tradeVisits.filter((item)=>item.provider===supplierId()) : demo.tradeVisits;
const vendorScope = () => state.role==='Proveedor' ? supplierId() : filters().provider || '';
const messageRows = () => demo.tradeMessages.filter((item)=>!vendorScope() || item.provider===vendorScope()).map((item)=>[
  date(item.date),vendorName(item.provider),esc(item.from),esc(item.subject),esc(item.attachment || '—'),action('trade-message-detail|'+item.id,'Abrir conversación')
]);
const offerRows = (items) => table(['Oferta','Producto','Proveedor','Costo comercial','Descuento','Publicación','Expiración','Condiciones','Estado','Acciones'],items.map((item)=>[
  esc(item.name),esc(tradeCatalog(item.catalog).name),vendorName(item.provider),clp(offerCost(item)),num(item.discount)+'%',date(item.date),date(item.expires),esc(item.conditions),pill(item.status,'info'),
  state.role==='Proveedor' ? '—' : action('offer-state|'+item.id+'|Guardada','Guardar')+action('offer-state|'+item.id+'|Descartada','Descartar')+action('offer-order|'+item.id,'Preparar orden')
]));
const supplierCatalogRows = (items,manage=false) => table(['Producto','SKU','Proveedor','Costo','Mínimo','Despacho','Disponibilidad','Actualizado','Acciones'],items.map((item)=>[
  esc(item.name),esc(item.sku),vendorName(item.provider),clp(item.cost),num(item.min),item.days+' días',pill(item.availability,'info'),date(item.updated),
  manage ? action('supplier-item|'+item.id,'Editar') : item.product ? action('trade-order|'+item.id,'Preparar orden') : 'Sin vínculo de inventario'
]));
const supplierTabs = ['Perfiles','Ofertas','Comparador','Agentes comerciales','Visitas comerciales','Mensajes'];
layouts.proveedores = () => {
  const tab = state.tab.commercial || 'Perfiles';
  let content;
  if (tab==='Ofertas') content = panel('Ofertas comerciales ficticias',offerRows(tradeOffersFor()));
  else if (tab==='Comparador') {
    const id = filters().equivalent || stockProducts[0];
    const items = demo.tradeCatalog.filter((item)=>item.product===id);
    content = toolsFor(`<label>Producto equivalente <select data-filter="equivalent">${choose(productOptions(demo.products.filter((item)=>stockProducts.includes(item.id))),id)}</select></label>`)
      + panel('Comparación por SKU equivalente',table(['Proveedor','Costo unitario','Disponibilidad','Condición','Mínimo','Despacho','Actualización','Total mínimo','Acciones'],items.map((item)=>[
        vendorName(item.provider),clp(item.cost),pill(item.availability,'info'),'Compra por mínimo',item.min,item.days+' días',date(item.updated),clp(item.min*item.cost),action('trade-order|'+item.id,'Preparar orden')
      ])));
  } else if (tab==='Agentes comerciales') {
    content = `<div class="cards">${commercialAgents.map((agent)=>panel(agent.name,body(details([
      ['Proveedor',vendorName(agent.id)],['Especialidad',agent.focus],['Zona',agent.zone],['Último contacto',date(demo.providers.find((p)=>p.id===agent.id).updated)],
      ['Visitas programadas',num(demo.tradeVisits.filter((v)=>v.provider===agent.id && v.status==='Confirmada').length)],['Solicitudes abiertas',num(demo.tradeVisits.filter((v)=>v.provider===agent.id && ['Solicitada','Pendiente'].includes(v.status)).length)]
    ])+buttons(action('visit-new|'+agent.id,'Solicitar visita','calendar','primary'),action('visit-new|'+agent.id+'|Solicitud de cotización','Solicitar cotización'),action('trade-message|'+agent.id,'Solicitar información'),action('trade-profile|'+agent.id,'Consultar catálogo y ofertas'))))).join('')}</div>`;
  } else if (tab==='Visitas comerciales') content = tradeCalendar();
  else if (tab==='Mensajes') content = toolsFor(filter('provider','Todos los proveedores',vendorChoices()),action('trade-message','Nuevo mensaje','plus'))+panel('Bandeja comercial',table(['Fecha','Proveedor','Remitente','Asunto','Adjunto','Acciones'],messageRows()));
  else content = `<div class="cards">${demo.providers.map((vendor)=>panel(vendor.name,body(`<p>${esc(vendor.category)}</p><p>Última actualización ${date(vendor.updated)}</p><p>Agente asignado · ${commercialAgents.find((agent)=>agent.id===vendor.id).name}</p>`+action('trade-profile|'+vendor.id,'Abrir perfil','chevron')),pill('Información ficticia','info'))).join('')}</div>`;
  return head('Centro de proveedores','Catálogos, ofertas y coordinación comercial en una sola vista.',link('ordenes','Órdenes de compra'))
    + '<p class="notice">Participantes mencionados en la entrevista. Identidad comercial e integraciones pendientes de verificación. Los catálogos y contactos de la maqueta son ficticios.</p>'
    +tabs('commercial',supplierTabs)+content;
};
screens['trade-profile'] = (id) => {
  const item = get('providers',id);
  show(item.name,details([['Categorías',esc(item.category)],['Contacto ficticio',esc(item.email)],['Agente',commercialAgents.find((agent)=>agent.id===id).name],['Actualización',date(item.updated)]])
    + '<h3>Catálogo</h3>'+supplierCatalogRows(demo.tradeCatalog.filter((entry)=>entry.provider===id))
    + '<h3>Ofertas</h3>'+offerRows(demo.tradeOffers.filter((entry)=>entry.provider===id))
    + '<h3>Órdenes de compra</h3>'+orderRows(demo.orders.filter((entry)=>entry.provider===id))
    + '<h3>Historial de costos</h3>'+priceRows(demo.changes.filter((entry)=>entry.provider===id),false),true);
};
screens.provider = screens['trade-profile'];
commands['offer-state'] = (id,statusValue) => { tradeOffer(id).status=statusValue; complete('Estado de oferta actualizado.'); };
screens['offer-order'] = (id) => { const offer=tradeOffer(id); const item=tradeCatalog(offer.catalog); screens['trade-order'](item.id,offerCost(offer),id); };
screens['trade-order'] = (id,price='',offer='') => {
  const item = tradeCatalog(id);
  if (state.role!=='Administrador' || !item.product) return;
  const cost = price==='' ? item.cost : Number(price);
  show('Borrador de orden de compra',form('trade-order',existing('catalog',id)+existing('offer',offer)
    +details([['Producto equivalente',esc(item.name)],['Proveedor',vendorName(item.provider)],['Costo unitario',clp(cost)],['Disponibilidad declarada',pill(item.availability)]])
    +field('Cantidad',input('quantity','number',item.min,`min="${item.min}" max="100000" step="1"`)),'Confirmar orden simulada'));
};
forms['trade-order'] = (values) => {
  const catalog=tradeCatalog(valueText(values,'catalog'));
  const offer=tradeOffer(valueText(values,'offer'));
  const qty=Number(values.get('quantity'));
  if (state.role!=='Administrador' || !catalog?.product || !Number.isInteger(qty) || qty<catalog.min) return 'Revisa la cantidad mínima de compra.';
  const cost=offer ? offerCost(offer) : catalog.cost;
  const id='OC-'+String(Math.max(...demo.orders.map((entry)=>Number(entry.id.slice(3))))+1).padStart(4,'0');
  demo.orders.unshift({id,provider:catalog.provider,lines:[{product:catalog.product,qty,cost}],date:demo.today,status:'Pendiente'});
  if (offer) offer.status='Orden generada';
  announce('Compras',id+' preparada','ordenes','','order|'+id);
  complete('Orden '+id+' creada. Su recepción se registra en Órdenes de compra.');
};
function tradeCalendar() {
  const month=state.tradeMonth || demo.today.slice(0,7);
  const origin=monday(month+'-01');
  const records=visitsFor();
  const label=new Intl.DateTimeFormat('es-CL',{month:'long',year:'numeric'}).format(new Date(month+'-01T12:00:00'));
  const cells=Array.from({length:42},(_,i)=>shiftDate(origin,i));
  return panel('Calendario comercial',body(`<p class="actions">${iconButton('trade-month|-1','Mes anterior','left')}<strong>${label}</strong>${iconButton('trade-month|1','Mes siguiente','chevron')}</p>
  <div class="calendar-scroll"><div class="calendar-grid trade-calendar">${weekday.map((day)=>'<div class="weekday">'+day+'</div>').join('')}
  ${cells.map((day)=>`<div class="month-cell ${day.startsWith(month) ? '' : 'other-month'}"><strong>${Number(day.slice(-2))}</strong>
  ${records.filter((item)=>item.date===day).map((item)=>`<button type="button" class="event" data-action="visit-detail|${item.id}">${item.time} · ${vendorName(item.provider)}<br>${item.status}</button>`).join('')}</div>`).join('')}</div></div>`)
  +visitRows(records.filter((item)=>item.date.startsWith(month))),state.role==='Proveedor' ? '' : action('visit-new','Solicitar visita','plus'));
}
commands['trade-month'] = (direction) => { state.tradeMonth=nextMonth((state.tradeMonth || demo.today.slice(0,7))+'-01',Number(direction)).slice(0,7); refresh(); };
screens['visit-new'] = (id,kind=contactKinds[0]) => show('Solicitud comercial',form('trade-visit',field('Proveedor',select('provider',vendorChoices(),id))
    +field('Actividad',select('kind',contactKinds,kind))+field('Fecha',input('date','date',demo.today,`min="${demo.today}"`))
    +field('Hora',input('time','time','11:00'))+field('Motivo',input('message','text','','maxlength="160"')),'Enviar solicitud'));
forms['trade-visit'] = (values) => {
  const record={id:cryptoId('visit'),provider:valueText(values,'provider'),kind:valueText(values,'kind'),date:valueText(values,'date'),time:valueText(values,'time'),message:valueText(values,'message'),status:'Solicitada'};
  if (!record.message) return 'Indica el motivo de la solicitud.';
  demo.tradeVisits.unshift(record);
  announce('Visitas comerciales',record.kind+' · '+vendorName(record.provider),'proveedores','Visitas comerciales','visit-detail|'+record.id);
  complete('Solicitud visible en el portal del proveedor.');
};
screens['visit-detail'] = (id) => {
  const item=get('tradeVisits',id);
  show(item.kind,details([['Proveedor',vendorName(item.provider)],['Fecha',date(item.date)],['Hora',item.time],['Estado',pill(item.status,'info')],['Motivo',esc(item.message)]])
    +buttons(...visitStates.filter((value)=>value!==item.status && value!=='Solicitada').map((value)=>action('visit-state|'+id+'|'+value,value))));
};
commands['visit-state'] = (id,value) => {
  const item=get('tradeVisits',id);
  if (state.role==='Proveedor' && item.provider!==supplierId()) return;
  item.status=value;
  announce('Visitas comerciales',vendorName(item.provider)+' · '+value.toLowerCase(),'proveedores','Visitas comerciales','visit-detail|'+id);
  complete('Estado actualizado en el calendario comercial.');
};
screens['trade-message'] = (id,reply='') => {
  const previous=get('tradeMessages',reply);
  show(reply ? 'Responder conversación' : 'Nuevo mensaje comercial',form('trade-message',existing('reply',reply)
    + (state.role==='Proveedor' ? existing('provider',supplierId()) : field('Proveedor',select('provider',vendorChoices(),id)))
    + field('Asunto',input('subject','text',previous ? 'Re: '+previous.subject : '','maxlength="100"'))
    + field('Mensaje','<textarea name="message" required maxlength="350"></textarea>')
    + '<label>Nombre de adjunto ficticio (opcional)<input name="attachment" maxlength="70"></label>','Enviar mensaje'));
};
forms['trade-message'] = (values) => {
  const item={id:cryptoId('msg'),reply:valueText(values,'reply'),provider:valueText(values,'provider'),subject:valueText(values,'subject'),message:valueText(values,'message'),attachment:valueText(values,'attachment'),from:state.role==='Proveedor' ? vendorName(supplierId()) : 'Clínica',date:demo.today};
  if (!item.subject || !item.message) return 'Completa asunto y mensaje.';
  demo.tradeMessages.unshift(item);
  announce('Proveedores','Mensaje · '+item.subject,'proveedores','Mensajes','trade-message-detail|'+item.id);
  complete('Mensaje registrado en la bandeja de demostración.');
};
screens['trade-message-detail'] = (id) => {
  const item=get('tradeMessages',id);
  const history=[item,...demo.tradeMessages.filter((entry)=>entry.reply===id)];
  if (item.reply) history.unshift(get('tradeMessages',item.reply));
  show(esc(item.subject),history.map((entry)=>`<article class="notice"><strong>${esc(entry.from)} · ${date(entry.date)}</strong><p>${esc(entry.message)}</p>${entry.attachment ? '<small>Adjunto ficticio · '+esc(entry.attachment)+'</small>' : ''}</article>`).join('')
    +action('trade-message|'+item.provider+'|'+(item.reply || id),'Responder','plus'),true);
};
const priceTabs = ['Comparador','Listas comerciales','Historial'];
const priceMargin = (sale,cost) => sale ? (sale-cost)/sale*100 : 0;
const priceHistory = () => [...demo.changes.filter((item)=>item.status!=='Pendiente').map((item)=>({
  date:item.decisionDate || item.date,product:item.product,before:item.before,after:item.after,kind:'Costo de compra',provider:item.provider,person:item.person || 'Administración',reason:item.reason || item.status
})),...demo.pharmacyHistory.filter((item)=>item.event==='Precio público aprobado').map((item)=>({...item,kind:'Precio público',provider:product(item.product).provider,reason:item.event}))].sort((a,b)=>b.date.localeCompare(a.date));
const priceSelection = () => demo.changes.filter((item)=>matches(product(item.product).name,provider(item.provider))
  && (!filters().provider || item.provider===filters().provider) && (!filters().status || item.status===filters().status)
  && (!filters().variation || (filters().variation==='increase' ? item.after>item.before : item.after<item.before)));
layouts.precios = () => {
  const tab = state.tab.priceCenter || priceTabs[0];
  const pending=pendingPrices();
  let content;
  if (tab==='Listas comerciales') {
    content=panel('Actualizaciones recibidas',table(['Proveedor','Última actualización','Fuente','Coincidencias','Filas con observaciones','Detalle'],demo.tradeLists.map((item)=>[
      vendorName(item.provider),date(item.date),esc(item.source),item.count,item.issues.length,action('list-detail|'+item.id,'Ver validación')
    ])))+panel('Última actualización por proveedor',table(['Proveedor','Fecha','Estado'],demo.providers.map((item)=>[item.name,date(item.updated),status(item.status)])));
  } else if (tab==='Historial') {
    content=panel('Historial de modificaciones',table(['Fecha','Producto','Anterior','Actualizado','Tipo','Proveedor','Responsable','Motivo'],priceHistory().map((item)=>[
      date(item.date),esc(product(item.product).name),clp(item.before),clp(item.after),item.kind,vendorName(item.provider),esc(item.person),esc(item.reason)
    ])),action('price-trend','Ver evolución','chart'));
  } else content=toolsFor(search('Buscar producto o proveedor')+filter('provider','Todos los proveedores',vendorChoices())+filter('variation','Todas las variaciones',[['increase','Aumentos'],['decrease','Disminuciones']])+filter('status','Todos los estados',['Pendiente','Aprobado','Rechazado']),
    action('price-bulk','Revisar aprobación masiva','check'))+panel('Comparación de costos',priceRows(priceSelection()));
  return head('Actualización de precios','Valida listas y revisa su impacto antes de aprobar costos de compra.',action('price-import','Importar lista','upload','primary'))
    + metrics(metric('file','Listas recibidas',demo.tradeLists.length,'Fuentes de demostración'),metric('box','Productos afectados',new Set(pending.map((item)=>item.product)).size,'En revisión'),
      metric('arrows','Aumentos',pending.filter((item)=>item.after>item.before).length,'Cambios pendientes'),metric('arrows','Disminuciones',pending.filter((item)=>item.after<item.before).length,'Cambios pendientes'),
      metric('check','Por aprobar',pending.length,'Costo de compra'),metric('alert','Sin coincidencia',demo.tradeLists.reduce((sum,item)=>sum+item.issues.filter((issue)=>issue.message.includes('sin coincidencia')).length,0),'Validación SKU'))
    + tabs('priceCenter',priceTabs)+content;
};
screens['price-import'] = () => show('Importar lista comercial',form('trade-import', '<p class="process-step">1 de 3 · Seleccionar origen</p>'
  +field('Proveedor',select('provider',vendorChoices()))+field('Origen',select('source',['Excel','CSV','Portal de proveedores']))
  +'<label>Archivo local de ejemplo (Excel o CSV)<input type="file" name="file" accept=".xls,.xlsx,.csv"></label>'
  +'<p class="muted">La validación usa una muestra ficticia. El portal es una vista previa del intercambio y las APIs quedan pendientes de investigación.</p>','Identificar columnas'));
forms['trade-import'] = (values) => {
  const source=valueText(values,'source');
  const file=values.get('file');
  const extension=source==='CSV' ? /\.csv$/i : /\.xlsx?$/i;
  if (source!=='Portal de proveedores' && !extension.test(file?.name || '')) return 'Selecciona un archivo del formato indicado.';
  show('Identificar columnas',form('trade-map','<p class="process-step">2 de 3 · Identificar columnas</p>'
    +existing('provider',valueText(values,'provider'))+existing('source',source+(file?.name ? ' · '+file.name : ''))
    +field('Columna de SKU',select('sku',[['sku','Código SKU'],['cost','Costo unitario'],['name','Nombre']],'sku'))
    +field('Columna de costo de compra',select('cost',[['cost','Costo unitario'],['sku','Código SKU'],['name','Nombre']],'cost')),'Validar lista'));
};
forms['trade-map'] = (values) => {
  if (values.get('sku')!=='sku' || values.get('cost')!=='cost') return 'Relaciona Código SKU con SKU y Costo unitario con costo de compra.';
  const id=valueText(values,'provider');
  const selected=demo.products.filter((item)=>item.provider===id);
  const raw=selected.map((item,i)=>({sku:item.sku,cost:Math.round(item.cost*(i%2 ? .94 : 1.08))}));
  raw.push({...raw[0]}, {sku:'SKU-DEMO-999',cost:5000},{sku:'',cost:null},{sku:'SKU-DEMO-NEG',cost:-1});
  const preview=validatePriceList(id,valueText(values,'source'),raw);
  state.tradePreview=preview;
  show('Validación de lista',`<p class="process-step">3 de 3 · Revisar cambios y observaciones</p>${priceRows(preview.changes,false)}${issueTable(preview.issues)}`
    +buttons(action('trade-import-confirm','Enviar filas válidas a revisión','check','primary'),action('price-import','Volver al origen')),true);
};
function validatePriceList(providerId,source,rows) {
  const seen=new Set();
  const changes=[];
  const issues=[];
  rows.forEach((row)=>{
    const sku=String(row.sku || '').trim();
    const item=demo.products.find((entry)=>entry.sku===sku && (entry.provider===providerId || demo.tradeCatalog.some((supplier)=>supplier.provider===providerId && supplier.product===entry.id)));
    const message=!sku || row.cost===null ? 'Campos incompletos' : !Number.isSafeInteger(row.cost) || row.cost<0 ? 'Valor inconsistente' : seen.has(sku) ? 'SKU duplicado' : !item ? 'Código desconocido o sin coincidencia' : '';
    if (message) issues.push({sku,message});
    else if (item.cost!==row.cost) changes.push({id:cryptoId('c'),product:item.id,provider:providerId,before:item.cost,after:row.cost,date:demo.today,status:'Pendiente'});
    if (sku) seen.add(sku);
  });
  return {provider:providerId,source,changes,issues};
}
const issueTable=(issues)=>table(['SKU','Observación'],issues.map((issue)=>[esc(issue.sku || '—'),esc(issue.message)]));
function publishList(preview) {
  demo.changes.unshift(...preview.changes);
  const list={id:cryptoId('list'),provider:preview.provider,source:preview.source,date:demo.today,count:preview.changes.length,issues:preview.issues};
  demo.tradeLists.unshift(list);
  Object.assign(get('providers',preview.provider),{updated:demo.today,status:'Lista por revisar'});
  announce('Precios',vendorName(preview.provider)+' publicó una lista · '+preview.changes.length+' cambios','precios','Listas comerciales','list-detail|'+list.id);
}
commands['trade-import-confirm'] = () => {
  if (!state.tradePreview) return;
  publishList(state.tradePreview);
  state.tradePreview=null;
  complete('Lista registrada. Los cambios esperan aprobación.');
};
screens['list-detail'] = (id) => {
  const item=get('tradeLists',id);
  show('Validación comercial',details([['Proveedor',vendorName(item.provider)],['Origen',esc(item.source)],['Cambios',item.count],['Observaciones',item.issues.length]])
    +issueTable(item.issues)+link('precios','Ir a actualización de precios'),true);
};
screens.price = (id) => {
  const item=get('changes',id);
  const current=product(item.product);
  const oldMargin=priceMargin(current.sale,current.cost), nextMargin=priceMargin(current.sale,item.after);
  show('Impacto del cambio de costo',`<h3>${esc(current.name)} · ${vendorName(item.provider)}</h3>`
    + details([['Costo de compra vigente',clp(current.cost)],['Nuevo costo de compra',clp(item.after)],['Precio público vigente',clp(current.sale)],['Margen anterior',num(oldMargin)+'%'],['Margen actualizado',num(nextMargin)+'%'],['Diferencia estimada',signed(nextMargin-oldMargin)+' puntos porcentuales']])
    + '<p class="notice">El precio público requiere su propia aprobación.</p>'
    +buttons(item.status==='Pendiente' ? action('price-state|'+id+'|Aprobado','Aprobar costo','check','primary')+action('price-state|'+id+'|Rechazado','Rechazar costo','close') : '',
      action('pharmacy-price|'+current.id,'Proponer precio público')),true);
};
function resolveCost(item,statusValue) {
  if (item.status!=='Pendiente') return;
  const current=product(item.product);
  if (statusValue==='Aprobado') {
    item.before=current.cost;
    current.cost=item.after;
  }
  Object.assign(item,{status:statusValue,decisionDate:demo.today,person:operator(),reason:statusValue==='Aprobado' ? 'Lista comercial aprobada' : 'Cambio rechazado en revisión'});
  if (!demo.changes.some((entry)=>entry.provider===item.provider && entry.status==='Pendiente')) get('providers',item.provider).status='Lista revisada';
}
commands['price-state'] = (id,statusValue)=> {
  resolveCost(get('changes',id),statusValue);
  complete(statusValue==='Aprobado' ? 'Costo de compra actualizado.' : 'Cambio rechazado.');
};
screens['price-bulk'] = () => {
  const entries=priceSelection().filter((item)=>item.status==='Pendiente');
  const ids=new Set();
  const changes=entries.filter((item)=>{if(ids.has(item.product)) return false; ids.add(item.product); return true;});
  if (!changes.length) return notify('No hay cambios pendientes en esta selección.');
  show('Vista previa de aprobación masiva',form('price-bulk','<p class="notice">Se propone un cambio por producto. Si hay varias listas para un SKU, se muestra la propuesta más reciente de la selección.</p>'
    +table(['Aplicar','Producto','Costo vigente','Costo propuesto','Margen futuro'],changes.map((item)=>{
      const current=product(item.product);
      return [`<input aria-label="Aprobar ${esc(current.name)}" type="checkbox" name="change" value="${item.id}" checked>`,esc(current.name),clp(current.cost),clp(item.after),num(priceMargin(current.sale,item.after))+'%'];
    })),'Aprobar seleccionados'),true);
};
forms['price-bulk'] = (values)=>{
  const changes=values.getAll('change').map((id)=>get('changes',id)).filter((item)=>item?.status==='Pendiente');
  if (!changes.length) return 'Selecciona al menos un cambio pendiente.';
  changes.forEach((item)=>resolveCost(item,'Aprobado'));
  complete(num(changes.length)+' costos aprobados.');
};
screens['price-trend'] = (id) => {
  const current=product(id || demo.products[0].id);
  const entries=priceHistory().filter((item)=>item.product===current.id && item.kind==='Costo de compra').reverse();
  show('Evolución del costo de compra',`<label>Producto <select data-price-trend>${choose(productOptions(),current.id)}</select></label>`
    + '<ol class="price-timeline">'+entries.map((item)=>`<li><time>${date(item.date)}</time><strong>${clp(item.before)} → ${clp(item.after)}</strong><small>${vendorName(item.provider)} · ${esc(item.reason)}</small></li>`).join('')
    +`<li><strong>Costo vigente · ${clp(current.cost)}</strong></li></ol>`,true);
};
document.addEventListener('change',(event)=>{ if (event.target.hasAttribute('data-price-trend')) screens['price-trend'](event.target.value); });
const mySupplier = () => get('providers',supplierId());
const myCatalog = () => demo.tradeCatalog.filter((entry)=>entry.provider===supplierId());
const supplierContext = (title,description,actions='') => head(title,description,actions,`<label class="supplier-context">Proveedor de demostración <select data-supplier>${choose(vendorChoices(),supplierId())}</select></label>`);
document.addEventListener('change',(event)=>{
  if (!event.target.hasAttribute('data-supplier')) return;
  state.supplier=event.target.value;
  refresh();
});
dashboards.Proveedor = () => supplierContext('Panel comercial','Gestiona las publicaciones y solicitudes de '+mySupplier().name+'.')
  +metrics(metric('box','Referencias',myCatalog().length,'En mi catálogo'),metric('card','Ofertas',tradeOffersFor().length,'Publicaciones ficticias'),metric('calendar','Solicitudes',visitsFor().filter((v)=>v.status==='Solicitada').length,'Esperan respuesta'))
  +`<div class="grid">${panel('Solicitudes recientes',visitRows(visitsFor().slice(0,4)),link('supplier-requests','Ver solicitudes'))}
  ${panel('Publicaciones recientes',body(tradeOffersFor().slice(0,3).map((item)=>listRow('card',esc(item.name),date(item.date),pill(item.status))).join('') || emptyRoleList('Aún no hay ofertas.')),link('supplier-offers','Ver ofertas'))}</div>`;
layouts['supplier-catalog'] = () => supplierContext('Mi catálogo','Registra referencias y comunica disponibilidad declarada.',action('supplier-item','Registrar producto','plus','primary'))
  +panel('Referencias comerciales',supplierCatalogRows(myCatalog(),true));
layouts['supplier-prices'] = () => supplierContext('Actualización de precios','Publica una lista ficticia para que la clínica valide sus cambios.',action('supplier-list','Cargar lista','upload','primary'))
  + panel('Historial de publicaciones',table(['Origen','Fecha','Cambios','Observaciones'],demo.tradeLists.filter((item)=>item.provider===supplierId()).map((item)=>[esc(item.source),date(item.date),item.count,item.issues.length])));
layouts['supplier-offers'] = () => supplierContext('Ofertas','Publica condiciones comerciales ficticias.',action('offer-new','Publicar oferta','plus','primary'))+panel('Mis ofertas',offerRows(tradeOffersFor()));
layouts['supplier-requests'] = () => supplierContext('Solicitudes comerciales','Revisa visitas, cotizaciones y consultas de la clínica.')+panel('Solicitudes y respuestas',visitRows(visitsFor()))+panel('Consultas en la bandeja',table(['Fecha','Proveedor','Remitente','Asunto','Adjunto','Acciones'],messageRows()));
layouts['supplier-orders'] = () => supplierContext('Órdenes de compra','Consulta pedidos simulados de la clínica.')+panel('Órdenes recibidas',table(['Orden','Fecha','Productos','Unidades','Total','Estado'],demo.orders.filter((item)=>item.provider===supplierId()).map((item)=>[
  item.id,date(item.date),item.lines.map((line)=>esc(product(line.product).name)).join('<br>'),num(item.lines.reduce((sum,line)=>sum+line.qty,0)),clp(orderTotal(item)),status(item.status)
])));
layouts['supplier-visits'] = () => supplierContext('Agenda de visitas','Coordina tu agenda comercial con la clínica.')+tradeCalendar();
layouts['supplier-messages'] = () => supplierContext('Mensajes','Revisa las conversaciones de la clínica.',action('trade-message','Nuevo mensaje','plus'))+panel('Conversaciones',table(['Fecha','Proveedor','Remitente','Asunto','Adjunto','Acciones'],messageRows()));
screens['supplier-item'] = (id) => {
  const item=tradeCatalog(id);
  const number=(label,name,value,min=0)=>field(label,input(name,'number',value,`min="${min}" max="10000000" step="1"`));
  show(item?'Editar referencia comercial':'Registrar referencia comercial',form('supplier-item',existing('id',id || '')
    +field('Nombre comercial',input('name','text',item?.name,'maxlength="100"'))+field('SKU',input('sku','text',item?.sku,'maxlength="45"'))
    +number('Costo ofrecido (CLP)','cost',item?.cost ?? 0)+number('Cantidad mínima','min',item?.min ?? 1,1)+number('Despacho (días)','days',item?.days ?? 1)
    +field('Disponibilidad',select('availability',['Disponible','Por confirmar','Agotado'],item?.availability)),'Publicar referencia'),true);
};
forms['supplier-item'] = (values) => {
  if (state.role!=='Proveedor') return 'Selecciona el rol Proveedor.';
  const id=valueText(values,'id');
  const vendor=supplierId();
  const current=tradeCatalog(id);
  if (current && current.provider!==vendor) return 'Selecciona una referencia de tu catálogo.';
  const sku=valueText(values,'sku');
  const name=valueText(values,'name');
  if (!sku || !name) return 'Completa el SKU y el nombre.';
  if (myCatalog().some((item)=>item.id!==id && item.sku.toLowerCase()===sku.toLowerCase())) return 'La referencia ya existe.';
  const equivalent=demo.products.find((item)=>item.sku===sku && item.name===name);
  const data={provider:vendor,product:equivalent?.id || null,name,sku,cost:Number(values.get('cost')),min:Number(values.get('min')),days:Number(values.get('days')),availability:valueText(values,'availability'),updated:demo.today};
  if (current) Object.assign(current,data);
  else demo.tradeCatalog.push({id:cryptoId('catalog'),...data});
  announce('Proveedores',vendorName(vendor)+' actualizó su catálogo','proveedores','Perfiles','trade-profile|'+vendor);
  complete('Referencia publicada en el catálogo comercial.');
};
screens['supplier-list'] = () => show('Publicar lista comercial',form('supplier-list',
  '<p class="notice">La muestra toma los SKU y costos del catálogo comercial. Solo los costos aprobados por administración modifican el inventario.</p>'
  +'<label>Archivo Excel o CSV (opcional)<input name="file" type="file" accept=".xls,.xlsx,.csv"></label>'
  +field('Referencia de lista',input('source','text','Lista comercial de demostración','maxlength="110"')),'Publicar para revisión'));
forms['supplier-list'] = (values) => {
  if (state.role!=='Proveedor') return 'Selecciona el rol Proveedor.';
  const file=values.get('file');
  if (file?.name && !/\.(xlsx?|csv)$/i.test(file.name)) return 'Selecciona un archivo Excel o CSV.';
  const preview=validatePriceList(supplierId(),valueText(values,'source')+(file?.name ? ' · '+file.name : ''),myCatalog().map((item)=>({sku:item.sku,cost:item.cost})));
  publishList(preview);
  complete('Lista enviada a administración.');
};
screens['offer-new'] = () => show('Publicar oferta ficticia',form('offer-new',field('Referencia',select('catalog',myCatalog().map((item)=>[item.id,item.name])))
  +field('Descripción',input('name','text','','maxlength="100"'))+field('Descuento (%)',input('discount','number','','min="1" max="99" step="1"'))
  +field('Expiración',input('expires','date',demo.today,`min="${demo.today}"`))+field('Condiciones comerciales',input('conditions','text','','maxlength="150"')),'Publicar oferta'));
forms['offer-new'] = (values) => {
  const item=tradeCatalog(valueText(values,'catalog'));
  const name=valueText(values,'name'),conditions=valueText(values,'conditions');
  if (state.role!=='Proveedor' || item?.provider!==supplierId() || !name || !conditions) return 'Completa la referencia, la descripción y las condiciones.';
  const offer={id:cryptoId('offer'),provider:supplierId(),catalog:item.id,name,discount:Number(values.get('discount')),expires:valueText(values,'expires'),conditions,date:demo.today,status:'Disponible'};
  demo.tradeOffers.unshift(offer);
  announce('Proveedores','Nueva oferta · '+name,'proveedores','Ofertas');
  complete('Oferta visible en el centro de proveedores.');
};

const operationalOverview = () => `<section class="workflow-overview" aria-labelledby="workflow-title"><div class="client-section-heading"><h2 id="workflow-title">Operación y abastecimiento</h2></div>
  <div class="workflow-grid">${[
    ['Inventario','Diferencias por conciliar',discrepancies().length,'inventario','Conciliación de inventario','box'],
    ['Precios','Costos pendientes',pendingPrices().length,'precios','Comparador','arrows'],
    ['Proveedores','Ofertas disponibles',demo.tradeOffers.filter((item)=>item.status==='Disponible').length,'proveedores','Ofertas','truck'],
    ['Compras','Órdenes abiertas',openOrders().length,'ordenes','','bag'],
    ['Visitas','Visitas confirmadas',demo.tradeVisits.filter((item)=>item.status==='Confirmada').length,'proveedores','Visitas comerciales','calendar'],
    ['Farmacia','Publicaciones vigentes',publicItems().length,'farmacia','','medical']
  ].map(([label,note,count,path,tab,glyph])=>`<a class="metric work-metric" href="#${path}" data-work="${path}|${tab}"><div class="row">${label}${tile(glyph)}</div><strong>${count}</strong><small>${note}</small></a>`).join('')}</div></section>`
  + panel('Actividad comercial reciente',body(demo.workNotifications.slice(0,5).map((item)=>listRow('bell',esc(item.title),item.category,icon('chevron'),'work-notification|'+item.id)).join('') || emptyRoleList('Las listas, ofertas y visitas nuevas aparecerán aquí.')));
const defaultNotifications=screens.notifications;
const notificationCategories=['Inventario','Precios','Proveedores','Compras','Visitas comerciales','Farmacia'];
const baselineNotifications=() => [
  ['inventory','Inventario',discrepancies().length+' diferencias de inventario','inventario','Conciliación de inventario'],
  ['price','Precios',pendingPrices().length+' costos pendientes','precios','Comparador'],
  ['offers','Proveedores','Consultar ofertas comerciales','proveedores','Ofertas'],
  ['order','Compras',openOrders().length+' órdenes por recibir','ordenes',''],
  ['visit','Visitas comerciales','Consultar agenda comercial','proveedores','Visitas comerciales'],
  ['pharmacy','Farmacia',publicItems().length+' productos publicados','farmacia','']
].map(([id,category,title,route,tab])=>({id,category,title,route,tab,read:Boolean(state.noticeRead?.[id])}));
screens.notifications = () => {
  if (state.role!=='Administrador') return defaultNotifications();
  const entries=[...demo.workNotifications,...baselineNotifications()];
  const category=state.noticeCategory || '';
  show('Centro de notificaciones',`<label>Categoría <select data-notice-filter>${choose([['','Todas las categorías'],...notificationCategories],category)}</select></label>`
    + buttons(action('notice-read-all','Marcar todas como leídas','check'))
    + (entries.filter((item)=>!category || item.category===category).map((item)=>listRow('bell',esc(item.title),item.category,pill(item.read ? 'Leída' : 'Pendiente',item.read?'':'info'),'work-notification|'+item.id)).join('') || emptyRoleList('Sin notificaciones para esta categoría.')),true);
};
document.addEventListener('change',(event)=>{ if (event.target.hasAttribute('data-notice-filter')) { state.noticeCategory=event.target.value; screens.notifications(); overlay.querySelector('[data-notice-filter]').focus(); } });
commands['work-notification'] = (id) => {
  const item=[...demo.workNotifications,...baselineNotifications()].find((entry)=>entry.id===id);
  if (!item) return;
  const notice=demo.workNotifications.find((entry)=>entry.id===id);
  if (notice) notice.read=true;
  else (state.noticeRead ||= {})[id]=true;
  state.read=![...demo.workNotifications,...baselineNotifications()].some((entry)=>!entry.read);
  if (overlay.open) overlay.close();
  if (item.record) {
    const [key,...args]=item.record.split('|');
    refresh();
    screens[key]?.(...args);
  } else goWork(item.route,item.tab);
};
commands['notice-read-all'] = () => {
  demo.workNotifications.forEach((item)=>{item.read=true;});
  state.noticeRead=Object.fromEntries(baselineNotifications().map((item)=>[item.id,true]));
  state.read=true;
  refresh();
  screens.notifications();
};
if (route().startsWith('/cliente/')) state.role='Cliente';
else if (route().startsWith('supplier-')) state.role='Proveedor';
render();
