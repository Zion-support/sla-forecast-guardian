'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const script=read('planner.js');
const contracts={
  "en": {
    "note": "Fictional comparison: with an 8-hour window, 0 hours elapsed and 99 waiting tickets, the index is 99/99 but 8 hours remain. With 8 hours elapsed and 0 waiting tickets, it is 60/99 and the window has been reached. At 9 hours elapsed it is 68/99 and still shows 0 hours remaining: the display does not count overdue hours. Check the recorded completion time and agreed service clock separately; the index is not urgency, a breach finding or authorization to escalate or dispatch automatically.",
    "label": "Compare the separate illustrative shift workload calculation",
    "limit": "The separate calculator uses estimated ticket hours and available technicians; it does not determine the individual deadline. No input is transferred.",
    "href": "https://ziontechgroup.com/sla-risk-forecaster/#workload-calculator",
    "lang": "en"
  },
  "pt": {
    "note": "Comparação fictícia: com janela de 8 horas, 0 horas decorridas e 99 chamados na fila, o índice é 99/99, mas restam 8 horas. Com 8 horas decorridas e 0 chamados na fila, é 60/99 e o prazo foi atingido. Com 9 horas decorridas, é 68/99 e ainda mostra 0 horas restantes: a exibição não conta horas de atraso. Confira separadamente o horário registrado de conclusão e o relógio acordado do serviço; o índice não é gravidade, constatação de violação nem autorização automática de escalonamento ou despacho.",
    "label": "Compare o cálculo ilustrativo separado de carga de trabalho do turno",
    "limit": "A calculadora separada usa horas estimadas dos chamados e técnicos disponíveis; não determina o prazo individual. Nenhuma entrada é transferida.",
    "href": "https://ziontechgroup.com/sla-risk-forecaster/index-pt-br.html#workload-calculator",
    "lang": "pt-BR"
  },
  "es": {
    "note": "Comparación ficticia: con un plazo de 8 horas, 0 horas transcurridas y 99 tickets en espera, el índice es 99/99 pero quedan 8 horas. Con 8 horas transcurridas y 0 tickets en espera, es 60/99 y se ha alcanzado el plazo. Con 9 horas transcurridas, es 68/99 y sigue mostrando 0 horas restantes: no cuenta las horas de retraso. Compruebe por separado la hora de cierre registrada y el reloj de servicio acordado; el índice no es gravedad, constatación de incumplimiento ni autorización automática de escalado o envío de técnicos.",
    "label": "Compare el cálculo ilustrativo independiente de la carga de trabajo del turno",
    "limit": "La calculadora independiente usa horas estimadas de incidencias y técnicos disponibles; no determina el plazo individual. No se transfieren datos.",
    "href": "https://ziontechgroup.com/sla-risk-forecaster/index-es.html#workload-calculator",
    "lang": "es"
  },
  "fr": {
    "note": "Comparaison fictive : avec un délai de 8 heures, 0 heure écoulée et 99 tickets en attente, l’indice vaut 99/99 mais il reste 8 heures. Avec 8 heures écoulées et 0 ticket en attente, il vaut 60/99 et le délai est atteint. Avec 9 heures écoulées, il vaut 68/99 et affiche toujours 0 heure restante : il ne compte pas les heures de retard. Vérifiez séparément l’heure de clôture enregistrée et l’horloge de service convenue ; l’indice ne mesure ni la gravité ni un manquement et n’autorise ni une escalade ni une intervention automatique.",
    "label": "Comparer le calcul illustratif distinct de charge de travail d’un service",
    "limit": "Le calculateur distinct utilise les heures estimées des tickets et les techniciens disponibles ; il ne détermine pas l’échéance individuelle. Aucune donnée n’est transférée.",
    "href": "https://ziontechgroup.com/sla-risk-forecaster/index-fr.html#workload-calculator",
    "lang": "fr"
  },
  "de": {
    "note": "Fiktiver Vergleich: Bei einem Zeitfenster von 8 Stunden, 0 verstrichenen Stunden und 99 wartenden Tickets beträgt der Index 99/99, aber 8 Stunden bleiben. Bei 8 verstrichenen Stunden und 0 wartenden Tickets beträgt er 60/99 und die Frist ist erreicht. Nach 9 verstrichenen Stunden beträgt er 68/99 und zeigt weiterhin 0 verbleibende Stunden: Überziehungsstunden werden nicht gezählt. Prüfen Sie die erfasste Abschlusszeit und die vereinbarte Servicezeit getrennt; der Index ist weder Schweregrad noch Feststellung einer Vertragsverletzung oder automatische Eskalations- bzw. Einsatzfreigabe.",
    "label": "Die separate beispielhafte Berechnung der Schichtauslastung vergleichen",
    "limit": "Der separate Rechner nutzt geschätzte Ticketstunden und verfügbare Techniker; er bestimmt keine individuelle Frist. Es werden keine Eingaben übertragen.",
    "href": "https://ziontechgroup.com/sla-risk-forecaster/index-de.html#workload-calculator",
    "lang": "de"
  }
};
function staticCheck(html,v){
 const note='<p id="queue-deadline-note">'+v.note+'</p>';
 const link='<a id="workload-comparison-link" href="'+v.href+'" lang="'+v.lang+'" hreflang="'+v.lang+'" aria-describedby="workload-comparison-note">'+v.label+'</a>';
 assert.ok(html.includes(note));assert.ok(html.includes(link));assert.ok(html.includes('<p id="workload-comparison-note">'+v.limit+'</p>'));
 assert.equal((html.match(/(?:^|\s)id="workload-comparison-link"/g)||[]).length,1);
 assert.equal((html.match(/<a /g)||[]).length,17);
 assert.ok(html.includes('<html lang="'+v.lang+'">'));
 assert.ok(read('README.md').includes(v.href));assert.equal(new URL(v.href).search,'');
}
function fixture(html,lang){
 const element=()=>({textContent:'',children:[],fn:{},attrs:{},
  replaceChildren(...children){this.children=children;},addEventListener(e,f){this.fn[e]=f;},
  setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},focus(){this.focused=true;}
 });
 const data=JSON.parse(html.match(/data-text="([^"]+)"/)[1].replaceAll('&quot;','"').replaceAll('&amp;','&'));
 const fields=[8,5,20].map(n=>Object.assign(element(),{value:String(n),defaultValue:String(n),validity:{valid:true}}));
 const result=element(),warning=element(),demo=element();
 const form=Object.assign(element(),{dataset:{tool:'sla',text:JSON.stringify(data)},hidden:true,querySelectorAll:()=>fields,
 querySelector:s=>({'#result':result,'.error':warning,'#demo':demo}[s])});
 vm.runInNewContext(script,{Intl,document:{documentElement:{lang},querySelector:()=>form,createElement:element},setTimeout:f=>f()});
 const snapshot=()=>result.children.map(x=>x.textContent);
 return {data,fields,result,warning,form,demo,snapshot,run(values){fields.forEach((f,i)=>{f.value=String(values[i]);f.validity.valid=true;});form.fn.input();return snapshot();}};
}
for(const [code,v] of Object.entries(contracts)){
 test(code+' exact native link, deadline/queue separation, boundary and privacy',()=>{
  const html=read((code==='en'?'':code+'/')+'index.html');
  staticCheck(html,v);
  assert.throws(()=>staticCheck(html.replace(v.href,'https://ziontechgroup.com/sla-risk-forecaster/'),v));
  assert.throws(()=>staticCheck(html.replace('id="workload-comparison-link"','data-id="workload-comparison-link"'),v));
  assert.throws(()=>staticCheck(html.replace(v.note,'Automatic breach prediction'),v));
  assert.doesNotMatch(script,/\b(fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|innerHTML)\b/);
  assert.doesNotMatch(read('README.md'),/Predict SLA breaches before they happen|Auto-escalation rules|Weekly SLA risk digest/);
  const f=fixture(html,v.lang),n=x=>new Intl.NumberFormat(v.lang,{maximumFractionDigits:2}).format(x),d=f.data;
  assert.equal(f.form.hidden,false);
  const expected=(idx,h,m)=>[d.label,idx+' / 99',d.messages[4]+' · '+n(h),d.messages[m]];
  assert.deepEqual(f.snapshot(),expected(58,3,1));
  for(const [values,out] of [[[8,0,99],[99,8,2]],[[8,8,0],[60,0,3]],[[8,9,0],[68,0,3]],[[8,5,20],[58,3,1]],[[8,0,0],[0,8,0]],[[8,4,10],[40,4,0]],[[8,4,11],[41,4,1]],[[8,4,40],[70,4,1]],[[8,4,41],[71,4,2]],[[8,0.5,0],[4,7.5,0]]]){
   assert.deepEqual(f.run(values),expected(...out));
  }
  f.fields[0].validity.valid=false;f.form.fn.input();assert.equal(f.result.children.length,0);assert.equal(f.fields[0].attrs['aria-invalid'],'true');
  assert.equal(f.warning.textContent,d.error);f.fields[0].validity.valid=true;f.demo.fn.click();
  assert.deepEqual(f.snapshot(),expected(58,3,1));assert.equal(f.result.focused,true);
 });
}
