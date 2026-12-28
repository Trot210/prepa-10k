/* ---------- PROGRESSION, FORME ET CONSEILS ----------
   Tout est calculé à partir de ce que l'app connaît déjà : séances validées (durée, distance, FC, ressenti)
   et sorties importées de la montre (FC, allure et cadence par kilomètre, étapes, zones).
   Rien n'est envoyé ailleurs. */
const REST_HR=55,REF_HR=145;                       // FC de repos estimée, FC de référence pour comparer les EF
const mondayOf=ds=>{const d=D(ds),w=(d.getDay()+6)%7;return addDays(ds,-w);};
const QTYPES=["seuil","frac","spec","fart","test","race"];
const avgOf=v=>{v=v.filter(x=>x!=null&&!isNaN(x));return v.length?v.reduce((a,b)=>a+b,0)/v.length:null;};
const fr1=x=>(Math.round(x*10)/10).toFixed(1).replace(".",",");
const sgn=(x,u,dec)=>(x>0?"+":x<0?"−":"±")+(dec?fr1(Math.abs(x)):Math.round(Math.abs(x)))+(u||"");
const capOf=x=>x.s?efCap(x.s):x.a?freeCap(x.a):null;

/* toutes les séances réalisées : planifiées (validées) et hors plan (importées) */
function doneAll(){
  const out=[];
  Object.entries(state.logs||{}).forEach(([k,l])=>{
    if(!l||typeof l!=="object")return;const s=ALL.find(x=>x.id===k)||null;
    if(s?!state.done[k]:!l.act)return;
    const a=l.act||null,run=isRun(a);
    out.push({k,s,a,run,date:s?sdate(s):a.date,dist:run?(a?a.dist/1000:parseFloat(l.dist)||s.d):0,t:a?a.dur:(parseT(l.dur)||s.t),
      hr:a?a.hrAvg:(+l.fc||null),rpe:+l.rpe||null,cad:run&&a?a.cad||null:null,type:s?s.type:run?"free":"hiit",cy:s?s.cy:null});
  });
  ALL.forEach(s=>{if(state.done[s.id]&&!state.logs[s.id])out.push({k:s.id,s,a:null,run:true,date:sdate(s),dist:s.d,t:s.t,hr:null,rpe:null,cad:null,type:s.type,cy:s.cy});});
  return out.filter(x=>x.date<=TODAY).sort((x,y)=>x.date.localeCompare(y.date));
}
/* sortie facile : séance du plan sans intensité (EF, récupération, sortie longue en EF), ou sortie hors plan à FC modérée */
const easyPlan=s=>!s.hard&&s.main.segs.filter(x=>x.z!=="W"&&!Z[x.z].free&&!isStride(x)).every(x=>Z[x.z].lvl<=2);
const isEasy=x=>x.run&&(x.s?easyPlan(x.s):x.a?(x.a.hrAvg||0)<=156:false);
const effX=x=>x.a?x.a.eff||effOf(x.a,x.s&&efCap(x.s)?x.s:null):null;
/* allure équivalente à 145 bpm : l'allure d'une sortie facile ramenée à une même FC (méthode de la réserve cardiaque) */
const p145=e=>e&&e.h>REST_HR+20?e.p*(e.h-REST_HR)/(REF_HR-REST_HR):null;

/* ----- graphique de tendance (points + moyenne glissante + bande cible) ----- */
function trendSvg(pts,o){
  if(pts.length<2)return`<div class="mut insEmpty">${o.empty||"Pas encore assez de données."}</div>`;
  const W=340,H=150,L=36,R=8,T=10,B=22;
  const d0=D(pts[0].date).getTime(),d1=Math.max(D(pts[pts.length-1].date).getTime(),d0+864e5*7);
  let lo=Math.min(...pts.map(p=>p.y)),hi=Math.max(...pts.map(p=>p.y));
  if(o.band){lo=Math.min(lo,o.band[0]);hi=Math.max(hi,o.band[1]);}
  const pad=Math.max((hi-lo)*.12,o.minPad||2);lo-=pad;hi+=pad;
  const x=ds=>L+(D(ds).getTime()-d0)/(d1-d0)*(W-L-R),y=v=>{const f=(v-lo)/(hi-lo);return o.invert?T+f*(H-T-B):H-B-f*(H-T-B);};
  const ma=pts.map((p,i)=>{const w=pts.slice(Math.max(0,i-2),i+1);return[p.date,avgOf(w.map(q=>q.y))];});
  const band=o.band?`<rect x="${L}" width="${W-L-R}" y="${Math.min(y(o.band[0]),y(o.band[1])).toFixed(1)}" height="${Math.abs(y(o.band[0])-y(o.band[1])).toFixed(1)}" fill="#22c55e" opacity=".12"/>`:"";
  const ticks=[hi-pad,(hi+lo)/2,lo+pad].map(v=>`<text x="${L-6}" y="${(y(v)+3.5).toFixed(1)}" fill="#8b9bb0" font-size="10" text-anchor="end">${o.fmt(v)}</text><line x1="${L}" x2="${W-R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="#232e3c"/>`).join("");
  const months=[];for(let d=new Date(d0);d.getTime()<=d1;d.setDate(d.getDate()+1)){if(d.getDate()===1||d.getTime()===d0){const ds=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");months.push(ds);}}
  const mx=months.map(ds=>`<text x="${Math.min(x(ds),W-R-20).toFixed(1)}" y="${H-6}" fill="#8b9bb0" font-size="10">${fdate(ds,{day:"numeric",month:"short"}).replace(".","")}</text>`).join("");
  const line=`<path d="${ma.map((p,i)=>(i?"L":"M")+x(p[0]).toFixed(1)+" "+y(p[1]).toFixed(1)).join(" ")}" fill="none" stroke="${o.c||"#ff6a2b"}" stroke-width="2.2" stroke-linejoin="round"/>`;
  const dots=pts.map(p=>`<circle cx="${x(p.date).toFixed(1)}" cy="${y(p.y).toFixed(1)}" r="3.4" fill="${p.c||o.c||"#ff6a2b"}" opacity=".85"><title>${fdate(p.date,{day:"numeric",month:"short"})} · ${o.fmt(p.y)}${p.tip?" · "+p.tip:""}</title></circle>`).join("");
  return`<svg viewBox="0 0 ${W} ${H}" width="100%" class="insSvg" role="img" aria-label="${o.label||""}">${band}${ticks}${mx}${line}${dots}</svg>`;
}
const insCard=(id,title,sub,body,cls)=>`<div class="card insCard ${cls||""}" id="${id}"><div class="insHd"><b>${title}</b>${sub?`<span class="mut">${sub}</span>`:""}</div>${body}</div>`;
const trendTag=(txt,c)=>`<span class="insTag" style="--tc:${c}">${txt}</span>`;

/* ----- forme, fatigue, fraîcheur (charge chronique 42 j, aiguë 7 j) ----- */
function formeSeries(){
  const items=loadItems().filter(x=>x.date<=TODAY);if(!items.length)return null;
  const day={};items.forEach(x=>{day[x.date]=(day[x.date]||0)+x.load;});
  const first=items.map(x=>x.date).sort()[0];let atl=0,ctl=0;const ser=[];
  for(let d=first;d<=TODAY;d=addDays(d,1)){const l=day[d]||0;atl+=(l-atl)/7;ctl+=(l-ctl)/42;ser.push({date:d,atl,ctl,tsb:ctl-atl,load:l});}
  return ser;
}
function formeState(){
  const ser=formeSeries();if(!ser||ser.length<14)return{ser,lab:"En construction",c:"#8b9bb0",txt:"Il faut deux semaines de séances validées pour lire ta forme."};
  const now=ser[ser.length-1],ago=ser[Math.max(0,ser.length-22)],dc=ago.ctl?now.ctl/ago.ctl-1:0,ratio=now.ctl?now.atl/now.ctl:1;
  const lastRun=doneAll().filter(x=>x.run).pop(),gap=lastRun?Math.round((D(TODAY)-D(lastRun.date))/864e5):99,br=inBreak(TODAY,CYCLES.find(c=>c.breaks));
  if(br)return{ser,now,lab:"Coupure",c:"#06b6d4",txt:`Voyage jusqu'au ${fdate(br.to,{day:"numeric",month:"long"})} : la forme baisse doucement, c'est prévu. La reprise est construite pour.`};
  if(gap>=10)return{ser,now,lab:"Désentraînement",c:"#f59e0b",txt:`Aucune course depuis ${gap} jours : reprends par deux sorties en EF avant toute séance de qualité.`};
  if(ratio>1.35&&now.tsb<-12)return{ser,now,lab:"Fatigue",c:"#ff6b84",txt:"Ta charge des 7 derniers jours dépasse nettement ton niveau habituel. Garde l'EF au bas de la plage et allège la prochaine qualité."};
  if(dc>.08)return{ser,now,lab:"En progression",c:"#4ade80",txt:`Ta forme de fond a augmenté de ${Math.round(dc*100)} % en 3 semaines, sans surcharge.`};
  if(dc<-.12)return{ser,now,lab:"En baisse",c:"#f59e0b",txt:`Ta forme de fond a baissé de ${Math.round(-dc*100)} % en 3 semaines. Normal après une coupure ou une semaine allégée ; sinon, vise la régularité.`};
  return{ser,now,lab:"Stable",c:"#a855f7",txt:"Ta charge est stable depuis 3 semaines. C'est le bon moment pour tenir le plan sans en rajouter."};
}
function formeCard(){
  const f=formeState(),ser=f.ser;
  if(!ser)return insCard("ins-forme","Forme et fatigue","",`<div class="mut insEmpty">Valide tes séances (avec ton ressenti) pour suivre ta forme.</div>`);
  const tail=ser.slice(-84),W=340,H=140,L=8,R=8,T=10,B=20,mx=Math.max(...tail.map(p=>Math.max(p.atl,p.ctl)),1);
  const x=i=>L+i/(tail.length-1||1)*(W-L-R),y=v=>H-B-v/mx*(H-T-B),path=k=>tail.map((p,i)=>(i?"L":"M")+x(i).toFixed(1)+" "+y(p[k]).toFixed(1)).join(" ");
  const brk=(CYCLES.find(c=>c.breaks)||{}).breaks||[];
  const shade=brk.map(b=>{const i0=tail.findIndex(p=>p.date>=b.from),i1=tail.map(p=>p.date<=b.to).lastIndexOf(true);return i0>=0&&i1>=i0?`<rect x="${x(i0)}" y="${T}" width="${Math.max(x(i1)-x(i0),2)}" height="${H-T-B}" fill="#06b6d4" opacity=".1"/>`:"";}).join("");
  const lbl=[0,Math.floor(tail.length/2),tail.length-1].map(i=>`<text x="${Math.min(Math.max(x(i),L+18),W-R-18)}" y="${H-5}" fill="#8b9bb0" font-size="10" text-anchor="middle">${fdate(tail[i].date,{day:"numeric",month:"short"}).replace(".","")}</text>`).join("");
  const n=f.now||ser[ser.length-1];
  return insCard("ins-forme","Forme et fatigue",trendTag(f.lab,f.c),
   `<div class="mut" style="font-size:13.5px;margin:4px 0 8px">${f.txt}</div>
   <svg viewBox="0 0 ${W} ${H}" width="100%" class="insSvg" role="img" aria-label="Forme et fatigue sur 12 semaines">${shade}<path d="${path("ctl")}" fill="none" stroke="#3b82f6" stroke-width="2.4"/><path d="${path("atl")}" fill="none" stroke="#ff6a2b" stroke-width="1.6" opacity=".85"/>${lbl}</svg>
   <div class="minis insMinis"><div class="mini"><div class="lab">Forme de fond</div><div class="v" style="color:#60a5fa">${Math.round(n.ctl)}</div><div class="s">charge moyenne 6 sem.</div></div><div class="mini"><div class="lab">Fatigue</div><div class="v" style="color:#ff8a4c">${Math.round(n.atl)}</div><div class="s">charge moyenne 7 j</div></div><div class="mini"><div class="lab">Fraîcheur</div><div class="v" style="color:${n.tsb>=-5?"#4ade80":n.tsb>=-15?"#f59e0b":"#ff6b84"}">${sgn(n.tsb)}</div><div class="s">forme − fatigue</div></div></div>
   <div class="mut insFoot">Charge = minutes × ressenti (HIIT compris). Fraîcheur positive : reposé ; entre −5 et −15 : en charge ; en dessous : fatigue.${brk.length?" Zone bleue : voyage.":""}</div>`);
}

/* ----- efficacité de l'endurance fondamentale ----- */
function efPoints(){
  return doneAll().filter(isEasy).map(x=>{const e=effX(x),q=p145(e);return e&&q?{date:x.date,y:q,raw:e,x}:null;}).filter(Boolean).slice(-30);
}
function efTrend(){
  const p=efPoints();if(p.length<4)return null;
  const last=avgOf(p.slice(-3).map(q=>q.y)),prev=avgOf(p.slice(-7,-3).map(q=>q.y));
  return{d:last-prev,last,prev,n:p.length};
}
function efCard(){
  const p=efPoints(),tr=efTrend(),man=doneAll().filter(x=>isEasy(x)&&!x.a&&x.hr).slice(-12);
  const tag=!tr?"":tr.d<=-5?trendTag("En progrès","#4ade80"):tr.d>=8?trendTag("En recul","#f59e0b"):trendTag("Stable","#a855f7");
  const last=p[p.length-1];
  const body=p.length>=2?trendSvg(p.map(q=>({date:q.date,y:q.y,tip:`${pace(q.raw.p)}/km à ${q.raw.h} bpm`})),{fmt:v=>pace(v),invert:true,c:"#22c55e",label:"Allure équivalente à 145 bpm",minPad:4})
    :man.length>=2?trendSvg(man.map(x=>({date:x.date,y:x.hr})),{fmt:v=>Math.round(v)+"",c:"#22c55e",label:"FC moyenne des sorties faciles"})
    :`<div class="mut insEmpty">Importe au moins deux sorties faciles depuis la montre pour suivre l'efficacité de ton EF.</div>`;
  return insCard("ins-ef","Efficacité de l'endurance",tag,
   `<div class="mut" style="font-size:13.5px;margin:4px 0 8px">${p.length>=2?"Allure de tes sorties faciles ramenée à une FC de 145 bpm. Plus la courbe monte, plus tu cours vite pour le même effort cardiaque.":man.length>=2?"FC moyenne de tes sorties faciles (sans import montre)":""}</div>${body}
   ${tr?`<div class="insFoot"><b>${pace(tr.last)}/km</b> à 145 bpm sur tes 3 dernières EF, ${tr.d<=-1?`<span style="color:#4ade80">${Math.round(-tr.d)} s/km plus rapide</span> que les précédentes`:tr.d>=1?`<span style="color:#f59e0b">${Math.round(tr.d)} s/km plus lent</span> que les précédentes`:"comme les précédentes"}.${last?` Dernière : ${pace(last.raw.p)}/km à ${last.raw.h} bpm.`:""}</div>`:""}`);
}

/* ----- cadence ----- */
function cadCard(){
  const xs=doneAll().filter(x=>x.run&&x.a&&(x.a.cad||(effX(x)||{}).c)).slice(-30);
  // EF : cadence de croisière ; qualité : cadence des fractions (hors trot de récupération)
  const qCad=x=>{const ls=(x.a.laps||[]).filter(l=>l.tg&&l.tg.p&&l.cad>140);return ls.length?avgOf(ls.map(l=>l.cad)):null;};
  const pts=xs.map(x=>{const e=effX(x),easy=isEasy(x),q=QTYPES.includes(x.type),c=easy?(e&&e.c)||x.a.cad:q?qCad(x):x.a.cad;return{date:x.date,y:c,c:easy?"#22c55e":q?"#f59e0b":"#8b9bb0",tip:easy?"sortie facile":x.s?x.s.title:"sortie"};}).filter(p=>p.y>140);
  const easy=pts.filter(p=>p.c==="#22c55e"),ea=avgOf(easy.slice(-3).map(p=>p.y)),eb=avgOf(easy.slice(-8,-3).map(p=>p.y)),qa=avgOf(pts.filter(p=>p.c==="#f59e0b").slice(-3).map(p=>p.y));
  const tag=ea==null?"":ea>=172?trendTag("Objectif atteint","#4ade80"):eb!=null&&ea-eb>=1.5?trendTag("En progrès","#4ade80"):trendTag(Math.round(ea)+" en EF","#a855f7");
  return insCard("ins-cad","Cadence",tag,
   `<div class="mut" style="font-size:13.5px;margin:4px 0 8px">Pas par minute. Objectif : <b style="color:var(--text)">172 – 174 en EF</b> (bande verte), sans forcer. 180 est un repère pour les allures rapides.</div>
   ${trendSvg(pts,{fmt:v=>Math.round(v)+"",band:[172,174],c:"#a855f7",label:"Cadence par sortie",empty:"Les nouvelles importations lisent la cadence de la montre. Réimporte tes sorties pour remplir ce graphique.",minPad:2})}
   <div class="zLeg" style="margin-top:4px"><span><i style="background:#22c55e"></i>EF (en croisière)</span><span><i style="background:#f59e0b"></i>qualité (fractions)</span><span><i style="background:#8b9bb0"></i>autre</span></div>
   ${ea!=null?`<div class="insFoot">EF : <b>${Math.round(ea)} pas/min</b> en moyenne sur tes 3 dernières${eb!=null?` (${sgn(ea-eb,"",true)} vs avant)`:""}${qa?` · qualité : <b>${Math.round(qa)}</b>`:""}.</div>`:""}`);
}

/* cadence de croisière moyenne des 3 dernières sorties faciles importées */
function cadEF(){return avgOf(doneAll().filter(isEasy).map(effX).filter(e=>e&&e.c).slice(-3).map(e=>e.c));}

/* ----- régularité : 12 dernières semaines ----- */
function regCard(){
  const all=doneAll(),cur=mondayOf(TODAY),weeks=[];for(let i=11;i>=0;i--)weeks.push(addDays(cur,-7*i));
  const byDay={};all.forEach(x=>{(byDay[x.date]=byDay[x.date]||[]).push(x);});
  const planned={};ALL.filter(s=>!s.opt).forEach(s=>{(planned[sdate(s)]=planned[sdate(s)]||[]).push(s);});
  const brk=CYCLES.flatMap(c=>c.breaks||[]),inB=ds=>brk.some(b=>ds>=b.from&&ds<=b.to);
  const cell=ds=>{const xs=byDay[ds]||[],pl=(planned[ds]||[]).filter(s=>!state.done[s.id]);
    const run=xs.find(x=>x.run),q=xs.find(x=>x.run&&QTYPES.includes(x.type)),hi=xs.find(x=>!x.run);
    const c=q?"#f59e0b":run?"#22c55e":hi?"#64748b":"";
    const tip=fdate(ds,{weekday:"short",day:"numeric",month:"short"})+(xs.length?" · "+xs.map(x=>x.s?x.s.title:x.run?"sortie hors plan":"renfo / HIIT").join(", "):pl.length&&ds<TODAY?" · non faite":pl.length?" · prévue":"");
    return`<i class="rgC${ds>TODAY?" fut":""}${inB(ds)?" trip":""}${!xs.length&&pl.length&&ds<TODAY?" miss":""}${!xs.length&&pl.length&&ds>=TODAY?" plan":""}" style="${c?`background:${c}`:""}" title="${tip}"></i>`;};
  const grid=`<div class="rgGrid"><div class="rgDays"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div>${weeks.map((m,j)=>`<div class="rgCol">${[0,1,2,3,4,5,6].map(i=>cell(addDays(m,i))).join("")}<span class="rgW${j%2?"":" alt"}">${+m.slice(8)}/${+m.slice(5,7)}</span></div>`).join("")}</div>`;
  const span=weeks.filter(m=>m<=cur&&m>=addDays(cur,-7*7)&&![0,1,2,3,4,5,6].every(i=>inB(addDays(m,i)))),runsW=span.map(m=>all.filter(x=>x.run&&mondayOf(x.date)===m).length),hiitW=span.map(m=>all.filter(x=>!x.run&&mondayOf(x.date)===m).length);
  const past=ALL.filter(s=>!s.opt&&sdate(s)<TODAY&&sdate(s)>=addDays(cur,-7*7)),pct=past.length?Math.round(past.filter(s=>state.done[s.id]).length/past.length*100):null;
  const dow=[0,0,0,0,0,0,0];all.filter(x=>x.run&&x.date>=addDays(TODAY,-84)).forEach(x=>dow[(D(x.date).getDay()+6)%7]++);
  const top=dow.map((n,i)=>[n,["lun.","mar.","mer.","jeu.","ven.","sam.","dim."][i]]).sort((a,b)=>b[0]-a[0]).filter(x=>x[0]).slice(0,3).map(x=>x[1]).join(", ");
  return insCard("ins-reg","Régularité","12 dernières semaines",
   `${grid}<div class="zLeg" style="margin-top:8px"><span><i style="background:#22c55e"></i>course facile</span><span><i style="background:#f59e0b"></i>qualité</span><span><i style="background:#64748b"></i>renfo / HIIT</span><span><i class="rgK miss"></i>prévue, non faite</span><span><i class="rgK trip"></i>voyage</span></div>
   <div class="minis insMinis"><div class="mini"><div class="lab">Courses / sem.</div><div class="v">${fr1(avgOf(runsW)||0)}</div><div class="s">moyenne 8 sem.${span.length<8?", hors voyage":""}</div></div><div class="mini"><div class="lab">Séances prévues faites</div><div class="v"${pct!=null?` style="color:${pct>=85?"#4ade80":pct>=65?"#f59e0b":"#ff6b84"}"`:""}>${pct!=null?pct+" %":"—"}</div><div class="s">8 dernières semaines</div></div><div class="mini"><div class="lab">Renfo / HIIT</div><div class="v">${fr1(avgOf(hiitW)||0)}</div><div class="s">par semaine${hiitW.every(v=>!v)?" · à importer":""}</div></div></div>
   ${top?`<div class="insFoot">Tes jours de course les plus fréquents : ${top}.</div>`:""}`);
}

/* ----- prévu / réalisé par semaine ----- */
function planRealCard(){
  const cur=mondayOf(TODAY),weeks=[];for(let i=7;i>=0;i--)weeks.push(addDays(cur,-7*i));
  const all=doneAll(),brk=CYCLES.flatMap(c=>c.breaks||[]);
  const rows=weeks.map(m=>{const end=addDays(m,6),ms=ALL.filter(s=>!s.opt&&sdate(s)>=m&&sdate(s)<=end),dn=ms.filter(s=>state.done[s.id]);
    const kmP=ms.reduce((a,s)=>a+s.d,0),kmD=all.filter(x=>x.run&&x.date>=m&&x.date<=end).reduce((a,x)=>a+x.dist,0),q=ms.filter(s=>s.hard),qd=q.filter(s=>state.done[s.id]);
    const trip=brk.some(b=>b.from<=end&&b.to>=m)&&!ms.length;return{m,ms,dn,kmP,kmD,q,qd,trip};}).filter(r=>r.ms.length||r.kmD||r.trip);
  if(!rows.length)return insCard("ins-pr","Prévu / réalisé","",`<div class="mut insEmpty">Rien à comparer pour l'instant.</div>`);
  const mx=Math.max(...rows.map(r=>Math.max(r.kmP,r.kmD)),1);
  return insCard("ins-pr","Prévu / réalisé","8 dernières semaines",
   `<div class="prL">${rows.map(r=>`<div class="prR${r.m===cur?" cur":""}"><span class="prW">${fdate(r.m,{day:"numeric",month:"short"}).replace(".","")}</span><div class="prB">${r.trip?`<span class="mut" style="font-size:12.5px">✈️ voyage, rien de prévu</span>`:`<i class="prP" style="width:${r.kmP/mx*100}%"></i><i class="prD" style="width:${Math.min(r.kmD,mx)/mx*100}%;background:${r.kmD>=r.kmP*.9?"#4ade80":r.kmD>=r.kmP*.6?"#f59e0b":"#ff6b84"}"></i>`}</div><span class="prV">${r.trip?"":`${km(r.kmD)} / ${km(r.kmP)} km`}<small>${r.ms.length?`${r.dn.length}/${r.ms.length} séances${r.q.length?` · ${r.qd.length}/${r.q.length} dure${r.q.length>1?"s":""}`:""}`:r.kmD?"hors plan":""}</small></span></div>`).join("")}</div>
   <div class="zLeg" style="margin-top:6px"><span><i style="background:#2a3646"></i>prévu</span><span><i style="background:#4ade80"></i>réalisé ≥ 90 %</span><span><i style="background:#f59e0b"></i>60 – 90 %</span></div>
   <div class="mut insFoot">Le réalisé compte toutes tes courses, y compris hors plan. Les semaines en cours se remplissent au fil des séances.</div>`);
}

/* ----- répartition réelle des intensités (FC toutes les 15 s, 4 dernières semaines) ----- */
function intensCard(){
  const xs=doneAll().filter(x=>x.run&&x.a&&x.a.hr15&&x.date>addDays(TODAY,-28)),z=[0,0,0];
  xs.forEach(x=>x.a.hr15.forEach(h=>{if(h>0)z[h<=150?0:h<=167?1:2]+=15;}));
  const tot=z[0]+z[1]+z[2];
  if(!tot)return insCard("ins-int","Intensités réelles","",`<div class="mut insEmpty">Importe tes sorties pour voir comment tu répartis réellement ton effort.</div>`);
  const p=z.map(v=>Math.round(v/tot*100)),C=["#22c55e","#f59e0b","#ef4444"],N=["Facile · ≤ 150 bpm","Modéré · 151 – 167","Intense · ≥ 168"];
  const msg=p[0]>=72?["Bonne polarisation : l'essentiel de ton temps est facile.","#4ade80"]:p[1]>=25?["Trop de temps en zone modérée : tes footings sont un peu trop rapides, ou tes récupérations trop courtes.","#f59e0b"]:["Un peu moins de facile que la cible (75 – 80 %).","#f59e0b"];
  return insCard("ins-int","Intensités réelles",`${xs.length} sortie${xs.length>1?"s":""} · 28 jours`,
   `<div class="zBar" style="height:16px;margin:10px 0 8px">${p.map((v,i)=>v?`<i style="width:${v}%;background:${C[i]}"></i>`:"").join("")}</div>
   <div class="intL">${p.map((v,i)=>`<div><i class="dot" style="background:${C[i]}"></i><span>${N[i]}</span><b>${v} %</b><span class="mut">${Math.round(z[i]/60)} min</span></div>`).join("")}</div>
   <div class="insFoot" style="color:${msg[1]}">${msg[0]}</div><div class="mut insFoot">Repère : 75 à 80 % du temps en facile, le reste surtout en intense, peu au milieu.</div>`);
}

/* ----- efficacité des séances par type ----- */
function sessCard(){
  const xs=doneAll().filter(x=>x.s&&x.run&&x.date>addDays(TODAY,-70));
  const grp=[["EF et récupération",x=>["ef","recup"].includes(x.type)],["Sorties longues",x=>x.type==="long"],["Seuil",x=>x.type==="seuil"],["Fractionné et VMA",x=>["frac","fart"].includes(x.type)],["Allure spécifique et tests",x=>["spec","test","race"].includes(x.type)]];
  const rows=grp.map(([n,f])=>{const g=xs.filter(f);if(!g.length)return null;
    const easy=g.filter(x=>easyPlan(x.s)),ok=easy.map(x=>{const e=effX(x),h=e?e.h:x.hr;if(x.s.cy==="r27"&&e)return e.p>=362&&e.p<=398&&e.h<=152;return h?h<=150:null;}).filter(v=>v!=null);
    const laps=g.flatMap(x=>x.a?x.a.laps.filter(l=>l.tg&&l.tg.p&&l.ok!=null):[]);
    const tgt=ok.length?Math.round(ok.filter(Boolean).length/ok.length*100):laps.length?Math.round(laps.filter(l=>l.ok).length/laps.length*100):null;
    const rpe=avgOf(g.map(x=>x.rpe)),exp=avgOf(g.map(x=>RPE_DEF[x.type]||4));
    return{n,c:g.length,tgt,rpe,exp,hr:avgOf(g.map(x=>x.hr)),sub:ok.length?(g.some(x=>x.s.cy==="r27")?"allure et FC dans la consigne":"FC sous 150"):laps.length?"fractions dans la plage":""};}).filter(Boolean);
  if(!rows.length)return insCard("ins-sess","Efficacité des séances","",`<div class="mut insEmpty">Valide quelques séances pour voir lesquelles fonctionnent le mieux.</div>`);
  return insCard("ins-sess","Efficacité des séances","10 dernières semaines",
   `<div class="tscroll"><table class="ztab insTab"><tr><th>Type</th><th>Faites</th><th>Dans la cible</th><th>Ressenti</th><th>FC moy.</th></tr>${rows.map(r=>`<tr><td><b>${r.n}</b></td><td class="num" data-l="Faites">${r.c}</td><td class="num" data-l="Dans la cible">${r.tgt==null?"—":`<b style="color:${r.tgt>=80?"#4ade80":r.tgt>=60?"#f59e0b":"#ff6b84"}">${r.tgt} %</b>`}${r.sub?`<div class="mut" style="font-size:11.5px">${r.sub}</div>`:""}</td><td class="num" data-l="Ressenti">${r.rpe?`${fr1(r.rpe)}${r.rpe>r.exp+1.5?' <span style="color:#f59e0b" title="plus dur que prévu">▲</span>':""}`:"—"}</td><td class="num" data-l="FC moy.">${r.hr?Math.round(r.hr):"—"}</td></tr>`).join("")}</table></div>
   <div class="mut insFoot">« Dans la cible » : pour l'EF, FC de croisière sous 150 bpm (et allure 6'05 – 6'35 à partir de 2027) ; pour la qualité, fractions dans la plage d'allure (sorties importées). ▲ : ressenti nettement plus dur que prévu pour ce type de séance.</div>`);
}

/* ----- records et prédictions ----- */
const riegel=(t,d1,d2)=>t*Math.pow(d2/d1,1.06);
function bestRef(){
  const refs=[{date:"2026-11-15",d:10,t:2554,lab:"10 km du 15 nov. (42'34)"}];
  if(testH())refs.push({date:sdate(ALL.find(s=>s.id==="h7b")),d:5,t:testH(),lab:"test 5 km du 31 déc. ("+clock(testH())+")"});
  if(testM())refs.push({date:sdate(ALL.find(s=>s.id==="r10c")),d:5,t:testM(),lab:"test 5 km de mars ("+clock(testM())+")"});
  return refs.sort((a,b)=>a.date.localeCompare(b.date)).pop();
}
function predict(){
  const r=bestRef(),v=vmaRef27(),pv=(d,pct)=>d*1000/(v*pct/100/3.6);
  let k=1;const brk=CYCLES.flatMap(c=>c.breaks||[]).find(b=>r.date<b.from&&TODAY>b.to&&TODAY<addDays(b.to,35));if(brk)k=1.025;
  const t5=riegel(r.t,r.d,5)*k,t10=riegel(r.t,r.d,10)*k,t21=riegel(r.t,r.d,21.0975)*k;
  return{t5,t10,t21,v5:pv(5,95.5),v10:pv(10,91),v21:pv(21.0975,84),src:"d'après ton "+r.lab+(k>1?", +2,5 % après la coupure":""),k};
}
function recordsCard(compact){
  const pr=predict(),vm=vmaMeasured(),row=(d,l,v,s,c)=>`<div class="pRow"><div class="pDate">${d}</div><div style="flex:1;min-width:0"><div class="pLab">${l}</div>${s?`<div class="mut" style="font-size:12.5px">${s}</div>`:""}</div><div class="pVal"${c?` style="color:${c}"`:""}>${v}</div></div>`;
  const tH=testH(),tM=testM();
  const recs=`${row("avant","10 km Adidas","46'26","4'39/km")}${row("avant","Semi-marathon","1h40'37","4'46/km")}${row("15 nov.","10 km HOKA","42'34","record · 4'15/km (Strava)","#4ade80")}${row("3 déc.","Test VMA",vm?kmh(vm)+" km/h":"—",vm?state.logs.vma.d+" m en 6'":"")}${row("31 déc.","Test 5 km",tH?clock(tH):"à saisir",tH?testVerdict(tH)[0]:"dans la séance du 31 déc.",tH?testVerdict(tH)[1]:"")}${row("7 mars","Test 5 km",tM?clock(tM):"à venir",tM?testVerdict27(tM)[0]:"objectif ≤ 20'50",tM?testVerdict27(tM)[1]:"")}`;
  const pred=`<div class="predG"><div><span>5 km</span><b>${clock(pr.t5)}</b><small>${pace(pr.t5/5)}/km</small></div><div><span>10 km</span><b>${clock(pr.t10)}</b><small>${pace(pr.t10/10)}/km</small></div><div><span>Semi</span><b>${clock(pr.t21)}</b><small>${pace(pr.t21/21.0975)}/km</small></div></div>`;
  const gap=pr.t21<6037-120?`<div class="mut insFoot">Ton semi réel (1h40'37) est bien plus lent que ce que prédit ton 10 km : ta marge de progression la plus forte est l'endurance (sorties longues, endurance active).</div>`:"";
  if(compact)return`<div class="card progression"><div class="wlHead" style="padding-top:0">Records et prédictions</div>${recs}<div class="pPred" style="margin-top:10px">Prédictions ${pr.src} : ${pred}</div></div>`;
  return insCard("ins-rec","Records et prédictions","",`${recs}<div class="pPred" style="margin-top:12px"><div class="mut" style="font-size:12.5px;margin-bottom:6px">Prédictions ${pr.src} (formule de Riegel)</div>${pred}<div class="mut" style="font-size:12.5px;margin-top:8px">D'après ta VMA de ${kmh(vmaRef27())} km/h : 5 km ${clock(pr.v5)} · 10 km ${clock(pr.v10)} · semi ${clock(pr.v21)}</div></div>${gap}`);
}

/* ----- rapports : semaine dernière et mois ----- */
function periodStats(a,b){
  const xs=doneAll().filter(x=>x.date>=a&&x.date<=b),runs=xs.filter(x=>x.run),ms=ALL.filter(s=>!s.opt&&sdate(s)>=a&&sdate(s)<=b&&sdate(s)<=TODAY);
  const easy=runs.filter(isEasy).map(effX).filter(Boolean),load=loadItems().filter(x=>x.date>=a&&x.date<=b).reduce((s,x)=>s+x.load,0);
  return{n:runs.length,km:runs.reduce((s,x)=>s+x.dist,0),t:runs.reduce((s,x)=>s+x.t,0),hiit:xs.length-runs.length,load,plan:ms.length,done:ms.filter(s=>state.done[s.id]).length,
    q:runs.filter(x=>QTYPES.includes(x.type)).length,efP:avgOf(easy.map(e=>e.p)),efH:avgOf(easy.map(e=>e.h)),cad:avgOf(easy.map(e=>e.c)),rpe:avgOf(xs.map(x=>x.rpe))};
}
function reportCol(title,s,p){
  const d=(v,w,f,inv)=>v==null||w==null||!w?"":`<small style="color:${(inv?v<w:v>w)?"#4ade80":(inv?v>w:v<w)?"#f59e0b":"var(--mut)"}">${f(v-w)}</small>`;
  const ln=(l,v,dd)=>`<div class="rpR"><span class="mut">${l}</span><b>${v}</b>${dd||""}</div>`;
  return`<div class="rpC"><div class="rpT">${title}</div>
   ${ln("Courses",s.n,d(s.n,p.n,x=>sgn(x)))}${ln("Volume",km(s.km)+" km",d(s.km,p.km,x=>sgn(x," km",true)))}${ln("Temps",s.t?dur(s.t):"—",d(s.t/60,p.t/60,x=>sgn(x," min")))}
   ${ln("Séances du plan",s.plan?s.done+" / "+s.plan:"—")}${ln("Qualité",s.q)}${ln("Renfo / HIIT",s.hiit)}
   ${ln("Charge",s.load||"—",d(s.load,p.load,x=>sgn(x)))}${ln("EF (croisière)",s.efP?pace(s.efP)+" · "+Math.round(s.efH):"—")}${ln("Cadence EF",s.cad?Math.round(s.cad):"—",d(s.cad,p.cad,x=>sgn(x,"",true)))}${ln("Ressenti moyen",s.rpe?fr1(s.rpe):"—")}</div>`;
}
function reportsCard(){
  const cur=mondayOf(TODAY),lw=addDays(cur,-7),w0=periodStats(lw,addDays(lw,6)),w4=[1,2,3,4].map(k=>periodStats(addDays(lw,-7*k),addDays(lw,-7*k+6)));
  const avg4={};["n","km","t","load","cad"].forEach(k=>{avg4[k]=avgOf(w4.map(x=>x[k]));});
  const m0=TODAY.slice(0,8)+"01",pm=(()=>{const d=D(m0);d.setMonth(d.getMonth()-1);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-01";})();
  const el=+TODAY.slice(8)-1,pSame=addDays(pm,el)<m0?addDays(pm,el):addDays(m0,-1);
  const mS=periodStats(m0,TODAY),pS=periodStats(pm,addDays(m0,-1)),pP=periodStats(pm,pSame),mName=ds=>D(ds).toLocaleDateString("fr-FR",{month:"long"});
  const verdict=w0.plan&&w0.done===w0.plan?"Semaine dernière complète 👍":w0.plan?`Semaine dernière : ${w0.done} séance${w0.done>1?"s":""} sur ${w0.plan}.`:w0.n?"Semaine dernière hors plan.":"Semaine dernière sans course.";
  return insCard("ins-rep","Rapports",verdict,
   `<div class="rpG">${reportCol(`Semaine du ${fdate(lw,{day:"numeric",month:"short"})}<span class="mut"> · vs moyenne 4 sem.</span>`,w0,avg4)}${reportCol(`${mName(m0)[0].toUpperCase()+mName(m0).slice(1)} (au ${+TODAY.slice(8)})<span class="mut"> · vs ${mName(pm)} au même jour</span>`,mS,pP)}${reportCol(mName(pm)[0].toUpperCase()+mName(pm).slice(1),pS,{})}</div>
   <div class="mut insFoot">Écarts en vert : en hausse (volume, cadence) par rapport à la référence. Les rapports se mettent à jour automatiquement à chaque séance validée ou importée.</div>`);
}

/* ----- comparaison des cycles ----- */
function cyclesCard(){
  const all=doneAll(),cs=CYCLES.slice().sort((a,b)=>a.from.localeCompare(b.from));
  const res={"10k":["10 km HOKA","42'34"],hiver:["Test 5 km",testH()?clock(testH()):"—"],r27:["Test 5 km",testM()?clock(testM()):"—"]};
  const rows=cs.map(c=>{const xs=all.filter(x=>x.date>=c.from&&x.date<=c.to),runs=xs.filter(x=>x.run),past=c.main.filter(s=>sdate(s)<=TODAY),wk=Math.max(1,Math.min(Math.ceil((Math.min(D(TODAY),D(c.to))-D(c.from))/864e5/7),c.plan.length)-(c.plan.filter(w=>w.pause&&w.mon<=TODAY).length));
    const easy=runs.filter(isEasy),eff=easy.map(effX).filter(Boolean);
    return{c,started:c.from<=TODAY,done:past.filter(s=>state.done[s.id]).length,past:past.length,km:runs.reduce((a,x)=>a+x.dist,0),wk,efH:avgOf(eff.length?eff.map(e=>e.h):easy.map(x=>x.hr)),efP:avgOf(eff.map(e=>e.p)),cad:avgOf(runs.map(x=>x.cad)),hiit:xs.length-runs.length,res:res[c.id]};});
  return insCard("ins-cyc","Comparaison des cycles","",
   `<div class="tscroll"><table class="ztab insTab"><tr><th>Cycle</th><th>Séances</th><th>Volume</th><th>km / sem.</th><th>EF : allure · FC</th><th>Cadence</th><th>Résultat</th></tr>${rows.map(r=>`<tr${r.c.id===CY.id?' class="curRow"':""}><td><b>${r.c.name}</b><div class="mut" style="font-size:11.5px">${fdate(r.c.from,{day:"numeric",month:"short"})} → ${fdate(r.c.to,{day:"numeric",month:"short",year:"numeric"})}</div></td>${r.started?`<td class="num" data-l="Séances">${r.done} / ${r.past}</td><td class="num" data-l="Volume">${km(r.km)} km</td><td class="num" data-l="km / sem.">${km(r.km/r.wk)}</td><td class="num" data-l="EF">${r.efP?pace(r.efP)+" · ":""}${r.efH?Math.round(r.efH):"—"}</td><td class="num" data-l="Cadence">${r.cad?Math.round(r.cad):"—"}</td>`:`<td colspan="5" class="mut">à venir</td>`}<td class="num" data-l="Résultat">${r.res?`<span class="mut" style="font-size:11.5px">${r.res[0]}</span><br><b>${r.res[1]}</b>`:"—"}</td></tr>`).join("")}</table></div>
   <div class="mut insFoot">Volume réel, toutes courses comprises (hors renfo). L'allure et la FC d'EF viennent des sorties importées quand il y en a, sinon de la FC notée.</div>`);
}

/* ----- conseils : ce qui doit changer dans les prochaines séances ----- */
function advice(){
  const out=[],all=doneAll(),runs=all.filter(x=>x.run),MAIN=ALL.filter(s=>!s.opt);
  const nextQ=MAIN.filter(s=>s.hard&&!state.done[s.id]&&sdate(s)>=TODAY).sort((a,b)=>sdate(a).localeCompare(sdate(b)))[0];
  const nextS=MAIN.filter(s=>!state.done[s.id]&&!(state.logs[s.id]||{}).skip&&sdate(s)>=TODAY).sort((a,b)=>sdate(a).localeCompare(sdate(b)))[0];
  const qTxt=nextQ?` Prochaine séance dure (${fdate(sdate(nextQ),{weekday:"long",day:"numeric"})}, ${nextQ.title}) : ${nextQ.tired?nextQ.tired.replace(/\.$/,"").toLowerCase():"retire un tiers des répétitions"}.`:"";
  const brks=CYCLES.flatMap(c=>c.breaks||[]),br=brks.find(b=>TODAY>=b.from&&TODAY<=b.to),back=brks.find(b=>TODAY>b.to&&TODAY<=addDays(b.to,14)),before=brks.find(b=>TODAY<b.from&&TODAY>=addDays(b.from,-7));
  if(br)out.push({l:1,nd:1,ic:"✈️",t:"Voyage : rien d'obligatoire",d:`Un footing de 30 – 40' par semaine si l'occasion se présente, sinon rien. Aucun rattrapage au retour : la reprise du ${fdate(addDays(br.to,1),{weekday:"long",day:"numeric"})} est prévue pour une coupure complète.`});
  if(before)out.push({l:1,ic:"🧳",t:"Avant le voyage",d:"Les deux séances de qualité de cette semaine peuvent être dures : les 18 jours suivants serviront de récupération. Note bien ton ressenti pour comparer au retour."});
  if(back){const ran=runs.filter(x=>x.date>=back.from&&x.date<=back.to).length;out.push({l:1,ic:"🌱",t:"Reprise après le voyage",d:`${ran?`${ran} footing${ran>1?"s":""} pendant le voyage : bonne base.`:"Coupure complète : c'est prévu."} Le souffle revient vite, les tendons plus lentement : ne rallonge pas les premières sorties même si tu te sens bien. Une douleur localisée = 2 jours sans courir.`});}
  // charge
  const items=loadItems().filter(x=>x.date<=TODAY),sum=(a,b)=>items.filter(x=>x.date>a&&x.date<=b).reduce((s,x)=>s+x.load,0);
  const l7=sum(addDays(TODAY,-7),TODAY),prev=[1,2,3].map(k=>sum(addDays(TODAY,-7*(k+1)),addDays(TODAY,-7*k))).filter(v=>v>0),avg=avgOf(prev);
  if(!br&&avg&&l7>avg*1.3&&prev.length>=2)out.push({l:3,ic:"⚠️",t:`Charge en hausse de ${Math.round((l7/avg-1)*100)} %`,d:"Tes 7 derniers jours dépassent nettement ta moyenne (HIIT compris)."+qTxt,id:nextQ&&nextQ.id});
  // FC haute en EF
  const easyL=runs.filter(isEasy).slice(-2),hiHr=easyL.length===2&&easyL.every(x=>{const e=effX(x),h=e?e.h:x.hr;return h&&h>Z.EP.hrc+2;})&&easyL[1].date>=addDays(TODAY,-10);   // repère 148, quel que soit le cycle
  if(hiHr)out.push({l:3,ic:"❤️",t:"FC haute sur tes deux dernières sorties faciles",d:"À allure habituelle, une FC qui monte deux fois de suite signale souvent de la fatigue (sommeil, stress, HIIT, début de rhume). Cours au bas de la plage et vérifie ton sommeil."+qTxt,id:nextQ&&nextQ.id});
  // ressenti plus dur que prévu
  const hard=all.filter(x=>x.s&&x.rpe&&x.date>=addDays(TODAY,-6)&&x.rpe>=(RPE_DEF[x.type]||4)+2&&x.rpe>=7).pop();
  if(hard&&!hiHr)out.push({l:2,ic:"🥵",t:`${hard.s.title} : plus dur que prévu`,d:`Ressenti ${hard.rpe} / 10 pour une séance prévue vers ${RPE_DEF[hard.type]||4}.`+(nextQ?qTxt:" Garde les deux prochaines sorties vraiment faciles."),id:nextQ&&nextQ.id});
  // EF trop rapides (cycle 2027)
  const e27=runs.filter(x=>isEasy(x)&&x.s&&x.s.cy==="r27").slice(-3).map(effX).filter(Boolean);
  if(e27.length>=2&&e27.every(e=>e.p<362))out.push({l:2,ic:"🐢",t:"Tes EF sont plus rapides que 6'05",d:`Allure de croisière ${pace(avgOf(e27.map(e=>e.p)))}/km sur tes dernières sorties faciles. Même si la FC reste basse, ralentis : l'EF doit laisser de la fraîcheur pour la qualité.`});
  if(e27.length>=2&&e27.every(e=>e.p>400&&e.h<=146))out.push({l:1,ic:"🏃",t:"Tes EF sont plus lentes que la plage",d:`Croisière à ${pace(avgOf(e27.map(e=>e.p)))}/km avec une FC basse : tu peux courir dans la plage 6'05 – 6'35 sans dépasser le repère.`});
  // séances manquées
  const miss=MAIN.filter(s=>!state.done[s.id]&&!(state.logs[s.id]||{}).skip&&sdate(s)<TODAY&&sdate(s)>=addDays(TODAY,-7));
  if(miss.length)out.push({l:2,ic:"📝",t:`${miss.length} séance${miss.length>1?"s":""} à valider ou à marquer « pas faite »`,d:`${miss.map(s=>s.title).join(", ")}. Pas de rattrapage : marque-la « pas faite » et reprends le plan normalement.`,id:miss[0].id});
  // inactivité
  const lastRun=runs[runs.length-1],gap=lastRun?Math.round((D(TODAY)-D(lastRun.date))/864e5):null;
  if(!br&&!back&&gap!=null&&gap>=10)out.push({l:3,ic:"⏸️",t:`Pas de course depuis ${gap} jours`,d:"Reprends par deux sorties en EF avant la prochaine séance de qualité, même si le plan prévoit autre chose."+(nextQ?` La séance « ${nextQ.title} » peut devenir 40' d'EF.`:""),id:nextQ&&nextQ.id});
  // cadence
  const ce=runs.filter(isEasy).map(effX).filter(e=>e&&e.c).slice(-3);
  if(ce.length>=2){const c=avgOf(ce.map(e=>e.c));if(c<170)out.push({l:1,ic:"👟",t:`Cadence en EF : ${Math.round(c)} pas/min`,d:"Objectif 172 – 174, progressivement. Pendant les blocs « cadence », raccourcis la foulée sans accélérer ; ailleurs, pense « pieds rapides, pas légers »."});else if(c>=172)out.push({l:0,ic:"👟",t:`Cadence en EF : ${Math.round(c)} pas/min`,d:"Objectif atteint. Garde les éducatifs et les lignes droites pour l'ancrer, inutile d'aller plus haut en footing."});}
  // efficacité EF
  const tr=efTrend();if(tr&&tr.d<=-5)out.push({l:0,ic:"📈",t:"Ton endurance progresse",d:`À FC égale, tes dernières sorties faciles sont ${Math.round(-tr.d)} s/km plus rapides que les précédentes.`});
  if(tr&&tr.d>=10&&!back&&!br)out.push({l:2,ic:"📉",t:"Endurance en léger recul",d:`À FC égale, tes dernières EF sont ${Math.round(tr.d)} s/km plus lentes. Fatigue, chaleur ou manque de sommeil : privilégie la régularité plutôt que l'intensité cette semaine.`});
  // ressentis manquants
  const unr=all.filter(x=>x.s&&!x.rpe&&x.date>=addDays(TODAY,-14));
  if(unr.length>=2)out.push({l:1,ic:"✍️",t:`Ressenti à noter sur ${unr.length} séances`,d:"La charge, la fatigue et ces conseils sont plus justes avec ton ressenti (1 à 10).",id:unr[0].k});
  // import montre
  const imp=all.filter(x=>x.a&&x.date>=addDays(TODAY,-21)).length;
  if(!imp&&runs.filter(x=>x.date>=addDays(TODAY,-21)).length>=3)out.push({l:1,ic:"⌚",t:"Importe tes sorties de la montre",d:"Sans import, l'app ne connaît ni ton allure de croisière, ni ta cadence, ni ton HIIT. Branche la montre et dépose les fichiers dans l'onglet Analyse."});
  // test recalé
  if(testH()&&TODAY<="2027-01-10")out.push({l:0,ic:"🎯",t:"Allures recalées sur ton test 5 km",d:`VMA de référence : ${kmh(vmaRef27())} km/h. Seuil ${Z.SP.r}, allure 10 km ${Z.KP.r}.`});
  if(!out.length&&nextS)out.push({l:0,ic:"✅",t:"Rien à ajuster",d:`Continue le plan tel quel. Prochaine séance : ${nextS.title}, ${relDay(sdate(nextS)).toLowerCase()}.`,id:nextS.id});
  return out.sort((a,b)=>b.l-a.l);
}
const ADV_C=["#4ade80","#06b6d4","#f59e0b","#ff6b84"];
const advRow=a=>`<div class="advR" style="--tc:${ADV_C[a.l]}"${a.id?` data-open="${a.id}" role="button" tabindex="0"`:""}><span class="advI">${a.ic}</span><div style="flex:1;min-width:0"><b>${a.t}</b><div class="mut">${a.d}</div></div>${a.id?'<span class="mut">›</span>':""}</div>`;
function adviceCard(n){
  if(IS10())return"";
  const a=advice().filter(x=>!x.nd);if(!a.length)return"";
  return`<div class="card advCard"><div class="insHd"><b>Conseils du moment</b>${a.length>n?`<button class="btn sm" data-tab="analysis">Tout voir (${a.length})</button>`:""}</div>${a.slice(0,n).map(advRow).join("")}</div>`;
}
function adviceFull(){
  const a=advice();
  return insCard("ins-adv","Conseils et ajustements",`${a.length} point${a.length>1?"s":""}`,a.map(advRow).join("")+`<div class="mut insFoot">Calculés à partir de tes séances, ressentis et sorties importées. Ils ne modifient jamais le plan tout seuls : à toi de décider.</div>`,"wide");
}

/* ----- assemblage de l'onglet Analyse ----- */
function insightsHtml(){
  return`<h2 class="insH" id="insTop">Ta progression</h2>
   <div class="insGrid">${adviceFull()}<div class="insCol">${formeCard()}${efCard()}${regCard()}${intensCard()}${recordsCard()}</div><div class="insCol">${chargeCard()}${cadCard()}${planRealCard()}${sessCard()}</div>${reportsCard()}${cyclesCard()}</div>`;
}
