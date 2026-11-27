(function(){
'use strict';
/* =========================================================
   Vínculo Continuo · Prototipo Cajathon 2026 (Caja Trujillo, desafío NEG-03)
   Todo funciona en el navegador. Datos 100 % sintéticos.
   ========================================================= */
var APP='Vínculo Continuo',LEMA='La relación con el cliente continúa, aunque cambie el analista.';
var KEY='vc-demo-v3',SCHEMA=3,MIN_CASOS=2,PLAZO_HAB=3,VENTANA_RENOV=30,SIN_CONTACTO=30;
var THEME_KEY='vc-tema';
/* Logo oficial: assets/logo-caja-trujillo.png. Si el archivo no está, se muestra el nombre en texto
   (no se recrea el logotipo). */
var LOGO_SRC='assets/logo-caja-trujillo.png',LOGO_OK=false;
/* Cuentas ficticias SOLO para la demostración (autenticación simulada). */
var CUENTAS=[
  {email:'jorge.salazar@demo.cajathon',pass:'Saliente2026',rol:'saliente',uid:'AN-01'},
  {email:'ana.rojas@demo.cajathon',pass:'Entrante2026',rol:'entrante',uid:'AN-03'},
  {email:'luis.cabrera@demo.cajathon',pass:'Supervisor2026',rol:'supervisor',uid:'SU-01'}];
var GEN={'AN-01':'o','AN-02':'a','AN-03':'a','AN-04':'o','SU-01':'o'};
var S=null;
var UI={f:{},tab:{},src:{},wzErr:{},histF:'todo',lastRoute:''};

/* ---------- utilidades ---------- */
function pad(n){return (n<10?'0':'')+n}
function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function parse(s){var p=String(s).split('-');return new Date(+p[0],+p[1]-1,+p[2])}
function addD(s,n){var d=parse(s);d.setDate(d.getDate()+n);return iso(d)}
function diff(a,b){return Math.round((parse(b)-parse(a))/864e5)}
function addBiz(s,n){var d=parse(s),k=0;while(k<n){d.setDate(d.getDate()+1);var w=d.getDay();if(w!==0&&w!==6)k++}return iso(d)}
function validDate(s){return /^\d{4}-\d{2}-\d{2}$/.test(s||'')&&!isNaN(parse(s).getTime())}
var MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
function fmt(s){if(!s)return '—';var d=parse(s);return d.getDate()+' '+MES[d.getMonth()]+' '+d.getFullYear()}
function fmtc(s){if(!s)return '—';var d=parse(s);return d.getDate()+' '+MES[d.getMonth()]}
function rel(s){if(!s)return '—';var n=diff(S.hoy,s);if(n===0)return 'hoy';if(n===1)return 'mañana';if(n===-1)return 'ayer';return n>0?'en '+n+' días':'hace '+(-n)+' días'}
function hhmm(){var d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())}
function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function money(n){return 'S/ '+Number(n).toLocaleString('es-PE')}
function low(s){return String(s||'').toLowerCase()}
function ini(n){return String(n).split(' ').slice(0,2).map(function(x){return x[0]}).join('').toUpperCase()}
function pl(n,a,b){return n+' '+(n===1?a:b)}
function nid(p){S.seq[p]=(S.seq[p]||0)+1;return S.seq[p]}

var ICONS={
menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5"/>',
moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
chev:'<path d="m6 9 6 6 6-6"/>',
home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
transfer:'<path d="M4 8h14l-3.5-3.5"/><path d="M20 16H6l3.5 3.5"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18 14.8c1.8.7 3 2.5 3.5 5.2"/>',
card:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16c.6-1.5 1.8-2.3 3.2-2.3s2.6.8 3.2 2.3"/><path d="M14.5 10h4M14.5 13.5h3"/>',
tasks:'<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="m8 12 3 3 5-6"/>',
chart:'<path d="M5 20V11M11 20V5M17 20v-6M3 20h18"/>',
eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
bell:'<path d="M6 9a6 6 0 1 1 12 0c0 5 2 6.5 2 6.5H4S6 14 6 9"/><path d="M10 19a2 2 0 0 0 4 0"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
phone:'<path d="M5 3h3.5l1.5 4.5-2 1.5a12 12 0 0 0 7 7l1.5-2L21 15.5V19a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
chat:'<path d="M4 20l1.3-3.9A8 8 0 1 1 8.2 19z"/><path d="M9 10.5h6M9 13.5h4"/>',
pin:'<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
cal:'<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
x:'<path d="M6 6l12 12M18 6 6 18"/>',
refresh:'<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.5 4.5L20 16"/><path d="M20 20v-4h-4"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z"/>',
search:'<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
logout:'<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 16l-4-4 4-4M6 12h10"/>',
reset:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
check:'<path d="m5 12.5 4.5 4.5L19 7"/>',
alert:'<path d="M12 4 2.5 20h19z"/><path d="M12 10v4.5M12 17.5h.01"/>',
note:'<path d="M5 4h10l4 4v12H5z"/><path d="M14 4v5h5M8.5 13h7M8.5 16.5h5"/>',
arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
back:'<path d="m15 6-6 6 6 6"/>',
store:'<path d="M4 9.5 5.5 4h13L20 9.5"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5 11.5V20h14v-8.5"/><path d="M10 20v-5h4v5"/>',
flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
award:'<circle cx="12" cy="9" r="5.5"/><path d="m8.5 13.5-1.5 7.5 5-2.5 5 2.5-1.5-7.5"/>',
sliders:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.2-6 8-6s7 2 8 6"/>',
shield:'<path d="M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6z"/><path d="m9 12 2 2 4-4"/>',
list:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>'
};
function ic(n,c){return '<svg class="ic '+(c||'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(ICONS[n]||'')+'</svg>'}
var MEDIO_IC={Visita:'pin',Llamada:'phone',WhatsApp:'chat',Sistema:'transfer',Nota:'note',Tarea:'tasks',Compromiso:'flag'};
var CANALES=['Visita','Llamada','WhatsApp'];
var HORARIOS=['Mañana','Media tarde','Tarde','Fin de semana'];
var MOT_CONTACTO=['Seguimiento de renovación','Consulta general','Actualización de información','Seguimiento de compromiso','Otro'],MOT_RENOV='Seguimiento de renovación';
var MOTIVOS=['Rotación a otra agencia','Reorganización de cartera','Licencia o vacaciones','Promoción o cambio de puesto','Otro'];

/* ---------- datos sintéticos ---------- */
function seed(){
  var H=iso(new Date());function d(n){return addD(H,n)}
  var h=0,k=0;
  function Hx(f,tipo,desc,autor,mot){var ct=CANALES.indexOf(tipo)>=0;return {id:'H'+(++h),f:f,tipo:tipo,desc:desc,autor:autor,contacto:ct,motivo:ct?(mot||'Consulta general'):null}}
  function Kx(desc,fCre,fLim,fAte){return {id:'K'+(++k),desc:desc,fCre:fCre,fLim:fLim,fLimOrig:null,estado:fAte?'atendido':'pendiente',fAte:fAte||null}}
  function C(o){var b={respAnt:null,tr:null,fTr:null,cuotas:'Al día',rev:1,ia:null,zona:'Zona referencial (ficticia)',nota:'',notaAutor:null};for(var x in o)b[x]=o[x];b.orig=b.orig||b.resp;if(b.nota&&!b.notaAutor)b.notaAutor=b.orig;return b}
  var tr1=d(-16),tr2=d(-1);
  var cli=[
  C({id:'CT-001',n:'Rosa Quispe Valverde',rubro:'Bodega y abarrotes',cat:'Bodega',desc:'Bodega de barrio con venta de abarrotes y productos de primera necesidad; atiende con apoyo familiar de 6:00 a 22:00.',antig:8,desde:2019,producto:'Capital de trabajo',monto:18000,renov:d(12),resp:'AN-01',
    pref:{canal:'WhatsApp',horario:'Mañana',notas:'Prefiere visitas antes de las 10:00, cuando hay menos clientes en la bodega.'},
    nota:'Clienta puntual. Pidió evaluar un monto mayor para abastecerse en la campaña navideña; quedé en enviarle una simulación.',
    hist:[Hx(d(-34),'Visita','Visita de renovación: interesada en incrementar el monto para la campaña.','AN-01','Seguimiento de renovación'),Hx(d(-52),'Llamada','Consulta sobre la fecha de pago de su cuota.','AN-01'),Hx(d(-300),'Sistema','Desembolso de crédito de capital de trabajo.','AN-01')],
    comp:[Kx('Enviar simulación de nuevo monto',d(-34),d(3))]}),
  C({id:'CT-002',n:'Julio Mendoza Cruz',rubro:'Taller de carpintería',cat:'Taller',desc:'Fabricación de muebles a medida para hogares y pequeños negocios; trabaja con dos operarios.',antig:12,desde:2017,producto:'Activo fijo',monto:32000,renov:d(25),resp:'AN-01',
    pref:{canal:'Visita',horario:'Mañana',notas:'Prefiere atención presencial en el taller. Evita llamadas por la tarde (horario de producción).'},
    nota:'Reprogramó la última cita por un pedido grande. Está interesado en financiar una sierra nueva.',
    hist:[Hx(d(-18),'WhatsApp','Reprogramó la visita por cierre de un pedido.','AN-01','Seguimiento de compromiso'),Hx(d(-40),'Visita','Visita al taller: revisión de pedidos y flujo de caja.','AN-01')],
    comp:[Kx('Confirmar fecha de visita al taller',d(-18),d(4))]}),
  C({id:'CT-003',n:'María Alva Torres',rubro:'Venta de ropa',cat:'Comercio',desc:'Puesto de venta de ropa en mercado de abastos; también vende por redes sociales.',antig:5,desde:2021,producto:'Capital de trabajo',monto:9500,renov:d(60),resp:'AN-01',
    pref:{canal:'Llamada',horario:'Tarde',notas:'Prefiere llamadas breves, después de las 15:00.'},
    nota:'',
    hist:[Hx(d(-6),'Llamada','Llamada de seguimiento: negocio estable, sin requerimientos.','AN-01'),Hx(d(-35),'Sistema','Pago puntual de cuota registrado.','AN-01')],
    comp:[Kx('Enviar constancia de pagos',d(-30),d(-20),d(-22))]}),
  C({id:'CT-004',n:'Carlos Reyes León',rubro:'Restaurante',cat:'Restaurante',desc:'Restaurante de comida criolla con 40 cubiertos; atiende almuerzos de lunes a sábado.',antig:10,desde:2018,producto:'Capital de trabajo',monto:45000,renov:d(9),resp:'AN-01',
    pref:{canal:'Llamada',horario:'Media tarde',notas:'Llamar entre 15:00 y 17:00, fuera del horario de almuerzo. Coordina las decisiones con su socia.'},
    nota:'Solicitó ampliación de monto para remodelar el local. Quedó pendiente darle respuesta.',
    hist:[Hx(d(-41),'Visita','Visita al local: presentó solicitud de ampliación de monto.','AN-01'),Hx(d(-70),'Llamada','Consulta por estado de cuenta.','AN-01')],
    comp:[Kx('Responder solicitud de ampliación de monto',d(-41),d(-2))]}),
  C({id:'CT-005',n:'Elena Paredes Díaz',rubro:'Agricultura (palta)',cat:'Agricultura',desc:'Productora de palta en parcela familiar de 3 ha; vende a acopiadores locales.',antig:15,desde:2016,producto:'Crédito agrícola',monto:27000,renov:d(48),resp:'AN-01',
    pref:{canal:'Visita',horario:'Fin de semana',notas:'Entre semana está en campo; prefiere visitas los sábados.'},
    nota:'Cronograma de pagos alineado a la cosecha. Revisar fechas de la próxima campaña antes de cualquier propuesta.',
    hist:[Hx(d(-12),'Visita','Visita de campo: evaluación de la campaña.','AN-01','Actualización de información'),Hx(d(-60),'Llamada','Coordinación de fecha de visita.','AN-01')],
    comp:[Kx('Revisar cronograma de cosecha',d(-12),d(7))]}),
  C({id:'CT-006',n:'Wilmer Castillo Ruiz',rubro:'Taller de mecánica',cat:'Taller',desc:'Taller de mecánica ligera y cambio de aceite; atiende principalmente mototaxis.',antig:6,desde:2020,producto:'Capital de trabajo',monto:14000,renov:d(33),resp:'AN-01',
    pref:{canal:'',horario:'',notas:''},nota:'',
    hist:[Hx(d(-9),'Llamada','Llamada para confirmar el pago de su cuota.','AN-01')],comp:[]}),
  C({id:'CT-007',n:'Lucía Ramírez Soto',rubro:'Panadería y pastelería',cat:'Alimentos',desc:'Panadería con venta al por menor y pedidos para eventos; produce desde las 4:00.',antig:9,desde:2018,producto:'Capital de trabajo',monto:21000,renov:d(20),resp:'AN-03',orig:'AN-02',respAnt:'AN-02',tr:'TR-001',fTr:tr1,
    pref:{canal:'WhatsApp',horario:'Mañana',notas:'Responde rápido por WhatsApp; las visitas, después de las 9:00, cuando termina la primera hornada.'},
    nota:'Buena relación. Evalúa comprar un horno industrial y quiere conocer opciones de financiamiento.',
    hist:[Hx(d(-14),'Visita','Primer contacto tras la reasignación: presentación de la nueva analista y revisión de necesidades.','AN-03'),Hx(tr1,'Sistema','Cartera transferida de Patricia Neyra a Ana Rojas (TR-001).','SU-01'),Hx(d(-30),'Llamada','Consulta por cronograma de pagos.','AN-02')],
    comp:[Kx('Entregar cronograma de pagos actualizado',d(-30),d(-10),d(-14)),Kx('Presentar opciones de financiamiento para horno',d(-14),d(10))]}),
  C({id:'CT-008',n:'Pedro Gutiérrez Lara',rubro:'Ferretería',cat:'Comercio',desc:'Ferretería de barrio con venta de materiales de construcción en pequeña escala.',antig:11,desde:2017,producto:'Capital de trabajo',monto:26000,renov:d(7),resp:'AN-03',orig:'AN-02',respAnt:'AN-02',tr:'TR-001',fTr:tr1,
    pref:{canal:'Llamada',horario:'Mañana',notas:'Prefiere llamadas a primera hora; los sábados el local está muy concurrido.'},
    nota:'Renovación cercana. Le falta presentar requisitos actualizados.',
    hist:[Hx(d(-10),'Llamada','Primer contacto: se le explicaron los requisitos de renovación.','AN-03','Seguimiento de renovación'),Hx(tr1,'Sistema','Cartera transferida de Patricia Neyra a Ana Rojas (TR-001).','SU-01'),Hx(d(-45),'Visita','Visita al local: revisión de inventario.','AN-02','Actualización de información')],
    comp:[Kx('Actualizar datos del negocio',d(-20),d(-8),d(-10)),Kx('Enviar requisitos de renovación',d(-10),d(-2))]}),
  C({id:'CT-009',n:'Sonia Flores Medina',rubro:'Agricultura (espárrago)',cat:'Agricultura',desc:'Productora de espárrago en su segundo ciclo con la Caja; vende a un centro de acopio.',antig:4,desde:2024,producto:'Crédito agrícola',monto:16000,renov:d(40),resp:'AN-04',orig:'AN-02',respAnt:'AN-02',tr:'TR-002',fTr:tr2,
    pref:{canal:'Visita',horario:'Mañana',notas:'Visitar en la parcela temprano; por la tarde está en el centro de acopio.'},
    nota:'Clienta en su segundo ciclo. Atenta a las fechas de pago por campaña.',
    hist:[Hx(tr2,'Sistema','Cartera transferida de Patricia Neyra a Diego Vargas (TR-002).','AN-02'),Hx(d(-25),'Visita','Visita a la parcela: seguimiento de la campaña.','AN-02')],comp:[]}),
  C({id:'CT-010',n:'Raúl Chávez Ponce',rubro:'Bodega y abarrotes',cat:'Bodega',desc:'Bodega con venta de abarrotes y recargas; atiende de lunes a domingo.',antig:7,desde:2019,producto:'Capital de trabajo',monto:12000,renov:d(15),resp:'AN-02',
    pref:{canal:'Llamada',horario:'Tarde',notas:'Prefiere llamadas por la tarde.'},
    nota:'Cliente estable. Consultó por un crédito para refrigeradora.',
    hist:[Hx(d(-20),'Llamada','Consulta por crédito para equipamiento.','AN-02')],comp:[]})
  ];
  var t=0;function Tx(cl,desc,resp,fCre,fLim,tipo,fCom){return {id:'T'+(++t),cli:cl,desc:desc,resp:resp,fCre:fCre,fLim:fLim,tipo:tipo||'manual',estado:fCom?'completada':'pendiente',fCom:fCom||null,nota:''}}
  var tareas=[
    Tx('CT-007','Primer contacto con Lucía Ramírez Soto','AN-03',tr1,addBiz(tr1,PLAZO_HAB),'primer',d(-14)),
    Tx('CT-008','Primer contacto con Pedro Gutiérrez Lara','AN-03',tr1,addBiz(tr1,PLAZO_HAB),'primer',d(-10)),
    Tx('CT-008','Llamar para confirmar documentos de renovación','AN-03',d(-10),d(1)),
    Tx('CT-007','Preparar simulación para compra de horno','AN-03',d(-14),d(6)),
    Tx('CT-009','Primer contacto con Sonia Flores Medina','AN-04',tr2,addBiz(tr2,PLAZO_HAB),'primer'),
    Tx('CT-001','Preparar simulación de nuevo monto','AN-01',d(-34),d(2)),
    Tx('CT-010','Visita de seguimiento por crédito de equipamiento','AN-02',d(-20),d(-3))
  ];
  var trs=[
    {id:'TR-001',fecha:tr1,de:'AN-02',a:'AN-03',motivo:'Reorganización de cartera',obs:'',por:'SU-01',fReg:tr1,clientes:['CT-007','CT-008'],snap:{comp:3,compV:0,renov:1,incompletos:0,tareas:0},gracia:60},
    {id:'TR-002',fecha:tr2,de:'AN-02',a:'AN-04',motivo:'Reorganización de cartera',obs:'',por:'AN-02',fReg:tr2,clientes:['CT-009'],snap:{comp:0,compV:0,renov:0,incompletos:0,tareas:0},gracia:60}
  ];
  var log=[
    {f:tr2,h:'10:20',txt:'Patricia Neyra registró la transferencia TR-002 a Diego Vargas (1 cliente).',ic:'transfer',u:['AN-02','AN-04','SU-01'],cli:'CT-009'},
    {f:d(-10),h:'09:05',txt:'Ana Rojas registró una llamada con Pedro Gutiérrez Lara (primer contacto).',ic:'phone',u:['AN-03','SU-01'],cli:'CT-008'},
    {f:d(-14),h:'11:40',txt:'Ana Rojas registró una visita a Lucía Ramírez Soto (primer contacto).',ic:'pin',u:['AN-03','SU-01'],cli:'CT-007'},
    {f:tr1,h:'16:10',txt:'Luis Cabrera registró la transferencia TR-001 de Patricia Neyra a Ana Rojas (2 clientes).',ic:'transfer',u:['AN-02','AN-03','SU-01']}
  ];
  return {schema:SCHEMA,hoy:H,
    an:[{id:'AN-01',n:'Jorge Salazar',det:'Analista de crédito · pasa a otra agencia'},{id:'AN-02',n:'Patricia Neyra',det:'Analista de crédito · reorganización de cartera'},{id:'AN-03',n:'Ana Rojas',det:'Analista de crédito'},{id:'AN-04',n:'Diego Vargas',det:'Analista de crédito'}],
    sup:{id:'SU-01',n:'Luis Cabrera',det:'Jefe de agencia'},
    cli:cli,t:tareas,tr:trs,log:log,cfg:{gracia:60},seq:{tr:2,t:t,k:k,h:h},ses:null,wz:null};
}

/* ---------- persistencia ---------- */
function load(){try{var r=localStorage.getItem(KEY);if(r){var o=JSON.parse(r);if(o&&o.schema===SCHEMA)return o}}catch(x){}return null}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(x){}}
function applyTheme(t){document.documentElement.setAttribute('data-theme',t==='dark'?'dark':'light')}
function init(){var t='light';try{t=localStorage.getItem(THEME_KEY)||'light'}catch(x){}applyTheme(t);
  if(LOGO_SRC){var im=new Image();im.onload=function(){LOGO_OK=true;R()};im.src=LOGO_SRC}
  S=load();if(!S){S=seed();S.cli.forEach(function(c){genIA(c,'08:00')});save()}
  else{var mig=false;S.cli.forEach(function(c){if(!c.ia||!c.ia.secciones||c.ia.modo!=='simulado'){genSim(c,c.ia&&c.ia.h);c.ia.rev=c.rev;mig=true}});if(mig)save()}}

/* ---------- consultas ---------- */
function cli(id){for(var i=0;i<S.cli.length;i++)if(S.cli[i].id===id)return S.cli[i];return null}
function trx(id){for(var i=0;i<S.tr.length;i++)if(S.tr[i].id===id)return S.tr[i];return null}
function nomU(id){if(!id)return '—';if(id===S.sup.id)return S.sup.n;for(var i=0;i<S.an.length;i++)if(S.an[i].id===id)return S.an[i].n;return id}
function me(){return S.ses.rol==='supervisor'?S.sup:S.an.filter(function(a){return a.id===S.ses.uid})[0]}
function uid(){return S.ses.uid}
function isSup(){return S.ses.rol==='supervisor'}
function byDesc(a,b){return a.f<b.f?1:a.f>b.f?-1:(+String(b.id).replace(/\D/g,''))-(+String(a.id).replace(/\D/g,''))}
function contactos(c){return c.hist.filter(function(x){return x.contacto}).sort(byDesc)}
function ultContacto(c){var x=contactos(c)[0];return x?x.f:null}
function plazoPrimer(c){return c.fTr?addBiz(c.fTr,PLAZO_HAB):null}
function primerContacto(c){if(!c.fTr)return null;var xs=contactos(c).filter(function(x){return x.f>=c.fTr});return xs.length?xs[xs.length-1].f:null}
function iniVentana(c){var i=addD(c.renov,-VENTANA_RENOV);if(c.fTr&&c.fTr>i)i=c.fTr;return i}
function contRenov(c){var ini=iniVentana(c);return contactos(c).filter(function(x){return x.motivo===MOT_RENOV&&x.f>=ini&&x.f<=c.renov})}
function segRenov(c){return contRenov(c).length>0}
/* Clasificación de compromisos de clientes reasignados (fecha original para evaluar plazos):
   hv heredado ya vencido · hp heredado en plazo · np nuevo en plazo · at atendido en plazo · vg venció durante la gestión */
var CK={hv:['Heredado ya vencido','bad'],hp:['Heredado en plazo','warn'],np:['Nuevo en plazo','warn'],at:['Atendido en plazo','ok'],vg:['Venció durante la gestión','bad']};
function clasif(c,k){if(!c.tr)return null;if(k.estado==='atendido'&&k.fAte<c.fTr)return null;var lim=k.fLimOrig||k.fLim,her=k.fCre<=c.fTr;
  if(her&&lim<c.fTr)return 'hv';if(k.estado==='atendido')return k.fAte<=lim?'at':'vg';if(lim<S.hoy)return 'vg';return her?'hp':'np'}
function ckTag(c,k){var x=clasif(c,k);return x?'<span class="tag '+CK[x][1]+'" title="Clasificación respecto de la transferencia">'+CK[x][0]+'</span>':''}
function compPend(c){return c.comp.filter(function(k){return k.estado==='pendiente'})}
function tareasDe(cid){return S.t.filter(function(t){return t.cli===cid})}
function tVencida(t){return t.estado==='pendiente'&&t.fLim<S.hoy}
function completitud(c){
  var it=[['Información general del negocio',!!(c.desc&&c.rubro)],['Preferencias de atención (canal y horario)',!!(c.pref.canal&&c.pref.horario)],['Historial de interacciones',contactos(c).length>0],['Renovación registrada',!!c.renov],['Nota de transición del analista',!!c.nota]];
  var n=it.filter(function(x){return x[1]}).length;
  return {it:it,n:n,tot:it.length,ok:n===it.length,falta:it.filter(function(x){return !x[1]}).map(function(x){return x[0]})};
}
var EST=[['ok','Al día'],['warn','Seguimiento pendiente'],['bad','Requiere atención']];
function estTag(s){return '<span class="tag '+EST[s][0]+'"><span class="dot"></span>'+EST[s][1]+'</span>'}

/* ---------- reglas de alerta (explicables) ---------- */
function alertasDe(c){
  var A=[],H=S.hoy,canal=c.pref.canal?(c.pref.canal==='WhatsApp'?'WhatsApp':low(c.pref.canal)):'su canal habitual';
  var pc=primerContacto(c);
  if(c.fTr&&!pc){var p=plazoPrimer(c),v=H>p;
    A.push({cli:c.id,sev:v?2:1,act:'contacto',titulo:'Primer contacto pendiente',
      sustento:'Reasignado el '+fmt(c.fTr)+' ('+c.tr+'). No hay visitas, llamadas ni WhatsApp registrados desde esa fecha.',
      plazo:(v?'Plazo vencido el ':'Hasta el ')+fmt(p)+' (3 días hábiles desde la reasignación)',fp:p,
      accion:'Registrar el primer contacto por '+canal,regla:'Cliente reasignado sin contacto registrado; plazo de 3 días hábiles'});}
  var dr=diff(H,c.renov);
  if(dr>=0&&dr<=VENTANA_RENOV&&!segRenov(c)){var u=ultContacto(c);
    A.push({cli:c.id,sev:dr<=10?2:1,act:'contacto',titulo:'Renovación próxima sin seguimiento',
      sustento:'Renovación el '+fmt(c.renov)+'. No hay contactos con motivo «Seguimiento de renovación» desde el '+fmt(iniVentana(c))+'. Último contacto general: '+(u?fmt(u):'sin registro')+'.',
      plazo:'Renovación '+rel(c.renov),fp:c.renov,accion:'Registrar un contacto de seguimiento de renovación (condiciones y requisitos)',regla:'Renovación en 30 días o menos sin contacto de seguimiento de renovación'});}
  compPend(c).forEach(function(k){var dk=diff(H,k.fLim);
    if(dk<0)A.push({cli:c.id,sev:2,act:'comp',ref:k.id,titulo:'Compromiso vencido',sustento:'«'+k.desc+'» debía atenderse el '+fmt(k.fLim)+'.'+(clasif(c,k)==='hv'?' Ya estaba vencido al recibir la cartera: no se atribuye al analista entrante.':''),plazo:'Venció '+rel(k.fLim),fp:k.fLim,accion:'Atender el compromiso o reprogramarlo con el cliente',regla:'Compromiso pendiente con fecha límite pasada'});
    else if(dk<=5)A.push({cli:c.id,sev:1,act:'comp',ref:k.id,titulo:'Compromiso próximo a vencer',sustento:'«'+k.desc+'» vence el '+fmt(k.fLim)+'.',plazo:'Vence '+rel(k.fLim),fp:k.fLim,accion:'Atender el compromiso antes de su fecha límite',regla:'Compromiso pendiente que vence en 5 días o menos'});});
  var u2=ultContacto(c),ds=u2?diff(u2,H):null;
  if(!(c.fTr&&!pc)&&(ds===null||ds>SIN_CONTACTO))
    A.push({cli:c.id,sev:1,act:'contacto',titulo:'Sin contacto reciente',sustento:'Último contacto: '+(u2?fmt(u2)+' ('+ds+' días).':'sin registro.'),plazo:'Referencia: contacto al menos cada 30 días',fp:u2?addD(u2,SIN_CONTACTO):H,accion:'Programar un contacto de seguimiento por '+canal,regla:'Más de 30 días sin contacto registrado'});
  tareasDe(c.id).forEach(function(t){if(t.estado!=='pendiente'||t.tipo==='primer')return;var dt=diff(H,t.fLim);
    if(dt<0)A.push({cli:c.id,sev:2,act:'tarea',ref:t.id,titulo:'Tarea de seguimiento vencida',sustento:'«'+t.desc+'» (responsable: '+nomU(t.resp)+') venció el '+fmt(t.fLim)+'.',plazo:'Venció '+rel(t.fLim),fp:t.fLim,accion:'Completar la tarea o reprogramarla',regla:'Tarea pendiente con fecha límite pasada'});
    else if(dt<=2)A.push({cli:c.id,sev:1,act:'tarea',ref:t.id,titulo:'Tarea próxima a vencer',sustento:'«'+t.desc+'» (responsable: '+nomU(t.resp)+') vence el '+fmt(t.fLim)+'.',plazo:'Vence '+rel(t.fLim),fp:t.fLim,accion:'Completar la tarea a tiempo',regla:'Tarea pendiente que vence en 2 días o menos'});});
  return A.sort(function(a,b){return b.sev-a.sev||(a.fp<b.fp?-1:1)});
}
function sevCli(c){return alertasDe(c).reduce(function(m,a){return Math.max(m,a.sev)},0)}
function alertas(cs){var r=[];cs.forEach(function(c){r=r.concat(alertasDe(c))});return r.sort(function(a,b){return b.sev-a.sev||(a.fp<b.fp?-1:1)})}

/* ---------- ámbito según rol ---------- */
function verCli(){var r=S.ses.rol,u=uid();if(r==='supervisor')return S.cli;if(r==='entrante')return S.cli.filter(function(c){return c.resp===u});return S.cli.filter(function(c){return c.resp===u||c.respAnt===u})}
function respCli(){var u=uid();return isSup()?S.cli:S.cli.filter(function(c){return c.resp===u})}
function canView(c){return isSup()||c.resp===uid()||c.respAnt===uid()}
function canAct(c){return isSup()||c.resp===uid()}
function canTrans(c){return isSup()||(S.ses.rol==='saliente'&&c.resp===uid())}
function canTransfer(){return isSup()||S.ses.rol==='saliente'}
function canOrigin(de){return isSup()||(S.ses.rol==='saliente'&&de===uid())}
function canTask(t){var c=cli(t.cli);return isSup()||(!!c&&canAct(c))}
function deny(m){close();toast(m||'No tienes permiso para realizar esta acción.');return false}
function verTareas(){return isSup()?S.t:S.t.filter(function(t){return t.resp===uid()})}
function verTr(){var u=uid();if(isSup())return S.tr;return S.tr.filter(function(t){return t.de===u||t.a===u})}
function verLog(){var u=uid();return S.log.filter(function(l){return isSup()||l.u.indexOf(u)>=0})}
function entrantes(){var ids=[];S.cli.forEach(function(c){if(c.tr&&ids.indexOf(c.resp)<0)ids.push(c.resp)});return ids}

/* ---------- registro de cambios ---------- */
function touch(c){c.rev++}
function logx(txt,icn,u,cid){var uu=(u||[]).concat([uid(),S.sup.id]);S.log.unshift({f:S.hoy,h:hhmm(),txt:txt,ic:icn||'info',u:uu.filter(function(x,i){return uu.indexOf(x)===i}),cli:cid||null});if(S.log.length>80)S.log.length=80}
function addHist(c,f,tipo,desc,autor,mot){var ct=CANALES.indexOf(tipo)>=0;var x={id:'H'+nid('h'),f:f,tipo:tipo,desc:desc,autor:autor||uid(),contacto:ct,motivo:ct?(mot||'Otro'):null};c.hist.push(x);touch(c);return x}
function cerrarPrimer(c,f){var n=0;tareasDe(c.id).forEach(function(t){if(t.tipo==='primer'&&t.estado==='pendiente'&&c.fTr&&f>=c.fTr){t.estado='completada';t.fCom=f;t.nota='Completada automáticamente al registrar contacto.';n++}});return n}

/* ---------- resumen simulado del Pasaporte: reglas y plantillas locales ---------- */
var SECCIONES=[['contexto','Contexto del cliente'],['antecedentes','Antecedentes importantes'],['situacion','Situación actual'],['pendientes','Pendientes por atender'],['acciones','Próximas acciones sugeridas']];
function canalTxt(c){return c==='Visita'?'visitas presenciales':c==='Llamada'?'llamadas telefónicas':c==='WhatsApp'?'mensajes por WhatsApp':''}
function rolDe(c,id){if(!id)return 'sin registro';var r=id===S.sup.id?'supervisor':id===c.resp?'analista actual':(id===c.respAnt||id===c.orig)?'analista anterior':'otro analista';return r+' ('+nomU(id)+')'}
function anon(c,t){return String(t||'')}
/* Hechos con identificador: respaldan cada punto del resumen y se muestran en «Ver fuentes». */
function hechos(c){
  var L=[],cnt={};function add(p,key,fuente,texto){cnt[p]=(cnt[p]||0)+1;var id=p+cnt[p];L.push({id:id,key:key,fuente:fuente,texto:anon(c,texto)});return id}
  add('N','act','Negocio › Actividad',c.rubro+' ('+c.cat+')');
  add('N','desc','Negocio › Descripción',c.desc);
  add('N','antig','Negocio › Antigüedad',c.antig+' años de actividad; cliente desde '+c.desde);
  add('N','prod','Negocio › Producto vigente',c.producto+' por '+money(c.monto)+' (monto ficticio); cuotas '+low(c.cuotas));
  add('P','pref','Preferencias › Canal y horario',c.pref.canal?'Canal preferido: '+c.pref.canal+'; horario preferido: '+(c.pref.horario||'sin registro'):'Sin preferencias de canal ni horario registradas');
  if(c.pref.notas)add('P','obs','Preferencias › Observaciones',c.pref.notas);
  add('T','nota','Negocio › Nota de transición',c.nota?c.nota+' — registrada por: '+rolDe(c,c.notaAutor):'Sin nota de transición registrada');
  var u=ultContacto(c),uc=contactos(c)[0];
  add('U','ult','Pasaporte › Último contacto',u?fmt(u)+' ('+rel(u)+'), por '+(uc.tipo==='WhatsApp'?'WhatsApp':low(uc.tipo))+', registrado por: '+rolDe(c,uc.autor):'Sin contactos registrados');
  var dr=diff(S.hoy,c.renov);
  add('R','renov','Pasaporte › Renovación',fmt(c.renov)+' ('+rel(c.renov)+')'+(dr>=0&&dr<=VENTANA_RENOV?(segRenov(c)?'; con contacto de seguimiento de renovación en los 30 días previos':'; sin contacto de seguimiento de renovación en los 30 días previos'):''));
  if(c.tr){var pc=primerContacto(c);add('X','tr','Transferencia › Estado','Reasignado el '+fmt(c.fTr)+' ('+c.tr+') del analista anterior al analista actual. Plazo de primer contacto: '+fmt(plazoPrimer(c))+'. Primer contacto: '+(pc?'realizado el '+fmt(pc):'pendiente'))}
  else add('X','tr','Transferencia › Estado','Sin transferencia registrada; cartera original');
  c.hist.slice().sort(byDesc).slice(0,8).forEach(function(x){add('I','h:'+x.id,'Historial · '+fmt(x.f),(x.contacto?'Contacto por '+(x.tipo==='WhatsApp'?'WhatsApp':low(x.tipo))+(x.motivo?' ('+low(x.motivo)+')':''):x.tipo)+' registrado por '+rolDe(c,x.autor)+': '+x.desc)});
  c.comp.slice().sort(function(a,b){return a.fLim<b.fLim?-1:1}).forEach(function(k){add('C','k:'+k.id,'Compromisos · '+(k.estado==='pendiente'?'Pendiente':'Atendido'),(clasif(c,k)?'['+CK[clasif(c,k)][0]+'] ':'')+k.desc+' — límite '+fmt(k.fLim)+(k.estado==='pendiente'?(k.fLim<S.hoy?' (vencido)':' ('+rel(k.fLim)+')'):' — atendido el '+fmt(k.fAte)))});
  tareasDe(c.id).filter(function(t){return t.estado==='pendiente'}).forEach(function(t){add('K','t:'+t.id,'Tareas · Pendiente',t.desc+' — responsable: '+rolDe(c,t.resp)+'; límite '+fmt(t.fLim)+(tVencida(t)?' (vencida)':''))});
  alertasDe(c).forEach(function(a,i){add('A','a:'+i,'Alertas de continuidad · '+EST[a.sev][1],a.titulo+'. '+a.sustento+' Acción sugerida: '+a.accion+'.')});
  return L;
}
function hk(L,key){for(var i=0;i<L.length;i++)if(L[i].key===key)return L[i].id;return null}
function hp(L,pre){return L.filter(function(h){return h.key.indexOf(pre)===0})}
function buildSim(c,L){
  var S5={contexto:[],antecedentes:[],situacion:[],pendientes:[],acciones:[]};function pt(s,tx,f){S5[s].push({texto:tx,fuentes:f.filter(Boolean)})}
  pt('contexto','Negocio de '+low(c.rubro)+' con '+c.antig+' años de actividad; cliente desde '+c.desde+'.',[hk(L,'act'),hk(L,'antig')]);
  pt('contexto','Crédito vigente de '+low(c.producto)+' por '+money(c.monto)+', con cuotas '+low(c.cuotas)+'.',[hk(L,'prod')]);
  var cts=contactos(c).slice(0,2);
  cts.forEach(function(x){pt('antecedentes',fmt(x.f)+' · '+x.tipo+', '+rolDe(c,x.autor)+': '+anon(c,x.desc),[hk(L,'h:'+x.id)])});
  if(c.nota)pt('antecedentes','Nota de transición: «'+anon(c,c.nota)+'»',[hk(L,'nota')]);
  pt('antecedentes',c.pref.canal?'Prefiere '+canalTxt(c.pref.canal)+', horario: '+low(c.pref.horario)+'.'+(c.pref.notas?' '+c.pref.notas:''):'No hay preferencias de atención registradas; conviene preguntarlas en el primer contacto.',[hk(L,'pref'),hk(L,'obs')]);
  var u=ultContacto(c);
  pt('situacion',u?'Último contacto '+rel(u)+' ('+fmt(u)+').':'No hay contactos registrados.',[hk(L,'ult')]);
  var dr=diff(S.hoy,c.renov);
  pt('situacion',(dr>=0?'Renovación prevista el '+fmt(c.renov)+' ('+rel(c.renov)+')':'La fecha de renovación registrada ya pasó')+(dr>=0&&dr<=VENTANA_RENOV?(segRenov(c)?', con seguimiento de renovación registrado.':', aún sin contacto de seguimiento de renovación.'):'.'),[hk(L,'renov')]);
  if(c.tr){var pc=primerContacto(c);pt('situacion','Reasignado el '+fmt(c.fTr)+'; primer contacto '+(pc?'realizado el '+fmt(pc)+'.':'pendiente (plazo: '+fmt(plazoPrimer(c))+').'),[hk(L,'tr')])}
  var al=hp(L,'a:');if(al.length)pt('situacion',pl(al.length,'alerta activa','alertas activas')+': '+alertasDe(c).map(function(a){return a.titulo.toLowerCase()}).join('; ')+'.',al.map(function(h){return h.id}));
  compPend(c).slice(0,3).forEach(function(k){pt('pendientes',k.desc+' — '+(k.fLim<S.hoy?'vencido desde el '+fmt(k.fLim):'vence '+rel(k.fLim))+'.',[hk(L,'k:'+k.id)])});
  tareasDe(c.id).filter(function(t){return t.estado==='pendiente'}).slice(0,2).forEach(function(t){pt('pendientes','Tarea: '+anon(c,t.desc)+' — '+(tVencida(t)?'vencida':'vence '+rel(t.fLim))+'.',[hk(L,'t:'+t.id)])});
  if(!S5.pendientes.length)pt('pendientes','No hay compromisos ni tareas pendientes.',[hp(L,'k:').length?hp(L,'k:')[0].id:null]);
  alertasDe(c).slice(0,3).forEach(function(a,i){pt('acciones',a.accion+(c.pref.canal&&a.act==='contacto'&&c.pref.horario?' (horario preferido: '+low(c.pref.horario)+')':'')+'.',[hk(L,'a:'+i),a.act==='contacto'?hk(L,'pref'):null])});
  if(!S5.acciones.length)pt('acciones','Mantener el contacto periódico mediante '+(canalTxt(c.pref.canal)||'su canal habitual')+'.',[hk(L,'pref')]);
  return SECCIONES.map(function(s){return {clave:s[0],titulo:s[1],puntos:S5[s[0]]}});
}
function limpiaHechos(L){return L.map(function(h){return {id:h.id,fuente:h.fuente,texto:h.texto}})}
function genSim(c,h,aviso){var L=hechos(c);c.ia={modo:'simulado',v:c.ia?(c.ia.v||0)+1:1,rev:c.rev,f:S.hoy,h:h||hhmm(),secciones:buildSim(c,L),hechos:limpiaHechos(L),aviso:aviso||null}}
function genIA(c,h){genSim(c,h)}
function iaCard(c){
  var ia=c.ia,stale=ia.rev!==c.rev,show=UI.src[c.id];
  var map={};(ia.hechos||[]).forEach(function(h){map[h.id]=h});
  var body=ia.secciones.map(function(s){return '<div class="isec"><h3>'+e(s.titulo)+'</h3>'+(s.puntos.length?'<ul class="pts">'+s.puntos.map(function(p){
      var fs=p.fuentes.filter(function(f){return map[f]});
      return '<li><span>'+e(p.texto)+'</span>'+(fs.length?'<span class="refs">'+fs.map(function(f){return '<b>'+e(f)+'</b>'}).join('')+'</span>':'')+
        '<div class="src">'+(fs.length?'<ul>'+fs.map(function(f){return '<li><b>'+e(f)+'</b> · '+e(map[f].fuente)+': '+e(map[f].texto)+'</li>'}).join('')+'</ul>':'<span class="nosrc">Sin fuente específica en el Pasaporte.</span>')+'</div></li>'}).join('')+'</ul>':'<p class="mut small">Sin información para esta sección.</p>')+'</div>'}).join('');
  return '<div class="card ai'+(show?' showsrc':'')+'"><div class="ch"><span class="lbl">Resumen simulado · reglas locales</span><div class="act"><button class="btn sec sm" data-a="srcToggle" data-id="'+c.id+'" aria-pressed="'+!!show+'">'+(show?'Ocultar fuentes':'Ver fuentes')+'</button><button class="btn sm" data-a="iaGen" data-id="'+c.id+'">Actualizar resumen</button></div></div>'+
    '<p class="iastate small mut">Generado en el navegador con reglas y plantillas a partir de los datos del Pasaporte. «Actualizar resumen» lo vuelve a generar con la información más reciente.</p>'+
    (stale?'<div class="note">'+ic('info','sm')+'<span>Hay datos nuevos del cliente desde la última generación. Actualiza el resumen para incluirlos.</span></div>':'')+
    body+
    '<div class="disc">'+ic('info','sm')+'<span>Versión '+ia.v+' · '+fmt(ia.f)+' a las '+ia.h+'. Resumen simulado para la demostración: no fue generado por un modelo de IA ni se envían datos fuera del navegador. La decisión final es del analista.</span></div></div>';
}

/* ---------- indicadores calculados ---------- */
function indicadores(an){
  var cs=S.cli.filter(function(c){return c.tr&&(!an||c.resp===an)}),H=S.hoy,R=[];
  var c1=cs.map(function(c){var k=completitud(c);return {c:c,ok:k.ok,det:k.ok?'Completo':'Falta: '+k.falta.join(', ').toLowerCase()}});
  R.push({id:'pas',nombre:'Transferencias con Pasaporte de Relación completo',meta:90,metaN:'Meta propuesta',casos:c1,noEval:0,
    expl:'Cada cliente reasignado es un caso. Se considera completo si tiene los 5 datos del Pasaporte: información del negocio, preferencias de atención, historial de interacciones, renovación registrada y nota de transición.'});
  var c2=[],ne2=0;cs.forEach(function(c){var pc=primerContacto(c),p=plazoPrimer(c);
    if(pc)c2.push({c:c,ok:pc<=p,det:'Primer contacto el '+fmt(pc)+(pc<=p?' (dentro del plazo)':' (plazo: '+fmt(p)+')')});
    else if(H>p)c2.push({c:c,ok:false,det:'Sin contacto; el plazo venció el '+fmt(p)});else ne2++});
  R.push({id:'pri',nombre:'Primer contacto dentro de 3 días hábiles',meta:90,metaN:'Meta referencial del prototipo',casos:c2,noEval:ne2,noEvalTxt:'aún dentro del plazo sin contacto',
    expl:'Clientes reasignados cuyo primer contacto (visita, llamada o WhatsApp) se registró dentro de los 3 días hábiles (lunes a viernes) posteriores a la reasignación. No considera feriados.'});
  var c3=[],ne3=0,dz={hv:0,hp:0,np:0,at:0,vg:0};cs.forEach(function(c){c.comp.forEach(function(k){var x=clasif(c,k);if(!x)return;dz[x]++;var lim=k.fLimOrig||k.fLim;
    if(x==='at')c3.push({c:c,ok:true,det:'«'+k.desc+'» atendido el '+fmt(k.fAte)+' (límite '+fmt(lim)+')'});
    else if(x==='vg')c3.push({c:c,ok:false,det:'«'+k.desc+'» venció el '+fmt(lim)+' durante la gestión'+(k.estado==='atendido'?' (atendido el '+fmt(k.fAte)+')':'')});
    else if(x==='hp'||x==='np')ne3++;})});
  R.push({id:'com',nombre:'Compromisos atendidos dentro del plazo',meta:85,metaN:'Meta propuesta',casos:c3,noEval:ne3,noEvalTxt:'pendientes que aún no vencen',
    desglose:[['Heredados ya vencidos',dz.hv,'no se atribuyen al analista entrante'],['Heredados en plazo',dz.hp],['Nuevos en plazo',dz.np],['Atendidos en plazo',dz.at],['Vencidos durante la gestión',dz.vg]],
    expl:'Se evalúan solo los compromisos cuyo plazo vencía durante la responsabilidad del analista entrante: los atendidos en plazo cumplen y los que vencieron durante su gestión no cumplen (se usa la fecha límite original, aunque se haya reprogramado). Los compromisos que ya estaban vencidos al recibir la cartera se muestran aparte y no se atribuyen al analista entrante.'});
  var c4=[];cs.forEach(function(c){var dr=diff(H,c.renov);if(c.renov>=c.fTr&&dr<=VENTANA_RENOV){var ok=segRenov(c),cr=contRenov(c);c4.push({c:c,ok:ok,det:(dr<0?'Renovó el ':'Renueva el ')+fmt(c.renov)+'; '+(ok?'seguimiento de renovación el '+fmt(cr[0].f):'sin contacto de seguimiento de renovación desde '+fmt(iniVentana(c)))})}});
  R.push({id:'ren',nombre:'Renovaciones con seguimiento oportuno',meta:90,metaN:'Meta propuesta',casos:c4,noEval:0,
    expl:'Clientes reasignados con renovación en los próximos 30 días o ya ocurrida desde la reasignación. Solo cuenta un contacto con motivo «Seguimiento de renovación», registrado después de la reasignación, dentro de los 30 días previos y antes de la fecha prevista. Los contactos de otro motivo no se consideran.'});
  R.forEach(function(r){r.n=r.casos.length;r.ok=r.casos.filter(function(x){return x.ok}).length;r.val=r.n>=MIN_CASOS?Math.round(r.ok*100/r.n):null;r.cumple=r.val!==null&&r.val>=r.meta});
  return R;
}
function gracia(t){var G=+(t.gracia||60),fin=addD(t.fecha,G),tr=Math.max(0,diff(t.fecha,S.hoy)),rest=Math.max(0,diff(S.hoy,fin));return {G:G,ini:t.fecha,fin:fin,tr:Math.min(tr,G),rest:rest,on:rest>0}}
function graciaActiva(an){var g=null;S.tr.filter(function(t){return t.a===an}).forEach(function(t){var x=gracia(t);if(x.on&&(!g||t.fecha>g.ini))g=x});return g}

/* ---------- componentes ---------- */
function alHTML(a,showCli,full){
  var c=cli(a.cli),btn='';
  if(canAct(c)){
    if(a.act==='contacto')btn='<button class="btn sm" data-a="contacto" data-id="'+c.id+'">Registrar contacto</button>';
    else if(a.act==='comp')btn='<button class="btn sm" data-a="compAtender" data-id="'+c.id+'" data-k="'+a.ref+'">Atender compromiso</button>';
    else if(a.act==='tarea')btn='<button class="btn sm" data-a="tareaOk" data-t="'+a.ref+'">Completar tarea</button>';
  }
  if(showCli)btn+='<a class="btn sec sm" href="#/pasaporte/'+c.id+'">Abrir pasaporte</a>';
  var meta=full?'<div class="meta"><span><em>Sustento:</em> '+e(a.sustento)+'</span><span><em>Plazo:</em> '+e(a.plazo)+'</span><span><em>Acción sugerida:</em> '+e(a.accion)+'</span></div>'
    :'<div class="meta"><span><em>Plazo:</em> '+e(a.plazo)+'</span><span><em>Acción sugerida:</em> '+e(a.accion)+'</span></div><details><summary>Ver sustento</summary><p>'+e(a.sustento)+'</p></details>';
  return '<div class="al s'+a.sev+'"><div>'+(showCli?'<div class="who2"><a href="#/pasaporte/'+c.id+'">'+e(c.n)+'</a> <span class="code">'+c.id+'</span></div>':'')+'<div class="t"><span>'+e(a.titulo)+'</span>'+estTag(a.sev)+'</div>'+meta+'</div><div class="go">'+btn+'</div></div>';
}
function alList(list,showCli,max,emptyTxt,full,href){
  if(!list.length)return '<div class="empty">'+e(emptyTxt||'No hay alertas activas con las reglas actuales.')+'</div>';
  var h=list.slice(0,max||99).map(function(a){return alHTML(a,showCli,full)}).join('');
  if(max&&list.length>max)h+='<p class="more">Se muestran '+max+' de '+list.length+' alertas. <a href="'+(href||'#/cartera')+'">Ver todas</a></p>';
  return h;
}
function stats(cells){return '<div class="stats">'+cells.map(function(x){var tag=x[3]?'a':'div';return '<'+tag+' class="stat'+(x[4]?' bad':'')+'"'+(x[3]?' href="'+x[3]+'"':'')+'><span class="k">'+e(x[0])+'</span><span class="v">'+x[1]+'</span><span class="d">'+x[2]+'</span></'+tag+'>'}).join('')+'</div>'}
function feed(max){var L=verLog().slice(0,max||8);if(!L.length)return '<div class="empty">Sin actividades registradas.</div>';
  return '<ul class="feed">'+L.map(function(l){return '<li>'+(l.cli&&cli(l.cli)&&canView(cli(l.cli))?'<a href="#/pasaporte/'+l.cli+'">'+e(l.txt)+'</a>':e(l.txt))+'<small>'+fmt(l.f)+' · '+l.h+'</small></li>'}).join('')+'</ul>'}
function ph(t,sub,act){return '<div class="ph"><div><h1>'+t+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+(act?'<div class="act">'+act+'</div>':'')+'</div>'}
function anOpts(sel,filter,emptyLbl){var h=emptyLbl?'<option value="">'+e(emptyLbl)+'</option>':'';S.an.filter(filter||function(){return true}).forEach(function(a){h+='<option value="'+a.id+'"'+(a.id===sel?' selected':'')+'>'+e(a.n)+'</option>'});return h}
function opts(list,sel,emptyLbl){return (emptyLbl!=null?'<option value="">'+e(emptyLbl)+'</option>':'')+list.map(function(x){return '<option'+(x===sel?' selected':'')+'>'+e(x)+'</option>'}).join('')}
function fld(n,label,inner,opt,hint){return '<div class="fld" data-fld="'+n+'"><label class="f" for="f_'+n+'">'+label+(opt?' <span class="opt">(opcional)</span>':'')+'</label>'+inner+(hint?'<div class="hint">'+hint+'</div>':'')+'<div class="err" role="alert"></div></div>'}
function seg(key,items,cur){return '<div class="seg" role="group">'+items.map(function(x){return '<button type="button" class="'+(cur===x[0]?'on':'')+'" aria-pressed="'+(cur===x[0])+'" data-a="seg" data-k="'+key+'" data-v="'+x[0]+'">'+e(x[1])+(x[2]!=null?'<span class="n">'+x[2]+'</span>':'')+'</button>'}).join('')+'</div>'}
function searchBox(key,ph_){return '<label class="search"><span class="sr">Buscar</span>'+ic('search','sm')+'<input type="search" id="q_'+key+'" data-keep="1" data-f="'+key+'" value="'+e(UI.f[key]||'')+'" placeholder="'+e(ph_)+'"></label>'}
function trTag(c){if(!c.tr)return '<span class="tag">Sin transferencia</span>';return primerContacto(c)?'<span class="tag ok">Transferido · en seguimiento</span>':'<span class="tag warn">Transferido · sin primer contacto</span>'}
function cliCell(c,sub){return '<td class="nm" data-l="Cliente"><b><a href="#/pasaporte/'+c.id+'">'+e(c.n)+'</a></b><small><span class="code">'+c.id+'</span> · '+e(sub||c.rubro)+'</small></td>'}
function graciaTxt(g){return 'Día '+g.tr+' de '+g.G+' · quedan '+pl(g.rest,'día','días')}
function demoBar(){return '<div class="demo" role="note"><i></i><span><b>Prototipo demostrativo</b> | Cajathon 2026 | Datos sintéticos</span></div>'}
function logo(){return LOGO_OK?'<span class="logo-slot"><img src="'+e(LOGO_SRC)+'" alt="Caja Trujillo"></span>':'<span class="logo-slot" title="Espacio reservado para el logo oficial en PNG"><span class="logo-txt">Caja Trujillo</span></span>'}
function tema(){return document.documentElement.getAttribute('data-theme')==='dark'?'dark':'light'}
function themeBtn(){var d=tema()==='dark';return '<button class="iconbtn" id="thbtn" data-a="theme" aria-label="'+(d?'Cambiar a tema claro':'Cambiar a tema oscuro')+'" title="'+(d?'Cambiar a tema claro':'Cambiar a tema oscuro')+'">'+ic(d?'sun':'moon')+'<span class="thlbl">'+(d?'Tema claro':'Tema oscuro')+'</span></button>'}

/* ---------- vistas ---------- */
var ROL_LBL={saliente:'Analista saliente',entrante:'Analista entrante',supervisor:'Supervisor · Jefe de agencia'};
function navItems(){
  var r=S.ses.rol,na=alertas(r==='supervisor'?S.cli.filter(function(c){return c.tr}):respCli()).filter(function(a){return a.sev===2}).length,nt=verTareas().filter(function(t){return t.estado==='pendiente'}).length;
  if(r==='saliente')return [['','Mi cartera'],['inicio','Inicio','home'],['cartera','Mi cartera','users',na,1],['compromisos','Compromisos pendientes','flag'],['pasaporte','Pasaporte de Relación','card'],['tareas','Mis tareas','tasks',nt],['','Entrega'],['transferencia','Entregar cartera','transfer'],['transferencias','Entregas realizadas','list']];
  if(r==='entrante')return [['','Cartera heredada'],['inicio','Inicio','home'],['cartera','Cartera heredada','users',na,1],['pasaporte','Pasaporte de Relación','card'],['tareas','Mis tareas','tasks',nt],['indicadores','Mis indicadores','chart'],['','Transferencias'],['transferencias','Transferencias recibidas','list']];
  return [['','Supervisión'],['inicio','Inicio','home'],['supervisor','Vista de supervisor','eye'],['indicadores','Indicadores','chart'],['','Carteras'],['cartera','Carteras heredadas','users',na,1],['compromisos','Compromisos pendientes','flag'],['tareas','Tareas del equipo','tasks',nt],['pasaporte','Pasaporte de Relación','card'],['','Transferencias'],['transferencias','Transferencias realizadas','list'],['transferencia','Nueva transferencia','transfer']];
}
function routes(){return navItems().filter(function(x){return x[0]}).map(function(x){return x[0]})}
function navLabel(v){var x=navItems().filter(function(n){return n[0]===v})[0];return x?x[1]:''}
function saludo(){var u=me();return 'Bienvenid'+(GEN[u.id]||'o')+', '+e(u.n.split(' ')[0])}
function shell(v,inner){
  var u=me(),cta=CUENTAS.filter(function(x){return x.uid===u.id})[0];
  return '<div class="app"><aside class="side'+(UI.menu?' open':'')+'" id="side" aria-label="Menú principal"><div class="brand"><div class="brow">'+logo()+'<button class="iconbtn drawerx" data-a="menu" aria-label="Cerrar menú">'+ic('x')+'</button></div><span class="prod"><b>'+APP+'</b></span></div>'+
  '<nav class="nav" aria-label="Secciones">'+navItems().map(function(x){if(!x[0])return '<div class="grp">'+x[1]+'</div>';return '<a href="#/'+x[0]+'" class="'+(v===x[0]?'on':'')+'"'+(v===x[0]?' aria-current="page"':'')+'>'+ic(x[2])+'<span>'+x[1]+'</span>'+(x[3]?'<span class="cnt'+(x[4]?' b':'')+'" title="'+(x[4]?'Clientes con alertas que requieren atención':'Pendientes')+'">'+x[3]+'</span>':'')+'</a>'}).join('')+'</nav>'+
  '<div class="foot">'+LEMA+'<br><span>Prototipo · Cajathon 2026 · Datos sintéticos</span></div></aside><div class="scrim'+(UI.menu?' on':'')+'" data-a="menu"></div>'+
  '<div class="col"><div class="hdr">'+demoBar()+'<header class="top"><div class="top-in"><button class="iconbtn menubtn" data-a="menu" aria-label="Abrir menú" aria-controls="side" aria-expanded="'+!!UI.menu+'">'+ic('menu')+'</button><span class="mlogo">'+logo()+'</span>'+
  '<div class="greet"><b>'+saludo()+'</b><span><span class="gname">'+e(u.n)+' · </span>'+ROL_LBL[S.ses.rol]+' · <span class="gfl">Fecha de la demo: </span>'+fmt(S.hoy)+'</span></div>'+
  '<div class="tb-act">'+themeBtn()+'<button class="iconbtn ubtn" data-a="umenu" aria-haspopup="menu" aria-expanded="'+!!UI.um+'" aria-controls="umenu"><span class="av">'+ini(u.n)+'</span><span class="un">'+e(u.n)+'</span>'+ic('chev','sm')+'</button>'+
  '<div class="umenu'+(UI.um?' on':'')+'" id="umenu" role="menu"><div class="uh"><b>'+e(u.n)+'</b><small>'+ROL_LBL[S.ses.rol]+'</small>'+(cta?'<small>'+e(cta.email)+'</small>':'')+'</div><button role="menuitem" data-a="logout">'+ic('logout','sm')+' Cerrar sesión</button><button role="menuitem" data-a="reset">'+ic('reset','sm')+' Restablecer datos de demostración</button><div class="note xs">Sesión simulada para el prototipo; no usa autenticación institucional.</div></div></div></div></header></div>'+
  '<main id="main">'+inner+'</main></div></div>';
}
var V={};
V.login=function(){
  return demoBar()+'<div class="login"><section class="aside"><div>'+logo()+'<h1>'+APP+'</h1><p class="lema">«'+LEMA+'»</p><p>Plataforma interna para dar continuidad a la atención cuando cambia el analista de crédito.</p>'+
  '<ul><li><b>01</b><span>Pasaporte de Relación con el contexto de cada cliente.</span></li><li><b>02</b><span>Alertas, tareas y compromisos para una transición ordenada.</span></li><li><b>03</b><span>Seguimiento e indicadores para la supervisión de la agencia.</span></li></ul></div>'+
  '<div class="lf">Prototipo demostrativo · Cajathon 2026 · Desafío NEG-03. Todos los datos son sintéticos.</div></section>'+
  '<section class="formside"><div class="lgform"><div class="theme-row">'+themeBtn()+'</div><h2>Iniciar sesión</h2><p class="mut small" style="margin:0">Ingresa con una cuenta de demostración.</p>'+
  '<form id="lgform" data-form="login" novalidate autocomplete="off">'+
  fld('email','Correo electrónico','<input type="email" id="f_email" name="email" autocomplete="username" inputmode="email" placeholder="nombre.apellido@demo.cajathon">')+
  fld('pass','Contraseña','<div class="pw"><input type="password" id="f_pass" name="pass" autocomplete="current-password" placeholder="Contraseña"><button type="button" data-a="pwToggle" aria-pressed="false" aria-controls="f_pass">Mostrar</button></div>')+
  '<div class="formerr" id="lgerr" role="alert">'+ic('alert','sm')+'<span></span></div>'+
  '<button type="submit" class="btn lg block" id="lgsubmit">Iniciar sesión</button></form>'+
  '<div class="demoacc"><h3>Accesos de demostración</h3><p>Credenciales ficticias. Al elegir una, se completan los campos; luego pulsa «Iniciar sesión».</p>'+
  CUENTAS.map(function(c,i){return '<button type="button" class="acc" data-a="demoFill" data-i="'+i+'"><b>'+ROL_LBL[c.rol].split(' · ')[0]+' · '+e(nomU(c.uid))+'</b><small>'+e(c.email)+' · '+e(c.pass)+'</small><span>Usar</span></button>'}).join('')+
  '</div><div class="note" style="margin-top:16px">'+ic('info','sm')+'<span>Autenticación simulada para el prototipo: no valida contra sistemas de Caja Trujillo ni envía datos fuera del navegador.</span></div>'+
  '<p style="margin:12px 0 0;text-align:center"><button class="btn ghost sm" data-a="reset">Restablecer datos de demostración</button></p></div></section></div>';
};

V.inicio=function(){
  var r=S.ses.rol;
  if(r==='entrante'){
    var cs=respCli(),her=cs.filter(function(c){return c.tr}),al=alertas(cs),nAt=cs.filter(function(c){return sevCli(c)===2}).length;
    var trs=S.tr.filter(function(t){return t.a===uid()}),ts=verTareas().filter(function(t){return t.estado==='pendiente'}),tv=ts.filter(tVencida).length;
    var ren=cs.filter(function(c){var d=diff(S.hoy,c.renov);return d>=0&&d<=VENTANA_RENOV}).sort(function(a,b){return a.renov<b.renov?-1:1});
    var renSin=ren.filter(function(c){return !segRenov(c)}).length,g=graciaActiva(uid());
    var head=ph('Inicio','Lo prioritario de tu cartera heredada para hoy.','<a class="btn sec" href="#/cartera">Ver cartera heredada</a>');
    if(!her.length)return head+'<div class="card"><div class="empty">Aún no tienes cartera heredada. Cuando el analista saliente o el supervisor registren una transferencia a tu nombre, los clientes aparecerán aquí.</div></div>';
    return head+stats([
      ['Clientes heredados',her.length,pl(trs.length,'transferencia recibida','transferencias recibidas'),'#/cartera'],
      ['Requieren atención',nAt,pl(al.length,'alerta activa','alertas activas'),'#/cartera',nAt>0],
      ['Tareas pendientes',ts.length,tv?pl(tv,'vencida','vencidas'):'Ninguna vencida','#/tareas',tv>0],
      ['Renovaciones en 30 días',ren.length,renSin?renSin+' sin seguimiento':'Todas con seguimiento','#/cartera']])+
    (g?'<div class="note" style="margin-bottom:16px">'+ic('info','sm')+'<span><b>Periodo de gracia:</b> '+graciaTxt(g)+' (inicio '+fmt(g.ini)+'). Tus indicadores se leen como etapa de adaptación; la responsabilidad sobre la cartera se mantiene.</span></div>':'')+
    '<div class="cols"><div><div class="card"><div class="ch"><div><h2>Prioridades de hoy</h2><p>Alertas ordenadas por urgencia. Atiéndelas desde aquí o abre el pasaporte del cliente.</p></div></div>'+alList(al,true,4)+'</div></div><div>'+
      '<div class="card"><div class="ch"><h2>Próximas renovaciones</h2></div>'+(ren.length?ren.slice(0,4).map(function(c){return '<div class="item"><div class="tx"><b><a href="#/pasaporte/'+c.id+'">'+e(c.n)+'</a></b><small>'+fmt(c.renov)+' · '+rel(c.renov)+'</small></div><div class="r">'+(segRenov(c)?'<span class="tag ok">Con seguimiento</span>':'<span class="tag warn">Sin seguimiento</span>')+'</div></div>'}).join(''):'<div class="empty">Sin renovaciones en los próximos 30 días.</div>')+'</div>'+
      '<div class="card"><div class="ch"><h2>Actividad reciente</h2></div>'+feed(4)+'</div></div></div>';
  }
  if(r==='saliente'){
    var cs2=respCli(),pk=[],inc=cs2.filter(function(c){return !completitud(c).ok});cs2.forEach(function(c){compPend(c).forEach(function(k){pk.push({c:c,k:k})})});pk.sort(function(a,b){return a.k.fLim<b.k.fLim?-1:1});
    var pv=pk.filter(function(z){return z.k.fLim<S.hoy}).length,tf=S.cli.filter(function(c){return c.respAnt===uid()&&c.resp!==uid()});
    return ph('Inicio','Prepara la entrega de tu cartera: revisa antecedentes, compromisos e información de transición.','<a class="btn" href="#/transferencia">Entregar cartera</a>')+stats([
      ['Clientes a mi cargo',cs2.length,'En mi cartera actual','#/cartera'],
      ['Compromisos pendientes',pk.length,pv?pl(pv,'vencido','vencidos'):'Ninguno vencido','#/compromisos',pv>0],
      ['Pasaportes incompletos',inc.length,inc.length?'Complétalos antes de entregar':'Todos completos','#/cartera',inc.length>0],
      ['Clientes entregados',tf.length,pl(S.tr.filter(function(t){return t.de===uid()}).length,'entrega realizada','entregas realizadas'),'#/transferencias']])+
    '<div class="cols"><div><div class="card"><div class="ch"><div><h2>Preparación de la entrega</h2><p>Información que recibirá el nuevo analista por cada cliente.</p></div></div>'+
      (cs2.length?cs2.map(function(c){var k=completitud(c);return '<div class="item"><div class="tx"><b><a href="#/pasaporte/'+c.id+'">'+e(c.n)+'</a> <span class="code">'+c.id+'</span></b><small>'+(k.ok?'Pasaporte completo':'Falta: '+e(k.falta.join(', ').toLowerCase()))+' · '+pl(compPend(c).length,'compromiso pendiente','compromisos pendientes')+'</small></div><div class="r"><span class="tag '+(k.ok?'ok':'warn')+'">'+k.n+' de '+k.tot+'</span><button class="btn '+(k.ok?'ghost':'sec')+' sm" data-a="transInfo" data-id="'+c.id+'">'+(k.ok?'Revisar':'Completar')+'</button></div></div>'}).join(''):'<div class="empty">Ya no tienes clientes asignados.</div>')+'</div></div><div>'+
      '<div class="card"><div class="ch"><h2>Compromisos por entregar</h2><a class="lbtn" href="#/compromisos">Ver todos</a></div>'+(pk.length?pk.slice(0,4).map(function(z){return '<div class="item"><div class="tx"><b>'+e(z.k.desc)+'</b><small>'+e(z.c.n)+' · límite '+fmt(z.k.fLim)+'</small></div><div class="r">'+(z.k.fLim<S.hoy?'<span class="tag bad">Vencido</span>':'<span class="tag warn">'+rel(z.k.fLim)+'</span>')+'</div></div>'}).join(''):'<div class="empty">Sin compromisos pendientes.</div>')+'</div>'+
      '<div class="card"><div class="ch"><h2>Actividad reciente</h2></div>'+feed(4)+'</div></div></div>';
  }
  var her3=S.cli.filter(function(c){return c.tr}),sinPc=her3.filter(function(c){return !primerContacto(c)}),pk3=0,pv3=0;
  var vg3=0,hv3=0;her3.forEach(function(c){compPend(c).forEach(function(k){pk3++;if(k.fLim<S.hoy)pv3++});c.comp.forEach(function(k){var x=clasif(c,k);if(x==='vg')vg3++;if(x==='hv'&&k.estado==='pendiente')hv3++})});
  var tv3=S.t.filter(tVencida).length,venc=sinPc.filter(function(c){return S.hoy>plazoPrimer(c)}).length,ind=indicadores(null);
  return ph('Inicio','Estado de las transferencias y de las carteras heredadas de la agencia.','<a class="btn sec" href="#/supervisor">Vista de supervisor</a>')+stats([
    ['Transferencias registradas',S.tr.length,pl(her3.length,'cliente reasignado','clientes reasignados'),'#/transferencias'],
    ['Sin primer contacto',sinPc.length,venc?pl(venc,'con plazo vencido','con plazo vencido'):'Todos dentro del plazo','#/supervisor',venc>0],
    ['Compromisos pendientes',pk3,(vg3||hv3)?vg3+' vencidos en gestión · '+hv3+' heredados vencidos':'Ninguno vencido','#/compromisos',vg3>0],
    ['Tareas vencidas',tv3,'De todo el equipo','#/tareas',tv3>0]])+
  '<div class="cols"><div><div class="card"><div class="ch"><div><h2>Requieren atención</h2><p>Alertas de prioridad alta en carteras heredadas.</p></div></div>'+alList(alertas(her3).filter(function(a){return a.sev===2}),true,4,'No hay alertas de prioridad alta en las carteras heredadas.')+'</div></div><div>'+
    '<div class="card"><div class="ch"><h2>Indicadores</h2><a class="lbtn" href="#/indicadores">Ver detalle</a></div>'+ind.map(function(x){return '<div class="item"><div class="tx"><b style="font-weight:500">'+e(x.nombre)+'</b><small>'+pl(x.n,'caso','casos')+' · meta '+x.meta+' %</small></div><div class="r">'+(x.val===null?'<span class="tag">Sin datos suficientes</span>':'<span class="tag '+(x.cumple?'ok':'warn')+'">'+x.val+' %</span>')+'</div></div>'}).join('')+'</div>'+
    '<div class="card"><div class="ch"><h2>Actividad reciente</h2></div>'+feed(4)+'</div></div></div>';
};

/* --- compromisos (saliente y supervisor) --- */
V.compromisos=function(){
  var sal=S.ses.rol==='saliente',cs=sal?respCli():S.cli.filter(function(c){return c.tr});
  if(!sal&&UI.f.kan)cs=cs.filter(function(c){return c.resp===UI.f.kan});
  var L=[];cs.forEach(function(c){c.comp.forEach(function(k){if(sal||clasif(c,k))L.push({c:c,k:k,x:sal?null:clasif(c,k)})})});
  var vis,fil;
  if(sal){var cf=UI.f.kf||'pend',n={pend:0,venc:0,ate:0};L.forEach(function(z){if(z.k.estado==='atendido')n.ate++;else{n.pend++;if(z.k.fLim<S.hoy)n.venc++}});
    vis=L.filter(function(z){return cf==='pend'?z.k.estado==='pendiente':cf==='venc'?(z.k.estado==='pendiente'&&z.k.fLim<S.hoy):z.k.estado==='atendido'});
    fil=seg('kf',[['pend','Pendientes',n.pend],['venc','Vencidos',n.venc],['ate','Atendidos',n.ate]],cf)}
  else{var kc=UI.f.kc||'all',m={hv:0,hp:0,np:0,at:0,vg:0};L.forEach(function(z){m[z.x]++});
    vis=L.filter(function(z){return kc==='all'||z.x===kc});
    fil=seg('kc',[['all','Todos',L.length],['hv','Heredados ya vencidos',m.hv],['hp','Heredados en plazo',m.hp],['np','Nuevos en plazo',m.np],['at','Atendidos en plazo',m.at],['vg','Vencidos durante la gestión',m.vg]],kc)+
      '<select data-ch="f" data-k="kan" aria-label="Filtrar por analista responsable">'+anOpts(UI.f.kan||'',null,'Todos los responsables')+'</select>'}
  vis.sort(function(a,b){return a.k.fLim<b.k.fLim?-1:1});
  return ph(sal?'Compromisos pendientes':'Compromisos de carteras heredadas',sal?'Revisa lo pendiente con cada cliente antes de entregar la cartera. Lo que no se atienda pasará al nuevo analista.':'Clasificados según la fecha de transferencia, para no atribuir al analista entrante incumplimientos anteriores.',sal?'<a class="btn" href="#/transferencia">Entregar cartera</a>':'')+
  '<div class="card"><div class="filters">'+fil+'</div>'+
  (vis.length?'<div class="tw"><table class="tbl rsp"><thead><tr><th>Compromiso</th><th>Cliente</th>'+(sal?'':'<th>Responsable</th><th>Situación</th>')+'<th>Fecha límite</th><th>Estado</th><th></th></tr></thead><tbody>'+vis.map(function(z){var c=z.c,k=z.k,v=k.estado==='pendiente'&&k.fLim<S.hoy;
    return '<tr><td class="nm" data-l="Compromiso"><b>'+e(k.desc)+'</b>'+(k.fLimOrig?'<small>Reprogramado · original '+fmt(k.fLimOrig)+'</small>':'')+'</td><td data-l="Cliente"><a href="#/pasaporte/'+c.id+'">'+e(c.n)+'</a></td>'+(sal?'':'<td data-l="Responsable">'+e(nomU(c.resp))+'</td><td data-l="Situación">'+ckTag(c,k)+'</td>')+'<td data-l="Fecha límite">'+fmt(k.fLim)+'</td><td data-l="Estado">'+(k.estado==='atendido'?'<span class="tag ok">Atendido '+fmtc(k.fAte)+'</span>':v?'<span class="tag bad">Vencido</span>':'<span class="tag warn">'+rel(k.fLim)+'</span>')+'</td><td data-l="">'+(k.estado==='pendiente'&&canAct(c)?'<button class="btn sm" data-a="compAtender" data-id="'+c.id+'" data-k="'+k.id+'">Atender</button> <button class="btn ghost sm" data-a="compRepro" data-id="'+c.id+'" data-k="'+k.id+'">Reprogramar</button>':'')+'</td></tr>'}).join('')+'</tbody></table></div>':'<div class="empty">No hay compromisos en esta vista.</div>')+'</div>'+
  (sal?'':'<p class="xs mut">Heredado ya vencido: el plazo había vencido antes de la transferencia. Heredado en plazo: venía de la cartera anterior y aún no vence. Vencido durante la gestión: su plazo original venció con el analista entrante como responsable.</p>');
};

/* --- transferencia (asistente) --- */
function wz(){if(!S.wz){var r=S.ses.rol;S.wz={paso:1,de:r==='saliente'?uid():'AN-01',a:'AN-03',fecha:S.hoy,motivo:MOTIVOS[0],obs:'',sel:null}}if(!isSup())S.wz.de=uid();if(S.wz.de===S.wz.a)S.wz.a='';return S.wz}
function wzCli(){var w=wz();return S.cli.filter(function(c){return c.resp===w.de})}
function wzSel(){var w=wz(),cs=wzCli();if(!w.sel)w.sel=cs.map(function(c){return c.id});w.sel=w.sel.filter(function(id){return cs.some(function(c){return c.id===id})});return w.sel}
V.transferencia=function(){
  var w=wz(),E=UI.wzErr,steps=['Analistas','Clientes','Confirmar'],b='';
  function err(k){return E[k]?' inv':''}
  function em(k){return '<div class="err" role="alert">'+e(E[k]||'')+'</div>'}
  if(w.paso===1){
    var nDe=function(a){return S.cli.filter(function(c){return c.resp===a.id}).length};
    b='<h2>Paso 1 · ¿Quién entrega y quién recibe?</h2><div class="frow">'+
      '<div class="fld'+err('de')+'"><label class="f" for="wz_de">Analista saliente</label>'+(isSup()?'<select id="wz_de" data-ch="wz" data-k="de"><option value="">Selecciona</option>'+S.an.filter(function(a){return nDe(a)>0}).map(function(a){return '<option value="'+a.id+'"'+(a.id===w.de?' selected':'')+'>'+e(a.n)+' ('+pl(nDe(a),'cliente','clientes')+')</option>'}).join('')+'</select>':'<input type="text" id="wz_de" value="'+e(nomU(uid()))+' ('+pl(nDe(me()),'cliente','clientes')+')" disabled><div class="hint">Solo puedes entregar clientes que están bajo tu responsabilidad.</div>')+em('de')+'</div>'+
      '<div class="fld'+err('a')+'"><label class="f" for="wz_a">Analista entrante</label><select id="wz_a" data-ch="wz" data-k="a">'+anOpts(w.a,function(a){return a.id!==w.de},'Selecciona')+'</select>'+em('a')+'</div></div>'+
      '<div class="frow"><div class="fld'+err('fecha')+'"><label class="f" for="wz_fecha">Fecha de reasignación</label><input type="date" id="wz_fecha" data-ch="wz" data-k="fecha" value="'+e(w.fecha)+'" max="'+S.hoy+'" min="'+addD(S.hoy,-30)+'"><div class="hint">El primer contacto debe registrarse dentro de 3 días hábiles desde esta fecha.</div>'+em('fecha')+'</div>'+
      '<div class="fld"><label class="f" for="wz_motivo">Motivo</label><select id="wz_motivo" data-ch="wz" data-k="motivo">'+opts(MOTIVOS,w.motivo)+'</select></div></div>'+
      '<div class="fld"><label class="f" for="wz_obs">Observación general <span class="opt">(opcional)</span></label><textarea id="wz_obs" data-ch="wz" data-k="obs" rows="2" placeholder="Ej. Jorge pasa a la agencia norte desde el lunes.">'+e(w.obs)+'</textarea></div>';
  }
  if(w.paso===2){
    var cs=wzCli(),sel=wzSel(),q=low(UI.f.wzq||'');
    var vis=cs.filter(function(c){return !q||low(c.n+' '+c.id+' '+c.rubro).indexOf(q)>=0});
    b='<div class="ch"><h2>Paso 2 · Cartera de '+e(nomU(w.de))+'</h2><div class="act"><button class="btn sec sm" data-a="wzAll" data-v="1">Seleccionar todos</button><button class="btn sec sm" data-a="wzAll" data-v="0">Quitar todos</button></div></div>'+
      '<p class="small mut" style="margin:0 0 12px">'+pl(sel.length,'cliente seleccionado','clientes seleccionados')+' de '+cs.length+'. Los no seleccionados se mantienen con '+e(nomU(w.de))+'.</p>'+
      (cs.length>5?'<div class="filters">'+searchBox('wzq','Buscar por nombre, código o rubro')+'</div>':'')+
      '<div class="fld'+err('sel')+'">'+vis.map(function(c){var on=sel.indexOf(c.id)>=0,k=completitud(c),pk=compPend(c),dr=diff(S.hoy,c.renov);
        return '<label class="selrow'+(on?' on':'')+'"><input type="checkbox" data-ch="wzSel" value="'+c.id+'"'+(on?' checked':'')+'><div class="nm"><b>'+e(c.n)+'</b><small><span class="code">'+c.id+'</span> · '+e(c.rubro)+'</small></div><div class="tags">'+
        (dr>=0&&dr<=VENTANA_RENOV?'<span class="tag warn">Renueva '+rel(c.renov)+'</span>':'<span class="tag">Renueva '+fmtc(c.renov)+'</span>')+
        (pk.length?'<span class="tag'+(pk.some(function(x){return x.fLim<S.hoy})?' bad':'')+'">'+pl(pk.length,'compromiso','compromisos')+'</span>':'')+
        (k.ok?'<span class="tag ok">Pasaporte completo</span>':'<span class="tag bad" title="Falta: '+e(k.falta.join(', '))+'">Pasaporte '+k.n+'/'+k.tot+'</span>')+'</div></label>'}).join('')+(vis.length?'':'<div class="empty">Sin coincidencias.</div>')+em('sel')+'</div>'+
      (cs.some(function(c){return !completitud(c).ok})?'<div class="note" style="margin-top:12px">'+ic('info','sm')+'<span>Hay pasaportes incompletos. Puedes continuar, pero el indicador de pasaportes completos lo reflejará. El analista saliente puede completarlos desde «Información de transición».</span></div>':'');
  }
  if(w.paso===3){
    var sel3=wzSel().map(cli),pk3=0,pv3=0,ren3=0,inc3=0,tp=0;
    sel3.forEach(function(c){compPend(c).forEach(function(k){pk3++;if(k.fLim<S.hoy)pv3++});var d=diff(S.hoy,c.renov);if(d>=0&&d<=VENTANA_RENOV)ren3++;if(!completitud(c).ok)inc3++;tp+=tareasDe(c.id).filter(function(t){return t.estado==='pendiente'&&t.resp===w.de}).length});
    var quedan=wzCli().length-sel3.length,pl3=addBiz(w.fecha,PLAZO_HAB),nh=0,nn=0;sel3.forEach(function(c){nh+=c.hist.length;if(c.nota)nn++});
    b='<h2>Paso 3 · Revisa y confirma</h2><div class="note" style="margin:12px 0">'+ic('transfer','sm')+'<span>De <b>'+e(nomU(w.de))+'</b> a <b>'+e(nomU(w.a))+'</b> · '+fmt(w.fecha)+' · '+e(w.motivo)+'</span></div>'+
      '<div class="sum"><div><b>'+sel3.length+'</b><span>Clientes a transferir</span></div><div><b>'+pk3+'</b><span>Compromisos pendientes'+(pv3?' ('+pl(pv3,'vencido','vencidos')+')':'')+'</span></div><div><b>'+ren3+'</b><span>Renovaciones en 30 días</span></div><div><b>'+inc3+'</b><span>Pasaportes incompletos</span></div><div><b>'+quedan+'</b><span>Permanecen con '+e(nomU(w.de).split(' ')[0])+'</span></div></div>'+
      '<div class="tw"><table class="tbl rsp"><thead><tr><th>Cliente</th><th>Renovación</th><th>Compromisos</th><th>Pasaporte</th></tr></thead><tbody>'+sel3.map(function(c){var k=completitud(c);return '<tr>'+cliCell(c)+'<td data-l="Renovación">'+fmtc(c.renov)+' ('+rel(c.renov)+')</td><td data-l="Compromisos">'+compPend(c).length+'</td><td data-l="Pasaporte">'+(k.ok?'<span class="tag ok">Completo</span>':'<span class="tag warn">'+k.n+'/'+k.tot+'</span>')+'</td></tr>'}).join('')+'</tbody></table></div>'+
      '<h3 style="margin-top:18px">Información que recibirá '+e(nomU(w.a))+'</h3><ul class="deliv"><li><span>Pasaportes de Relación</span><b>'+sel3.length+(inc3?' ('+pl(inc3,'incompleto','incompletos')+')':' completos')+'</b></li><li><span>Registros en el historial de interacciones</span><b>'+nh+'</b></li><li><span>Compromisos pendientes</span><b>'+pk3+(pv3?' ('+pl(pv3,'vencido','vencidos')+')':'')+'</b></li><li><span>Notas de transición</span><b>'+nn+' de '+sel3.length+'</b></li><li><span>Tareas pendientes que se reasignan</span><b>'+tp+'</b></li></ul>'+
      '<div class="ack fld'+err('ack')+'"><label class="chk"><input type="checkbox" data-ch="wz" data-k="ack"'+(w.ack?' checked':'')+'> <span>Revisé los compromisos pendientes y confirmo la información que se entrega al nuevo analista.</span></label>'+em('ack')+'</div>'+
      '<h3 style="margin-top:18px">Qué sucede al confirmar</h3><ul class="small" style="margin:0;padding-left:18px"><li>Los '+sel3.length+' clientes pasan a '+e(nomU(w.a))+'; los demás siguen con '+e(nomU(w.de))+'.</li><li>Se crea el registro de transferencia con fecha, analistas y motivo, consultable en el historial.</li><li>Se crean '+pl(sel3.length,'tarea','tareas')+' de primer contacto con vencimiento el '+fmt(pl3)+'.</li>'+(tp?'<li>'+pl(tp,'tarea pendiente','tareas pendientes')+' de '+e(nomU(w.de))+(tp===1?' se reasigna a ':' se reasignan a ')+e(nomU(w.a))+'.</li>':'')+'<li>Inicia un periodo de gracia de '+S.cfg.gracia+' días para '+e(nomU(w.a))+'.</li></ul>';
  }
  var hist=verTr().slice().sort(function(a,b){return a.fReg<b.fReg?1:-1}).slice(0,3);
  var sal=S.ses.rol==='saliente';
  return ph(sal?'Entregar cartera':'Nueva transferencia',sal?'Selecciona los clientes que entregas, revisa sus compromisos y confirma la información para el nuevo analista.':'Registra la reasignación de cartera en 3 pasos. Al confirmar, los clientes elegidos cambian de responsable.','<a class="btn sec" href="#/transferencias">'+(sal?'Entregas realizadas':'Historial de transferencias')+'</a>')+
    '<div class="steps">'+steps.map(function(x,i){return '<div class="'+(i+1===w.paso?'on':i+1<w.paso?'done':'')+'"><span>'+(i+1<w.paso?'✓':i+1)+'</span>'+x+'</div>'}).join('')+'</div>'+
    '<div class="card">'+b+'<div class="wzf"><div>'+(w.paso>1?'<button class="btn sec" data-a="wzPrev">Atrás</button>':'')+' <button class="btn ghost" data-a="wzCancel">Descartar borrador</button></div>'+(w.paso<3?'<button class="btn" data-a="wzNext">Continuar</button>':'<button class="btn" data-a="wzConfirm">Confirmar transferencia</button>')+'</div></div>'+
    (hist.length?'<div class="card"><div class="ch"><h2>Transferencias recientes</h2><a class="lbtn" href="#/transferencias">Ver todas</a></div>'+hist.map(function(t){return '<div class="item"><div class="tx"><b>'+t.id+' · '+e(nomU(t.de))+' → '+e(nomU(t.a))+'</b><small>'+fmt(t.fecha)+' · '+pl(t.clientes.length,'cliente','clientes')+' · '+e(t.motivo)+'</small></div><div class="r"><button class="btn sec sm" data-a="trDet" data-id="'+t.id+'">Ver detalle</button></div></div>'}).join('')+'</div>':'');
};

/* --- historial de transferencias --- */
V.transferencias=function(){
  var L=verTr().slice().sort(function(a,b){return a.fecha<b.fecha?1:a.fecha>b.fecha?-1:(a.id<b.id?1:-1)}),q=low(UI.f.trq||'');
  var vis=L.filter(function(t){return !q||low(t.id+' '+nomU(t.de)+' '+nomU(t.a)+' '+t.motivo+' '+t.clientes.map(function(id){var c=cli(id);return c?c.n:''}).join(' ')).indexOf(q)>=0});
  var sal=S.ses.rol==='saliente';
  return ph(navLabel('transferencias'),isSup()?'Todas las reasignaciones registradas en la agencia. Abre una para ver su detalle.':sal?'Carteras que entregaste y el avance del primer contacto.':'Carteras que recibiste y el avance del primer contacto. Abre una para ver su detalle.',canTransfer()?'<a class="btn" href="#/transferencia">'+(sal?'Entregar cartera':'Nueva transferencia')+'</a>':'')+
  '<div class="card"><div class="filters">'+searchBox('trq','Buscar por código, analista o cliente')+'</div>'+
  (vis.length?'<div class="tw"><table class="tbl rsp"><thead><tr><th>Código</th><th>Fecha</th><th>De → A</th><th>Clientes</th><th>Primer contacto</th><th>Periodo de gracia</th><th></th></tr></thead><tbody>'+vis.map(function(t){var cs=t.clientes.map(cli).filter(Boolean),pc=cs.filter(function(c){return c.tr===t.id&&primerContacto(c)}).length,act=cs.filter(function(c){return c.tr===t.id}).length,g=gracia(t);
    return '<tr tabindex="0" class="cl" data-a="trDet" data-id="'+t.id+'"><td class="nm" data-l="Código"><b>'+t.id+'</b><small>'+e(t.motivo)+'</small></td><td data-l="Fecha">'+fmt(t.fecha)+'</td><td data-l="De → A">'+e(nomU(t.de))+' → '+e(nomU(t.a))+'</td><td data-l="Clientes">'+t.clientes.length+'</td><td data-l="Primer contacto">'+(act?pc+' de '+act:'—')+'</td><td data-l="Periodo de gracia">'+(g.on?'<span class="tag yel">Día '+g.tr+' de '+g.G+'</span>':'<span class="tag">Concluido</span>')+'</td><td data-l=""><button class="btn sec sm" data-a="trDet" data-id="'+t.id+'">Detalle</button></td></tr>'}).join('')+'</tbody></table></div>':'<div class="empty">'+(L.length?'Sin coincidencias.':'Aún no hay transferencias registradas.')+'</div>')+'</div>';
};

/* --- cartera --- */
V.cartera=function(){
  var r=S.ses.rol,base,title,sub;
  var scope=UI.f.scope||(r==='saliente'?'mia':'her');
  if(r==='saliente'){base=scope==='tr'?S.cli.filter(function(c){return c.respAnt===uid()&&c.resp!==uid()}):respCli();title='Mi cartera';sub='Clientes a tu cargo. Revisa sus antecedentes antes de entregarlos; los ya entregados quedan en solo lectura.'}
  else if(r==='entrante'){base=respCli();title='Cartera heredada';sub='Clientes que recibiste, ordenados por prioridad. Abre uno para ver su Pasaporte de Relación.'}
  else{base=scope==='todos'?S.cli:S.cli.filter(function(c){return c.tr});title='Carteras heredadas';sub='Clientes reasignados en la agencia y su estado de seguimiento. Abre un cliente para ver su pasaporte.';if(UI.f.an)base=base.filter(function(c){return c.resp===UI.f.an})}
  var q=low(UI.f.cq||''),ef=UI.f.est||'all';
  var bq=base.filter(function(c){return !q||low(c.n+' '+c.id+' '+c.rubro).indexOf(q)>=0});
  var cnt=[0,0,0];bq.forEach(function(c){cnt[sevCli(c)]++});
  var vis=bq.filter(function(c){return ef==='all'||sevCli(c)===+ef}).sort(function(a,b){return sevCli(b)-sevCli(a)||(a.renov<b.renov?-1:1)});
  var fil='<div class="filters">'+searchBox('cq','Buscar por nombre, código o rubro')+
    seg('est',[['all','Todos',bq.length],['2','Requiere atención',cnt[2]],['1','Seguimiento pendiente',cnt[1]],['0','Al día',cnt[0]]],ef)+
    (r==='saliente'?seg('scope',[['mia','A mi cargo'],['tr','Entregados']],scope):'')+
    (r==='supervisor'?seg('scope',[['her','Carteras heredadas'],['todos','Todos los clientes']],scope)+'<select data-ch="f" data-k="an" aria-label="Filtrar por analista">'+anOpts(UI.f.an||'',null,'Todos los analistas')+'</select>':'')+'</div>';
  var rows=vis.map(function(c){var s=sevCli(c),u=ultContacto(c),pk=compPend(c);
    return '<tr tabindex="0" class="cl" data-a="open" data-h="#/pasaporte/'+c.id+'">'+cliCell(c)+(r!=='entrante'?'<td data-l="Responsable">'+e(nomU(c.resp))+'</td>':'')+
      '<td data-l="Transferencia">'+(c.tr?c.tr+' · '+fmtc(c.fTr):'—')+'</td><td data-l="Último contacto">'+(u?rel(u):'Sin registro')+'</td><td data-l="Renovación">'+rel(c.renov)+'</td><td data-l="Compromisos">'+(pk.length?pk.length+(pk.some(function(k){return k.fLim<S.hoy})?' <span class="tag bad">vencido</span>':''):'0')+'</td><td data-l="Estado">'+estTag(s)+'</td></tr>'}).join('');
  return ph(title,sub,canTransfer()?'<a class="btn sec" href="#/transferencia">'+(r==='saliente'?'Entregar cartera':'Nueva transferencia')+'</a>':'')+
    '<div class="card">'+fil+(vis.length?'<div class="tw"><table class="tbl rsp"><thead><tr><th>Cliente</th>'+(r!=='entrante'?'<th>Responsable</th>':'')+'<th>Transferencia</th><th>Último contacto</th><th>Renovación</th><th>Compromisos</th><th>Estado</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<div class="empty">'+(base.length?'Ningún cliente coincide con los filtros.':(r==='entrante'?'Aún no tienes cartera heredada. <a href="#/transferencia">Registra una transferencia</a>.':'No hay clientes en esta vista.'))+'</div>')+'</div>'+
    '<p class="xs mut">Estados calculados con reglas explicables: «Requiere atención» y «Seguimiento pendiente» indican situaciones a revisar, no predicen que el cliente dejará la Caja.</p>';
};

/* --- pasaporte --- */
V.pasaporte=function(id){
  var cs=verCli();
  if(!id){var q=low(UI.f.pq||''),vis=cs.filter(function(c){return !q||low(c.n+' '+c.id+' '+c.rubro).indexOf(q)>=0});
    return ph('Pasaporte de Relación','Selecciona un cliente para ver su expediente.')+'<div class="card"><div class="filters">'+searchBox('pq','Buscar cliente')+'</div>'+(vis.length?'<div class="tw"><table class="tbl rsp"><thead><tr><th>Cliente</th><th>Responsable</th><th>Pasaporte</th><th>Estado</th></tr></thead><tbody>'+vis.map(function(c){var k=completitud(c);return '<tr tabindex="0" class="cl" data-a="open" data-h="#/pasaporte/'+c.id+'">'+cliCell(c)+'<td data-l="Responsable">'+e(nomU(c.resp))+'</td><td data-l="Pasaporte">'+k.n+'/'+k.tot+'</td><td data-l="Estado">'+estTag(sevCli(c))+'</td></tr>'}).join('')+'</tbody></table></div>':'<div class="empty">No hay clientes disponibles en tu vista.</div>')+'</div>';}
  var c=cli(id);
  if(!c||!canView(c))return ph('Pasaporte de Relación')+'<div class="card"><div class="empty">Este cliente no está disponible en la vista de tu rol. <a href="#/pasaporte">Ver clientes disponibles</a></div></div>';
  var tab=UI.tab[c.id]||'resumen',act=canAct(c),al=alertasDe(c),s=sevCli(c),u=ultContacto(c),pk=compPend(c),k=completitud(c),ts=tareasDe(c.id);
  var tp=ts.filter(function(t){return t.estado==='pendiente'});
  var head='<a class="crumb" href="#/cartera">'+ic('back','sm')+' Volver a '+low(navLabel('cartera'))+'</a>'+
    '<div class="pp-head"><div class="pp-id"><span class="av">'+ini(c.n)+'</span><div><h1>'+e(c.n)+'</h1><div class="mut small"><span class="code">'+c.id+'</span> · '+e(c.rubro)+' · Datos ficticios</div></div></div><div class="pp-act">'+estTag(s)+
    (act?'<button class="btn" data-a="contacto" data-id="'+c.id+'">Registrar contacto</button><button class="btn sec" data-a="tareaNueva" data-id="'+c.id+'">Nueva tarea</button>':'')+
    (canTrans(c)?'<button class="btn sec" data-a="transInfo" data-id="'+c.id+'">Información de transición</button>':'')+'</div></div>'+
    (!act?'<div class="note" style="margin-top:12px">'+ic('info','sm')+'<span>Vista de solo lectura: el responsable actual es '+e(nomU(c.resp))+'.</span></div>':'')+
    '<div class="facts"><div><span>Analista responsable</span><b>'+e(nomU(c.resp))+'</b></div><div><span>Último contacto</span><b>'+(u?fmt(u):'Sin registro')+'</b></div><div><span>Renovación</span><b>'+fmt(c.renov)+'</b></div><div><span>Compromisos pendientes</span><b>'+pk.length+'</b></div><div><span>Transferencia</span><b>'+(c.tr?c.tr+' · '+fmtc(c.fTr):'Sin transferencia')+'</b></div></div>';
  var tabs=[['resumen','Resumen',al.length],['negocio','Negocio y preferencias'],['historial','Historial',c.hist.length],['compromisos','Compromisos y tareas',pk.length+tp.length],['transferencia','Transferencia']];
  var tb='<div class="tabs" role="tablist">'+tabs.map(function(x){return '<button role="tab" aria-selected="'+(tab===x[0])+'" class="'+(tab===x[0]?'on':'')+'" data-a="tab" data-id="'+c.id+'" data-v="'+x[0]+'">'+x[1]+(x[2]?'<span class="n">'+x[2]+'</span>':'')+'</button>'}).join('')+'</div>';
  var body='';
  if(tab==='resumen'){
    body='<div class="cols"><div>'+iaCard(c)+'</div>'+
      '<div><div class="card alc"><div class="ch"><h2>Alertas de continuidad</h2></div>'+alList(al,false,0,'Sin alertas para este cliente.',true)+'</div>'+
      '<div class="card"><div class="ch"><h2>Completitud del pasaporte</h2><span class="tag '+(k.ok?'ok':'warn')+'">'+k.n+' de '+k.tot+'</span></div><ul class="ckl">'+k.it.map(function(x){return '<li>'+(x[1]?'<span class="y">'+ic('check','sm')+'</span>':'<span class="n">'+ic('x','sm')+'</span>')+e(x[0])+'</li>'}).join('')+'</ul></div></div></div>';
  }
  if(tab==='negocio'){
    body='<div class="cols2"><div class="card"><div class="ch"><h2>Información general del negocio</h2></div><dl class="dl"><dt>Código</dt><dd>'+c.id+'</dd><dt>Actividad</dt><dd>'+e(c.rubro)+' ('+e(c.cat)+')</dd><dt>Descripción</dt><dd>'+e(c.desc)+'</dd><dt>Antigüedad</dt><dd>'+c.antig+' años</dd><dt>Cliente desde</dt><dd>'+c.desde+'</dd><dt>Producto vigente</dt><dd>'+e(c.producto)+' · '+money(c.monto)+'</dd><dt>Cuotas</dt><dd>'+e(c.cuotas)+'</dd><dt>Ubicación</dt><dd>'+e(c.zona)+'</dd></dl><p class="xs mut" style="margin:12px 0 0">Montos, nombres y datos son ficticios. No se usan DNI, teléfonos, cuentas ni direcciones reales.</p></div>'+
      '<div><div class="card"><div class="ch"><h2>Preferencias de atención</h2>'+(canTrans(c)?'<button class="btn sec sm" data-a="transInfo" data-id="'+c.id+'">Editar</button>':'')+'</div>'+(c.pref.canal?'<dl class="dl"><dt>Canal preferido</dt><dd>'+ic(MEDIO_IC[c.pref.canal],'sm')+' '+e(c.pref.canal)+'</dd><dt>Horario</dt><dd>'+e(c.pref.horario||'Sin registro')+'</dd><dt>Observaciones</dt><dd>'+e(c.pref.notas||'—')+'</dd></dl>':'<div class="empty">Sin preferencias registradas.</div>')+'</div>'+
      '<div class="card"><div class="ch"><h2>Nota de transición</h2></div>'+(c.nota?'<p style="margin:0">«'+e(c.nota)+'»</p><p class="xs mut" style="margin:6px 0 0">Registrada por '+e(nomU(c.notaAutor))+'</p>':'<div class="empty">El analista saliente aún no registra la nota de transición.</div>')+'</div></div></div>';
  }
  if(tab==='historial'){
    var hf=UI.histF,H=c.hist.slice().sort(byDesc).filter(function(x){return hf==='todo'||(hf==='contactos'?x.contacto:!x.contacto)});
    body='<div class="card"><div class="ch"><h2>Historial de interacciones</h2><div class="act">'+seg('histF',[['todo','Todo'],['contactos','Contactos'],['otros','Sistema y notas']],hf)+(act?'<button class="btn sm" data-a="contacto" data-id="'+c.id+'">Registrar contacto</button>':'')+'</div></div>'+
      (H.length?'<div class="tl">'+H.map(function(x){return '<div class="it '+(x.contacto?'c':x.tipo==='Sistema'?'s':'')+'"><div class="h"><b>'+ic(MEDIO_IC[x.tipo]||'info','sm')+' '+e(x.tipo)+'</b>'+(x.motivo?'<span class="tag'+(x.motivo===MOT_RENOV?' yel':'')+'">'+e(x.motivo)+'</span>':'')+'<span>'+fmt(x.f)+' · '+e(nomU(x.autor))+'</span></div><p>'+e(x.desc)+'</p></div>'}).join('')+'</div>':'<div class="empty">Sin registros para este filtro.</div>')+'</div>';
  }
  if(tab==='compromisos'){
    var ks=c.comp.slice().sort(function(a,b){return (a.estado===b.estado?0:a.estado==='pendiente'?-1:1)||(a.fLim<b.fLim?-1:1)});
    var tts=ts.slice().sort(function(a,b){return (a.estado===b.estado?0:a.estado==='pendiente'?-1:1)||(a.fLim<b.fLim?-1:1)});
    body='<div class="cols2"><div class="card"><div class="ch"><h2>Compromisos con el cliente</h2>'+(act?'<button class="btn sec sm" data-a="compNuevo" data-id="'+c.id+'">Nuevo compromiso</button>':'')+'</div>'+
      (ks.length?ks.map(function(x){var v=x.estado==='pendiente'&&x.fLim<S.hoy;return '<div class="item'+(x.estado==='atendido'?' done':'')+'"><div class="tx"><b>'+e(x.desc)+'</b>'+(clasif(c,x)?'<span style="display:block;margin:3px 0">'+ckTag(c,x)+'</span>':'')+'<small>'+(x.estado==='atendido'?'Atendido el '+fmt(x.fAte)+' · límite '+fmt(x.fLimOrig||x.fLim):'Límite '+fmt(x.fLim)+' ('+rel(x.fLim)+')'+(x.fLimOrig?' · reprogramado (original '+fmt(x.fLimOrig)+')':''))+'</small></div><div class="r">'+(x.estado==='atendido'?'<span class="tag ok">Atendido</span>':(v?'<span class="tag bad">Vencido</span>':'<span class="tag warn">Pendiente</span>')+(act?'<button class="btn sm" data-a="compAtender" data-id="'+c.id+'" data-k="'+x.id+'">Atendido</button><button class="btn ghost sm" data-a="compRepro" data-id="'+c.id+'" data-k="'+x.id+'">Reprogramar</button>':''))+'</div></div>'}).join(''):'<div class="empty">Sin compromisos registrados.</div>')+'</div>'+
      '<div class="card"><div class="ch"><h2>Tareas de seguimiento</h2>'+(act?'<button class="btn sec sm" data-a="tareaNueva" data-id="'+c.id+'">Nueva tarea</button>':'')+'</div>'+(tts.length?tts.map(tareaItem).join(''):'<div class="empty">Sin tareas para este cliente.</div>')+'</div></div>';
  }
  if(tab==='transferencia'){
    var trsC=S.tr.filter(function(t){return t.clientes.indexOf(c.id)>=0}).sort(function(a,b){return a.fecha<b.fecha?-1:1});
    var t0=c.tr?trx(c.tr):null,g=t0?gracia(t0):null,pc=primerContacto(c);
    body='<div class="cols2"><div class="card"><div class="ch"><h2>Estado de la transferencia</h2>'+trTag(c)+'</div>'+(c.tr?'<dl class="dl"><dt>Registro</dt><dd><button class="lbtn" data-a="trDet" data-id="'+c.tr+'">'+c.tr+'</button></dd><dt>Fecha de reasignación</dt><dd>'+fmt(c.fTr)+'</dd><dt>Analista anterior</dt><dd>'+e(nomU(c.respAnt))+'</dd><dt>Analista responsable</dt><dd>'+e(nomU(c.resp))+'</dd><dt>Motivo</dt><dd>'+e(t0?t0.motivo:'—')+'</dd><dt>Primer contacto</dt><dd>'+(pc?fmt(pc)+(pc<=plazoPrimer(c)?' <span class="tag ok">En plazo</span>':' <span class="tag warn">Fuera de plazo</span>'):'Pendiente · plazo '+fmt(plazoPrimer(c)))+'</dd></dl>':'<p class="mut" style="margin:0">Cliente de la cartera original de '+e(nomU(c.orig))+'. No registra transferencias.</p>')+'</div>'+
      '<div>'+(g?'<div class="card"><div class="ch"><h2>Periodo de gracia</h2><span class="tag '+(g.on?'yel':'')+'">'+(g.on?'En curso':'Concluido')+'</span></div><div class="pbar"><i style="width:'+Math.round(g.tr*100/g.G)+'%"></i></div><dl class="dl" style="margin-top:8px"><dt>Configurado</dt><dd>'+g.G+' días</dd><dt>Inicio</dt><dd>'+fmt(g.ini)+'</dd><dt>Transcurrido</dt><dd>'+pl(g.tr,'día','días')+'</dd><dt>Restante</dt><dd>'+pl(g.rest,'día','días')+' (hasta '+fmt(g.fin)+')</dd></dl></div>':'')+
      '<div class="card"><div class="ch"><h2>Historial de responsables</h2></div><div class="tl"><div class="it s"><div class="h"><b>Cartera original</b></div><p>'+e(nomU(c.orig))+'</p></div>'+trsC.map(function(t){return '<div class="it c"><div class="h"><b>'+t.id+'</b><span>'+fmt(t.fecha)+'</span></div><p>'+e(nomU(t.de))+' → '+e(nomU(t.a))+' · '+e(t.motivo)+'</p></div>'}).join('')+'</div></div></div></div>';
  }
  return head+tb+body;
};
function tareaItem(t){var c=cli(t.cli),v=tVencida(t),canT=canTask(t);
  var st=t.estado==='completada'?'<span class="tag ok">Completada</span>':v?'<span class="tag bad">Vencida</span>':diff(S.hoy,t.fLim)===0?'<span class="tag warn">Vence hoy</span>':'<span class="tag">Pendiente</span>';
  return '<div class="item'+(t.estado==='completada'?' done':'')+'"><div class="tx"><b>'+e(t.desc)+'</b><small>'+(c?'<a href="#/pasaporte/'+c.id+'">'+e(c.n)+'</a> · ':'')+'Responsable: '+e(nomU(t.resp))+' · '+(t.estado==='completada'?'Completada el '+fmt(t.fCom):'Límite '+fmt(t.fLim)+' ('+rel(t.fLim)+')')+(t.nota?'<br>'+e(t.nota):'')+'</small></div><div class="r">'+(t.tipo==='primer'?'<span class="tag red">Primer contacto</span>':'')+st+
  (canT?(t.estado==='pendiente'?'<button class="btn sm" data-a="tareaOk" data-t="'+t.id+'">Completar</button>':'<button class="btn ghost sm" data-a="tareaReabrir" data-t="'+t.id+'">Reabrir</button>'):'')+'</div></div>'}

/* --- tareas --- */
V.tareas=function(){
  var base=verTareas(),tf=UI.f.tf||'pend';
  if(isSup()&&UI.f.tan)base=base.filter(function(t){return t.resp===UI.f.tan});
  if(UI.f.tcli)base=base.filter(function(t){return t.cli===UI.f.tcli});
  var q=low(UI.f.tq||'');if(q)base=base.filter(function(t){var c=cli(t.cli);return low(t.desc+' '+(c?c.n+' '+c.id:'')).indexOf(q)>=0});
  var n={pend:0,venc:0,comp:0,all:base.length};base.forEach(function(t){if(t.estado==='completada')n.comp++;else{n.pend++;if(tVencida(t))n.venc++}});
  var vis=base.filter(function(t){return tf==='all'||(tf==='pend'&&t.estado==='pendiente')||(tf==='venc'&&tVencida(t))||(tf==='comp'&&t.estado==='completada')}).sort(function(a,b){return (a.estado===b.estado?0:a.estado==='pendiente'?-1:1)||(a.fLim<b.fLim?-1:1)});
  var cliOpts=(isSup()?S.cli:verCli());
  return ph(isSup()?'Tareas del equipo':'Mis tareas de seguimiento','Crea, consulta y completa las tareas vinculadas a tus clientes.','<button class="btn" data-a="tareaNueva">Nueva tarea</button>')+
    '<div class="card"><div class="filters">'+searchBox('tq','Buscar tarea o cliente')+seg('tf',[['pend','Pendientes',n.pend],['venc','Vencidas',n.venc],['comp','Completadas',n.comp],['all','Todas',n.all]],tf)+
    '<select data-ch="f" data-k="tcli" aria-label="Filtrar por cliente"><option value="">Todos los clientes</option>'+cliOpts.map(function(c){return '<option value="'+c.id+'"'+(UI.f.tcli===c.id?' selected':'')+'>'+e(c.n)+'</option>'}).join('')+'</select>'+
    (isSup()?'<select data-ch="f" data-k="tan" aria-label="Filtrar por responsable">'+anOpts(UI.f.tan||'',null,'Todos los responsables')+'</select>':'')+'</div>'+
    (vis.length?vis.map(tareaItem).join(''):'<div class="empty">'+ic('check')+'No hay tareas en esta vista.</div>')+'</div>';
};

/* --- indicadores --- */
V.indicadores=function(){
  var an=isSup()?(UI.f.ian||''):uid(),R=indicadores(an||null);
  var ents=entrantes();
  var gctx=an?graciaActiva(an):null;
  var trsG=(isSup()?S.tr:S.tr.filter(function(t){return t.a===uid()})).filter(function(t){return !an||t.a===an}).slice().sort(function(a,b){return a.fecha<b.fecha?1:-1});
  var html=ph('Indicadores de continuidad','Calculados con los datos y acciones registrados en esta demo. No son resultados reales de Caja Trujillo.',isSup()?'<select data-ch="f" data-k="ian" aria-label="Filtrar por analista entrante"><option value="">Todos los analistas entrantes</option>'+ents.map(function(id){return '<option value="'+id+'"'+(an===id?' selected':'')+'>'+e(nomU(id))+'</option>'}).join('')+'</select>':'');
  if(gctx)html+='<div class="note" style="margin-bottom:16px">'+ic('info','sm')+'<span><b>'+e(nomU(an))+'</b> está en periodo de gracia ('+graciaTxt(gctx)+'). Los resultados se leen como etapa de adaptación; la responsabilidad sobre la cartera se mantiene.</span></div>';
  html+='<div class="card">'+R.map(function(x){var w=x.val===null?0:x.val;
    return '<div class="ind"><div class="top2"><span class="nm">'+e(x.nombre)+'</span><span class="val">'+(x.val===null?'<span class="nd">Sin datos suficientes</span>':'<b>'+x.val+' %</b>')+'<span class="small mut">Meta: '+x.meta+' % <span class="xs">('+x.metaN.toLowerCase()+')</span></span>'+(x.val===null?'':x.cumple?'<span class="tag ok">Alcanza la meta</span>':'<span class="tag warn">Debajo de la meta</span>')+'</span></div>'+
    '<div class="meter" role="img" aria-label="Observado '+(x.val===null?'sin datos':x.val+' %')+', meta '+x.meta+' %"><i class="'+(x.cumple?'ok':'')+'" style="width:'+w+'%"></i><u style="left:'+x.meta+'%" title="Meta '+x.meta+' %"></u></div>'+
    '<div class="small mut">'+pl(x.n,'caso evaluado','casos evaluados')+' · '+x.ok+' cumplen'+(x.noEval?' · '+x.noEval+' no evaluados ('+x.noEvalTxt+')':'')+(x.val===null?' · se requieren al menos '+MIN_CASOS+' casos':'')+'</div>'+
    (x.desglose?'<div class="dz">'+x.desglose.map(function(d){return '<span><b>'+d[1]+'</b> '+e(d[0])+(d[2]?' <em>('+e(d[2])+')</em>':'')+'</span>'}).join('')+'</div>':'')+
    '<details><summary>Cómo se calcula y casos</summary><p style="margin:6px 0">'+e(x.expl)+(x.n?' Resultado = '+x.ok+' ÷ '+x.n+'.':'')+'</p>'+(x.casos.length?'<ul>'+x.casos.map(function(k){return '<li>'+(k.ok?'✓':'✗')+' <a href="#/pasaporte/'+k.c.id+'">'+e(k.c.n)+'</a>: '+e(k.det)+'</li>'}).join('')+'</ul>':'<p class="mut">Sin casos evaluados todavía.</p>')+'</details></div>'}).join('')+'</div>';
  html+='<div class="cols2"><div class="card"><div class="ch"><h2>Periodo de gracia</h2>'+(isSup()?'<button class="btn sec sm" data-a="gracia">Configurar</button>':'')+'</div><p class="small mut" style="margin:0 0 8px">Para nuevas transferencias: <b>'+S.cfg.gracia+' días</b>. Cada transferencia conserva el periodo asignado al registrarse. Contextualiza los indicadores del analista que recibe la cartera durante su adaptación, sin quitarle la responsabilidad sobre ella.</p>'+
    (trsG.length?trsG.map(function(t){var g=gracia(t);return '<div class="item" style="display:block"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>'+e(nomU(t.a))+' · '+t.id+'</b><span class="tag '+(g.on?'yel':'')+'">'+(g.on?'En curso':'Concluido')+'</span></div><div class="pbar"><i style="width:'+Math.round(g.tr*100/g.G)+'%"></i></div><small class="mut">Periodo asignado: '+g.G+' días · inicio '+fmt(g.ini)+' · transcurridos '+g.tr+' · restantes '+g.rest+' · fin '+fmt(g.fin)+'</small></div>'}).join(''):'<div class="empty">Sin transferencias en esta vista.</div>')+'</div>';
  var ids=an?[an]:ents;
  html+='<div class="card"><div class="ch"><h2>Reconocimiento (referencial)</h2></div><p class="small mut" style="margin:0 0 8px">Criterios de continuidad, calidad de atención y cumplimiento de compromisos. Solo orientativo: no calcula pagos ni modifica condiciones laborales.</p>'+
    (ids.length?ids.map(function(id){var X=indicadores(id),cr=[['Continuidad: primer contacto en plazo',X[1]],['Calidad de atención: pasaportes completos',X[0]],['Cumplimiento de compromisos a tiempo',X[2]],['Renovaciones acompañadas',X[3]]];var ev=cr.filter(function(z){return z[1].val!==null}),ok=ev.filter(function(z){return z[1].cumple}).length;
      return '<div class="item" style="display:block"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>'+e(nomU(id))+'</b><span class="tag '+(ev.length&&ok===ev.length?'ok':'')+'">'+(ev.length?'Cumple '+ok+' de '+ev.length+' criterios evaluados':'Sin datos suficientes')+'</span></div><ul class="ckl" style="margin-top:4px">'+cr.map(function(z){return '<li>'+(z[1].val===null?'<span class="mut">–</span>':z[1].cumple?'<span class="y">'+ic('check','sm')+'</span>':'<span class="n">'+ic('x','sm')+'</span>')+'<span class="small">'+e(z[0])+' · '+(z[1].val===null?'sin datos suficientes':z[1].val+' % (meta '+z[1].meta+' %)')+'</span></li>'}).join('')+'</ul></div>'}).join(''):'<div class="empty">Aún no hay analistas con cartera heredada.</div>')+'</div></div>';
  return html;
};

/* --- vista de supervisor --- */
V.supervisor=function(){
  var ents=entrantes();
  var rows=ents.map(function(id){var cs=S.cli.filter(function(c){return c.tr&&c.resp===id}),pc=cs.filter(function(c){return primerContacto(c)}).length,at=cs.filter(function(c){return sevCli(c)===2}).length,pk=0,hv=0,vg=0;cs.forEach(function(c){compPend(c).forEach(function(k){pk++});c.comp.forEach(function(k){var x=clasif(c,k);if(x==='hv'&&k.estado==='pendiente')hv++;if(x==='vg')vg++})});var tv=S.t.filter(function(t){return t.resp===id&&tVencida(t)}).length,g=graciaActiva(id);
    return '<tr tabindex="0" class="cl" data-a="supAn" data-id="'+id+'"><td class="nm" data-l="Analista"><b>'+e(nomU(id))+'</b><small>'+pl(S.tr.filter(function(t){return t.a===id}).length,'transferencia','transferencias')+'</small></td><td data-l="Clientes heredados">'+cs.length+'</td><td data-l="Primer contacto">'+pc+' de '+cs.length+'</td><td data-l="Requieren atención">'+(at?'<span class="tag bad">'+at+'</span>':'0')+'</td><td data-l="Compromisos">'+pk+' pend.'+(vg?' <span class="tag bad" title="Vencidos durante la gestión del analista entrante">'+vg+' en gestión</span>':'')+(hv?' <span class="tag" title="Ya estaban vencidos al recibir la cartera">'+hv+' heredados vencidos</span>':'')+'</td><td data-l="Tareas vencidas">'+tv+'</td><td data-l="Periodo de gracia">'+(g?'<span class="tag yel">Día '+g.tr+' de '+g.G+'</span>':'<span class="tag">Concluido</span>')+'</td></tr>'}).join('');
  var sals=[];S.tr.forEach(function(t){if(sals.indexOf(t.de)<0)sals.push(t.de)});
  var rows2=sals.map(function(id){var ts=S.tr.filter(function(t){return t.de===id}),ent=0,inc=0,pk=0;ts.forEach(function(t){ent+=t.clientes.length;inc+=t.snap.incompletos;pk+=t.snap.comp});var cons=S.cli.filter(function(c){return c.resp===id}).length,ult=ts.map(function(t){return t.fecha}).sort().pop();
    return '<tr><td class="nm" data-l="Analista"><b>'+e(nomU(id))+'</b><small>Última entrega: '+fmt(ult)+'</small></td><td data-l="Entregas">'+ts.length+'</td><td data-l="Clientes entregados">'+ent+'</td><td data-l="Compromisos entregados">'+pk+'</td><td data-l="Pasaportes incompletos">'+(inc?'<span class="tag warn">'+inc+'</span>':'0')+'</td><td data-l="Clientes que conserva">'+cons+'</td></tr>'}).join('');
  var sinSeg=S.cli.filter(function(c){return c.tr&&!primerContacto(c)}).sort(function(a,b){return a.fTr<b.fTr?-1:1});
  var trs=S.tr.slice().sort(function(a,b){return a.fecha<b.fecha?1:a.fecha>b.fecha?-1:(a.id<b.id?1:-1)}).slice(0,4);
  return ph('Vista de supervisor','Avance de las carteras recibidas y entregadas, y clientes que aún no tienen seguimiento.','<button class="btn sec" data-a="gracia">Gracia para nuevas transferencias: '+S.cfg.gracia+' días</button><a class="btn" href="#/indicadores">Ver indicadores</a>')+
    '<div class="card"><div class="ch"><div><h2>Carteras recibidas</h2><p>Analistas entrantes. Abre una fila para ver su cartera heredada.</p></div></div>'+(ents.length?'<div class="tw"><table class="tbl rsp"><thead><tr><th>Analista entrante</th><th>Clientes</th><th>Primer contacto</th><th>Requieren atención</th><th>Compromisos</th><th>Tareas vencidas</th><th>Periodo de gracia</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<div class="empty">Aún no hay carteras heredadas.</div>')+'</div>'+
    '<div class="card"><div class="ch"><div><h2>Carteras entregadas</h2><p>Analistas salientes y lo que entregaron, según el registro de cada transferencia.</p></div></div>'+(sals.length?'<div class="tw"><table class="tbl rsp"><thead><tr><th>Analista saliente</th><th>Entregas</th><th>Clientes entregados</th><th>Compromisos entregados</th><th>Pasaportes incompletos</th><th>Clientes que conserva</th></tr></thead><tbody>'+rows2+'</tbody></table></div>':'<div class="empty">Aún no hay entregas registradas.</div>')+'</div>'+
    '<div class="cols2"><div class="card"><div class="ch"><div><h2>Clientes sin seguimiento</h2><p>Reasignados sin primer contacto registrado.</p></div><span class="tag">'+sinSeg.length+'</span></div>'+(sinSeg.length?sinSeg.map(function(c){var p=plazoPrimer(c),v=S.hoy>p;return '<div class="item"><div class="tx"><b><a href="#/pasaporte/'+c.id+'">'+e(c.n)+'</a></b><small>'+e(nomU(c.resp))+' · reasignado '+rel(c.fTr)+' · plazo '+fmt(p)+'</small></div><div class="r">'+(v?'<span class="tag bad">Plazo vencido</span>':'<span class="tag warn">En plazo</span>')+'</div></div>'}).join(''):'<div class="empty">Todos los clientes reasignados tienen primer contacto.</div>')+'</div>'+
    '<div class="card"><div class="ch"><h2>Transferencias recientes</h2><a class="lbtn" href="#/transferencias">Ver todas</a></div>'+trs.map(function(t){return '<div class="item"><div class="tx"><b>'+t.id+' · '+e(nomU(t.de))+' → '+e(nomU(t.a))+'</b><small>'+fmt(t.fecha)+' · '+pl(t.clientes.length,'cliente','clientes')+' · registrada por '+e(nomU(t.por))+'</small></div><div class="r"><button class="btn sec sm" data-a="trDet" data-id="'+t.id+'">Detalle</button></div></div>'}).join('')+'</div></div>'+
    '<p class="xs mut">Los compromisos pendientes de las carteras heredadas están en <a href="#/compromisos">Compromisos pendientes</a>.</p>';
};

/* ---------- modal y toast ---------- */
var lastFocus=null;
function modal(title,body,foot,wide){lastFocus=document.activeElement;var b=document.getElementById('box');b.className='box'+(wide?' wide':'');
  b.innerHTML='<div class="mh"><h2 id="mt">'+title+'</h2><button class="x" data-a="close" aria-label="Cerrar">'+ic('x')+'</button></div><div class="mb">'+body+'</div>'+(foot!=null?'<div class="mf">'+foot+'</div>':'');
  var m=document.getElementById('modal');m.classList.add('on');m.setAttribute('aria-hidden','false');
  var f=b.querySelector('input:not([type=hidden]):not([disabled]),select,textarea')||b.querySelector('.mf .btn')||b.querySelector('.x');setTimeout(function(){f&&f.focus()},30)}
function modalForm(title,name,data,body,okLbl,wide){modal(title,'<form id="mform" data-form="'+name+'"'+Object.keys(data||{}).map(function(k){return ' data-'+k+'="'+e(data[k])+'"'}).join('')+' novalidate>'+body+'<button type="submit" class="sr" tabindex="-1">Enviar</button></form>','<button type="button" class="btn sec" data-a="close">Cancelar</button><button type="button" class="btn" data-a="submitForm">'+okLbl+'</button>',wide)}
function close(){var m=document.getElementById('modal');m.classList.remove('on');m.setAttribute('aria-hidden','true');document.getElementById('box').innerHTML='';if(lastFocus&&document.body.contains(lastFocus))try{lastFocus.focus()}catch(x){}}
var tt=null;function toast(m){var t=document.getElementById('toast');t.innerHTML=ic('check')+'<span>'+e(m)+'</span>';t.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('on')},2800)}
function vf(form,checks){var ok=true;form.querySelectorAll('.fld').forEach(function(x){x.classList.remove('inv')});
  checks.forEach(function(c){if(!c[1]){ok=false;var w=form.querySelector('[data-fld="'+c[0]+'"]');if(w){w.classList.add('inv');w.querySelector('.err').textContent=c[2]}}});
  if(!ok){var f=form.querySelector('.inv input,.inv select,.inv textarea');f&&f.focus()}return ok}
function val(form,n){var el=form.querySelector('[name="'+n+'"]');return el?String(el.value||'').trim():''}

/* ---------- acciones ---------- */
var A={},F={};
A.close=function(){close()};
A.submitForm=function(){var f=document.getElementById('mform');if(f&&F[f.dataset.form])F[f.dataset.form](f)};
/* autenticación simulada */
F.login=function(f){var em=val(f,'email').toLowerCase(),pw=f.querySelector('[name=pass]').value,box=document.getElementById('lgerr');box.classList.remove('on');
  if(!vf(f,[['email',/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em),em?'El formato del correo no es válido.':'Ingresa tu correo electrónico.'],['pass',pw.length>0,'Ingresa tu contraseña.']]))return;
  var c=CUENTAS.filter(function(x){return x.email===em&&x.pass===pw})[0];
  if(!c){box.querySelector('span').textContent=CUENTAS.some(function(x){return x.email===em})?'La contraseña no es correcta. Revísala o usa uno de los accesos de demostración.':'No encontramos una cuenta de demostración con ese correo. Usa uno de los accesos de demostración.';box.classList.add('on');var pi=f.querySelector('[name=pass]');pi.value='';pi.focus();return}
  S.ses={rol:c.rol,uid:c.uid};S.wz=null;UI.f={};UI.wzErr={};UI.tab={};UI.src={};UI.histF='todo';UI.menu=false;UI.um=false;UI.lastRoute='';save();
  if(location.hash==='#/inicio')R();else go('inicio');toast(saludo())};
A.demoFill=function(d){var c=CUENTAS[+d.i],f=document.getElementById('lgform');if(!c||!f)return;f.querySelector('[name=email]').value=c.email;f.querySelector('[name=pass]').value=c.pass;
  f.querySelectorAll('.fld').forEach(function(x){x.classList.remove('inv')});document.getElementById('lgerr').classList.remove('on');
  document.querySelectorAll('.acc').forEach(function(x,i){x.classList.toggle('sel',i===+d.i)});document.getElementById('lgsubmit').focus()};
A.pwToggle=function(d,el){var i=document.getElementById('f_pass'),show=i.type==='password';i.type=show?'text':'password';el.textContent=show?'Ocultar':'Mostrar';el.setAttribute('aria-pressed',show);el.setAttribute('aria-label',show?'Ocultar contraseña':'Mostrar contraseña')};
A.logout=function(){document.body.classList.remove('lock');S.ses=null;S.wz=null;UI.f={};UI.menu=false;UI.um=false;save();close();if(location.hash==='#/login')R();else go('login');toast('Sesión cerrada')};
A.theme=function(){var t=tema()==='dark'?'light':'dark';applyTheme(t);try{localStorage.setItem(THEME_KEY,t)}catch(x){}
  if(S.ses)R();else{var b=document.getElementById('thbtn');if(b)b.outerHTML=themeBtn()}};
A.menu=function(){UI.menu=!UI.menu;document.body.classList.toggle('lock',UI.menu);var s=document.getElementById('side'),sc=document.querySelector('.scrim'),b=document.querySelector('.menubtn');if(s)s.classList.toggle('open',UI.menu);if(sc)sc.classList.toggle('on',UI.menu);if(b)b.setAttribute('aria-expanded',UI.menu);if(UI.menu&&s){var a=s.querySelector('a');a&&a.focus()}};
A.umenu=function(){UI.um=!UI.um;var m=document.getElementById('umenu'),b=document.querySelector('.ubtn');if(m)m.classList.toggle('on',UI.um);if(b)b.setAttribute('aria-expanded',UI.um);if(UI.um&&m){var x=m.querySelector('button');x&&x.focus()}};
A.reset=function(){modal('¿Restablecer la demostración?','<p>Se borrarán las transferencias, contactos, tareas y cambios realizados en este navegador y se volverá al escenario inicial con datos sintéticos.</p>','<button class="btn sec" data-a="close">Cancelar</button><button class="btn" data-a="resetOk">Restablecer</button>')};
A.resetOk=function(){try{localStorage.removeItem(KEY)}catch(x){}S=seed();S.cli.forEach(function(c){genIA(c,'08:00')});UI={f:{},tab:{},src:{},wzErr:{},histF:'todo',lastRoute:''};save();close();if(location.hash==='#/login')R();else go('login');toast('Datos de demostración restablecidos')};
A.open=function(d){location.hash=d.h};
A.seg=function(d){if(d.k==='histF')UI.histF=d.v;else UI.f[d.k]=d.v;R()};
A.tab=function(d){UI.tab[d.id]=d.v;R()};
A.srcToggle=function(d){UI.src[d.id]=!UI.src[d.id];R()};
A.supAn=function(d){UI.f.an=d.id;UI.f.scope='her';UI.f.est='all';go('cartera')};
A.iaGen=function(d){var c=cli(d.id);if(!c)return;var before=JSON.stringify(c.ia.secciones);genSim(c);save();R();toast(JSON.stringify(c.ia.secciones)===before?'Resumen simulado regenerado (sin cambios en los datos)':'Resumen simulado actualizado con los datos recientes')};
/* transferencia */
A.wzNext=function(){if(!canTransfer())return deny('Tu perfil no puede registrar transferencias.');var w=wz(),E={};
  if(w.paso===1){if(!w.de)E.de='Selecciona el analista saliente.';else if(!canOrigin(w.de))E.de='Solo puedes entregar tu propia cartera.';else if(!S.cli.some(function(c){return c.resp===w.de}))E.de=nomU(w.de)+' no tiene clientes asignados.';
    if(!w.a)E.a='Selecciona el analista entrante.';else if(w.a===w.de)E.a='Debe ser distinto del analista saliente.';
    if(!validDate(w.fecha))E.fecha='Ingresa una fecha válida.';else if(w.fecha>S.hoy)E.fecha='La fecha no puede ser posterior a hoy ('+fmt(S.hoy)+').';else if(w.fecha<addD(S.hoy,-30))E.fecha='Para la demo, la fecha debe estar dentro de los últimos 30 días.'}
  if(w.paso===2&&!wzSel().length)E.sel='Selecciona al menos un cliente para transferir.';
  UI.wzErr=E;if(!Object.keys(E).length){w.paso++;UI.wzErr={}}save();R();if(!Object.keys(E).length)window.scrollTo(0,0)};
A.wzPrev=function(){if(!canTransfer())return deny('Tu perfil no puede registrar transferencias.');var w=wz();w.paso=Math.max(1,w.paso-1);UI.wzErr={};save();R()};
A.wzCancel=function(){if(!canTransfer())return deny('Tu perfil no puede registrar transferencias.');S.wz=null;UI.wzErr={};UI.f.wzq='';save();R();toast('Borrador descartado')};
A.wzAll=function(d){if(!canTransfer())return deny('Tu perfil no puede registrar transferencias.');var w=wz();w.ack=false;w.sel=d.v==='1'?wzCli().map(function(c){return c.id}):[];UI.wzErr={};save();R()};
A.wzConfirm=function(){if(!canTransfer())return deny('Tu perfil no puede registrar transferencias.');var w=wz(),n=wzSel().length;if(!w.ack){UI.wzErr={ack:'Marca esta casilla para confirmar que revisaste la información que se entrega.'};R();var x=document.querySelector('[data-k=ack]');x&&x.focus();return}modal('¿Confirmar transferencia?','<p>Se reasignarán <b>'+pl(n,'cliente','clientes')+'</b> de '+e(nomU(w.de))+' a '+e(nomU(w.a))+' con fecha '+fmt(w.fecha)+'. Se crearán las tareas de primer contacto y el registro de la transferencia.</p><p class="small mut">Es una simulación: solo cambia los datos de esta demo en tu navegador; no notifica a nadie ni modifica sistemas reales.</p>','<button class="btn sec" data-a="close">Cancelar</button><button class="btn" data-a="wzExec">Confirmar</button>')};
A.wzExec=function(){if(!canTransfer())return deny('Tu perfil no puede registrar transferencias.');var w=wz(),ids=wzSel().slice(),cs=ids.map(cli).filter(function(c){return c&&c.resp===w.de});
  if(!canOrigin(w.de))return deny('Solo puedes entregar clientes que están bajo tu responsabilidad.');if(!w.a||w.a===w.de||!S.an.some(function(a){return a.id===w.a}))return deny('Selecciona un analista entrante válido.');
  if(!cs.length){close();toast('No hay clientes válidos para transferir');return}
  var id='TR-'+pad(nid('tr')).padStart(3,'0'),pk=0,pv=0,ren=0,inc=0,tre=0,pl3=addBiz(w.fecha,PLAZO_HAB);
  cs.forEach(function(c){compPend(c).forEach(function(k){pk++;if(k.fLim<S.hoy)pv++});var dd=diff(S.hoy,c.renov);if(dd>=0&&dd<=VENTANA_RENOV)ren++;if(!completitud(c).ok)inc++});
  cs.forEach(function(c){
    tareasDe(c.id).forEach(function(t){if(t.estado==='pendiente'&&t.resp===w.de){t.resp=w.a;tre++}});
    c.respAnt=w.de;c.resp=w.a;c.tr=id;c.fTr=w.fecha;
    addHist(c,w.fecha,'Sistema','Cartera transferida de '+nomU(w.de)+' a '+nomU(w.a)+' ('+id+').',uid());
    S.t.push({id:'T'+nid('t'),cli:c.id,desc:'Primer contacto con '+c.n,resp:w.a,fCre:S.hoy,fLim:pl3,tipo:'primer',estado:'pendiente',fCom:null,nota:''});
  });
  var t={id:id,fecha:w.fecha,de:w.de,a:w.a,motivo:w.motivo,obs:w.obs,por:uid(),fReg:S.hoy,clientes:cs.map(function(c){return c.id}),snap:{comp:pk,compV:pv,renov:ren,incompletos:inc,tareas:tre},gracia:+S.cfg.gracia};
  S.tr.push(t);
  var quedan=S.cli.filter(function(c){return c.resp===w.de}).length;
  logx(me().n+' registró la transferencia '+id+' de '+nomU(w.de)+' a '+nomU(w.a)+' ('+pl(cs.length,'cliente','clientes')+').','transfer',[w.de,w.a]);
  S.wz=null;UI.wzErr={};UI.f.wzq='';save();
  var dest=(S.ses.rol==='entrante'&&w.a===uid())||isSup()?'cartera':S.ses.rol==='saliente'?'cartera':'transferencias';
  if(S.ses.rol==='saliente')UI.f.scope='tr';if(isSup()){UI.f.scope='her';UI.f.an=w.a}
  modal('Transferencia registrada','<div class="okbox">'+ic('check','lg')+'<p><b>'+id+'</b> · '+pl(cs.length,'cliente reasignado','clientes reasignados')+' de '+e(nomU(w.de))+' a '+e(nomU(w.a))+' con fecha '+fmt(w.fecha)+'.</p></div><ul class="small" style="padding-left:18px;margin:0"><li>'+pl(cs.length,'tarea','tareas')+' de primer contacto creadas (vencen el '+fmt(pl3)+').</li><li>'+pl(pk,'compromiso pendiente heredado','compromisos pendientes heredados')+(pv?' ('+pv+(pv===1?' ya vencido)':' ya vencidos)'):'')+'.</li><li>'+pl(ren,'renovación','renovaciones')+' en los próximos 30 días.</li>'+(tre?'<li>'+pl(tre,'tarea pendiente reasignada','tareas pendientes reasignadas')+'.</li>':'')+'<li>'+pl(quedan,'cliente permanece','clientes permanecen')+' con '+e(nomU(w.de))+'.</li><li>Periodo de gracia de '+S.cfg.gracia+' días desde el '+fmt(w.fecha)+'.</li></ul>',
    '<button class="btn sec" data-a="trDet" data-id="'+id+'">Ver detalle</button><a class="btn" href="#/'+dest+'" data-a="close">Ir a '+(dest==='cartera'?(S.ses.rol==='saliente'?'mi cartera':'la cartera heredada'):'el historial')+'</a>');
  go(dest);R();
};
A.trDet=function(d){var t=trx(d.id);if(!t)return;if(verTr().indexOf(t)<0)return deny('Esta transferencia no está disponible para tu perfil.');var g=gracia(t);
  var rows=t.clientes.map(function(id){var c=cli(id);if(!c)return '';var still=c.tr===t.id,pc=still?primerContacto(c):null;
    return '<tr>'+cliCell(c)+'<td data-l="Responsable actual">'+e(nomU(c.resp))+(still?'':' <span class="tag">Reasignado luego ('+c.tr+')</span>')+'</td><td data-l="Primer contacto">'+(still?(pc?fmt(pc):'<span class="tag warn">Pendiente</span>'):'—')+'</td></tr>'}).join('');
  modal('Transferencia '+t.id,'<dl class="dl"><dt>Fecha de reasignación</dt><dd>'+fmt(t.fecha)+'</dd><dt>Analista saliente</dt><dd>'+e(nomU(t.de))+'</dd><dt>Analista entrante</dt><dd>'+e(nomU(t.a))+'</dd><dt>Motivo</dt><dd>'+e(t.motivo)+'</dd>'+(t.obs?'<dt>Observación</dt><dd>'+e(t.obs)+'</dd>':'')+'<dt>Registrada por</dt><dd>'+e(nomU(t.por))+' · '+fmt(t.fReg)+'</dd><dt>Periodo de gracia</dt><dd>'+g.G+' días asignados · '+fmt(g.ini)+' al '+fmt(g.fin)+' ('+(g.on?'quedan '+pl(g.rest,'día','días'):'concluido')+')</dd></dl>'+
    '<div class="sum" style="margin-top:14px"><div><b>'+t.clientes.length+'</b><span>Clientes</span></div><div><b>'+t.snap.comp+'</b><span>Compromisos pendientes al transferir</span></div><div><b>'+t.snap.renov+'</b><span>Renovaciones próximas al transferir</span></div><div><b>'+t.snap.incompletos+'</b><span>Pasaportes incompletos al transferir</span></div></div>'+
    '<div class="tw"><table class="tbl rsp"><thead><tr><th>Cliente</th><th>Responsable actual</th><th>Primer contacto</th></tr></thead><tbody>'+rows+'</tbody></table></div>','<button class="btn" data-a="close">Cerrar</button>',true)};

/* contacto */
A.contacto=function(d){var c=cli(d.id);if(!c||!canAct(c))return;var pk=compPend(c);
  modalForm('Registrar contacto · '+e(c.n),'contacto',{id:c.id},
    '<div class="frow">'+fld('medio','Medio de contacto','<select id="f_medio" name="medio">'+opts(CANALES,c.pref.canal||'','Selecciona')+'</select>')+fld('fecha','Fecha del contacto','<input type="date" id="f_fecha" name="fecha" value="'+S.hoy+'" max="'+S.hoy+'">')+'</div>'+
    fld('motivo','Motivo del contacto','<select id="f_motivo" name="motivo">'+opts(MOT_CONTACTO,'','Selecciona')+'</select>',false,'Solo los contactos de «Seguimiento de renovación» cuentan para el seguimiento de la renovación'+(diff(S.hoy,c.renov)>=0&&diff(S.hoy,c.renov)<=VENTANA_RENOV?' (este cliente renueva el '+fmt(c.renov)+').':'.'))+
    fld('res','Resultado o descripción','<textarea id="f_res" name="res" rows="3" placeholder="Ej. Se presentó como nueva analista; la clienta quiere revisar el nuevo monto la próxima semana."></textarea>')+
    (pk.length?'<label class="f">¿Este contacto atendió algún compromiso? <span class="opt">(opcional)</span></label>'+pk.map(function(k){return '<label class="chk"><input type="checkbox" name="comp" value="'+k.id+'"> <span>'+e(k.desc)+' <span class="xs mut">· límite '+fmt(k.fLim)+'</span></span></label>'}).join(''):'')+
    fld('prox','Próxima acción','<input type="text" id="f_prox" name="prox" placeholder="Ej. Llevar simulación de crédito">',true)+
    '<div class="frow">'+fld('ptipo','Registrar como','<select id="f_ptipo" name="ptipo"><option value="tarea">Tarea de seguimiento</option><option value="comp">Compromiso con el cliente</option></select>')+fld('pfecha','Fecha límite de la próxima acción','<input type="date" id="f_pfecha" name="pfecha" min="'+S.hoy+'">')+'</div>'+
    (c.fTr&&!primerContacto(c)?'<div class="note">'+ic('info','sm')+'<span>Este será el primer contacto tras la reasignación del '+fmt(c.fTr)+' (plazo: '+fmt(plazoPrimer(c))+').</span></div>':''),'Guardar contacto',true)};
F.contacto=function(f){var c=cli(f.dataset.id);if(!c||!canAct(c))return deny();var m=val(f,'medio'),mo=val(f,'motivo'),fe=val(f,'fecha'),r=val(f,'res'),px=val(f,'prox'),pt=val(f,'ptipo'),pf=val(f,'pfecha');
  if(!vf(f,[['medio',CANALES.indexOf(m)>=0,'Selecciona el medio de contacto.'],['motivo',MOT_CONTACTO.indexOf(mo)>=0,'Selecciona el motivo del contacto.'],['fecha',validDate(fe)&&fe<=S.hoy&&fe>=addD(S.hoy,-60),'Ingresa una fecha válida, no posterior a hoy.'],['res',r.length>=10,'Describe el resultado (mínimo 10 caracteres).'],['pfecha',!px||(validDate(pf)&&pf>=S.hoy),'Indica una fecha límite desde hoy para la próxima acción.']]))return;
  var first=c.fTr&&!primerContacto(c)&&fe>=c.fTr;
  addHist(c,fe,m,r,uid(),mo);
  var att=[].slice.call(f.querySelectorAll('input[name=comp]:checked')).map(function(x){return x.value});
  att.forEach(function(kid){var k=c.comp.filter(function(x){return x.id===kid})[0];if(k&&k.estado==='pendiente'){k.estado='atendido';k.fAte=fe;addHist(c,fe,'Compromiso','Compromiso atendido: '+k.desc+'.',uid())}});
  var np=cerrarPrimer(c,fe);
  if(px){if(pt==='comp')c.comp.push({id:'K'+nid('k'),desc:px,fCre:S.hoy,fLim:pf,fLimOrig:null,estado:'pendiente',fAte:null});else S.t.push({id:'T'+nid('t'),cli:c.id,desc:px,resp:c.resp,fCre:S.hoy,fLim:pf,tipo:'seguimiento',estado:'pendiente',fCom:null,nota:''})}
  logx(me().n+' registró '+(m==='Visita'?'una visita a ':m==='Llamada'?'una llamada con ':'un WhatsApp con ')+c.n+(first?' (primer contacto)':'')+'.',MEDIO_IC[m],[c.resp,c.respAnt],c.id);
  touch(c);save();close();R();
  toast('Contacto guardado'+(att.length?' · '+pl(att.length,'compromiso atendido','compromisos atendidos'):'')+(np?' · tarea de primer contacto completada':'')+'. Alertas actualizadas.')};

/* tareas */
A.tareaNueva=function(d){var cs=(isSup()?S.cli:respCli()),c=d.id?cli(d.id):null;if(c&&!canAct(c))return deny();if(!cs.length&&!c){toast('No tienes clientes a cargo para asignar tareas');return}
  var respSel=c?c.resp:(isSup()?'':uid());
  modalForm('Nueva tarea de seguimiento','tarea',{},
    fld('cli','Cliente',c?'<input type="hidden" name="cli" value="'+c.id+'"><input type="text" id="f_cli" value="'+e(c.n+' · '+c.id)+'" disabled>':'<select id="f_cli" name="cli">'+'<option value="">Selecciona</option>'+cs.map(function(x){return '<option value="'+x.id+'">'+e(x.n+' · '+x.id)+'</option>'}).join('')+'</select>')+
    fld('desc','Actividad','<input type="text" id="f_desc" name="desc" maxlength="120" placeholder="Ej. Llevar simulación de crédito">')+
    '<div class="frow">'+fld('resp','Responsable',isSup()?'<select id="f_resp" name="resp">'+anOpts(respSel,null,'Selecciona')+'<option value="'+S.sup.id+'"'+(respSel===S.sup.id?' selected':'')+'>'+e(S.sup.n)+' (supervisor)</option></select>':'<input type="text" id="f_resp" value="'+e(me().n)+'" disabled>',false,isSup()?'':'La tarea queda a tu cargo.')+fld('flim','Fecha límite','<input type="date" id="f_flim" name="flim" min="'+S.hoy+'" value="'+addD(S.hoy,3)+'">')+'</div>','Crear tarea')};
F.tarea=function(f){var cid=val(f,'cli'),ds=val(f,'desc'),rs=isSup()?val(f,'resp'):uid(),fl=val(f,'flim');if(cli(cid)&&!canAct(cli(cid)))return deny();
  if(!vf(f,[['cli',!!cli(cid),'Selecciona el cliente.'],['desc',ds.length>=5,'Describe la actividad (mínimo 5 caracteres).'],['resp',!!rs,'Asigna un responsable.'],['flim',validDate(fl)&&fl>=S.hoy,'Indica una fecha límite desde hoy.']]))return;
  var c=cli(cid);S.t.push({id:'T'+nid('t'),cli:cid,desc:ds,resp:rs,fCre:S.hoy,fLim:fl,tipo:'manual',estado:'pendiente',fCom:null,nota:''});touch(c);
  logx(me().n+' creó la tarea «'+ds+'» para '+c.n+' (responsable: '+nomU(rs)+').','tasks',[rs,c.resp],cid);save();close();R();toast('Tarea creada')};
A.tareaOk=function(d){var t=S.t.filter(function(x){return x.id===d.t})[0];if(!t)return;if(!canTask(t))return deny();var c=cli(t.cli);
  modalForm('Completar tarea','tareaOk',{t:t.id},'<p style="margin:4px 0 0"><b>'+e(t.desc)+'</b><br><span class="small mut">'+e(c.n)+' · límite '+fmt(t.fLim)+'</span></p>'+
    fld('medio','¿Implicó contacto con el cliente?','<select id="f_medio" name="medio"><option value="">No, fue una gestión interna</option>'+CANALES.map(function(x){return '<option'+(t.tipo==='primer'&&x===c.pref.canal?' selected':'')+'>'+x+'</option>'}).join('')+'</select>',false,'Si eliges un medio, se registrará como contacto y actualizará alertas e indicadores.')+
    fld('motivo','Motivo del contacto','<select id="f_motivo" name="motivo">'+opts(MOT_CONTACTO,t.tipo==='primer'?'Consulta general':'','Selecciona')+'</select>',false,'Obligatorio si hubo contacto con el cliente.')+
    fld('nota','Resultado','<textarea id="f_nota" name="nota" rows="2" placeholder="Ej. Se entregó la simulación; la clienta la revisará."></textarea>',false,'Obligatorio si hubo contacto con el cliente.'),'Marcar como completada')};
F.tareaOk=function(f){var t=S.t.filter(function(x){return x.id===f.dataset.t})[0];if(!t||!canTask(t)||t.estado!=='pendiente')return deny();var c=cli(t.cli),m=val(f,'medio'),mo=val(f,'motivo'),n=val(f,'nota');
  if(!vf(f,[['motivo',!m||MOT_CONTACTO.indexOf(mo)>=0,'Selecciona el motivo del contacto.'],['nota',!m||n.length>=5,'Describe el resultado del contacto (mínimo 5 caracteres).']]))return;
  t.estado='completada';t.fCom=S.hoy;t.nota=n;
  addHist(c,S.hoy,m||'Tarea',(m?n+' (tarea: '+t.desc+')':'Tarea completada: '+t.desc+(n?'. '+n:'')+'.'),uid(),mo);
  if(m)cerrarPrimer(c,S.hoy);
  logx(me().n+' completó la tarea «'+t.desc+'» de '+c.n+'.','tasks',[t.resp,c.resp],c.id);touch(c);save();close();R();toast('Tarea completada · historial actualizado')};
A.tareaReabrir=function(d){var t=S.t.filter(function(x){return x.id===d.t})[0];if(!t)return;if(!canTask(t))return deny();var c=cli(t.cli);t.estado='pendiente';t.fCom=null;addHist(c,S.hoy,'Nota','Tarea reabierta: '+t.desc+'.',uid());touch(c);save();R();toast('Tarea reabierta')};

/* compromisos */
function kOf(c,id){return c.comp.filter(function(x){return x.id===id})[0]}
A.compAtender=function(d){var c=cli(d.id),k=c&&kOf(c,d.k);if(!k)return;if(!canAct(c))return deny();
  modalForm('Compromiso atendido','compOk',{id:c.id,k:k.id},'<p style="margin:4px 0 0"><b>'+e(k.desc)+'</b><br><span class="small mut">'+e(c.n)+' · límite '+fmt(k.fLim)+'</span></p>'+fld('fecha','Fecha en que se atendió','<input type="date" id="f_fecha" name="fecha" value="'+S.hoy+'" max="'+S.hoy+'">')+fld('nota','Detalle','<textarea id="f_nota" name="nota" rows="2" placeholder="Ej. Se envió la simulación por WhatsApp."></textarea>',true),'Guardar')};
F.compOk=function(f){var c=cli(f.dataset.id);if(!c||!canAct(c))return deny();var k=kOf(c,f.dataset.k),fe=val(f,'fecha'),n=val(f,'nota');
  if(!vf(f,[['fecha',validDate(fe)&&fe<=S.hoy&&fe>=k.fCre,'Ingresa una fecha válida entre el registro del compromiso y hoy.']]))return;
  k.estado='atendido';k.fAte=fe;addHist(c,fe,'Compromiso','Compromiso atendido: '+k.desc+(n?'. '+n:'')+'.',uid());
  logx(me().n+' marcó como atendido «'+k.desc+'» de '+c.n+'.','flag',[c.resp,c.respAnt],c.id);touch(c);save();close();R();toast('Compromiso atendido · alertas actualizadas')};
A.compNuevo=function(d){var c=cli(d.id);if(!c||!canAct(c))return deny();modalForm('Nuevo compromiso · '+e(c.n),'compNew',{id:c.id},fld('desc','Compromiso asumido con el cliente','<input type="text" id="f_desc" name="desc" maxlength="120" placeholder="Ej. Enviar requisitos de renovación">')+fld('flim','Fecha límite','<input type="date" id="f_flim" name="flim" min="'+S.hoy+'" value="'+addD(S.hoy,5)+'">'),'Registrar')};
F.compNew=function(f){var c=cli(f.dataset.id);if(!c||!canAct(c))return deny();var ds=val(f,'desc'),fl=val(f,'flim');
  if(!vf(f,[['desc',ds.length>=5,'Describe el compromiso (mínimo 5 caracteres).'],['flim',validDate(fl)&&fl>=S.hoy,'Indica una fecha límite desde hoy.']]))return;
  c.comp.push({id:'K'+nid('k'),desc:ds,fCre:S.hoy,fLim:fl,fLimOrig:null,estado:'pendiente',fAte:null});addHist(c,S.hoy,'Nota','Nuevo compromiso registrado: '+ds+' (límite '+fmt(fl)+').',uid());
  logx(me().n+' registró un compromiso con '+c.n+'.','flag',[c.resp],c.id);touch(c);save();close();R();toast('Compromiso registrado')};
A.compRepro=function(d){var c=cli(d.id),k=c&&kOf(c,d.k);if(!k)return;if(!canAct(c))return deny();modalForm('Reprogramar compromiso','compRe',{id:c.id,k:k.id},'<p style="margin:4px 0 0"><b>'+e(k.desc)+'</b><br><span class="small mut">Límite actual '+fmt(k.fLim)+'</span></p>'+fld('flim','Nueva fecha límite','<input type="date" id="f_flim" name="flim" min="'+addD(S.hoy,1)+'" value="'+addD(S.hoy,5)+'">')+fld('mot','Motivo acordado con el cliente','<input type="text" id="f_mot" name="mot" placeholder="Ej. El cliente pidió revisarlo la próxima semana">')+'<p class="xs mut">El indicador de compromisos a tiempo seguirá usando la fecha original.</p>','Reprogramar')};
F.compRe=function(f){var c=cli(f.dataset.id);if(!c||!canAct(c))return deny();var k=kOf(c,f.dataset.k),fl=val(f,'flim'),mo=val(f,'mot');
  if(!vf(f,[['flim',validDate(fl)&&fl>S.hoy,'Indica una fecha posterior a hoy.'],['mot',mo.length>=5,'Indica el motivo (mínimo 5 caracteres).']]))return;
  if(!k.fLimOrig)k.fLimOrig=k.fLim;addHist(c,S.hoy,'Nota','Compromiso reprogramado: '+k.desc+' (del '+fmt(k.fLim)+' al '+fmt(fl)+'). Motivo: '+mo+'.',uid());k.fLim=fl;
  logx(me().n+' reprogramó «'+k.desc+'» de '+c.n+'.','cal',[c.resp],c.id);touch(c);save();close();R();toast('Compromiso reprogramado')};

/* información de transición */
A.transInfo=function(d){var c=cli(d.id);if(!c||!canTrans(c))return deny('Solo el analista responsable antes de la entrega puede editar la información de transición.');
  modalForm('Información de transición · '+e(c.n),'trans',{id:c.id},
    fld('nota','Nota de transición para el nuevo analista','<textarea id="f_nota" name="nota" rows="3" placeholder="Antecedentes, acuerdos verbales, temas sensibles o próximos pasos.">'+e(c.nota)+'</textarea>')+
    '<div class="frow">'+fld('canal','Canal preferido','<select id="f_canal" name="canal">'+opts(CANALES,c.pref.canal,'Selecciona')+'</select>')+fld('horario','Horario preferido','<select id="f_horario" name="horario">'+opts(HORARIOS,c.pref.horario,'Selecciona')+'</select>')+'</div>'+
    fld('notas','Observaciones de atención','<textarea id="f_notas" name="notas" rows="2" placeholder="Ej. Prefiere visitas antes de las 10:00.">'+e(c.pref.notas)+'</textarea>',true),'Guardar información',true)};
F.trans=function(f){var c=cli(f.dataset.id);if(!c||!canTrans(c))return deny();var n=val(f,'nota'),ca=val(f,'canal'),ho=val(f,'horario'),ob=val(f,'notas');
  if(!vf(f,[['nota',n.length>=10,'Escribe una nota de transición (mínimo 10 caracteres).'],['canal',CANALES.indexOf(ca)>=0,'Selecciona el canal preferido.'],['horario',HORARIOS.indexOf(ho)>=0,'Selecciona el horario preferido.']]))return;
  var was=completitud(c).ok;if(n!==c.nota){c.nota=n;c.notaAutor=uid()}c.pref={canal:ca,horario:ho,notas:ob};
  addHist(c,S.hoy,'Nota','Información de transición actualizada por '+me().n+'.',uid());
  logx(me().n+' actualizó la información de transición de '+c.n+'.','note',[c.resp,c.respAnt],c.id);touch(c);save();close();R();
  toast(!was&&completitud(c).ok?'Pasaporte completo':'Información de transición guardada')};

/* periodo de gracia */
A.gracia=function(){if(!isSup())return;modalForm('Periodo de gracia','gracia',{},'<p class="small mut" style="margin:4px 0 0">Días en que los indicadores del analista entrante se leen como etapa de adaptación, sin quitarle la responsabilidad sobre la cartera.</p><div class="note" style="margin-top:10px">'+ic('info','sm')+'<span>Se aplica a las transferencias que se registren desde ahora. Las transferencias anteriores conservan el periodo que tenían asignado.</span></div>'+fld('g','Duración para nuevas transferencias','<select id="f_g" name="g">'+[30,60,90].map(function(x){return '<option value="'+x+'"'+(+S.cfg.gracia===x?' selected':'')+'>'+x+' días</option>'}).join('')+'</select>'),'Guardar')};
F.gracia=function(f){if(!isSup())return deny();var g=+val(f,'g');if([30,60,90].indexOf(g)<0)return;S.cfg.gracia=g;logx(me().n+' configuró en '+g+' días el periodo de gracia para nuevas transferencias.','sliders',[]);save();close();R();toast('Nuevas transferencias: '+g+' días de gracia. Las anteriores no cambian.')};

/* ---------- enrutador y eventos ---------- */
function route(){var h=(location.hash||'').replace(/^#\/?/,''),p=h.split('/');return {v:p[0]||'',id:p[1]?decodeURIComponent(p[1]):null}}
function go(v){var h='#/'+v;if(location.hash!==h)location.hash=h}
function R(){
  var ae=document.activeElement,keep=ae&&ae.dataset&&ae.dataset.keep?ae.id:null,ss=null;if(keep)try{ss=ae.selectionStart}catch(x){}
  var r=route(),root=document.getElementById('root'),html,key;
  if(!S.ses){html=V.login();key='login'}
  else{var ok=routes();var v=r.v;if(!V[v]||v==='login'||ok.indexOf(v)<0){v='inicio';if(r.v!=='inicio'){history.replaceState(null,'','#/inicio')}}html=shell(v,V[v](v==='pasaporte'?r.id:null));key=v+'/'+(r.id||'');document.title=navLabel(v)+' · '+APP}
  if(!S.ses){document.title='Iniciar sesión · '+APP}
  root.innerHTML=html;
  if(keep){var el=document.getElementById(keep);if(el){el.focus();try{if(ss!=null)el.setSelectionRange(ss,ss)}catch(x){}}}
  if(key!==UI.lastRoute){UI.lastRoute=key;window.scrollTo(0,0)}
}
document.addEventListener('click',function(ev){
  if(UI.um&&!ev.target.closest('.tb-act')){UI.um=false;var um=document.getElementById('umenu');if(um)um.classList.remove('on')}
  var el=ev.target.closest('[data-a]');if(!el)return;
  if(el.closest('#modal')&&!el.closest('.box'))return;
  var a=el.dataset.a;
  if(el.tagName==='TR'&&ev.target.closest('a,button')&&ev.target.closest('a,button')!==el)return;
  if(A[a]){if(el.tagName!=='A'||a!=='close')ev.preventDefault();if(el.tagName==='A'&&a==='close'){close();return}A[a](el.dataset,el,ev)}
});
document.getElementById('modal').addEventListener('mousedown',function(ev){if(ev.target.id==='modal')close()});
document.addEventListener('keydown',function(ev){if(ev.key==='Escape'){if(document.getElementById('modal').classList.contains('on'))close();else if(UI.um)A.umenu();else if(UI.menu)A.menu()}
  if(ev.key==='Enter'&&ev.target.tagName==='TR'&&ev.target.dataset.a)A[ev.target.dataset.a](ev.target.dataset)});
document.addEventListener('submit',function(ev){var f=ev.target;if(f.dataset.form&&F[f.dataset.form]){ev.preventDefault();F[f.dataset.form](f)}});
document.addEventListener('change',function(ev){var el=ev.target,ch=el.dataset&&el.dataset.ch;if(!ch)return;
  if(ch==='wz'){var w=wz();if(el.dataset.k==='de'&&!isSup())return;w[el.dataset.k]=el.type==='checkbox'?el.checked:el.value;if(el.type==='checkbox'){UI.wzErr={};save();R();return}if(el.dataset.k==='de'){w.sel=null;if(w.a===w.de)w.a=''}UI.wzErr={};save();if(el.dataset.k==='de'||el.dataset.k==='a')R()}
  else if(ch==='wzSel'){var w2=wz(),s=wzSel(),i=s.indexOf(el.value);if(el.checked&&i<0)s.push(el.value);if(!el.checked&&i>=0)s.splice(i,1);w2.ack=false;UI.wzErr={};save();R()}
  else if(ch==='f'){UI.f[el.dataset.k]=el.value;R()}
});
document.addEventListener('input',function(ev){var el=ev.target;if(el.dataset&&el.dataset.f){UI.f[el.dataset.f]=el.value;R()}
  else if(el.dataset&&el.dataset.ch==='wz'&&(el.tagName==='TEXTAREA')){wz()[el.dataset.k]=el.value;save()}});
window.addEventListener('hashchange',function(){UI.menu=false;UI.um=false;document.body.classList.remove('lock');R()});
window.addEventListener('storage',function(ev){if(ev.key===KEY){var n=load();if(n){S=n;R()}}});

init();
if(!S.ses&&location.hash&&location.hash!=='#/login')history.replaceState(null,'','#/login');
R();
})();
