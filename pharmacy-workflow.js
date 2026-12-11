const pharmacyTabs = ['Resumen','Catálogo','Inventario','Precios','Publicaciones','Solicitudes','Historial'];
const pharmacyItems = () => demo.products.filter((item) => item.category === 'Farmacia' || item.catalog);
const pharmacyAdmin = () => state.role === 'Administrador';
const catalogStatus = (item) => pill(item.catalog?.publication || 'Borrador',item.catalog?.publication === 'Publicado' ? 'good' : 'info');
const logPharmacy = (item,event,before=null,after=null) => demo.pharmacyHistory.unshift({
  product:item.id,event,before,after,date:demo.today,person:state.role === 'Veterinario' ? demo.staff[0].name : 'Administración'
});
const pharmacyLog = () => table(['Fecha','Producto','Cambio','Anterior','Actual','Responsable'], demo.pharmacyHistory.map((entry) => [
  date(entry.date),esc(product(entry.product).name),esc(entry.event),entry.before === null ? '—' : clp(entry.before),entry.after === null ? '—' : clp(entry.after),esc(entry.person)
]));
const pharmacyCatalogRows = (items) => table(['Producto','SKU','Precio público','Disponibilidad','Publicación','Revisión','Acciones'],items.map((item) => [
  productCell(item),esc(item.sku),clp(item.sale),availabilityBadge(item),catalogStatus(item),pill(item.catalog?.review || 'Pendiente','info'),
  action('pharmacy-edit|'+item.id,'Editar')+action('pharmacy-manage|'+item.id,'Revisar ficha')
]));
layouts.farmacia = () => {
  const tab = state.tab.pharmacyAdmin || pharmacyTabs[0];
  const items = pharmacyItems();
  const pending = items.filter((item) => item.catalog?.pendingSale !== undefined);
  const published = publicItems().length;
  const review = items.filter((item) => item.catalog?.review !== 'Revisado').length;
  let content;
  if (tab === 'Catálogo') {
    content = toolsFor(search('Buscar producto, marca o SKU'))
      + panel('Productos registrados',pharmacyCatalogRows(items.filter((item) => matches(item.name,item.sku,item.catalog?.brand))));
  } else if (tab === 'Inventario') {
    content = panel('Existencias y lotes',table(['Producto','Stock','Mínimo','Lote','Vencimiento','Proveedor','Costo interno','Acciones'],items.map((item) => [
      productCell(item),num(item.stock),num(item.min),esc(item.lot),date(item.expires),provider(item.provider),clp(item.cost),
      action('product|'+item.id,'Ver movimientos')+action('pharmacy-edit|'+item.id,'Editar')
    ])),link('inventario','Inventario central'));
  } else if (tab === 'Precios') {
    content = panel('Precios públicos',table(['Producto','Costo interno','Precio anterior','Precio vigente','Propuesto','Última actualización','Acciones'],items.map((item) => {
      const previous = demo.pharmacyHistory.find((entry) => entry.product === item.id && entry.event === 'Precio público aprobado');
      return [productCell(item),clp(item.cost),previous ? clp(previous.before) : '—',clp(item.sale),item.catalog?.pendingSale === undefined ? '—' : clp(item.catalog.pendingSale),date(item.catalog?.updated),
        action('pharmacy-price|'+item.id,'Proponer precio')+(item.catalog?.pendingSale === undefined ? '' : action('pharmacy-price-review|'+item.id,'Revisar propuesta','check'))];
    }))) + '<div class="dashboard-section"></div>' + panel('Historial de modificaciones',pharmacyLog());
  } else if (tab === 'Publicaciones') {
    content = panel('Revisión y publicación',pharmacyCatalogRows(items));
  } else if (tab === 'Solicitudes') {
    content = panel('Bandeja de la clínica',table(['Solicitud','Producto','Tipo','Fecha','Estado','Presupuesto','Acciones'],demo.pharmacyRequests.map((entry) => [
      entry.id,esc(entry.name),entry.kind,date(entry.date),pill(entry.status,'info'),entry.quote === null ? '—' : clp(entry.quote),
      action('pharmacy-request-detail|'+entry.id,'Ver solicitud')+action('pharmacy-request-review|'+entry.id,'Revisar')
    ])));
  } else if (tab === 'Historial') {
    content = panel('Actividad de farmacia',pharmacyLog())+'<div class="dashboard-section"></div>'+panel('Movimientos de inventario',table(['Fecha','Producto','Unidades','Movimiento'],demo.movements.filter((entry) => items.some((item) => item.id === entry.product)).map((entry) => [date(entry.date),esc(product(entry.product).name),signed(entry.qty),esc(entry.reason)])));
  } else {
    content = metrics(
      metric('medical','Registrados',items.length,'Inventario compartido'),metric('check','Publicados',published,'Visibles en el portal'),metric('file','Borradores',items.filter((item) => !item.catalog || item.catalog.publication === 'Borrador').length,'Sin publicar'),
      metric('box','Agotados',items.filter((item) => !item.stock).length,'Sin existencias'),metric('arrows','Precios pendientes',pending.length,'Por aprobar'),metric('alert','Fichas por revisar',review,'Revisión profesional pendiente'),
      metric('bell','Solicitudes recibidas',demo.pharmacyRequests.filter((item) => item.status === pharmacyRequestStates[0]).length,'Consultas nuevas'))
      + `<div class="grid">${panel('Actividad reciente',pharmacyLog())}${panel('Valorización comercial ficticia',body(details([
        ['Valor al costo',clp(items.reduce((sum,item) => sum+item.stock*item.cost,0))],
        ['Valor a precio público',clp(items.reduce((sum,item) => sum+item.stock*item.sale,0))],
        ['Vencimientos próximos',num(items.filter(expiresSoon).length)]
      ])))}</div>`;
  }
  return head('Farmacia veterinaria','Gestiona el catálogo compartido, sus precios públicos y las consultas de propietarios.',action('pharmacy-visit','Ver como cliente','users')+action('pharmacy-edit','Registrar producto','plus','primary'))
    + '<p class="notice">Propuesta futura con datos ficticios, sujeta a investigar los requisitos sanitarios y legales aplicables en Chile.</p>'
    + tabs('pharmacyAdmin',pharmacyTabs)+content;
};

const catalogDraft = (item) => ({
  brand:'',presentation:'',description:'',reference:'',image:'',art:'box',dispensing:dispensingOptions[1],
  publication:'Borrador',review:'Pendiente',updated:demo.today,...item?.catalog
});
const valueText = (values,key) => String(values.get(key) ?? '').trim();

screens['pharmacy-edit'] = (id) => {
  if (!pharmacyAdmin()) return;
  const item = id ? product(id) : undefined;
  const catalog = catalogDraft(item);
  const text = (label,key,value,attrs='maxlength="120"') => field(label,input(key,'text',value,attrs));
  const optional = (label,key,type,value) => field(label,`<input name="${key}" type="${type}" value="${esc(value)}" maxlength="300">`);
  const number = (label,key,value) => field(label,input(key,'number',value,'min="0" max="100000000" step="1"'));
  const pair = (...fields) => `<div class="form-grid">${fields.join('')}</div>`;
  show(item ? 'Editar producto' : 'Registrar producto',form('pharmacy-product',existing('id',item?.id || '')
    + '<h3>Información general</h3>'+pair(text('Nombre comercial','name',item?.name),text('Marca o laboratorio','brand',catalog.brand))
    + pair(field('Categoría',select('category',catalogCategories,item?.category)),text('Presentación','presentation',catalog.presentation))
    + pair(text('SKU','sku',item?.sku,'maxlength="40"'),optional('Referencia oficial (opcional)','reference','url',catalog.reference))
    + field('Descripción informativa','<textarea name="description" maxlength="350" required>'+esc(catalog.description)+'</textarea>')
    + field('Imagen ilustrativa (opcional)','<input name="image" type="file" accept="image/png,image/jpeg,image/webp,image/gif">')
    + `<img class="upload-preview" alt="Vista previa de la imagen" data-image-preview ${catalog.image ? `src="${esc(catalog.image)}"` : 'hidden'}>`
    + '<h3>Información comercial</h3>'+pair(number('Costo de compra interno','cost',item?.cost ?? 0),number(item ? 'Precio público propuesto' : 'Precio público inicial','sale',catalog.pendingSale ?? item?.sale ?? 0))
    + pair(field('Proveedor',select('provider',providerOptions(),item?.provider)),field('Última actualización',`<input value="${date(catalog.updated)}" readonly>`))
    + '<h3>Inventario</h3>'+pair(number('Stock','stock',item?.stock ?? 0),number('Stock mínimo','min',item?.min ?? 0))
    + pair(text('Lote','lot',item?.lot,'maxlength="40"'),field('Vencimiento',input('expires','date',item?.expires || demo.today)))
    + `<p class="muted" data-availability>Disponibilidad: ${publicAvailability(item || {stock:0,min:0})}</p>`
    + '<h3>Dispensación y publicación</h3>'+pair(field('Condición de dispensación',select('dispensing',dispensingOptions,catalog.dispensing)),field('Revisión profesional',`<input value="${esc(catalog.review)}" readonly>`))
    + '<p class="muted">Las fichas nuevas y los cambios en información pública requieren revisión. Los cambios de precio se aprueban desde Precios.</p>',
    item ? 'Guardar cambios' : 'Guardar borrador'),true);
};

forms['pharmacy-product'] = (values) => {
  if (!pharmacyAdmin()) return;
  const id = valueText(values,'id');
  const item = id ? product(id) : null;
  const old = catalogDraft(item);
  const info = Object.fromEntries(['brand','presentation','description','reference','dispensing'].map((key) => [key,valueText(values,key)]));
  const fields = Object.fromEntries(['name','sku','category','provider','lot','expires'].map((key) => [key,valueText(values,key)]));
  if (!fields.name || !fields.sku || !fields.lot || !info.brand || !info.presentation || !info.description) return 'Completa los campos obligatorios.';
  if (demo.products.some((entry) => entry.id !== id && entry.sku.toLowerCase() === fields.sku.toLowerCase())) return 'Ya existe un producto con ese SKU.';
  if (info.reference && !/^https:\/\//i.test(info.reference)) return 'Ingresa una referencia que comience con https://.';
  const upload = values.get('image');
  if (upload?.size && (!['image/png','image/jpeg','image/webp','image/gif'].includes(upload.type) || upload.size > 2_000_000)) return 'Selecciona una imagen PNG, JPEG, WebP o GIF de hasta 2 MB.';
  const save = (image) => {
    const changed = !item?.catalog || image !== old.image || fields.name !== item.name || fields.category !== item.category || Object.keys(info).some((key) => info[key] !== old[key]);
    const catalog = {...old,...info,image};
    if (changed) Object.assign(catalog,{review:'Pendiente',publication:'Borrador',updated:demo.today});
    const sale = Number(values.get('sale'));
    if (item && sale !== item.sale) catalog.pendingSale = sale;
    else delete catalog.pendingSale;
    const stock = Number(values.get('stock'));
    const difference = stock-(item?.stock ?? 0);
    const record = item || {id:cryptoId('p'),sale,stock:0,physical:0};
    const physical = item ? item.physical + difference : stock;
    Object.assign(record,fields,{min:Number(values.get('min')),physical:Math.max(physical,0),cost:Number(values.get('cost')),catalog});
    if (!item) demo.products.push(record);
    if (difference) recordStock(record,difference,item ? 'Ajuste de inventario' : 'Entrada inicial',item ? 'Ajuste desde farmacia' : 'Alta desde farmacia');
    if (difference && !changed) catalog.updated = demo.today;
    logPharmacy(record,item ? 'Ficha editada' : 'Borrador registrado');
    if (catalog.pendingSale !== undefined && catalog.pendingSale !== old.pendingSale) logPharmacy(record,'Precio público propuesto',record.sale,catalog.pendingSale);
    complete(item ? 'Cambios guardados.' : 'Producto registrado como borrador.');
  };
  if (!upload?.size) save(old.image);
  else {
    const reader = new FileReader();
    reader.onload = () => { if (pharmacyAdmin()) save(reader.result); };
    reader.onerror = () => notify('La imagen no se pudo leer.');
    reader.readAsDataURL(upload);
  }
};

screens['pharmacy-manage'] = (id) => {
  if (!pharmacyAdmin()) return;
  const item = product(id);
  const catalog = catalogDraft(item);
  show('Revisión de la ficha',details([['Producto',esc(item.name)],['Publicación',catalogStatus(item)],['Revisión',esc(catalog.review)],['Dispensación',esc(catalog.dispensing)],['Precio público',clp(item.sale)]])
    + buttons(action('pharmacy-edit|'+id,'Editar ficha'),item.catalog ? action('pharmacy-preview|'+id,'Vista previa') : '',
      item.catalog && catalog.review === 'Pendiente' ? action('pharmacy-transition|'+id+'|submit','Enviar a revisión','file','primary') : '',
      catalog.review === 'En revisión' ? action('pharmacy-transition|'+id+'|review','Marcar como revisado','check','primary') : '',
      catalog.review === 'Revisado' && catalog.publication !== 'Publicado' ? action('pharmacy-transition|'+id+'|publish','Publicar','check','primary') : '',
      catalog.publication === 'Publicado' ? action('pharmacy-transition|'+id+'|hide','Ocultar producto','close') : ''),true);
};
screens['pharmacy-preview'] = (id) => {
  if (!pharmacyAdmin()) return;
  const item = product(id);
  show('Vista previa del catálogo',productArt(item)+details([['Nombre',esc(item.name)],['Marca',esc(item.catalog.brand)],['Presentación',esc(item.catalog.presentation)],['Precio público',clp(item.sale)],['Disponibilidad',availabilityBadge(item)],['Dispensación',dispensingBadge(item)],['Actualizado',date(item.catalog.updated)]])
    + `<p>${esc(item.catalog.description)}</p>`+action('pharmacy-manage|'+id,'Volver a revisión'),true);
};
commands['pharmacy-transition'] = (id,transition) => {
  if (!pharmacyAdmin()) return;
  const item = product(id);
  const catalog = item?.catalog;
  if (!catalog) return;
  const steps = {
    submit:[catalog.review === 'Pendiente',{review:'En revisión'},'Ficha enviada a revisión'],
    review:[catalog.review === 'En revisión',{review:'Revisado'},'Revisión profesional simulada'],
    publish:[catalog.review === 'Revisado' && catalog.publication !== 'Publicado',{publication:'Publicado'},'Producto publicado'],
    hide:[catalog.publication === 'Publicado',{publication:'Oculto'},'Producto oculto']
  };
  const [allowed,changes,message] = steps[transition];
  if (!allowed) return;
  Object.assign(catalog,changes,{updated:demo.today});
  logPharmacy(item,message);
  if (transition === 'publish' || transition === 'hide') announce('Farmacia',message+' · '+item.name,'farmacia','',`pharmacy-manage|${id}`);
  refresh();
  screens['pharmacy-manage'](id);
};
commands['pharmacy-visit'] = () => openRole('Cliente',pharmacyPath);

screens['pharmacy-price'] = (id) => {
  if (!pharmacyAdmin()) return;
  const item = product(id);
  show('Proponer precio público',form('pharmacy-price',existing('id',id)
    + details([['Costo interno',clp(item.cost)],['Precio público vigente',clp(item.sale)]])
    + field('Precio público propuesto (CLP)',input('sale','number',item.catalog?.pendingSale ?? item.sale,'min="0" max="100000000" step="1"')),'Enviar para aprobación'));
};
forms['pharmacy-price'] = (values) => {
  if (!pharmacyAdmin()) return;
  const item = product(valueText(values,'id'));
  const sale = Number(values.get('sale'));
  if (sale === item.sale) return 'El precio propuesto debe ser diferente del vigente.';
  item.catalog ||= catalogDraft();
  item.catalog.pendingSale = sale;
  logPharmacy(item,'Precio público propuesto',item.sale,sale);
  complete('Propuesta registrada para aprobación.');
};
screens['pharmacy-price-review'] = (id) => {
  if (!pharmacyAdmin()) return;
  const item = product(id);
  if (item?.catalog?.pendingSale === undefined) return;
  show('Aprobar precio público',details([['Producto',esc(item.name)],['Costo interno',clp(item.cost)],['Precio público vigente',clp(item.sale)],['Precio propuesto',clp(item.catalog.pendingSale)]])
    + buttons(action('pharmacy-price-state|'+id+'|approve','Aprobar precio','check','primary'),action('pharmacy-price-state|'+id+'|reject','Rechazar propuesta','close')));
};
commands['pharmacy-price-state'] = (id,decision) => {
  if (!pharmacyAdmin()) return;
  const item = product(id);
  if (item?.catalog?.pendingSale === undefined) return;
  const proposed = item.catalog.pendingSale;
  const approved = decision === 'approve';
  logPharmacy(item,approved ? 'Precio público aprobado' : 'Propuesta de precio rechazada',item.sale,proposed);
  if (approved) {
    item.sale = proposed;
    item.catalog.updated = demo.today;
  }
  delete item.catalog.pendingSale;
  complete(approved ? 'Precio público actualizado.' : 'Propuesta rechazada.');
};

screens['pharmacy-request'] = (id) => {
  const item = publicItems().find((entry) => entry.id === id);
  if (!item || state.role !== 'Cliente') return;
  show('Consultar a la clínica',form('pharmacy-request',existing('id',id)
    + details([['Producto',esc(item.name)],['Presentación',esc(item.catalog.presentation)],['Dispensación',dispensingBadge(item)]])
    + field('Tipo de consulta',select('kind',['Consulta de disponibilidad','Solicitud de información'],''))
    + '<p class="notice">La clínica revisará esta consulta de demostración según la condición de dispensación del producto.</p>','Enviar consulta'));
};
forms['pharmacy-request'] = (values) => {
  const item = publicItems().find((entry) => entry.id === values.get('id'));
  if (state.role !== 'Cliente' || !item) return 'El producto ya no está publicado.';
  const id = 'SOL-'+String(demo.pharmacyRequests.length+1).padStart(3,'0');
  demo.pharmacyRequests.unshift({id,product:item.id,name:item.name,owner:portalOwner().id,kind:valueText(values,'kind'),status:pharmacyRequestStates[0],quote:null,date:demo.today,message:''});
  complete('Consulta recibida. Puedes seguirla en Mis solicitudes.');
};
const pharmacyRequest = (id) => demo.pharmacyRequests.find((entry) => entry.id === id && (pharmacyAdmin() || state.role === 'Cliente' && entry.owner === portalOwner().id));
screens['pharmacy-request-detail'] = (id) => {
  const entry = pharmacyRequest(id);
  if (!entry) return;
  show('Solicitud '+id,details([['Producto',esc(entry.name)],['Consulta',esc(entry.kind)],['Fecha',date(entry.date)],['Estado',pill(entry.status,'info')],['Presupuesto simulado',entry.quote === null ? 'Por informar' : clp(entry.quote)]])
    + (entry.message ? `<p>${esc(entry.message)}</p>` : '')
    + '<p class="notice">El estado corresponde a la consulta. La dispensación queda sujeta a revisión de la clínica.</p>'
    + (pharmacyAdmin() ? action('pharmacy-request-review|'+id,'Revisar solicitud') : link('ayuda','Contactar a la clínica')),true);
};
screens['pharmacy-request-review'] = (id) => {
  if (!pharmacyAdmin()) return;
  const entry = pharmacyRequest(id);
  if (!entry) return;
  show('Revisar '+id,form('pharmacy-request-review',existing('id',id)+details([['Producto',esc(entry.name)],['Dispensación',dispensingBadge(product(entry.product))]])
    + field('Estado',select('status',pharmacyRequestStates,entry.status))
    + field('Presupuesto simulado (CLP, opcional)',`<input name="quote" type="number" min="0" max="100000000" step="1" value="${entry.quote ?? ''}">`)
    + field('Respuesta informativa (opcional)',`<textarea name="message" maxlength="350">${esc(entry.message)}</textarea>`),'Guardar revisión'),true);
};
forms['pharmacy-request-review'] = (values) => {
  if (!pharmacyAdmin()) return;
  const entry = pharmacyRequest(values.get('id'));
  const statusValue = valueText(values,'status');
  if (!entry || !pharmacyRequestStates.includes(statusValue)) return 'Selecciona un estado válido.';
  const quote = valueText(values,'quote');
  Object.assign(entry,{status:statusValue,quote:quote === '' ? null : Number(quote),message:valueText(values,'message')});
  logPharmacy(product(entry.product),'Solicitud '+entry.id+' actualizada');
  complete('Revisión guardada. El cliente puede consultar el estado y el presupuesto.');
};
screens['pharmacy-document'] = (id) => {
  const entry = state.role === 'Cliente' && portalDocuments().find((item) => item.id === id);
  if (!entry) return;
  const visible = publicItems().find((item) => item.id === entry.product);
  show(entry.title,details([['Mascota',esc(patient(entry.patient).name)],['Profesional',demo.staff[entry.vet].name],['Fecha de emisión',date(entry.date)],['Estado',entry.status]])
    + '<p class="notice">Documento ficticio para mostrar cómo la clínica comparte información con el propietario.</p>'
    + (visible ? `<p>Producto asociado por el profesional</p>${publicLink(visible.id,'Consultar ficha del producto')}` : '')
    + link('ayuda','Contactar a la clínica'),true);
};
document.addEventListener('toggle',(event) => {
  if (event.target.matches?.('.catalog-filters') && event.target.isConnected) state.catalogFilters = event.target.open;
},true);
document.addEventListener('change',(event) => {
  const field = event.target;
  if (field.form?.dataset.form !== 'pharmacy-product' || field.name !== 'image') return;
  const file = field.files[0];
  const preview = field.form.querySelector('[data-image-preview]');
  if (!file || !['image/png','image/jpeg','image/webp','image/gif'].includes(file.type) || file.size > 2_000_000) return;
  const reader = new FileReader();
  reader.onload = () => { preview.src = reader.result; preview.hidden = false; };
  reader.readAsDataURL(file);
});
document.addEventListener('input',(event) => {
  const field = event.target;
  if (field.form?.dataset.form !== 'pharmacy-product' || !['stock','min'].includes(field.name)) return;
  const {stock,min} = field.form.elements;
  field.form.querySelector('[data-availability]').textContent = 'Disponibilidad: '+publicAvailability({stock:Number(stock.value),min:Number(min.value)});
});
