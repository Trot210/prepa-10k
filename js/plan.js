/* ---------- ZONES ---------- */
const Z={
  W:{n:"Marche / gammes",c:"#55657a",lvl:.6,p:720},
  Z1:{n:"Récupération",c:"#94a3b8",lvl:1.2,p:370,r:"6'00 – 6'20",fc:"< 70 %",rpe:"2",feel:"Très facile, respiration nasale possible",use:"Footings de récup, trot entre les fractions"},
  Z2:{n:"Endurance fondamentale",c:"#22c55e",lvl:2,p:340,r:"5'30 – 5'50",fc:"65 – 75 %",rpe:"3 – 4",feel:"Conversation complète sans essoufflement",use:"Base aérobie, échauffements, ~75 % du temps total"},
  Z3:{n:"Seuil",c:"#f59e0b",lvl:3.4,p:272,r:"4'30 – 4'35",fc:"86 – 90 %",rpe:"7",feel:"« Confortablement dur », phrases courtes",use:"Blocs de 8 à 20 min, tenable ~1 h en course"},
  Z4:{n:"Allure 10 km",c:"#a855f7",lvl:4.2,p:258,r:"4'16 – 4'20",fc:"90 – 93 %",rpe:"8",feel:"Dur mais régulier, quelques mots seulement",use:"Allure cible 43', travaillée en blocs de 1 à 2 km"},
  Z5:{n:"Allure 5 km / VMA longue",c:"#f97316",lvl:5,p:248,r:"4'05 – 4'10",fc:"93 – 96 %",rpe:"8 – 9",feel:"Très dur, plus de parole possible",use:"Fractions de 3 à 5 min, test 5 km"},
  Z6:{n:"Vitesse / VMA courte",c:"#ef4444",lvl:6,p:232,r:"3'45 – 3'55",fc:"non pertinent",rpe:"9",feel:"Rapide mais relâché, pas un sprint",use:"400 m, 200 m, lignes droites"}
};
const T={
  recup:{n:"Récupération",c:"#94a3b8"},
  ef:{n:"Endurance fondamentale",c:"#22c55e"},
  seuil:{n:"Seuil",c:"#f59e0b"},
  frac:{n:"Fractionné",c:"#ef4444"},
  spec:{n:"Allure spécifique",c:"#a855f7"},
  test:{n:"Test",c:"#06b6d4"},
  race:{n:"Course",c:"#facc15"}
};
const S=(z,o)=>Object.assign({z},o);
let GID=0;
function rep(n,w,r,last){const a=[],g=++GID;for(let i=0;i<n;i++){a.push(Object.assign({},w,{g,gn:n,gi:i}));if(r&&(i<n-1||last))a.push(Object.assign({},r,{g,gn:n,gi:i}));}return a;}
/* Allures exactes du plan, en s/km : [lente, rapide]. PR = plage écrite dans la séance ; PT = valeur unique du plan (±5 s) ; pr:null = cible libre. */
const pm=s=>{const m=s.match(/(\d+)'(\d+)/);return+m[1]*60+ +m[2];};
const PR=(a,b)=>{const x=pm(a),y=pm(b);return[Math.max(x,y),Math.min(x,y)];};
const PT=(v,tol)=>{const x=pm(v);return[x+(tol||5),x-(tol||5)];};
function st(s){const p=s.p||Z[s.z].p;return s.d!=null?{t:s.d/1000*p,d:s.d}:{t:s.t,d:s.t/p*1000};}

/* ---------- PLAN ---------- */
const PLAN=[
{n:1,mon:"2026-10-19",phase:"Assimilation post-semi",short:"Récupération & réactivation",
 goal:"Digérer le semi du 18 octobre, puis relancer la qualité par le seuil, moins agressif que l'allure 10 km. Pas de travail à 4'18 cette semaine : les muscles ne sont pas prêts.",
 sessions:[
 {id:"w1a",date:"2026-10-20",type:"recup",title:"Footing de déblocage",short:"30' très lents pour évacuer le semi",
  goal:"Régénération : relancer la circulation sanguine pour accélérer la réparation musculaire, sans créer de nouveau stress.",
  why:"Deux jours après un semi, les fibres musculaires sont encore micro-lésées. Un footing très lent récupère mieux que le repos complet, à condition de rester vraiment lent. C'est la seule séance du plan où l'allure n'a aucune importance, à part de ne pas aller trop vite.",
  wu:{txt:["3' de marche active, puis 2' de trot très lent"],segs:[S("W",{t:180}),S("Z1",{t:120})]},
  main:{txt:["25' en récupération à 6'00 – 6'20/km","Terrain souple si possible (parc, chemins du Bois de Vincennes)"],segs:[S("Z1",{t:1500})]},
  cd:{txt:["5' de marche","Puis 5' de mobilité douce : hanches, chevilles, mollets (hors chrono)"],segs:[S("W",{t:300})]},
  tips:["Si la montre affiche plus vite que 5'50/km, ralentis.","Foulée courte et légère, aucune recherche d'amplitude."],
  tired:"Courbatures marquées ou douleur supérieure à 3/10 : remplace par 30' de vélo ou de marche, ou par du repos. Aucune conséquence sur la suite."},
 {id:"w1b",date:"2026-10-22",type:"ef",title:"Endurance fondamentale + lignes droites",short:"45' faciles et 6 accélérations relâchées",
  goal:"Reconstruire le socle aérobie et réveiller la coordination neuromusculaire (foulée, cadence) après la récupération.",
  why:"Les lignes droites ne fatiguent pas : 80 m, c'est trop court pour produire du lactate. Elles rappellent au système nerveux la mécanique de vitesse avant le retour de la qualité dimanche.",
  wu:{txt:["10' de trot progressif, de 6'10 à 5'45/km"],segs:[S("Z1",{t:600,pr:PR("6'10","5'45")})]},
  main:{txt:["30' en endurance fondamentale à 5'30 – 5'50/km","6 lignes droites de 80 m relâchées (≈ 90 % de ta vitesse max, pas un sprint), retour en marchant (≈ 45\")"],segs:[S("Z2",{t:1800}),...rep(6,S("Z6",{d:80,p:225}),S("W",{t:45}),true)]},
  cd:{txt:["5' de trot lent"],segs:[S("Z1",{t:300})]},
  tips:["Lignes droites : buste haut, bras relâchés, cherche la fréquence plutôt que l'amplitude.","Vise une cadence ≥ 170 pas/min sur l'EF, ≥ 180 sur les lignes droites."],
  tired:"Jambes encore lourdes : 35' en EF, sans les lignes droites."},
 {id:"w1c",date:"2026-10-25",type:"seuil",cp:1,title:"Seuil 3 × 8'",short:"Retour de la qualité · point de contrôle 1",
  goal:"Seuil lactique : repousser l'intensité à partir de laquelle le lactate s'accumule. C'est le socle d'une allure 10 km tenable pendant 43 minutes.",
  why:"Le seuil est moins agressif que l'allure 10 km : idéal une semaine après un semi pour relancer la qualité sans risque. 4'32/km correspond à ton seuil actuel estimé. Ton tempo du 1er octobre à 4'35 (FC moyenne 178) montre que cette zone reste exigeante pour toi : c'est là que se trouve ta plus grosse marge de progrès.",
  wu:{txt:["20' en EF à 5'40/km","3 accélérations progressives de 100 m, récupération en marchant"],segs:[S("Z2",{t:1200}),...rep(3,S("Z6",{d:100,p:235}),S("W",{t:45}),true)]},
  main:{txt:["3 × 8' à 4'30 – 4'35/km","Récupération : 2' de trot à 6'00 – 6'20/km entre les blocs"],segs:rep(3,S("Z3",{t:480}),S("Z1",{t:120}))},
  cd:{txt:["10' de trot lent"],segs:[S("Z1",{t:600})]},
  tips:["Le 1er bloc doit sembler « presque trop facile » : c'est normal.","Respiration rythmée mais maîtrisée : tu peux dire une phrase courte, pas tenir une conversation.","Ne descends pas sous 4'28 : plus vite, ce n'est plus du seuil."],
  cpTxt:"Note l'allure et la FC moyennes du 3e bloc. Repère : 4'32 tenus avec une FC inférieure à celle de ton tempo du 1er octobre (178) = bonne récupération, la semaine 2 se déroule comme prévu. 3e bloc plus lent que 4'40 ou arrêt nécessaire = le semi n'est pas digéré : en semaine 2, retire 1/3 des répétitions du mardi et la moitié du 3e bloc de dimanche.",
  tired:"Fais 2 × 8' au lieu de 3, à la même allure. On réduit le volume, jamais l'allure."}
 ]},
{n:2,mon:"2026-10-26",phase:"Développement",short:"Semaine la plus chargée",
 goal:"Pic de charge de la préparation : VMA courte pour élever ton plafond, puis premier gros bloc à l'allure cible. Le jeudi reste vraiment facile pour encaisser.",
 sessions:[
 {id:"w2a",date:"2026-10-27",type:"frac",title:"VMA courte 12 × 400 m",short:"Piste · élever ton plafond aérobie",
  goal:"Puissance aérobie (VO₂max) et économie de course : plus ton plafond monte, plus 4'18 représente une petite fraction de ton maximum, donc plus elle devient tenable.",
  why:"Des répétitions de 400 m à 3'52/km sollicitent fortement la VO₂max tout en restant assez courtes pour garder une belle foulée. Sur piste, le contrôle est simple : 1'33 au tour, soit 23\" aux 100 m.",
  wu:{txt:["20' en EF à 5'40/km","5' de gammes : montées de genoux, talons-fesses, pas chassés, foulées bondissantes","3 lignes droites de 80 m"],segs:[S("Z2",{t:1200}),S("W",{t:300}),...rep(3,S("Z6",{d:80,p:225}),S("W",{t:45}),true)]},
  main:{txt:["12 × 400 m en 1'32 – 1'34 (3'50 – 3'55/km)","Récupération : 200 m en trot (≈ 1'15)"],segs:rep(12,S("Z6",{d:400,p:233,pr:PR("3'55","3'50")}),S("Z1",{d:200,p:375}))},
  cd:{txt:["10' de trot lent"],segs:[S("Z1",{t:600})]},
  tips:["Les deux premières ne doivent pas descendre sous 1'32. Régularité avant vitesse : 2\" d'écart maximum entre ta plus rapide et ta plus lente.","Couloir 1 et tours manuels sur la Garmin : le GPS est imprécis sur piste."],
  tired:"8 à 10 répétitions au lieu de 12. Si tu ne tiens plus 1'35, arrête : la séance a fait son travail, la suite ne serait que de la fatigue."},
 {id:"w2b",date:"2026-10-29",type:"ef",title:"Footing progressif",short:"Volume facile avec une fin en accélération",
  goal:"Volume aérobie et apprentissage de l'accélération en légère fatigue, sans entamer la récupération entre deux séances clés.",
  why:"La progression s'arrête à 4'50/km, bien plus lent que le seuil : tu restes sous la zone qui fatigue. C'est la séance « facile » de la semaine la plus chargée. Elle doit le rester.",
  wu:{txt:["10' de trot à 6'00 – 6'10/km"],segs:[S("Z1",{t:600,pr:PR("6'10","6'00")})]},
  main:{txt:["25' en EF à 5'40/km","Puis 10' en progression : 3'20 à 5'20, 3'20 à 5'05, 3'20 à 4'50/km"],segs:[S("Z2",{t:1500}),S("Z2",{t:200,p:320,pr:PT("5'20")}),S("Z2",{t:200,p:305,pr:PT("5'05")}),S("Z3",{t:200,p:290,pr:PT("4'50")})]},
  cd:{txt:["5' de trot lent"],segs:[S("Z1",{t:300})]},
  tips:["Si mardi a été très dur, saute la progression : 40' en EF suffisent."],
  tired:"40' en EF sans progressif, ou 30' si les jambes sont lourdes."},
 {id:"w2c",date:"2026-11-01",type:"spec",cp:2,title:"Sortie longue spécifique 3 × 2 km",short:"6 km à 4'18 · point de contrôle 2",
  goal:"Endurance spécifique : habituer l'organisme à tenir l'allure cible sur des segments longs (6 km cumulés), puis prolonger en endurance pour conserver un stimulus de sortie longue.",
  why:"C'est la séance qui dit le plus de choses sur l'objectif. Les 15' d'EF après le bloc entretiennent ton endurance de semi : c'est elle qui évitera de craquer entre le 7e et le 9e kilomètre.",
  wu:{txt:["20' en EF à 5'40/km","3 accélérations progressives de 100 m"],segs:[S("Z2",{t:1200}),...rep(3,S("Z6",{d:100,p:235}),S("W",{t:45}),true)]},
  main:{txt:["3 × 2000 m à 4'18/km (8'36 par bloc)","Récupération : 2'30 de trot à 6'00 – 6'20/km","Enchaîne directement 15' en EF à 5'40/km"],segs:[...rep(3,S("Z4",{d:2000}),S("Z1",{t:150})),S("Z2",{t:900})]},
  cd:{txt:["5' de trot lent"],segs:[S("Z1",{t:300})]},
  tips:["Parcours plat (Berges de Seine, canal Saint-Denis) pour une allure fiable.","Mets tes chaussures de course : c'est la répétition générale du matériel.","Premier bloc à 4'20, puis cale-toi sur 4'18. Ne gagne pas de temps au début."],
  cpTxt:"Note ton RPE (effort ressenti de 1 à 10) sur le 3e bloc et l'écart de FC moyenne entre le 1er et le 3e. Repère : 3e bloc à 4'18 avec RPE ≤ 7 et dérive ≤ 5 bpm = très bon signe pour 43'. RPE 9, ou allure qui glisse vers 4'25 = 43' sera très difficile, le test du 8 novembre tranchera.",
  tired:"2 × 2 km + 10' d'EF. Si même 2 blocs semblent impossibles, fais 45' d'EF et déplace cette séance au lundi."}
 ]},
{n:3,mon:"2026-11-02",phase:"Spécifique & test",short:"Volume −15 %, qualité maintenue",
 goal:"Dernier stimulus intense avec des fractions plus rapides que l'allure cible, puis le test 5 km qui fixe ton allure de course. Le volume baisse légèrement : c'est le début de l'assimilation.",
 sessions:[
 {id:"w3a",date:"2026-11-03",type:"frac",title:"Fractionné long 5 × 1200 m",short:"Piste · rendre 4'18 confortable",
  goal:"Puissance aérobie sur des efforts d'environ 5 minutes, à une allure légèrement plus rapide que l'allure 10 km : après cette séance, 4'18 doit paraître maîtrisée.",
  why:"Courir 10 s/km plus vite que l'allure cible améliore la tolérance à l'acidité musculaire et l'économie de course à 4'18. Une répétition = 3 tours de piste à ≈ 1'39 le tour.",
  wu:{txt:["20' en EF à 5'40/km","5' de gammes","3 lignes droites de 80 m"],segs:[S("Z2",{t:1200}),S("W",{t:300}),...rep(3,S("Z6",{d:80,p:225}),S("W",{t:45}),true)]},
  main:{txt:["5 × 1200 m en 4'55 – 5'00 (4'06 – 4'10/km)","Récupération : 2' de trot"],segs:rep(5,S("Z5",{d:1200,p:248,pr:PR("4'10","4'06")}),S("Z1",{t:120}))},
  cd:{txt:["10' de trot lent"],segs:[S("Z1",{t:600})]},
  tips:["Contrôle au tour : 1'38 – 1'40. Le 2e tour est celui où l'on ralentit sans s'en rendre compte.","La dernière doit être aussi rapide que la première, pas plus."],
  tired:"4 × 1200 m à la même allure."},
 {id:"w3b",date:"2026-11-05",type:"ef",title:"Endurance fondamentale",short:"Récupération active avant le test",
  goal:"Récupération active entre le fractionné et le test, entretien aérobie.",
  why:"Arriver frais au test est plus important que n'importe quel kilomètre supplémentaire. Un test fait en état de fatigue fausserait ton allure de course.",
  wu:{txt:["10' de trot à 6'00/km"],segs:[S("Z1",{t:600})]},
  main:{txt:["30' en EF à 5'30 – 5'50/km","5 lignes droites de 80 m, retour en marchant"],segs:[S("Z2",{t:1800}),...rep(5,S("Z6",{d:80,p:225}),S("W",{t:45}),true)]},
  cd:{txt:["5' de trot lent"],segs:[S("Z1",{t:300})]},
  tips:["Si le doute existe entre faire plus ou moins : fais moins."],
  tired:"30' très faciles, ou repos complet pour maximiser le test."},
 {id:"w3c",date:"2026-11-08",type:"test",cp:3,title:"Test 5 km chrono",short:"Mesurer ta forme · point de contrôle 3",
  goal:"Mesurer ta forme réelle pour fixer ton allure de course. Un 5 km à fond prédit ton 10 km de façon fiable (coefficient × 2,085).",
  why:"Sept jours avant la course, l'effort est assez court pour être récupéré à temps et assez long pour être prédictif. Terrain plat obligatoire : la piste (12,5 tours) ou une boucle plate mesurée.",
  wu:{txt:["20' en EF à 5'40/km","5' de gammes","4 accélérations de 100 m, dont les 2 dernières à allure 5 km"],segs:[S("Z2",{t:1200}),S("W",{t:300}),...rep(4,S("Z6",{d:100,p:235}),S("W",{t:45}),true)]},
  main:{txt:["5 km à fond, mais régulier","Km 1 à 3 : 4'05 – 4'10/km, sans t'emballer","Km 4 et 5 : accélère si tu as de la réserve"],segs:[S("Z5",{d:3000,p:247,pr:PR("4'10","4'05")}),S("Z5",{d:2000,p:247,pr:null})]},
  cd:{txt:["15' de trot très lent"],segs:[S("Z1",{t:900})]},
  tips:["Fais-le en conditions de course : chaussures de compétition, petit-déjeuner habituel.","Entre ton chrono dans l'onglet « Allures & test » juste après."],
  cpTxt:"Point décisif. ≤ 20'35 → plan A, départ à 4'18 pour 43'. 20'36 – 21'05 → allure 4'21 – 4'23 (≈ 43'40). 21'06 – 21'35 → 4'24 – 4'26 (≈ 44'15). Au-delà → 4'27 ou plus, objectif record personnel. Le calculateur fait le calcul exact.",
  tired:"Malade ou très fatigué : remplace par 3 × 1600 m à 4'18, récupération 2', et pars le jour J sur 4'22 par prudence."}
 ]},
{n:4,mon:"2026-11-09",phase:"Affûtage",short:"Volume −40 %, intensité gardée",
 goal:"Faire disparaître la fatigue en gardant le tonus : on réduit fortement le volume, pas l'intensité. L'organisme surcompense et tu arrives frais le 15.",
 sessions:[
 {id:"w4a",date:"2026-11-10",type:"spec",race:true,title:"Rappel allure + vitesse",short:"3 km à allure course + 4 × 200 m",
  goal:"Graver l'allure de course dans les jambes et garder les sensations de vitesse, avec un volume réduit.",
  why:"En affûtage, on baisse le volume d'environ 40 % mais pas l'intensité : couper la vitesse rendrait les jambes « molles » le jour J. Les 200 m réveillent la fréquence et rendent l'allure de course plus facile par contraste.",
  wu:{txt:["20' en EF à 5'40/km","5' de gammes","2 lignes droites de 80 m"],segs:[S("Z2",{t:1200}),S("W",{t:300}),...rep(2,S("Z6",{d:80,p:225}),S("W",{t:45}),true)]},
  main:{txt:["3 × 1000 m à ton allure de course (4'18 ou celle fixée par le test), récupération 1'30 en trot","3' de trot","4 × 200 m en 45 – 46\" (3'45 – 3'50/km), récupération 200 m en trot"],segs:[...rep(3,S("Z4",{d:1000}),S("Z1",{t:90}),true),S("Z1",{t:90}),...rep(4,S("Z6",{d:200,p:228,pr:PR("3'50","3'45")}),S("Z1",{d:200,p:375}))]},
  cd:{txt:["10' de trot lent"],segs:[S("Z1",{t:600})]},
  tips:["Les 1000 m doivent sembler contrôlés. S'ils sont durs, ce n'est pas grave : la fraîcheur arrive en fin de semaine.","Pas de séance « pour se rassurer » en plus."],
  tired:"2 × 1000 m + 4 × 200 m."},
 {id:"w4b",date:"2026-11-12",type:"ef",race:true,title:"Footing d'affûtage",short:"35' légers avec 3 rappels d'allure",
  goal:"Fraîcheur : entretenir le tonus musculaire et les repères d'allure sans aucune fatigue.",
  why:"Trois minutes cumulées à allure course suffisent à garder les sensations. Tout le reste sert à faire circuler le sang.",
  wu:{txt:["10' de trot à 6'00/km"],segs:[S("Z1",{t:600})]},
  main:{txt:["15' en EF à 5'40/km","3 × 1' à allure de course, récupération 1' en EF"],segs:[S("Z2",{t:900}),...rep(3,S("Z4",{t:60}),S("Z2",{t:60}),true)]},
  cd:{txt:["5' de trot lent"],segs:[S("Z1",{t:300})]},
  tips:["Prépare ton matériel ce soir-là : dossard, chaussures, gel éventuel."],
  tired:"20' très faciles."},
 {id:"w4o",date:"2026-11-14",type:"recup",opt:true,title:"Déblocage (optionnel)",short:"15' très légers la veille",
  goal:"Réveiller les jambes la veille, si tu en ressens le besoin. Facultatif : ne compte pas dans les 12 séances.",
  why:"Certains coureurs se sentent « rouillés » après un jour de repos. Si ce n'est pas ton cas, repos complet.",
  wu:{txt:["5' de marche puis trot"],segs:[S("W",{t:120}),S("Z1",{t:180})]},
  main:{txt:["10' en EF très facile","3 accélérations de 15\", récupération en marchant"],segs:[S("Z2",{t:600}),...rep(3,S("Z6",{t:15,p:240}),S("W",{t:45}),true)]},
  cd:{txt:["Quelques minutes de marche"],segs:[S("W",{t:120})]},
  tips:["Repas du soir riche en glucides et connu : pâtes, riz, pas de nouveauté."],
  tired:"Repos complet."},
 {id:"w4c",date:"2026-11-15",type:"race",race:true,title:"10 km HOKA Paris Centre",short:"Départ 9h30 · rue de Rivoli",
  goal:"Jour J. Exécuter le plan d'allure : patience jusqu'au 8e kilomètre, puis tout donner.",
  why:"Sur 10 km, partir trop vite coûte cher : chaque seconde gagnée au premier kilomètre se repaie au double entre les kilomètres 7 et 9. La régularité est la stratégie la plus rapide.",
  wu:{txt:["Petit-déjeuner vers 6h30 (3 h avant)","Échauffement de 15' à partir de 8h55 : 10' de trot, 3' de gammes, 3 accélérations progressives jusqu'à l'allure de course","Entrée dans le sas vers 9h20"],segs:[S("Z1",{t:600}),S("W",{t:180}),...rep(3,S("Z4",{d:100,pr:null}),S("W",{t:40}),true)]},
  main:{txt:["Km 1 : 2 s plus lent que l'allure prévue, malgré la foule","Km 2 à 5 : allure prévue, passage aux 5 km en ≈ 21'28 pour 43'","Km 6 à 8 : la zone mentale, reste sur l'allure, relâche les épaules","Km 9 : relance de 1 à 2 s","Km 10 : tout ce qui reste, accélération finale sur l'avenue de l'Opéra"],segs:[S("Z4",{d:10000})]},
  cd:{txt:["10' de marche et de trot très lent","Hydratation, puis un vrai repas"],segs:[S("W",{t:600})]},
  tips:["Tours manuels à chaque panneau kilométrique : le GPS est imprécis entre les immeubles.","Place-toi dans le sas correspondant à 43 – 45' pour ne pas zigzaguer.","Chaussures déjà testées sur la séance 3 × 2 km : rien de nouveau ce jour-là.","Un gel 15' avant le départ est possible si tu en as l'habitude, inutile pendant la course."],
  tired:"Si la forme du jour n'y est pas (sommeil, chaleur, maladie), pars sur 4'22 et accélère à partir du 6e km si les sensations sont bonnes."}
 ]}
];
/* Prépare les séances d'un cycle : semaine, cycle, segments, durée, distance, séance dure ou non. */
const isQ=z=>Z[z].lvl>=3.4;
/* ligne droite / accélération : courte, sans allure imposée (le GPS n'est pas fiable sur si peu) */
const isStride=x=>(x.z==="Z6"||x.z==="VM"||x.z==="VP")&&x.pr===undefined&&((x.d!=null&&x.d<=200)||(x.t!=null&&x.t<=30));
function calcSess(s){
  s.segs=[...s.wu.segs,...s.main.segs,...s.cd.segs];let t=0,d=0;s.segs.forEach(x=>{const r=st(x);t+=r.t;d+=r.d;});s.t=t;s.d=d/1000;
  s.hard=s.main.segs.some(x=>isQ(x.z)&&!isStride(x));
  return s;
}
function finalize(plan,cy){
  return plan.flatMap(w=>w.sessions.map(s=>{
    Object.assign(s,{wk:w.n,cy});
    return calcSess(s);
  }));
}
/* date effective d'une séance (déplacée ou non) */
const sdate=s=>(state.moves&&state.moves[s.id])||s.date;
