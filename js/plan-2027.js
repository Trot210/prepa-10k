/* ---------- CYCLE 3 : COUPURE & REPRISE (1er janv. → 7 mars 2027) ---------- */
/* Construit sur tes sorties réelles d'oct.–déc. 2026 (montre Forerunner 55, 72 activités) :
   - en EF, entre 6'00 et 6'45/km, ta FC se stabilise à 141 – 149 bpm quelle que soit l'allure
     (corrélation faible) : ralentir à 7'00 ne la fait baisser que de 3 bpm. L'ancien plafond de 138
     te faisait donc courir artificiellement lentement → l'EF se prescrit désormais à l'allure
     (6'05 – 6'35/km), avec une FC repère de 148 (≈ 78 % de ta FC max de 190–191, sous le 1er seuil).
   - cadence : ≈ 169 pas/min en EF, 173 – 177 en seuil et à allure 10 km, 175 – 180 en fractionné.
     Objectif : 172 – 174 en EF d'ici mars, sans forcer 180 en footing.
   - VMA mesurée le 3 déc. : 1539 m en 6' → 15,4 km/h, probablement un peu sous-estimée (1er km en 3'51, puis 4'00/km ;
     800 m de pyramide à 3'44 – 3'52/km le 22 déc.). Le test 5 km, reporté au 3 janv., la recale s'il est saisi.
   - Les deux semaines de retour décalent l'EF (6'15 – 6'45 puis 6'10 – 6'40) : à allure égale, la FC est plus haute après une coupure.
   Le voyage du 9 au 26 janvier (18 jours, 19 sans courir) coûte 3 à 5 % de VMA : les allures de qualité
   de la reprise partent de 97 % de la VMA de référence, puis reviennent à 100 % fin février. */

Object.assign(Z,{
  RP:{n:"Récupération",c:"#94a3b8",lvl:1.2,p:415,hrc:135,r:"6'40 – 7'10",fc:"repère ≤ 135 bpm",gz:"Zone 1 – zone 2",rpe:"2",feel:"Très facile, respiration nasale possible",use:"Début d'échauffement, trot, retour au calme"},
  EP:{n:"Endurance fondamentale",c:"#22c55e",lvl:2,p:380,hrc:148,r:"6'05 – 6'35",fc:"repère ≤ 148 bpm",gz:"Zone 2 – bas de zone 3",rpe:"3",feel:"Conversation complète, sans effort",use:"Base aérobie, échauffements, ~75 % du temps total"},
  AP:{n:"Endurance active",c:"#14b8a6",lvl:2.7,p:325,r:"5'15 – 5'35",fc:"≈ 150 – 162 bpm",gz:"Zone 3",rpe:"5",feel:"Soutenu mais facile à contrôler, phrases possibles",use:"Blocs au milieu ou en fin de sortie longue"},
  SP:{n:"Seuil",c:"#f59e0b",lvl:3.4,p:268,r:"",fc:"≈ 168 – 178 bpm",gz:"Haut de zone 4",rpe:"7",feel:"« Confortablement dur », phrases courtes",use:"Blocs de 6 à 12 min"},
  KP:{n:"Allure 10 km",c:"#a855f7",lvl:4.2,p:254,r:"",fc:"> 176 bpm",gz:"Zone 5",rpe:"8",feel:"Dur mais régulier, quelques mots seulement",use:"1000 m, blocs de 4 à 6 min"},
  FP:{n:"Allure 5 km / VMA longue",c:"#f97316",lvl:5,p:244,r:"",fc:"zone 5",gz:"Zone 5",rpe:"8 – 9",feel:"Très dur, plus de parole possible",use:"1' à 1200 m, test 5 km"},
  VP:{n:"Vitesse / VMA courte",c:"#ef4444",lvl:6,p:232,r:"",fc:"non pertinent",gz:"—",rpe:"9",feel:"Rapide mais relâché, pas un sprint",use:"30-30, 200 à 400 m, lignes droites"},
  TQ:{n:"Technique",c:"#8b5cf6",lvl:.7,p:600,free:true,r:"sans allure",fc:"—",gz:"—",rpe:"2",feel:"Appuis rapides, posture haute, relâché",use:"Éducatifs, technique de pied"}
});
/* % de VMA de chaque allure de qualité */
const P27={SP:[86,88],KP:[91,92.5],FP:[95,97],VP:[100,105]};   // allure 10 km = ton niveau réel (42'34 ≈ 91,6 % de VMA), pas plus vite
function zones27(v){Object.entries(P27).forEach(([k,[lo,hi]])=>{Z[k].r=fm(vp(v,hi))+" – "+fm(vp(v,lo));Z[k].p=Math.round((vp(v,lo)+vp(v,hi))/2);});}

/* briques */
const E7=t=>S("EP",{t}),TR7=t=>S("RP",{t,hr:null,pr:null}),R7=TR7;   // trot et récupération : sans cible sur la montre
const W7=t=>S("W",{t});
const Q7=(z,v,o)=>VS(z,v,P27[z][0],P27[z][1],o);             // segment de qualité calé sur la VMA v
const QT=(z,v)=>fm(vp(v,P27[z][1]))+" – "+fm(vp(v,P27[z][0]));  // texte de la plage
const EDU=m=>S("TQ",{t:m*60,nm:"Educatifs"});
const PIED=m=>S("TQ",{t:m*60,nm:"Pied"});
const LD7=(n,d)=>rep(n,S("VP",{d,p:d>=100?240:228,nm:"Ligne droite"}),W7(45),true);   // lignes droites, retour en marchant
const CAD=n=>rep(n,S("EP",{t:60,nm:"Cadence +5%"}),S("EP",{t:60,nm:"Cadence nat."}));
const EDU_TXT="Éducatifs, 2 × 20 m de chaque, retour en marchant : montées de genoux, talons-fesses, skipping (petits appuis rapides), foulées bondissantes, pas chassés";
const PIED_TXT="Technique de pied : 3 × 20'' de petits sautillements pieds joints sur l'avant du pied (chevilles toniques), puis 3 × 20 m de foulée « sous le bassin », pied qui se pose à plat sous le corps";
const CAD_TXT=n=>`${n} × (1' à cadence +5 % par rapport à ta cadence naturelle, soit ≈ 176 – 178 pas/min, puis 1' à cadence naturelle), à allure EF : raccourcis la foulée, ne l'accélère pas`;
const LD_TXT=(n,d,prog)=>`${n} lignes droites de ${d} m ${prog?"progressives (de l'allure EF jusqu'à l'allure 5 km sur les 20 derniers mètres)":"relâchées"}, retour en marchant`;
const EF_TIP7="Consigne principale : l'allure (6'05 – 6'35/km). La FC sert de contrôle : jusqu'à 148 bpm, tout va bien. Au-dessus de 150 pendant plus de 3 – 4 min sur le plat, cale-toi sur 6'35, sans descendre plus bas ni marcher. Un pic en côte ou au feu rouge ne compte pas.";
const COND_TIP="Chaleur, vent, côtes ou mauvaise nuit : la FC monte de 5 à 10 bpm à allure égale. Garde le bas de la plage (6'35) et accepte la FC un peu plus haute, jusqu'à 152 bpm.";
const CAD_TIP="Cadence : la Forerunner 55 a un métronome (Paramètres de l'activité Course → Métronome). Règle-le sur 176 pour les blocs cadence, puis coupe-le.";
const WU7=(v,m)=>({txt:[(m||15)+"' en EF (6'05 – 6'35/km), en démarrant en trot",EDU_TXT+" (6')","3 lignes droites de 80 m, retour en marchant"],segs:[R7(300),E7(((m||15)-5)*60),EDU(6),...LD7(3,80)]});
const CD7=m=>({txt:[m+"' de trot lent (6'40 – 7'10/km)"],segs:[TR7(m*60)]});

const RX=.97; // facteur de reprise après le voyage
/* EF des deux semaines de retour : après 19 jours sans courir, la même allure coûte 5 à 8 bpm de plus.
   On décale donc la plage de 10 s/km la 1re semaine, 5 s/km la 2e, avec un repère de FC à 150. */
const ER5=t=>S("EP",{t,p:390,pr:PR("6'45","6'15"),hrc:150}),ER6=t=>S("EP",{t,p:385,pr:PR("6'40","6'10"),hrc:150});
const EDU_L_TXT="Éducatifs légers, 2 × 20 m de chaque, retour en marchant : montées de genoux, talons-fesses, skipping. Pas de foulées bondissantes ni de sauts avant la 3e semaine";
const EF_TIP_R=(a,b)=>`Consigne : ${a} – ${b}/km. Après 19 jours sans courir, ta FC sera 5 à 8 bpm plus haute qu'avant à allure égale : c'est normal, elle redescend en 2 à 3 semaines. Repère : 150 bpm. Au-dessus pendant plus de 3 – 4 min sur le plat, cale-toi sur ${b}, sans marcher.`;
const HIIT_R="HIIT : pendant ces deux semaines, 2 séances au maximum et sans sauts (burpees, squats sautés, fentes sautées) : tendons et mollets encaissent déjà la reprise de la course.";
const PLAN_27=[
{n:1,mon:"2026-12-28",phase:"Test 5 km de début d'année",short:"Sortie longue EF, puis test 5 km",
 goal:"Sortie longue avancée au vendredi 1er janvier, test 5 km reporté au dimanche 3. Samedi : repos complet, sans HIIT. Le test mesure ton niveau avant le voyage et recale toutes les allures du cycle.",
 sessions:[
 {id:"r1a",date:"2027-01-01",type:"long",title:"Sortie longue EF + lignes droites",short:"60' à 6'05 – 6'35/km + 4 lignes droites",
  goal:"Volume aérobie sans intensité, deux jours avant le test.",
  why:"Avancée au vendredi, elle passe avant le test : elle doit donc rester vraiment facile pour ne pas l'entamer. C'est aussi ta première sortie avec la nouvelle consigne : l'allure d'abord, la FC pour contrôler. Tes sorties de novembre et décembre montrent qu'à 6'05 – 6'35 ta FC se stabilise autour de 141 – 148 bpm : c'est bien de l'endurance fondamentale.",
  wu:{txt:["5' de trot (6'40 – 7'10/km)"],segs:[R7(300)]},
  main:{txt:["55' en EF : 6'05 – 6'35/km, FC repère ≤ 148 bpm",LD_TXT(4,80)],segs:[E7(3300),...LD7(4,80)]},
  cd:CD7(5),
  tips:[EF_TIP7,COND_TIP],
  tired:"45' en EF, sans les lignes droites."},
 {id:"h7b",date:"2027-01-03",type:"test",cp:1,test5:true,title:"Test 5 km de début d'année",short:"Mesurer ton niveau avant le voyage · point de contrôle 1",
  goal:"Mesurer ton niveau au sortir des fêtes et recaler toutes les allures de 2027.",
  why:"Ton test VMA du 3 décembre est sans doute un peu sous-estimé : départ trop rapide, 1er km en 3'51 puis 4'00/km. Un 5 km régulier donne une mesure plus fiable, qui recale le seuil de jeudi puis toutes les allures après le voyage. Il sert aussi de point de départ : comparé au test du 7 mars, il dira précisément où en est ta reprise. Terrain plat obligatoire : piste (12,5 tours) ou boucle plate mesurée.",
  wu:{txt:["15' en EF : 6'05 – 6'35/km","5' de gammes","4 accélérations de 100 m, dont les 2 dernières à allure 5 km"],segs:[E7(900),EDU(5),...rep(4,S("VP",{d:100,p:235,nm:"Acceleration"}),W7(45),true)]},
  main:{txt:["5 km à fond mais réguliers","Km 1 à 3 : 4'04 – 4'08/km, sans t'emballer","Km 4 et 5 : accélère si tu as de la réserve"],segs:[S("FP",{d:3000,p:246,pr:PR("4'08","4'04")}),S("FP",{d:2000,p:243,pr:null})]},
  cd:CD7(15),
  tips:["Samedi : repos complet, pas de HIIT.","Le premier kilomètre décide du chrono : en décembre, tes départs étaient trop rapides. Plus de 4'02 au 1er km, c'est bien ; moins de 3'58, tu le paieras au 4e.","Conditions de course : chaussures de compétition, petit-déjeuner habituel.","Entre ton chrono dans « Mon ressenti » (champ durée) : le tableau de bord affiche le verdict et recale les allures."],
  cpTxt:"Lecture du chrono par rapport à ton 42'34 (≈ 20'25 sur 5 km) : 20'15 ou moins, progression ; 20'16 à 20'45, niveau maintenu ; au-delà, légère baisse due à la fatigue de fin décembre, sans conséquence : les allures se recalent sur ton niveau du jour.",
  tired:"Jambes lourdes, nuit courte, ou FC au-dessus de 152 à 6'20/km pendant l'échauffement : ne fais pas le test. Cours 40' en EF avec 4 lignes droites, et ne le reporte pas plus tard : le test du 7 mars suffira."}
 ]},
{n:2,mon:"2027-01-04",phase:"Avant le voyage",short:"Récupération du test, puis seuil",
 goal:"Le test de dimanche compte comme une séance dure : une seule autre cette semaine. Mardi absorbe le test, jeudi entretient le seuil, puis le voyage sert de récupération. HIIT : léger lundi et mercredi, sans sauts la veille du seuil.",
 sessions:[
 {id:"r2a",date:"2027-01-05",type:"ef",title:"EF + éducatifs + lignes droites",short:"45' en EF + éducatifs + 6 lignes droites",
  goal:"Absorber le test, sans intensité.",
  why:"48 h après un 5 km à fond, les muscles ne sont pas encore réparés : une séance dure maintenant n'apporterait rien et augmenterait le risque de blessure. Un footing en EF accélère la récupération. Les éducatifs et les lignes droites, en fin de sortie, gardent la foulée vive sans fatigue.",
  wu:{txt:["10' de trot qui devient EF"],segs:[R7(600)]},
  main:{txt:["35' en EF : 6'05 – 6'35/km",EDU_TXT+" (6')",LD_TXT(6,80)],segs:[E7(2100),EDU(6),...LD7(6,80)]},
  cd:CD7(5),
  tips:[EF_TIP7,"Courbatures du test : c'est normal. Si elles gênent la foulée, supprime les lignes droites."],
  tired:"35' en EF, sans éducatifs ni lignes droites."},
 {id:"r2b",date:"2027-01-07",type:"seuil",title:"Seuil 3 × 8'",short:"3 × 8' au seuil, récupération 2' de trot",
  goal:"Entretenir le seuil avant 18 jours sans courir.",
  why:"Quatre jours après le test, une séance soutenue est de nouveau possible. Le seuil complète le test, qui a sollicité la VMA, et se récupère vite : tu pars samedi sans jambes lourdes. Les 10 × 400 m prévus au départ feraient doublon avec le test et laisseraient plus de courbatures avant le trajet.",
  vma:v=>({txt:["3 × 8' à "+QT("SP",v)+"/km, récupération 2' de trot"],segs:rep(3,Q7("SP",v,{t:480}),TR7(120))}),
  wu:WU7(),cd:CD7(10),
  tips:["Régularité : les trois blocs à la même allure. Si le troisième est plus lent de plus de 5 s/km, le départ était trop rapide.","Cadence : laisse-la monter naturellement vers 174 – 176 à cette allure, sans la forcer.","Bon voyage : pas de course jusqu'au 26 janvier, et rien à rattraper."],
  tired:"2 × 8' au lieu de 3."}
 ]},
{n:3,mon:"2027-01-11",phase:"Voyage",short:"Pas de course",pause:true,
 goal:"Profite du voyage : aucune course prévue, rien à rattraper. La coupure fait partie du plan.",
 sessions:[]},
{n:4,mon:"2027-01-18",phase:"Voyage",short:"Pas de course",pause:true,
 goal:"Toujours en voyage : aucune course prévue. La reprise du mercredi 27 janvier est construite pour une coupure complète.",
 sessions:[]},
{n:5,mon:"2027-01-25",phase:"Reprise en douceur",short:"3 footings courts, aucune intensité",
 goal:"Retour du 26 janvier : réhabituer tendons, mollets et articulations aux impacts. Environ 55 % de ton volume d'avant le voyage, en trois petites sorties plutôt qu'une longue, aucune intensité, aucun rattrapage. EF décalée de 10 s/km : 6'15 – 6'45.",
 sessions:[
 {id:"r5a",date:"2027-01-27",type:"recup",title:"Reprise 1 : footing court",short:"25' faciles, au calme",
  goal:"Premier contact après 19 jours sans courir.",
  why:"Le cœur et le souffle reviennent vite ; les tendons et les mollets, plus lentement. Une première sortie courte et lente évite la tendinite de reprise, la blessure typique après une coupure. Mercredi, et pas mardi : au lendemain du retour, on laisse une journée pour récupérer du trajet.",
  wu:{txt:["5' de marche active"],segs:[W7(300)]},
  main:{txt:["25' en EF, dans le haut lent de la plage : 6'25 – 6'45/km","FC repère ≤ 150 bpm : elle sera plus haute que d'habitude, c'est normal"],segs:[S("EP",{t:1500,p:395,pr:PR("6'45","6'25"),hrc:150})]},
  cd:{txt:["5' de marche"],segs:[W7(300)]},
  tips:["Aucune ligne droite, aucune accélération.","Une raideur légère le lendemain est normale ; une douleur localisée (tendon d'Achille, tibia) ne l'est pas : 2 jours de repos.",HIIT_R],
  tired:"20' en alternant 4' de course et 1' de marche."},
 {id:"r5o",date:"2027-01-29",type:"ef",title:"Reprise 2 : footing + éducatifs légers",short:"30' faciles + éducatifs légers",
  goal:"Ajouter de la fréquence : trois petites sorties réhabituent mieux le corps qu'une seule longue.",
  why:"Deux jours après la première sortie, une deuxième aussi courte habitue les tendons à des impacts réguliers. Les éducatifs légers réveillent la coordination sans à-coups.",
  wu:{txt:["5' de trot"],segs:[R7(300)]},
  main:{txt:["25' en EF : 6'15 – 6'45/km",EDU_L_TXT+" (4')"],segs:[ER5(1500),EDU(4)]},
  cd:{txt:["3' de marche"],segs:[W7(180)]},
  tips:[EF_TIP_R("6'15","6'45"),"Douleur localisée depuis mercredi : saute cette sortie et refais 25' dimanche."],
  tired:"20' en EF, sans les éducatifs."},
 {id:"r5b",date:"2027-01-31",type:"ef",title:"Reprise 3 : EF + éducatifs légers",short:"40' en EF + éducatifs légers + 4 lignes droites",
  goal:"Retrouver la foulée et la coordination, toujours sans intensité.",
  why:"Les éducatifs et les lignes droites relâchées réveillent la coordination et la raideur musculaire utile, sans fatigue cardiaque. C'est le pont vers les séances de la semaine prochaine.",
  wu:{txt:["5' de trot"],segs:[R7(300)]},
  main:{txt:["35' en EF : 6'15 – 6'45/km",EDU_L_TXT+" (6')",LD_TXT(4,80)],segs:[ER5(2100),EDU(6),...LD7(4,80)]},
  cd:CD7(5),
  tips:[EF_TIP_R("6'15","6'45"),"Lignes droites : la vitesse vient du relâchement, pas de la force. Arrête-toi à 90 % de ta vitesse."],
  tired:"30' en EF, sans les lignes droites."}
 ]},
{n:6,mon:"2027-02-01",phase:"Reconstruction aérobie",short:"EF, technique et cadence",
 goal:"Retrouver le rythme mardi / jeudi / dimanche avec de l'EF et de la technique, à environ 80 % de ton volume d'avant. Toujours aucune séance dure : c'est le volume facile qui reconstruit la base. EF décalée de 5 s/km : 6'10 – 6'40.",
 sessions:[
 {id:"r6a",date:"2027-02-02",type:"ef",title:"EF + éducatifs + lignes droites",short:"35' en EF, éducatifs légers, 6 lignes droites",
  goal:"Volume aérobie et qualité de foulée.",
  why:"Placés en fin de footing, quand les muscles sont chauds, les éducatifs apprennent à poser le pied sous le bassin et à rebondir. Les lignes droites transforment ce geste en foulée de course. Les foulées bondissantes reviennent la semaine prochaine.",
  wu:{txt:["10' de trot qui devient EF"],segs:[R7(600)]},
  main:{txt:["25' en EF : 6'10 – 6'40/km",EDU_L_TXT+" (8')",LD_TXT(6,80)],segs:[ER6(1500),EDU(8),...LD7(6,80)]},
  cd:CD7(5),
  tips:[EF_TIP_R("6'10","6'40"),"Éducatifs : la qualité avant la vitesse. Buste droit, regard loin, appuis brefs et silencieux.",HIIT_R],
  tired:"30' en EF, éducatifs sans les lignes droites."},
 {id:"r6b",date:"2027-02-04",type:"ef",title:"EF + cadence",short:"40' en EF dont 6 blocs de cadence",
  goal:"Apprendre une cadence un peu plus élevée à allure facile.",
  why:"Ta cadence en EF est d'environ 169 pas/min. La monter progressivement vers 172 – 174 raccourcit la foulée, rapproche l'appui du centre de gravité et réduit le freinage à chaque pas. Les blocs à +5 % font sentir ce geste ; le reste du temps, cours naturellement : la cadence suivra d'elle-même.",
  wu:{txt:["10' de trot qui devient EF"],segs:[R7(600)]},
  main:{txt:["15' en EF : 6'10 – 6'40/km",CAD_TXT(6),"5' en EF, cadence naturelle"],segs:[ER6(900),...rep(6,S("EP",{t:60,nm:"Cadence +5%",pr:PR("6'40","6'10"),hrc:150}),S("EP",{t:60,nm:"Cadence nat.",pr:PR("6'40","6'10"),hrc:150})),ER6(300)]},
  cd:CD7(5),
  tips:[CAD_TIP,"L'allure ne change pas pendant les blocs : c'est la foulée qui raccourcit. Si tu accélères, c'est que la foulée n'a pas raccourci."],
  tired:"35' en EF, 4 blocs de cadence."},
 {id:"r6c",date:"2027-02-07",type:"long",title:"Sortie longue 60' en EF",short:"50' à 6'10 – 6'40/km, encadrés de trot",
  goal:"Rallonger progressivement, base de tout le reste.",
  why:"Avant le voyage, tes sorties longues duraient 70 à 80'. Deux semaines après le retour, 1 h suffit à stimuler l'endurance sans fatiguer les tendons qui se réhabituent.",
  wu:{txt:["5' de trot"],segs:[R7(300)]},
  main:{txt:["50' en EF : 6'10 – 6'40/km, FC repère ≤ 150 bpm"],segs:[ER6(3000)]},
  cd:CD7(5),
  tips:[EF_TIP_R("6'10","6'40"),COND_TIP],
  tired:"40' en EF."}
 ]},
{n:7,mon:"2027-02-08",phase:"Retour du seuil",short:"Première qualité depuis le voyage",
 goal:"Réintroduire une seule séance de qualité, au seuil, à 97 % de tes allures d'avant le voyage. Le seuil revient en premier : c'est l'intensité la moins traumatisante.",
 sessions:[
 {id:"r7a",date:"2027-02-09",type:"seuil",title:"Retour du seuil : 3 × 6'",short:"3 × 6' au seuil, récupération 2'",
  goal:"Relancer le seuil lactique en douceur.",
  why:"Deux semaines après la reprise, le cœur est prêt à retravailler. Le seuil d'abord, le fractionné rapide la semaine suivante : les tendons encaissent mieux un effort soutenu et régulier qu'une suite d'accélérations. Les allures sont à 97 % de celles d'avant le voyage.",
  vma:v=>({txt:["3 × 6' à "+QT("SP",v*RX)+"/km, récupération 2' de trot"],segs:rep(3,Q7("SP",v*RX,{t:360}),TR7(120))}),
  wu:WU7(),cd:CD7(10),
  tips:["Si le premier bloc te semble trop facile, garde l'allure : c'est le but.","Une douleur de tendon pendant l'échauffement : remplace la séance par 40' d'EF."],
  tired:"2 × 6'."},
 {id:"r7b",date:"2027-02-11",type:"ef",title:"EF + technique de pied",short:"40' en EF, pied, 6 lignes droites progressives",
  goal:"Économie de course : appuis plus courts et plus réactifs.",
  why:"Un pied tonique qui rebondit renvoie une partie de l'énergie du pas précédent : c'est ce qui fait courir plus vite à effort égal. Les sautillements chevilles toniques et les lignes droites progressives entraînent précisément cette raideur utile.",
  wu:{txt:["10' de trot qui devient EF"],segs:[R7(600)]},
  main:{txt:["30' en EF : 6'05 – 6'35/km",PIED_TXT+" (4')",LD_TXT(6,100,true)],segs:[E7(1800),PIED(4),...LD7(6,100)]},
  cd:CD7(5),
  tips:[EF_TIP7,"Sautillements : silencieux, talons qui ne touchent presque pas le sol, genoux à peine fléchis."],
  tired:"35' en EF, sans les lignes droites."},
 {id:"r7c",date:"2027-02-14",type:"long",title:"Sortie longue 70' avec endurance active",short:"EF avec 2 × 8' en endurance active",
  goal:"Endurance et capacité à tenir une allure soutenue en fin de sortie.",
  why:"Deux blocs à 5'15 – 5'35/km, sous le seuil, habituent le corps à courir plus vite sans s'asphyxier. C'est aussi le meilleur entraînement pour le semi-marathon.",
  wu:{txt:["5' de trot"],segs:[R7(300)]},
  main:{txt:["30' en EF : 6'05 – 6'35/km","2 × (8' en endurance active à 5'15 – 5'35/km, puis 4' en EF)","10' en EF"],segs:[E7(1800),...rep(2,S("AP",{t:480,pr:PR("5'35","5'15")}),E7(240)),E7(600)]},
  cd:CD7(5),
  tips:["Endurance active : FC ≈ 150 – 162 bpm. Au-delà de 165, tu es au seuil : ralentis.",COND_TIP],
  tired:"60' en EF, sans les blocs."}
 ]},
{n:8,mon:"2027-02-15",phase:"Retour de la vitesse",short:"30-30, cadence, sortie longue",
 goal:"Réintroduire la vitesse (VMA courte), toujours à 97 %. Seulement deux séances soutenues sur trois jours d'entraînement.",
 sessions:[
 {id:"r8a",date:"2027-02-16",type:"frac",title:"VMA courte 2 × 8 × 30-30",short:"2 séries de 8 × (30'' vite / 30'' trot)",
  goal:"Relancer la VMA et la cadence élevée.",
  why:"Le 30-30 est le fractionné le plus doux pour revenir à la vitesse : les répétitions sont trop courtes pour fatiguer, mais le cœur monte haut en fin de série. La cadence y monte naturellement vers 178 – 182.",
  vma:v=>({txt:["2 séries de 8 × (30'' à "+QT("VP",v*RX)+"/km, soit ≈ "+Math.round(v*RX*1.025/3.6*30)+" m, puis 30'' de trot), 3' de trot entre les séries"],segs:[...rep(8,Q7("VP",v*RX,{t:30}),TR7(30)),TR7(150),...rep(8,Q7("VP",v*RX,{t:30}),TR7(30))]}),
  wu:WU7(),cd:CD7(10),
  tips:["Les 30'' rapides : relâché, pas un sprint. Les 30'' de trot : vraiment lents.","Cadence : ne la force pas, observe-la après la séance."],
  tired:"Une seule série de 8."},
 {id:"r8b",date:"2027-02-18",type:"ef",title:"EF + éducatifs + cadence",short:"45' en EF, éducatifs et blocs de cadence",
  goal:"Consolider la technique et ancrer la nouvelle cadence.",
  why:"Deuxième dose de cadence en trois semaines : le geste devient automatique. Les éducatifs juste avant préparent les appuis.",
  wu:{txt:["10' de trot qui devient EF"],segs:[R7(600)]},
  main:{txt:["20' en EF : 6'05 – 6'35/km",EDU_TXT+" (6')",CAD_TXT(6)],segs:[E7(1200),EDU(6),...CAD(6)]},
  cd:CD7(5),
  tips:[CAD_TIP,"Bilan après la séance : regarde ta cadence moyenne dans l'analyse de la sortie. Vers 171 – 172 en EF, c'est déjà un progrès."],
  tired:"35' en EF, 4 blocs de cadence."},
 {id:"r8c",date:"2027-02-21",type:"long",title:"Sortie longue 75' en EF",short:"60' à 6'05 – 6'35/km + 4 lignes droites",
  goal:"Retrouver la durée des sorties longues d'avant le voyage.",
  why:"75' au total : la sortie longue retrouve son niveau de décembre. Les lignes droites finales rappellent la foulée rapide sur des jambes fatiguées.",
  wu:{txt:["5' de trot"],segs:[R7(300)]},
  main:{txt:["60' en EF : 6'05 – 6'35/km",LD_TXT(4,80)],segs:[E7(3600),...LD7(4,80)]},
  cd:CD7(5),
  tips:[EF_TIP7,"Dérive cardiaque : après 50', la FC monte de quelques bpm à allure égale. Jusqu'à 152 bpm, c'est normal."],
  tired:"60' en EF, sans les lignes droites."}
 ]},
{n:9,mon:"2027-02-22",phase:"Construction",short:"VMA longue + sortie progressive",
 goal:"Retour à 100 % de tes allures : VMA longue mardi, sortie longue progressive dimanche. C'est la semaine la plus chargée du cycle, et la dernière avant l'allègement.",
 sessions:[
 {id:"r9a",date:"2027-02-23",type:"frac",title:"VMA longue 6 × 800 m",short:"6 × 800 m à 97 – 100 % de VMA, récupération 2' de trot",
  goal:"Redévelopper la VMA, la qualité qui pèse le plus sur le 5 km et le 10 km.",
  why:"Le seuil est revenu en S7 et la sortie longue de dimanche passe 25' juste sous le seuil : cette semaine, la qualité du mardi sert la VMA. Le 800 m est la distance la plus efficace pour la développer sans traumatisme. En décembre, tu as couru tes 800 m de pyramide en 3'44 – 3'52/km : la plage du plan est volontairement un peu plus prudente, quatre semaines après la reprise.",
  vma:v=>({txt:["6 × 800 m à "+fm(vp(v,100))+" – "+fm(vp(v,97))+"/km, soit "+ft(vp(v,100)*.8)+" – "+ft(vp(v,97)*.8)+" par 800 m, récupération 2' de trot"],segs:rep(6,VS("FP",v,97,100,{d:800,nm:"VMA longue"}),TR7(120))}),
  wu:WU7(),cd:CD7(10),
  tips:["Les 6 répétitions à la même allure : si la dernière est la plus rapide, la plage était bien choisie.","Si tu dépasses la plage de plus de 5 s/km sur les deux premières, ralentis : le but est de finir les 6."],
  tired:"4 × 800 m."},
 {id:"r9b",date:"2027-02-25",type:"ef",title:"EF + lignes droites progressives",short:"40' en EF + 6 × 100 m progressifs",
  goal:"Récupération active entre deux séances soutenues, et vitesse de foulée.",
  why:"Facile au milieu de la semaine la plus chargée. Les lignes droites progressives entretiennent la vitesse sans fatigue.",
  wu:{txt:["10' de trot qui devient EF"],segs:[R7(600)]},
  main:{txt:["30' en EF : 6'05 – 6'35/km",LD_TXT(6,100,true)],segs:[E7(1800),...LD7(6,100)]},
  cd:CD7(5),
  tips:[EF_TIP7],
  tired:"35' en EF, sans les lignes droites."},
 {id:"r9c",date:"2027-02-28",type:"long",title:"Sortie longue progressive 75'",short:"EF, puis endurance active, puis allure semi",
  goal:"Spécifique semi-marathon et 10 km : finir vite sur des jambes fatiguées.",
  why:"La progression EF → endurance active → allure semi apprend à accélérer en fin de course, quand l'économie de course compte le plus. C'est la séance clé du cycle pour un futur semi.",
  wu:{txt:["5' de trot"],segs:[R7(300)]},
  main:{txt:["40' en EF : 6'05 – 6'35/km","15' en endurance active : 5'15 – 5'35/km","10' à allure semi : 4'35 – 4'45/km (vise 1h37 – 1h38 sur semi)"],segs:[E7(2400),S("AP",{t:900,pr:PR("5'35","5'15")}),S("AP",{t:600,p:280,pr:PR("4'45","4'35"),nm:"Allure semi"})]},
  cd:CD7(5),
  tips:["Chaque accélération doit rester contrôlée : la fin doit être la partie la plus rapide, pas la plus pénible.","Allure semi : FC ≈ 165 – 172 bpm."],
  tired:"60' en EF puis 10' en endurance active."}
 ]},
{n:10,mon:"2027-03-01",phase:"Allègement et test",short:"Allure 10 km, activation, test 5 km",
 goal:"Volume en baisse et séances plus courtes pour arriver frais au test du 7 mars, qui mesure ton niveau après la reprise et recale les allures du cycle suivant.",
 sessions:[
 {id:"r10a",date:"2027-03-02",type:"spec",title:"5 × 1000 m allure 10 km",short:"5 × 1000 m, récupération 1'30 de trot",
  goal:"Rappeler l'allure 10 km avant le test.",
  why:"Cinq jours avant le test, une séance d'allure spécifique sans aller dans le rouge : l'allure 10 km est assez rapide pour garder la vitesse, assez lente pour ne pas laisser de fatigue dimanche.",
  vma:v=>({txt:["5 × 1000 m à "+QT("KP",v)+"/km, récupération 1'30 de trot"],segs:rep(5,Q7("KP",v,{d:1000}),TR7(90))}),
  wu:WU7(),cd:CD7(10),
  tips:["Tours manuels à chaque 1000 m si tu es sur piste.","Régularité avant tout : 5 kilomètres à 2 s d'écart maximum."],
  tired:"3 × 1000 m."},
 {id:"r10b",date:"2027-03-04",type:"ef",title:"Activation",short:"30' en EF + 4 × 1' à allure 5 km",
  goal:"Garder le tonus avant le test, sans fatigue.",
  why:"Quatre minutes cumulées à allure 5 km suffisent à rappeler les sensations trois jours avant le test.",
  vma:v=>({txt:["25' en EF : 6'05 – 6'35/km","4 × 1' à "+QT("FP",v)+"/km, récupération 1' de trot"],segs:[E7(1500),...rep(4,Q7("FP",v,{t:60}),TR7(60))]}),
  wu:{txt:["5' de trot"],segs:[R7(300)]},cd:CD7(5),
  tips:["Aucune séance « pour se rassurer » en plus."],
  tired:"30' en EF, sans les accélérations."},
 {id:"r10c",date:"2027-03-07",type:"test",cp:2,test5:true,title:"Test 5 km de mars",short:"Mesurer ton niveau après la reprise · point de contrôle",
  goal:"Mesurer ton niveau cinq semaines après la reprise, et recaler toutes tes allures.",
  why:"Ton 42'34 équivaut à environ 20'25 sur 5 km. Après 19 jours de coupure et cinq semaines de reprise, retrouver ce niveau est déjà un succès ; le dépasser montre que la technique et l'EF à l'allure ont payé. Terrain plat obligatoire : piste (12,5 tours) ou boucle plate mesurée.",
  vma:v=>({txt:["5 km à fond mais réguliers","Km 1 à 3 : "+fm(vp(v,96))+" – "+fm(vp(v,95.5))+"/km, sans t'emballer","Km 4 et 5 : accélère si tu as de la réserve"],segs:[S("FP",{d:3000,p:Math.round(vp(v,95.7)),pr:[Math.round(vp(v,95)),Math.round(vp(v,96.5))]}),S("FP",{d:2000,p:Math.round(vp(v,96.5)),pr:null})]}),
  wu:{txt:["15' en EF : 6'05 – 6'35/km","5' de gammes","4 accélérations de 100 m, dont les 2 dernières à allure 5 km"],segs:[E7(900),EDU(5),...rep(4,S("VP",{d:100,p:235,nm:"Acceleration"}),W7(45),true)]},
  cd:CD7(15),
  tips:["Conditions de course : chaussures de compétition, petit-déjeuner habituel.","Entre ton chrono dans « Mon ressenti » (champ durée) : le tableau de bord affiche le verdict et recale les allures.","Une course de 5 km officielle près de chez toi peut remplacer le test."],
  cpTxt:"Lecture du chrono par rapport à ton 42'34 (≈ 20'25 sur 5 km) : 20'15 ou moins, progression nette ; 20'16 à 20'50, niveau retrouvé après la coupure, objectif rempli ; au-delà, la reprise demande encore 2 à 3 semaines, rien d'inquiétant.",
  tired:"Malade ou très fatigué : reporte le test au mardi 9 ou au jeudi 11 mars, et fais 30' d'EF à la place."}
 ]}
];
/* référence VMA du cycle : le test le plus récent (5 km du 3 janv. > demi-Cooper du 3 déc. > estimation) */
function vmaRef27(){
  const t5=typeof testH==="function"?testH():null;
  if(t5)return Math.round(18000/t5/0.955*10)/10;          // 5 km ≈ 95,5 % de VMA
  return vmaMeasured()||VMA_EST;
}
const C27={id:"r27",name:"Reprise 2027",full:"Coupure & reprise",from:"2027-01-01",to:"2027-03-07",showFrom:"2027-01-01",lastMove:"2027-03-07",plan:PLAN_27,
  zones:["RP","EP","AP","SP","KP","FP","VP","TQ"],breaks:[{from:"2027-01-09",to:"2027-01-26",label:"Voyage"}],testId:"r10c",ref:"42'34",days:"mardi / jeudi / dimanche",vmaFn:vmaRef27};
let VMA27=null;
function applyVMA27(){
  const v=vmaRef27();if(v===VMA27)return false;VMA27=v;zones27(v);
  C27.all.forEach(s=>{if(s.vma){s.main=s.vma(v);calcSess(s);}});
  return true;
}
zones27(VMA_EST);PLAN_27.forEach(w=>w.sessions.forEach(s=>{if(s.vma)s.main=s.vma(VMA_EST);}));
C27.all=finalize(PLAN_27,"r27");C27.main=C27.all.filter(s=>!s.opt);
CYCLES.unshift(C27);
ALL=CYCLES.flatMap(c=>c.all);
