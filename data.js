const demo = {
  today: '2026-12-10',
  providers: [
    { id: 'dp', name: 'Deprovet', initials: 'DP', category: 'Nutrición e insumos clínicos', updated: '2026-12-10', status: 'Lista por revisar', offer: '12% simulado en compra por caja de antiparasitarios', email: 'deprovet@example.test' },
    { id: 'co', name: 'Corso', initials: 'CO', category: 'Farmacia e insumos de consulta', updated: '2026-12-09', status: 'Lista revisada', offer: 'Despacho simulado sin costo sobre $150.000', email: 'corso@example.test' },
    { id: 'ja', name: 'Jacolen', initials: 'JA', category: 'Nutrición y cuidado veterinario', updated: '2026-12-08', status: 'Oferta vigente', offer: '10% simulado en nutrición de recuperación', email: 'jacolen@example.test' }
  ],
  products: [
    { id: 'p1', name: 'Bruma Vet', sku: 'FAR-014', category: 'Farmacia', stock: 3, min: 10, physical: 2, provider: 'dp', cost: 6800, sale: 11990, lot: 'AP-021', expires: '2026-12-28', catalog: {brand:'Bosque Vet',presentation:'Caja de 4 unidades',description:'Medicamento ficticio de uso veterinario. Consulta las condiciones con la clínica.',dispensing:'Requiere receta veterinaria',publication:'Publicado',review:'Revisado',updated:'2026-12-10',art:'box'} },
    { id: 'p2', name: 'Jeringa estéril 3 ml', sku: 'INS-027', category: 'Insumos', stock: 0, min: 25, physical: 0, provider: 'co', cost: 230, sale: 450, lot: 'JE-117', expires: '2027-07-14' },
    { id: 'p3', name: 'Pradera húmedo', sku: 'NUT-008', category: 'Nutrición', stock: 6, min: 12, physical: 8, provider: 'ja', cost: 3200, sale: 5790, lot: 'NU-306', expires: '2026-12-21', catalog: {brand:'Pradera Animal',presentation:'Lata de 195 g',description:'Alimento húmedo ficticio en envase individual.',dispensing:'Artículo de cuidado',publication:'Publicado',review:'Revisado',updated:'2026-12-08',art:'tin'} },
    { id: 'p4', name: 'Solución fisiológica 500 ml', sku: 'INS-042', category: 'Insumos', stock: 32, min: 12, physical: 32, provider: 'co', cost: 1450, sale: 2590, lot: 'SF-088', expires: '2027-04-15' },
    { id: 'p7', name: 'Guantes de examen', sku: 'INS-053', category: 'Insumos', stock: 80, min: 20, physical: 80, provider: 'co', cost: 150, sale: 250, lot: 'GE-103', expires: '2028-04-13' },
    { id: 'p8', name: 'Gasas de uso clínico', sku: 'INS-054', category: 'Insumos', stock: 36, min: 10, physical: 36, provider: 'co', cost: 120, sale: 250, lot: 'GC-309', expires: '2028-07-03' },
    { id: 'p5', name: 'Espuma Clara', sku: 'FAR-031', category: 'Farmacia', stock: 19, min: 5, physical: 18, provider: 'dp', cost: 8250, sale: 14990, lot: 'SD-032', expires: '2027-08-05', catalog: {brand:'Bosque Vet',presentation:'Frasco de 250 ml',description:'Shampoo veterinario ficticio en frasco individual.',dispensing:'Revisión profesional',publication:'Publicado',review:'Revisado',updated:'2026-12-09',art:'bottle'} },
    { id: 'p6', name: 'Pradera felino', sku: 'NUT-021', category: 'Nutrición', stock: 14, min: 6, physical: 14, provider: 'ja', cost: 16200, sale: 26990, lot: 'FR-066', expires: '2027-02-12', catalog: {brand:'Pradera Animal',presentation:'Bolsa de 1,5 kg',description:'Alimento felino ficticio en envase resellable.',dispensing:'Artículo de cuidado',publication:'Publicado',review:'Revisado',updated:'2026-12-08',art:'pouch'} }
  ],
  changes: [
    { id: 'c1', product: 'p1', provider: 'dp', before: 6800, after: 7350, date: '2026-12-10', status: 'Pendiente' },
    { id: 'c2', product: 'p3', provider: 'ja', before: 3200, after: 2970, date: '2026-12-09', status: 'Pendiente' },
    { id: 'c3', product: 'p2', provider: 'co', before: 230, after: 250, date: '2026-12-09', status: 'Pendiente' },
    { id: 'c4', product: 'p5', provider: 'dp', before: 8100, after: 8250, date: '2026-12-08', status: 'Aprobado' }
  ],
  orders: [
    { id: 'OC-0048', provider: 'co', lines: [{product:'p2', qty:100, cost:230}], date: '2026-12-09', status:'En tránsito' },
    { id: 'OC-0049', provider: 'dp', lines: [{product:'p1', qty:24, cost:6800},{product:'p5',qty:8,cost:8250}], date: '2026-12-10', status:'Pendiente' },
    { id: 'OC-0047', provider: 'ja', lines: [{product:'p3', qty:36, cost:3200}], date: '2026-12-04', status:'Recibida' }
  ],
  clients: [
    { id:'u1', name:'Camila Rojas', commune:'Providencia', email:'camila@example.test', phone:'+56 9 0000 0101' },
    { id:'u2', name:'Matías Lagos', commune:'Ñuñoa', email:'matias@example.test', phone:'+56 9 0000 0102' },
    { id:'u3', name:'Fernanda Soto', commune:'La Reina', email:'fernanda@example.test', phone:'+56 9 0000 0103' },
    { id:'u4', name:'Javiera Muñoz', commune:'Macul', email:'javiera@example.test', phone:'+56 9 0000 0104' }
  ],
  patients: [
    { id:'v1', name:'Luna', species:'Canina', age:'4 años', weightKg:12, owner:'u1', seen:'2026-11-19', next:'2026-12-10', photo:'https://images.unsplash.com/photo-1558788353-f76d92427f16?auto=format&fit=crop&w=550&q=75', note:'Control preventivo. Familia refiere actividad habitual.' },
    { id:'v2', name:'Milo', species:'Felina', age:'2 años', owner:'u2', seen:'2026-11-28', next:'2026-12-10', photo:'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=550&q=75', note:'Seguimiento nutricional de demostración.' },
    { id:'v3', name:'Bruno', species:'Canina', age:'7 años', owner:'u3', seen:'2026-12-02', next:'2026-12-10', photo:'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=550&q=75', note:'Evaluación general registrada en la ficha de ejemplo.' },
    { id:'v4', name:'Nina', species:'Felina', age:'3 años', owner:'u4', seen:'2026-11-14', next:'2026-12-11', photo:'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=550&q=75', note:'Control anual de demostración.' },
    { id:'v5', name:'Oliva', species:'Felina', breed:'Mestiza', age:'2 años', owner:'u1', photo:'https://images.unsplash.com/photo-1495360010541-f48722b34f7d?auto=format&fit=crop&w=550&q=75' }
  ],
  staff: [
    { name:'Dra. Valentina Silva', role:'Veterinaria', hours:'Lun a vie · 09:00–14:00' },
    { name:'Dr. Sebastián Pérez', role:'Veterinario', hours:'Lun a vie · 13:00–18:00' },
    { name:'Paula Contreras', role:'Recepcionista', hours:'Lun a vie · 09:00–18:00' }
  ],
  appointments: [
    { id:'a1', patient:'v1', vet:0, service:'Control', date:'2026-12-10', time:'09:00', status:'Confirmada' },
    { id:'a2', patient:'v2', vet:0, service:'Vacuna', date:'2026-12-10', time:'11:00', status:'Pendiente' },
    { id:'a3', patient:'v3', vet:1, service:'Consulta', date:'2026-12-10', time:'15:30', status:'Confirmada' },
    { id:'a4', patient:'v4', vet:0, service:'Consulta', date:'2026-12-11', time:'10:00', status:'Confirmada' },
    { id:'a5', patient:'v1', vet:1, service:'Vacuna', date:'2026-12-11', time:'13:30', status:'Pendiente' },
    { id:'a6', patient:'v5', vet:1, service:'Vacuna', date:'2026-12-12', time:'15:30', status:'Pendiente' }
  ],
  movements: [
    {product:'p3', date:'2026-12-04', qty:36, reason:'Recepción OC-0047'},
    {product:'p1', date:'2026-12-09', qty:-2, reason:'Salida de demostración'}
  ],
  sales: [
    {id:'VP-102', customer:'Camila Rojas', service:'Consulta preventiva', total:25000, date:'2026-12-10', status:'Pagado', type:'Servicio'},
    {id:'VP-103', customer:'Matías Lagos', service:'Vacuna y control', total:38500, date:'2026-12-10', status:'Pendiente', type:'Presupuesto'},
    {id:'VP-104', customer:'Fernanda Soto', service:'Evaluación general', total:30000, date:'2026-12-09', status:'Pagado', type:'Servicio'},
    {id:'VP-105', customer:'Javiera Muñoz', service:'Perfil de laboratorio', total:49000, date:'2026-12-08', status:'Anulado', type:'Presupuesto'}
  ],
  revenue: [1430000,1680000,1580000,1930000,2110000,2385000]
};

demo.products.find((item) => item.id === 'p1').catalog.priceKind = 'weight';
Object.assign(demo.products.find((item) => item.id === 'p6').catalog,{priceKind:'source',sourceAdjustment:3000});
