/* ===== Rosy Paws: reglas del juego. Corre en la compu del anfitrión; los amigos reciben el estado ===== */
const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0], clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), dist=(a,b,c,d)=>Math.hypot(a-c,b-d), num=v=>typeof v==='number'&&isFinite(v);
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;

/* --- catálogo --- */
const SPEC={ cat:{n:'cat',N:'Cat',fee:40,l:1}, dog:{n:'dog',N:'Dog',fee:45,l:1}, bunny:{n:'bunny',N:'Bunny',fee:50,l:2}, guinea:{n:'guinea pig',N:'Guinea pig',fee:60,l:3}, alpaca:{n:'alpaca',N:'Alpaca',fee:90,l:5}, pony:{n:'pony',N:'Pony',fee:130,l:6,big:1},
  /* salvajes: comen otra cosa, piden un rincón propio en su jaula y rt dice qué se les acaba más rápido */
  fox:{n:'fox',N:'Fox',fee:95,l:2,wild:1,hab:'den',rt:{e:1.6}}, penguin:{n:'penguin',N:'Penguin',fee:130,l:2,wild:1,food:'fish',hab:'ice',rt:{w:1.9}}, deer:{n:'deer',N:'Deer',fee:160,l:3,wild:1,big:1,food:'leaf',hab:'tree',rt:{l:1.6}}, zebra:{n:'zebra',N:'Zebra',fee:230,l:4,wild:1,big:1,food:'leaf',hab:'tree',rt:{e:2}},
  panda:{n:'panda',N:'Panda',fee:310,l:4,wild:1,big:1,food:'leaf',hab:'bamb',rt:{f:1.8}}, giraffe:{n:'giraffe',N:'Giraffe',fee:520,l:5,wild:1,big:1,food:'leaf',hab:'tree',rt:{f:1.5,e:1.5}}, lion:{n:'lion',N:'Lion',fee:440,l:6,wild:1,big:1,food:'meat',hab:'den',rt:{e:1.6,l:1.5}}, tiger:{n:'tiger',N:'Tiger',fee:480,l:6,wild:1,big:1,food:'meat',hab:'den',rt:{e:1.9,w:1.4}},
  hippo:{n:'hippo',N:'Hippo',fee:600,l:7,wild:1,big:1,food:'leaf',hab:'pond',rt:{w:2.4,q:1.5}}, elephant:{n:'elephant',N:'Elephant',fee:750,l:8,wild:1,big:1,food:'leaf',hab:'pond',rt:{f:1.6,q:1.8,w:1.6}} };
SPEC.alpaca.big=1;
const RTN={f:'Eats a lot',q:'Drinks a lot',w:'Gets dirty fast',e:'Needs lots of exercise',l:'Needs lots of love'}, FOODS=['food','fish','leaf','meat'], fd=a=>SPEC[a.s].food||'food', rarity=k=>!SPEC[k].wild?10:SPEC[k].fee<200?8:SPEC[k].fee<400?6.5:4.5;
const wpick=L=>{ let t=L.reduce((n,k)=>n+rarity(k),0)*Math.random(); for (const k of L) if ((t-=rarity(k))<=0) return k; return L[0]; }, rate=(a,k)=>{ const r=(SPEC[a.s].rt||{})[k]||1; return a.hb?1+(r-1)*.35:r; };
/* qué tiene un animal enfermo: se le nota en el cuerpo */
const ILLS=['hurt','fever','cold','spots'], ILLN={hurt:'is hurt',fever:'has a fever',cold:'has a cold',spots:'has itchy spots'}, CURE={hurt:'Heal the wounds of ',fever:'Medicine for ',cold:'Warm syrup for ',spots:'Skin cream for '}, makeIll=(a,k)=>{ a.ill=1; a.ik=k||pick(ILLS); };
const KINDS=Object.keys(SPEC);
/* lo que necesita cada animal. ok(v) dice si la familia lo cumple; miss es lo que cuenta la postal */
const NEED={ ranch:{n:'Needs a big wildlife reserve',ok:v=>v.home==='ranch',miss:'has no space to live'}, yard:{n:'Needs a garden to run',ok:v=>v.home!=='flat',miss:'misses having a garden'}, time:{n:'Hates being alone all day',ok:v=>v.time!=='away',miss:'feels alone all day'},
  quiet:{n:'Needs a quiet home',ok:v=>v.fam==='alone'||v.fam==='granny',miss:'gets scared of the noise'}, solo:{n:'Wants to be the only pet',ok:v=>v.fam!=='dog'&&v.fam!=='cat',miss:'does not get along with the other pet'},
  buddy:{n:'Loves kids and other pets',ok:v=>v.fam==='kids'||v.fam==='dog'||v.fam==='cat',miss:'has nobody to play with'} };
const FACT={ home:{yard:'House with a garden',flat:'Small apartment, no garden',ranch:'Big wildlife reserve, with a permit'}, time:{home:'At home all day',eve:'At home every evening',away:'Away from home all day'},
  fam:{kids:'Two little kids',alone:'Lives alone, very calm',granny:'Lives with grandma, very calm',dog:'Has a big dog',cat:'Has another cat'},
  past:{long:'Had a dog for 12 years',vet:'Always goes to the vet',first:'This is the first pet',lost:'Lost three pets this year',gave:'Gave away the last two pets',sick:'Never took a pet to the vet',fine:'Got a fine for hurting a pet'} };
const PASTBAD=['lost','gave','sick','fine'];
/* por qué quiere adoptar. bad = mala señal */
const PLAN={ life:{n:'I want a friend for life!'}, corner:{n:'I made a cozy corner at home.'}, always:{n:'I have loved animals since I was little.'}, walk:{n:'We will play together every day.'}, photos:{n:'I will send you photos every month!'},
  party:{n:'I only need it for a party this weekend.',bad:1}, rain:{n:'It will sleep outside, even in the rain.',bad:1}, bored:{n:'If I get bored, I will give it away.',bad:1}, photo:{n:'I just want it for my photos.',bad:1}, quick:{n:'No questions, please. I am in a hurry.',bad:1}, sell:{n:'How much could I sell it for?',bad:1}, trip:{n:'I travel tomorrow. Give it to me now.',bad:1}, chain:{n:'It will live on a chain outside.',bad:1}, baby:{n:'I want it to have lots of babies to sell.',bad:1}, show:{n:'It will do tricks in my show all day.',bad:1}, papers:{n:'Do not ask me for my papers.',bad:1} };
const isBad=v=>!!PLAN[v.plan].bad||PASTBAD.includes(v.past);
/* cartas malas: gone = no vuelve; si no, regresa lastimado o triste */
const FATE={ sickdied:{t:'{p} got very sick. {v} never went to the vet. {p} died.',gone:1,h:'Sad news'}, poison:{t:'{p} ate something bad on the street and died.',gone:1,h:'Sad news'}, cold:{t:'{p} slept outside in the rain and the cold. {p} died.',gone:1,h:'Sad news'}, car:{t:'{v} left the door open. A car hit {p}. {p} died.',gone:1,h:'Sad news'},
  peru:{t:'{v} took {p} to Peru. Nobody ever heard from them again.',gone:1,h:'{p} is gone'}, ran:{t:'{p} ran away and nobody went to look. {p} is lost.',gone:1,h:'{p} is lost'}, sold:{t:'{v} sold {p} at a market. Nobody knows who has {p} now.',gone:1,h:'{p} was sold'},
  hurt:{t:'{p} fell from a balcony and got hurt. A neighbor brought {p} back.',h:'{p} is hurt',ill:1}, bite:{t:'{v} left {p} alone with a big dog. {p} is hurt and came back.',h:'{p} is hurt',ill:1}, thin:{t:'{v} forgot to feed {p}. {p} came back thin and sick.',h:'{p} is back',ill:1}, box:{t:'{v} left {p} in a box on the street. {p} is back at our door.',h:'{p} is back'},
  circus:{t:'{v} sold {p} to a circus. We could not get {p} back.',gone:1,h:'{p} is gone'}, police:{t:'{v} had no space for {p}. The police found {p} locked in a room.',h:'{p} is back',ill:1} };
const FOR={rain:['cold','sickdied','thin'],party:['box','ran','poison'],bored:['sold','box','peru'],photo:['ran','hurt','thin'],quick:['peru','sold','car'],sell:['sold','sold','peru'],trip:['peru','peru','ran'],lost:['ran','car','bite'],gave:['sold','box','peru'],sick:['sickdied','poison','thin'],chain:['cold','sickdied','thin'],baby:['sold','sold','thin'],show:['circus','circus','hurt'],papers:['peru','sold','poison'],fine:['hurt','bite','sickdied']};
const HURT=['hurt','bite'];
const BEDS=[{n:'Cushion',p:40,l:1},{n:'Cloud bed',p:110,l:2},{n:'Strawberry',p:220,l:3},{n:'Seashell',p:380,l:4},{n:'Canopy bed',p:620,l:6},{n:'Castle bed',p:1000,l:8}];
const UPS={ plush:{n:'Plush corner',d:'A mountain of teddies to hug and nap on',p:140,l:1,zone:1}, tramp:{n:'Trampoline',d:'Boing! Pets jump up high and do flips',p:200,l:2,zone:1}, toys:{n:'Ball pit',d:'Pets dive into a pool of soft balls',p:240,l:2,zone:1}, pool:{n:'Swimming pool',d:'Pets float on pink rings and splash',p:380,l:3,zone:1}, slide:{n:'Rainbow slide',d:'Up the ladder and down the slide',p:420,l:4,zone:1}, tea:{n:'Tea party',d:'Cupcakes and tiny cups for polite pets',p:520,l:5,zone:1}, dance:{n:'Dance floor',d:'Lights, music and happy paws',p:700,l:6,zone:1},
  kitchen:{n:'Better food',d:'Pets stay full for longer',p:180,l:2}, spa:{n:'Bubble spa',d:'Baths are twice as fast',p:150,l:1}, clinic:{n:'Modern clinic',d:'Everything at the vet is twice as fast',p:260,l:2},
  row2:{n:'Second kennel row',d:'Space for 5 more kennels, 10 in total',p:400,l:3}, sofa:{n:'Heart sofa',d:'Families wait longer',p:220,l:3}, donate:{n:'Donation box',d:'Visitors leave double tips, and $20 every morning',p:320,l:3}, garden:{n:'Rose garden',d:'More people visit. See it from the windows!',p:450,l:4},
  water:{n:'Automatic water',d:'Pets get thirsty much more slowly',p:480,l:4}, robot:{n:'Cleaning robot',d:'Kennels stay clean for much longer',p:650,l:5}, row3:{n:'New kennel hall',d:'A new hall with 5 more kennels, 15 in total',p:900,l:5,req:'row2'}, vol:{n:'Volunteer',d:'She brings food and water by herself',p:900,l:6}, neon:{n:'Big heart sign',d:'Families leave 15% more money',p:1100,l:7}, row4:{n:'Big kennel hall',d:'5 more kennels, 20 in total',p:1600,l:7,req:'row3'} };
/* zonas de juego del patio: dónde están y qué dice el botón para jugar con ellos */
const ZONES={ slide:{x:-10.7,z:-12.9,j:'Slide with '}, tramp:{x:-3.4,z:-12.9,j:'Jump with '}, toys:{x:.4,z:-12.9,j:'Throw balls with '}, pool:{x:-10.2,z:-8.8,j:'Splash with '}, plush:{x:-6.5,z:-8.8,j:'Hug teddies with '}, dance:{x:-3.1,z:-8.8,j:'Dance with '}, tea:{x:.2,z:-8.6,j:'Have tea with '} }, ZK=Object.keys(ZONES), zonesOf=S=>ZK.filter(k=>S.up[k]);
/* trajes para las personas. Los primeros 6 son gratis */
const FITS=[{k:'apron',n:'Shelter apron',p:0},{k:'princess',n:'Princess',p:0},{k:'bunny',n:'Bunny pajamas',p:0},{k:'nurse',n:'Pet nurse',p:0},{k:'ballet',n:'Ballerina',p:0},{k:'rain',n:'Raincoat',p:0},{k:'kitty',n:'Kitty pajamas',p:60,l:1},{k:'baker',n:'Baker',p:70,l:1},{k:'berry',n:'Strawberry',p:90,l:2},{k:'bee',n:'Little bee',p:110,l:2},{k:'fairy',n:'Fairy',p:140,l:3},{k:'flower',n:'Sunflower',p:140,l:3},{k:'witch',n:'Sweet witch',p:180,l:4},{k:'mermaid',n:'Mermaid',p:220,l:4},{k:'unicorn',n:'Unicorn',p:280,l:5},{k:'star',n:'Pop star',p:340,l:6}];
/* mejoras de la casita de cada jugador */
const HUPS={ left:{n:'Pet room',d:'A new room. Space for 3 more pets',p:250,l:1}, toys:{n:'Toy box',d:'Pets feel loved for longer',p:180,l:2}, garden:{n:'Garden with pool',d:'Pets play outside and get tired less',p:380,l:2}, right:{n:'Kitchen and bathroom',d:'A new room. Space for 3 more pets',p:520,l:3}, bowls:{n:'Smart bowls',d:'Send food and water from the computer',p:420,l:3}, floor2:{n:'Second floor',d:'A tall house. Space for 2 more pets',p:950,l:5} };
const PAINT=[{n:'Pink',c:'#ffd3e4',r:'#ff7fb5',p:0},{n:'Lilac',c:'#e9dcff',r:'#b07be6',p:60},{n:'Peach',c:'#ffe3cf',r:'#f0956b',p:60},{n:'Mint',c:'#d3f3e4',r:'#5fc0a0',p:60},{n:'Sky',c:'#d6eefb',r:'#62b4e0',p:60},{n:'Strawberry',c:'#fff3f7',r:'#ef4f7f',p:120}];
const STYLE={ wall:[{n:'Hearts',p:0},{n:'Lilac stripes',p:60},{n:'Pink gingham',p:80},{n:'Mint dots',p:80},{n:'Little stars',p:120},{n:'Roses',p:160}],
  floor:[{n:'Pink checks',p:0},{n:'Blush wood',p:70},{n:'Heart tiles',p:110},{n:'Lilac marble',p:150},{n:'Fluffy carpet',p:180}],
  curt:[{n:'Pink',p:0,c:'#ff8fbe'},{n:'Lilac',p:50,c:'#c3a0ee'},{n:'Peach',p:50,c:'#ffb59a'},{n:'Mint',p:50,c:'#9ddcc8'},{n:'White lace',p:90,c:'#fffafd'},{n:'Raspberry',p:90,c:'#e0447f'}] };
const DECO={ rug:{n:'Heart rug',p:50}, lights:{n:'Fairy lights',p:70}, flowers:{n:'Window flowers',p:90}, bear:{n:'Giant teddy',p:180}, balloons:{n:'Balloon arch',p:220}, chand:{n:'Chandelier',p:400} };
const PNAMES='Luna,Coco,Bella,Mimi,Kira,Lola,Nube,Miel,Perla,Nala,Rosie,Daisy,Peach,Bonnie,Toffee,Cookie,Mochi,Honey,Pearl,Ruby,Sugar,Maple,Poppy,Olive,Pepper,Biscuit,Muffin,Candy,Willow,Teddy,Bubbles,Berry,Cherry,Pudding,Waffle,Clover,Star,Snow,Cinnamon,Marble'.split(',');
const VNAMES='Ana,Sofia,Valeria,Camila,Emma,Julia,Grace,Mateo,Diego,Clara,Lucia,Marta,Nora,Alice,Leo,Hugo,Elena,Paula,Rosa,Iris,Tom,Max,Zoe,Eva,Carla,Andrea,Bruno,Vera,Noah,Lily'.split(',');

/* --- refugio compacto: clínica y cuidados | jaulitas | recepción. El patio está en el jardín, a la vista desde las ventanas --- */
const X0=-13.5, X1=12.5, DOORX=8.5, DOORZ=-5, ROOMS=[{k:'vet',n:'Clinic & care',a:-13.5,b:-4.5},{k:'ken',n:'Kennels',a:-4.5,b:4.5},{k:'rec',n:'Reception',a:4.5,b:12.5}];
const DESK={x:10.7,z:-2.3}, WASH={x:-12.3,z:-4.45}, SINK={x:-10.45,z:-4.45}, FOOD={x:-8.5,z:-4.45}, CAB={x:-5.95,z:-4.5}, TUB={x:-12.05,z:3.2}, TABLE={x:-7.6,z:-.9}, PHOTO={x:5.5,z:-4.2}, MEET={x:10.2,z:3.2}, SOFA={x:11.85,z:.6}, COMP={x:5.15,z:3.5}, RECO=[[-8.75,3.7],[-6.85,3.7]];
const YARD={a:-12.4,b:2.6,c:-14.9,d:-6.9}, inYard=p=>p.x>YARD.a&&p.x<YARD.b&&p.z>YARD.c&&p.z<YARD.d , GATEZ=-10.7;
const BASKB=[[6.3,-.1],[6.3,1.7]], BASK=[[6.9,-3.9],[6.9,-2.9],[10.3,-4.3],[6.9,-1.9]];
const KX=[0,-1.8,1.8,-3.6,3.6], KZ=[-3.9,3.9,5.95,11.55], SLOT=KZ.flatMap(z=>KX.map(x=>[x,z])), FZ=i=>(i/5|0)%2?-1:1, front=i=>[SLOT[i][0],SLOT[i][1]+FZ(i)*1.6], stand=i=>[SLOT[i][0]+.5,SLOT[i][1]+FZ(i)*1.6];      /* 4 filas de 5 jaulitas; las dos últimas en la sala nueva */
const HALL={a:-4.6,b:7.2,d:12.6};
const QUEUE=[[9.6,-2.3],[8.9,-1.2],[7.9,-1.2]], PATH=[[21,-19.2],[DOORX,-17.4],[DOORX,-5.7],[DOORX,-4]];
/* --- el pueblo: x, frente (z), ancho, fondo. Todos los edificios se pueden visitar --- */
const TOWN=[ {k:'h1',t:'house',n:'Rose House',x:-28,z:-23,w:7.4,d:7,c:'#ffd3e4',r:'#ff7fb5'}, {k:'pet',t:'shop',n:'Pet Shop',x:-18,z:-23,w:9,d:7,c:'#e2d3ff',r:'#a985e6',ic:'food',items:['food','sack','treat']}, {k:'cafe',t:'shop',n:'Cocoa Café',x:-8,z:-23,w:8,d:7,c:'#ffe3cf',r:'#e8926b',ic:'cocoa',items:['cocoa','guest']},
  {k:'toy',t:'shop',n:'Toy Store',x:8.5,z:-23,w:8,d:7,c:'#cdeffa',r:'#5fb9dd',ic:'teddy',items:['ball','teddy','duck']}, {k:'h2',t:'house',n:'Sunny House',x:18,z:-23,w:7.4,d:7,c:'#fff0c4',r:'#f2ab4a'}, {k:'h3',t:'house',n:'Mint House',x:27.6,z:-23,w:7.4,d:7,c:'#d3f3e4',r:'#5fc0a0'},
  {k:'h4',t:'house',n:'Lilac House',x:-27,z:-39,w:7.4,d:7,c:'#e9dcff',r:'#b07be6'}, {k:'flo',t:'shop',n:'Flower Shop',x:-17,z:-39,w:7.4,d:7,c:'#dff6d8',r:'#ff8fbe',ic:'bouq',items:['bouq','crown','sun']}, {k:'mall',t:'mall',n:'Rosy Mall',x:0,z:-39,w:21,d:11.5,c:'#ffe9f3',r:'#ff5fa0'} ];
TOWN.push({k:'bak',t:'shop',n:'Bakery',x:-37.6,z:-23,w:8,d:7,c:'#ffe8c9',r:'#eda24f',ic:'cake',items:['treat','cake']},{k:'h5',t:'house',n:'Honey House',x:37.6,z:-23,w:7.4,d:7,c:'#fff0c4',r:'#f0a93f'},{k:'h6',t:'house',n:'Berry House',x:-36.9,z:-39,w:7.4,d:7,c:'#ffd9e0',r:'#e8557f'},{k:'h7',t:'house',n:'Candy House',x:38.5,z:-39,w:7.4,d:7,c:'#dcefff',r:'#7fb2ea'},
  {k:'h8',t:'house',n:'Cloud House',x:-34,z:-65,w:7.4,d:7,c:'#eef3ff',r:'#8fa8e8'},{k:'hc',t:'shop',n:'Home Center',x:-22,z:-65,w:10,d:7,c:'#ffdce9',r:'#ff6fa8',ic:'left',items:[]},{k:'h9',t:'house',n:'Peach House',x:-10,z:-65,w:7.4,d:7,c:'#ffe3cf',r:'#f0956b'},{k:'sch',t:'shop',n:'Pet School',x:3,z:-65,w:9,d:7,c:'#dff6d8',r:'#6cc08a',ic:'train',items:['class','treat']},{k:'sal',t:'shop',n:'Pet Salon',x:15,z:-65,w:8.4,d:7,c:'#f0e2ff',r:'#c07be0',ic:'brush',items:['spaday','soap']},{k:'h10',t:'house',n:'Tulip House',x:27,z:-65,w:7.4,d:7,c:'#ffd3e4',r:'#ff7fb5'},{k:'ice',t:'shop',n:'Ice Cream',x:38,z:-65,w:8,d:7,c:'#d9f5f0',r:'#ff9ec4',ic:'cone',items:['cone','party']});
const DOORW=b=>b.t==='mall'?2:1.05, bk=b=>b.z-b.d, inB=(b,p,m=0)=>Math.abs(p.x-b.x)<b.w/2+m&&p.z<b.z+m&&p.z>bk(b)-m, bOf=p=>TOWN.find(b=>inB(b,p));
const STORES=[...TOWN.filter(b=>b.t==='shop').map(b=>({k:b.k,n:b.n,x:b.x,z:bk(b)+2.1,items:b.items,ic:b.ic})), {k:'mk',n:'Wild Food',x:-7.8,z:-48.4,items:['fish','leaf','meat'],ic:'leaf'},{k:'fa',n:'Pet Fashion',x:-2.6,z:-48.4,items:['tiara','party','sun','crown'],ic:'tiara'},{k:'ho',n:'Habitats',x:2.6,z:-48.4,items:['den','ice','tree','bamb','pond'],ic:'tree'},{k:'sw',n:'Pharmacy',x:7.8,z:-48.4,items:['kit','vita','soap'],ic:'kit'}];
/* para qué sirve cada tienda */
const SAY={pet:'Food for cats, dogs and all the small pets.',cafe:'Warm things that help you and your visitors.',toy:'With a toy, a pet gets bored and lonely more slowly.',flo:'Pretty things make families pay more.',bak:'Sweets that win hearts fast.',sch:'Every trick makes families pay more.',sal:'Clean pets, without the work.',ice:'Bring more families to the shelter.',mk:'Wild animals do not eat pet food!',fa:'A dressed up pet gets $12 more from families.',ho:'Every wild animal needs its own corner in the kennel.',sw:'Keep everybody healthy.'}, MK=STORES.find(t=>t.k==='mk'), HOS=STORES.find(t=>t.k==='ho'), foodAt=k=>k==='food'?STORES[0]:MK, noFood=k=>k==='food'?'No food left. Buy more at the Pet Shop in town!':'No '+ITEMS[k].n.toLowerCase()+' left. Buy it at Wild Food in the mall!';
const ITEMS={ food:{n:'Pet food',d:'12 meals',p:15,q:12}, sack:{n:'Big food sack',d:'40 meals',p:42,q:40,as:'food'}, fish:{n:'Fresh fish',d:'10 meals for penguins',p:24,q:10}, leaf:{n:'Green leaves',d:'10 meals for deer, zebras, pandas, giraffes, hippos and elephants',p:22,q:10}, meat:{n:'Big steaks',d:'10 meals for lions and tigers',p:34,q:10},
  treat:{n:'Treats',d:'4 treats. A shy animal gets its first heart',p:8,q:4}, kit:{n:'First aid kit',d:'2 uses. Heals a sick or hurt animal on the street',p:14,q:2}, soap:{n:'Bubble soap',d:'3 baths. The pet stays clean for a whole day',p:18,q:3},
  ball:{n:'Ball',d:'For a kennel. Less bored, less lonely',p:14,q:1,ty:1}, teddy:{n:'Teddy',d:'For a kennel. Less bored, less lonely',p:20,q:1,ty:1}, duck:{n:'Rubber duck',d:'For a kennel. Less bored, less lonely',p:14,q:1,ty:1}, crown:{n:'Flower crown',d:'Dress up a pet: families pay $12 more',p:22,q:1,hat:1}, sun:{n:'Sun hat',d:'Dress up a pet: families pay $12 more',p:20,q:1,hat:1}, tiara:{n:'Tiara',d:'Dress up a pet: families pay $12 more',p:45,q:1,hat:1}, party:{n:'Party hat',d:'Dress up a pet: families pay $12 more',p:16,q:1,hat:1},
  den:{n:'Cozy den',d:'For foxes, lions and tigers',p:60,q:1,hab:1}, ice:{n:'Ice corner',d:'For penguins',p:60,q:1,hab:1}, tree:{n:'Leafy tree',d:'For deer, zebras and giraffes',p:75,q:1,hab:1}, bamb:{n:'Bamboo corner',d:'For pandas',p:90,q:1,hab:1}, pond:{n:'Mud pond',d:'For hippos and elephants',p:140,q:1,hab:1},
  class:{n:'Training class',d:'Bring a pet with you. It learns a trick, and families pay $8 more',p:18,q:0,svc:1}, spaday:{n:'Spa day',d:'Bring a pet with you. Bath, brush and love',p:14,q:0,svc:1}, cocoa:{n:'Hot cocoa',d:'You walk much faster for a while',p:4,q:0,use:1}, guest:{n:'Cookies for guests',d:'Families wait twice as long, for one day',p:16,q:0,use:1}, bouq:{n:'Flowers for the desk',d:'Families pay 15% more, for one day',p:35,q:0,use:1}, cake:{n:'Party cake',d:'Every pet in the shelter feels loved right now',p:28,q:0,use:1}, cone:{n:'Free ice cream',d:'Two families go to your shelter right now',p:12,q:0,use:1}, vita:{n:'Vitamins',d:'No pet of the shelter gets sick, for one day',p:30,q:0,use:1} };
const TOYS=Object.keys(ITEMS).filter(k=>ITEMS[k].ty), HATS=Object.keys(ITEMS).filter(k=>ITEMS[k].hat);
const ST={ sad:{n:'sad',l:'Comfort the ',ic:'sad'}, hungry:{n:'hungry',l:'Feed the ',ic:'food'}, sick:{n:'sick',l:'Help the ',ic:'sick'}, hurt:{n:'hurt',l:'Bandage the ',ic:'hurt'} };
const SPOTS=[[-32.4,-27,'behind Rose House'],[-23.2,-27,'next to the Pet Shop'],[-12.9,-27.5,'next to the café'],[3.3,-28,'by the Toy Store'],[13.3,-26,'next to the Toy Store'],[22.8,-27.5,'by Sunny House'],[32.4,-28,'behind Mint House'],[-22,-43,'by the Flower Shop'],[-31.8,-42,'behind Lilac House'],[-12,-44,'next to the mall'],[12.2,-45,'next to the mall'],[16.2,-54.5,'in the park'],[30.6,-40.6,'in the park'],[29,-55.5,'in the park'],[-28,-53,'in the forest'],[-18,-54,'in the forest'],[-7,-55,'behind the mall'],[7,-55,'behind the mall'],[-24,-18,'on Main Street'],[26,-18,'on Main Street'],[-6,-41.5,'inside the mall'],[17,-42.5,'in the park'],[-28.6,-68.5,'by the Home Center'],[9.2,-69,'by the Pet School'],[21.3,-68.5,'by the Pet Salon'],[-15.4,-74,'behind Peach House'],[30,-74,'behind Tulip House'],[-41.5,-49,'in the forest'],[41,-50,'near Rosy Park'],[42.8,-28,'behind Honey House'],[-42.8,-27,'behind the Bakery'],[-5,-58,'on Rainbow Street']];
/* rutas de los vecinos: se calculan con la hora, así todos los jugadores los ven en el mismo lugar */
const LOOPS=[[[-41,-22.1],[-13,-22.1],[4,-22.1],[41,-22.1],[41,-17],[4,-17],[-41,-17]],[[-41,-32],[-12,-32],[12,-32],[41,-32],[41,-37.9],[12,-37.9],[-12,-37.9],[-41,-37.9]],[[-2.6,-22.1],[-2.6,-37.9],[2.6,-37.9],[2.6,-22.1]],[[15,-40.8],[31.6,-40.8],[31.6,-55],[15,-55]],[[-1,-37.5],[-1,-41.6],[-8,-41.6],[8,-41.6],[1,-41.6],[1,-37.5]],[[-40,-63.9],[-8,-63.9],[14,-63.9],[41,-63.9],[41,-58.4],[14,-58.4],[-8,-58.4],[-40,-58.4]]].map(L=>{ const S=[]; let T=0; L.forEach((a,i)=>{ const b=L[(i+1)%L.length], d=dist(...a,...b); S.push([T,3.5,a,a]); T+=3.5; S.push([T,d/1.15,a,b]); T+=d/1.15; }); return {S,T}; });
const NPCS=[['Ana',0,0],['Mateo',0,.3],['Sofia',0,.62],['Hugo',0,.85],['Clara',1,.1],['Diego',1,.45],['Nora',1,.78],['Leo',2,.2],['Emma',2,.7],['Lucia',3,.05],['Bruno',3,.5],['Alice',3,.8],['Vera',4,.1],['Tom',4,.55],['Marta',5,.05],['Max',5,.22],['Julia',5,.4],['Carla',5,.6],['Noah',5,.8],['Zoe',1,.6],['Andrea',0,.45]].map(([n,l,o],i)=>({n,l,o,look:i*53+17,dir:i%2?-1:1}));
function npcPos(k,T) { const q=NPCS[k], L=LOOPS[q.l]; let t=((T*q.dir+q.o*L.T)%L.T+L.T)%L.T, s=L.S[0]; for (const e of L.S) if (e[0]<=t) s=e; const u=clamp((t-s[0])/s[1],0,1), [,,a,b]=s, mv=a!==b, d=mv?Math.atan2((b[0]-a[0])*q.dir,(b[1]-a[1])*q.dir):k*1.3; return {x:a[0]+(b[0]-a[0])*u,z:a[1]+(b[1]-a[1])*u,r:d,mv:mv?1:0}; }
const DAY=270, isNight=S=>S.t>.82, inside=p=>p.z>-5&&p.x>X0-.1&&p.x<X1+.1, out=p=>!(p.z>-5.25&&p.x>X0-.1&&p.x<X1+.1), inTown=p=>p.z<-16||out(p)&&(p.x<X0-.3||p.x>X1+.3), roomAt=p=>{ if (inside(p)&&p.z>5) return 'Kennel hall'; if (inside(p)) return (ROOMS.find(r=>p.x<r.b)||ROOMS[2]).n; if (!inTown(p)) return inYard(p)?'Play yard':'Garden'; const mk=houseAt(p); if (mk>=0) return HNAME(mk); if (p.z>-16) return 'Rosy Lane'; const b=bOf(p); return b?b.n:p.z>-22.9?'Main Street':p.x>13&&p.z<-39?'Rosy Park':p.z<-57?(p.z<-65.1?'Rosy Town':'Rainbow St'):p.z<-46?'Forest':p.z<-30.5&&p.z>-39?'Mall Street':'Rosy Town'; };
/* --- casitas de los jugadores: hasta 4, a los lados del refugio --- */
const HX=[21.5,-22.5,35,-36], HZ=-6.5, HD=6.5, HB0=HZ-HD; let HNAMES=[]; const HNAME=k=>HNAMES[k]||'Free lot';
const hbox=(h,k)=>{ const L=HX[k]-2.7-(h&&h.up.left?3.1:0), Q=HX[k]+2.7+(h&&h.up.right?3.1:0); return {k,L,R:Q,x:(L+Q)/2,w:Q-L,z:HZ,d:HD}; }, houseAt=p=>{ if (p.z>HZ+.1||p.z<HB0) return -1; return HX.findIndex(x=>Math.abs(p.x-x)<6); }, myHouse=(S,p)=>S.hs.findIndex(h=>h&&h.u===p.u), inHome=(S,k,p)=>{ const h=S.hs[k]; if (!h) return false; const b=hbox(h,k); return p.x>b.L&&p.x<b.R&&p.z<b.z+.1&&p.z>HB0; }, hcap=h=>2+(h.up.left?3:0)+(h.up.right?3:0)+(h.up.floor2?2:0), hpets=(S,k)=>S.hp.filter(a=>a.hm===k), atHome=a=>a.hm!==undefined;
const slotOpen=(S,i)=>i<5||(i<10?!!S.up.row2:i<15?!!S.up.row3:!!S.up.row4), bedsN=S=>S.beds.filter(b=>b>=0).length, slotsN=S=>5+(S.up.row2?5:0)+(S.up.row3?5:0)+(S.up.row4?5:0);
const HOME=['idle','walk','sleep'], home=a=>a.in&&HOME.includes(a.m);                 /* está en su jaulita */
const STEP=[{k:'exam',n:'Check-up',d:1.8},{k:'vax',n:'Vaccine',d:1.2},{k:'chip',n:'Microchip',d:1.2}];
const noHab=a=>!!SPEC[a.s].hab&&!a.hb&&!atHome(a), ready=a=>a.h>=3&&a.vt>=3&&!a.ill&&!noHab(a)&&!['basket','leave','bye'].includes(a.m);
const NK=['f','q','k','w','e','l'];                                                   /* comida, agua, jaula limpia, baño, paseo, cariño */
const need=a=>{ if (a.ill||a.vt<3) return 'v'; let b='',m=35; for (const k of NK) if (a[k]<m) { m=a[k]; b=k; } return b||(noHab(a)?'h':''); }, today=S=>S.day+S.t, buff=(S,k)=>(S.buf||{})[k]>today(S);
const charm=S=>S.deco.length+['wall','floor','curt'].filter(k=>S.look[k]>0).length, stars=S=>S.rep/20, xpFor=l=>14+l*14;
const badness=(nd,v)=>nd.reduce((n,k)=>n+(NEED[k].ok(v)?0:k==='ranch'?2:1),0)+(isBad(v)?2:0);
const feeOf=(S,a)=>Math.round((SPEC[a.s].fee+a.h*5+a.tr*8+(a.ph?12:0)+(a.hat?12:0)+Math.max(0,S.beds[a.bed]||0)*5)*(1+charm(S)*.04+zonesOf(S).length*.03)*(S.up.neon?1.15:1)*(buff(S,'pay')?1.15:1));
const LEASH=['dog',...KINDS.filter(k=>SPEC[k].big)], big=a=>!!SPEC[a.s].big;

function obst(S) {
  const key=(S.up.row2?1:0)+(S.deco.includes('bear')?2:0)+(S.up.row3?4:0)+(S.up.row4?8:0)+(S.up.slide?16:0)+'|'+S.hs.map(h=>h?(h.up.left?1:0)+(h.up.right?2:0):'x').join(); if (S._ok===key&&S._ob) return S._ob;
  const o=[[DESK.x,DESK.z,.5,1],[FOOD.x,FOOD.z,1.05,.45],[SINK.x,SINK.z,.75,.45],[WASH.x,WASH.z,.95,.45],[CAB.x,CAB.z,1.15,.4],[TUB.x,TUB.z,1.05,.6],[TABLE.x,TABLE.z,.95,.5],[PHOTO.x,PHOTO.z-.45,.8,.25],[SOFA.x,SOFA.z,.4,.95],[COMP.x,COMP.z,.4,.75],[0,-3.95,4.5,1.02],[-7.8,3.95,1.95,1.02]];
  if (S.up.row2) o.push([0,3.95,4.5,1.02]); if (S.deco.includes('bear')) o.push([11.7,4.4,.5,.4]); for (const x of [-4.5,4.5]) o.push([x,-3.4,.1,1.6],[x,3.6,.1,1.4]);
  /* paredes del refugio y lo que queda a los lados */
  const L=DOORX-1.05, Q=DOORX+1.05; o.push([(X0+L)/2,-5.14,(L-X0)/2,.16],[(Q+X1)/2,-5.14,(X1-Q)/2,.16],[X0-.16,0,.16,5.3],[X1+.16,0,.16,5.3]);
  if (S.up.row3) { o.push([(HALL.a-60)/2,9,(60+HALL.a)/2,4],[(HALL.b+60)/2,9,(60-HALL.b)/2,4],[0,HALL.d+1,60,1],[0,KZ[2],4.5,1.02]); if (S.up.row4) o.push([0,KZ[3],4.5,1.02]); } else o.push([0,9,60,4]);
  /* casitas */
  S.hs.forEach((h,k)=>{ if (!h) return; const b=hbox(h,k), m=(HZ+HB0)/2, x=HX[k]; o.push([b.x,HB0,b.w/2,.14],[b.L,m,.14,HD/2],[b.R,m,.14,HD/2],[(b.L+x-.95)/2,HZ,(x-.95-b.L)/2,.14],[(b.R+x+.95)/2,HZ,(b.R-x-.95)/2,.14],[x-1.75,HB0+1.2,.75,1.05],[x+1.55,HB0+.55,.95,.4]); if (h.up.right) o.push([x+4.4,HB0+.95,.95,.55]); if (h.up.left) o.push([x-4.6,HB0+.5,.9,.35]); });
  /* patio, cerca y jardín */
  const {a,b,c,d}=YARD, f=(x0,x1,z)=>o.push([(x0+x1)/2,z,(x1-x0)/2,.1]), g=(x,z0,z1)=>o.push([x,(z0+z1)/2,.1,(z1-z0)/2]); f(a,b,d); f(a,b,c); g(a,c,d); g(b,c,GATEZ-1.1); g(b,GATEZ+1.1,d); f(-45,-16.3,-16); f(-14.1,DOORX-1.6,-16); f(DOORX+1.6,13.2,-16); f(15.4,45,-16); o.push([-7,-13,.9,.8]); if (S.up.slide) o.push([ZONES.slide.x,ZONES.slide.z,1.3,.45]);
  /* pueblo */
  for (const t of TOWN) { const w=t.w/2, k=DOORW(t), B=bk(t), m=(t.z+B)/2; o.push([t.x,B,w,.14],[t.x-w,m,.14,t.d/2],[t.x+w,m,.14,t.d/2],[t.x-(w+k)/2,t.z,(w-k)/2,.14],[t.x+(w+k)/2,t.z,(w-k)/2,.14]); if (t.t==='shop') o.push([t.x-w+.55,m-.2,.4,t.d/2-1.7],[t.x+w-.55,m-.2,.4,t.d/2-1.7]); if (t.t==='house') o.push([t.x-w+1.35,B+1.35,.95,1.1],[t.x+w-.85,m+.6,.5,1.1],[t.x-.2,B+.55,.9,.4]); }
  for (const t of STORES) o.push([t.x,t.z,1.55,.36]); o.push([0,-44.6,1.05,1.05],[-8.9,-40.6,.6,.45],[8.9,-40.6,.6,.45],[0,-19.6,1.5,1.5]);
  for (const q of CARS) o.push([q[0],q[1],1.15,.62]); for (const q of BENCH) o.push([q[0],q[1],.8,.3]); o.push([23,-48,4.6,2.6],[23,-48,3.2,3.7],[18.2,-50.8,.5,.5],[28.7,-51.6,1.3,.5],[17.6,-46.4,.9,.5]);
  for (const t of TREES) o.push([t[0],t[1],.24,.24]);
  S._ok=key; S._gr=null; return S._ob=o;
}
const CARS=[[-22,-19.3],[14,-19.3],[-14,-34.9],[20,-34.9],[-30,-61.2],[8,-61.2],[34,-61.2]], BENCH=[[-5,-20.7],[5,-20.7],[17,-39.9],[25,-39.9],[-11.8,-33],[13,-33],[-15,-57.5],[24,-57.5]];
const TREES=[[-23.2,-24.6,.9],[-12.9,-24.6,.9],[13.3,-23.8,.9],[22.8,-24.6,.9],[-22,-40,.9],[14.2,-47.6,1],[32.8,-44,1.1],[32.6,-51,1],[20,-56.6,1.1],[25.6,-56.4,1],[14.2,-56.6,1.1],[-32.6,-48,1.2],[-29,-49.8,1],[-25,-51.6,1.1],[-21.4,-49.6,1.2],[-32,-56,1.2],[-25.4,-56.4,1.1],[-21,-56.6,1],[-15.6,-51.4,1.1],[-14.2,-56.4,1.2],[-10.6,-53,1],[-3.6,-56.8,1.1],[1.5,-53.4,1],[4,-57,1.1],[10.6,-53.4,1.1],[-28.6,-65.8,.9],[-15.4,-65.8,.9],[-4,-65.8,.9],[9.2,-65.8,.9],[21.3,-65.8,.9],[32.4,-65.8,.9],[-40,-53,1.2],[-37.5,-49,1.1],[-42,-56,1],[-36,-56.4,1.1],[36.5,-50,1.1],[41.5,-54.5,1.2],[37,-56,1],[-42.6,-71,1.1],[-39.6,-74.6,1],[-4,-74.4,1.1],[9.5,-74.6,1],[42.9,-74,1.1],[-42.8,-34.9,.9],[42.8,-34.9,.9],[-29.3,-3,.9],[28.3,-3,.9],[-43,-3.4,1],[42.6,-3,1]];
const WB={x:43.8,z:-75.6,s:HALL.d-.3};
function collide(S,x,z,r=.32) {
  x=clamp(x,-WB.x,WB.x); z=clamp(z,WB.z,WB.s); const O=obst(S);
  for (let k=0;k<3;k++) { let hit=0; for (const [a,b,w,d] of O) { const dx=x-a, dz=z-b, ox=w+r-Math.abs(dx); if (ox<=0) continue; const oz=d+r-Math.abs(dz); if (oz>0) { hit=1; if (ox<oz) x+=dx<0?-ox:ox; else z+=dz<0?-oz:oz; } } if (!hit) break; }
  return [clamp(x,-WB.x,WB.x),clamp(z,WB.z,WB.s)];
}
/* camino que rodea muebles, casas y jaulas: rejilla del mundo entero */
const GG=.3, GW=Math.ceil(WB.x*2/GG)+1, GH=Math.ceil((WB.s+.1-WB.z)/GG)+1, gx=x=>clamp(Math.round((x+WB.x)/GG),0,GW-1), gz=z=>clamp(Math.round((z-WB.z)/GG),0,GH-1);
function grid(S) { const O=obst(S); if (S._gr) return S._gr; const g=new Uint8Array(GW*GH); for (const [a,b,w,d] of O) { const i0=Math.max(0,Math.ceil((a-w-.31+WB.x)/GG)), i1=Math.min(GW-1,Math.floor((a+w+.31+WB.x)/GG)), j0=Math.max(0,Math.ceil((b-d-.31-WB.z)/GG)), j1=Math.min(GH-1,Math.floor((b+d+.31-WB.z)/GG)); for (let j=j0;j<=j1;j++) g.fill(1,j*GW+i0,j*GW+i1+1); } return S._gr=g; }
const RQ=new Int32Array(GW*GH), RP=new Int32Array(GW*GH);
function route(S,x0,z0,x1,z1) {
  const g=grid(S); [x1,z1]=collide(S,x1,z1,.34); const free=(x0,z0,x1,z1)=>{ const n=Math.ceil(dist(x0,z0,x1,z1)/.12); for (let i=1;i<n;i++) if (g[gz(z0+(z1-z0)*i/n)*GW+gx(x0+(x1-x0)*i/n)]) return false; return true; };
  if (free(x0,z0,x1,z1)) return [[x1,z1]]; const open=(x,z)=>{ let i=gx(x), j=gz(z), b=j*GW+i, m=1e9; if (!g[b]) return b; for (let q=-4;q<=4;q++) for (let p=-4;p<=4;p++) { const e=i+p, f=j+q; if (e<0||f<0||e>=GW||f>=GH||g[f*GW+e]) continue; const d=p*p+q*q; if (d<m) { m=d; b=f*GW+e; } } return b; };
  const A=open(x0,z0), B=open(x1,z1); RP.fill(-2); RP[B]=-1; RQ[0]=B; let n=1;
  for (let h=0;h<n&&RP[A]===-2;h++) { const u=RQ[h], i=u%GW, j=u/GW|0; for (const [p,q] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]) { const e=i+p, f=j+q, w=f*GW+e; if (e<0||f<0||e>=GW||f>=GH||RP[w]!==-2||g[w]||p&&q&&(g[j*GW+e]||g[f*GW+i])) continue; RP[w]=u; RQ[n++]=w; } }
  if (RP[A]===-2) return [[x1,z1]]; const P=[]; for (let u=A;u>=0;u=RP[u]) P.push([u%GW*GG-WB.x,(u/GW|0)*GG+WB.z]); P.push([x1,z1]);
  const R=[]; let q=[x0,z0], i=0; while (i<P.length) { let j=Math.min(P.length-1,i+60); while (j>i&&!free(q[0],q[1],...P[j])) j--; R.push(q=P[j]); i=j+1; } return R;
}

/* --- partida --- */
const ev=(S,...a)=>S._ev.push(a);
function newPet(S,s) {
  const L=KINDS.filter(k=>SPEC[k].l<=S.lvl); s=s||(S.first<2?['cat','dog'][S.first]:wpick(L)); S.first++;
  const used=S.pets.map(a=>a.n), nm=PNAMES.filter(n=>!used.includes(n)); let K=Object.keys(NEED).filter(k=>k!=='ranch'); const nd=[];
  if (SPEC[s].wild) { nd.push('ranch'); K=K.filter(k=>k!=='yard'); } else if ((s==='pony'||s==='alpaca'||s==='dog'&&Math.random()<.4)) nd.push('yard'); else nd.push(pick(K));
  if (S.lvl>=3&&Math.random()<.55) { K=K.filter(k=>!nd.includes(k)&&!(k==='buddy'&&(nd.includes('quiet')||nd.includes('solo')))&&!((k==='quiet'||k==='solo')&&nd.includes('buddy'))&&!(k==='solo'&&nd.includes('quiet'))); nd.push(pick(K)); }
  return {i:S.nid++,n:pick(nm.length?nm:PNAMES),s,c:Math.random()*4|0,b:Math.random()*6|0,nd,bed:-1,f:rnd(20,30),q:rnd(18,30),w:rnd(24,60),l:rnd(20,45),e:rnd(40,80),k:100,h:0,vt:0,ill:0,tr:0,ph:0,bl:0,hat:'',ty:'',in:0,x:0,z:0,r:0,m:'basket',by:0};
}
const freeBeds=S=>{ const u=S.pets.map(a=>a.bed); return S.beds.map((b,i)=>i).filter(i=>S.beds[i]>=0&&!u.includes(i)); };
const SAVE=['day','t','money','xp','lvl','rep','beds','up','look','own','deco','album','homes','nid','first','post','stock','hs','fits','buf'];
function newGame(o) {
  const S={v:4,fits:[],buf:{},hs:[null,null,null,null],hp:[],T:0,stock:{food:14},wild:[],day:1,t:.1,money:100,xp:0,lvl:1,rep:50,beds:Array(20).fill(-1),up:{},look:{wall:0,floor:0,curt:0},own:{wall:[0],floor:[0],curt:[0]},deco:[],pets:[],vis:[],post:[],album:[],homes:0,nid:1,first:0,players:{},vol:null,asked:{},_ev:[],_arr:1,_vis:25,_wild:0};
  S.beds[0]=S.beds[1]=0; if (o) { for (const k of [...SAVE,'pets','hp']) if (o[k]!==undefined) S[k]=JSON.parse(JSON.stringify(o[k])); if (!S.buf||typeof S.buf!=='object') S.buf={}; for (const a of [...S.pets,...S.hp]) { a.rv=0; a.fr=0; if (a.ill&&!ILLS.includes(a.ik)) a.ik='fever'; } for (const a of S.pets) { a.by=0; if (a.m!=='basket') toCage(S,a); } for (const a of S.hp) { a.by=0; a.m='idle'; } S._arr=6; }
  return S;
}
function toCage(S,a) { a.zn=''; a.fr=0; if (a.bed<0) { const f=freeBeds(S); a.bed=f.length?f[0]:-1; } a.m='idle'; a.by=0; a.in=a.bed>=0?1:0; if (a.in) { a.x=SLOT[a.bed][0]; a.z=SLOT[a.bed][1]; } a._w=1.5; }
const saveOf=S=>{ const o={v:4}; for (const k of SAVE) o[k]=S[k]; o.hp=S.hp; o.pets=S.pets.filter(a=>a.m!=='leave'&&a.m!=='bye'); return JSON.parse(JSON.stringify(o,(k,v)=>k[0]==='_'?undefined:typeof v==='number'&&v%1?Math.round(v*100)/100:v)); };
const okPet=a=>a&&Object.hasOwn(SPEC,a.s)&&typeof a.n==='string'&&Array.isArray(a.nd)&&a.nd.every(k=>NEED[k])&&['i','c','b','bed','h','vt','ill','tr','x','z',...NK].every(k=>num(a[k])), okPet0=a=>a&&Object.hasOwn(SPEC,a.s)&&num(a.c)&&num(a.b);
const okSave=o=>!!(o&&typeof o==='object'&&o.v===4&&Array.isArray(o.hs)&&o.hs.length===4&&o.hs.every(h=>h===null||h&&typeof h.u==='string'&&h.up&&int(h.c,0,5)&&Array.isArray(h.oc))&&Array.isArray(o.hp)&&o.hp.every(a=>okPet(a)&&int(a.hm,0,3)&&o.hs[a.hm])&&o.stock&&typeof o.stock==='object'&&Object.values(o.stock).every(num)&&['day','t','money','xp','lvl','rep','homes','nid','first'].every(k=>num(o[k]))&&Array.isArray(o.beds)&&o.beds.length===20&&o.beds.every(b=>int(b,-1,5))&&o.up&&o.look&&['wall','floor','curt'].every(k=>int(o.look[k],0,STYLE[k].length-1)&&Array.isArray(o.own?.[k]))&&Array.isArray(o.deco)&&o.deco.every(k=>DECO[k])&&Array.isArray(o.album)&&o.album.every(okPet0)&&Array.isArray(o.pets)&&o.pets.every(okPet)&&Array.isArray(o.post)&&o.post.every(q=>q&&okPet(q.a)&&num(q.t)));
/* partida del refugio anterior: conserva dinero, nivel, camas y animales en el edificio nuevo */
function upgrade(o) { o=up3(o); if (o&&o.v===3&&Array.isArray(o.beds)) { o.beds=[...o.beds,...Array(20-o.beds.length).fill(-1)]; o.hs=[null,null,null,null]; o.hp=[]; o.v=4; } return o; }
function up3(o) { try { if (!o||o.v!==2||!Array.isArray(o.beds)||!Array.isArray(o.pets)) return o; o=JSON.parse(JSON.stringify(o)); const b=o.beds.filter(b=>b>=0).sort((a,b)=>b-a).slice(0,10); if (b.length>5) o.up.row2=1; o.beds=[...b,...Array(10-b.length).fill(-1)]; o.pets.forEach((a,i)=>{ a.bed=i<b.length?i:-1; if (a.m!=='basket') a.m='idle'; a.hat=''; a.ty=''; }); o.stock={food:20}; o.v=3; return o; } catch { return null; } }
/* cada jugador recibe una casita simple; si vuelve otro día, es la misma */
function claim(S,p) { let k=myHouse(S,p); if (k<0) { k=S.hs.indexOf(null); if (k<0) return; S.hs[k]={u:p.u,n:p.n,up:{},c:k%6,oc:[k%6]}; } S.hs[k].n=p.n; }
function addPlayer(S,id,o) { S.players[id]={n:String(o.n||'Friend').slice(0,14),c:int(o.c,0,7)?o.c:3,x:rnd(6.6,8.4),z:.6,r:0,mv:0,carry:null,act:null,bag:{},fast:0,fit:int(o.f,0,FITS.length-1)&&(o.f<6||S.fits.includes(o.f))?o.f:0,u:typeof o.h==='string'?o.h.slice(0,12):'p'+id}; claim(S,S.players[id]); ev(S,'join',0,0,S.players[id].n); }
const byId=(S,i)=>S.pets.find(a=>a.i===i)||S.hp.find(a=>a.i===i), any=(S,i)=>byId(S,i)||S.wild.find(a=>a.i===i);
const has=(S,p,k)=>(p.bag[k]||0)+(S.stock[k]||0), use=(S,p,k)=>{ const o=p.bag[k]>0?p.bag:S.stock; if (!(o[k]>0)) return false; if (--o[k]<=0) delete o[k]; return true; }, room=S=>freeBeds(S).length-S.pets.filter(a=>a.bed<0&&a.m!=='leave').length;
function unload(S,p) { for (const k in p.bag) S.stock[k]=(S.stock[k]||0)+p.bag[k]; p.bag={}; }
/* animales de la calle que necesitan ayuda */
function stray(S) { const u=S.wild.map(a=>a.sp), F=SPOTS.map((_,i)=>i).filter(i=>!u.includes(i)&&!Object.values(S.players).some(p=>dist(p.x,p.z,SPOTS[i][0],SPOTS[i][1])<9)); if (!F.length) return; const f=S.first; S.first=9; const a=newPet(S), sp=pick(F); S.first=f; [a.x,a.z]=collide(S,SPOTS[sp][0],SPOTS[sp][1],.35); a.st=pick(Object.keys(ST)); a.sp=sp; a.m='wild'; a.ok=0; a.r=rnd(-.7,.7); a.f=a.st==='hungry'?6:26; a.l=a.st==='sad'?6:26; a.w=rnd(5,25); if (a.st==='hurt') makeIll(a,'hurt'); else if (a.st==='sick') makeIll(a,pick(['fever','cold','spots'])); S.wild.push(a); }
/* camina solo hasta su jaulita */
function goHome(S,a) { a.by=0; a.zn=''; a.fr=0; if (a.bed<0) { const f=freeBeds(S); if (f.length) a.bed=f[0]; } if (a.bed<0) { a.m='idle'; a.in=0; a._w=2; return; } a.m='home'; a.in=0; a._p=route(S,a.x,a.z,...front(a.bed)); a._t=0; }
function letGo(S,id) { const p=S.players[id]; if (!p) return; if (p.carry&&p.carry.t==='pet') { const a=byId(S,p.carry.i); if (a) { if (inTown(p)) { if (a.bed>=0) toCage(S,a); else { a.x=7.5; a.z=.4; a.m='idle'; a.by=0; a.in=0; } } else { [a.x,a.z]=collide(S,p.x+Math.sin(p.r)*.5,p.z+Math.cos(p.r)*.5,.3); goHome(S,a); } } } p.carry=null; }
/* cargar un animal y bajarlo donde quieras */
const GRAB=['idle','walk','sleep','free','yard','toyard','home','table','rec','play'];
function grabbable(S,p) { let b=null, m=9; for (const a of [...S.pets,...S.hp]) { if (a.by||a.rv||!GRAB.includes(a.m)) continue; const c=a.in?front(a.bed):[a.x,a.z], d=dist(p.x,p.z,...c)+(a.in?dist(p.x,p.z,a.x,a.z)*.05:0); if (d<(a.in?1.05:a.m==='table'?1.95:1.7)&&d<m) { m=d; b=a; } } return b; }
function lift(S,id,a) { const p=S.players[id]; if (atHome(a)) { S.hp.splice(S.hp.indexOf(a),1); delete a.hm; const f=freeBeds(S); a.bed=f.length?f[0]:-1; S.pets.push(a); } a._p=null; a._zg=''; a.zn=''; a.fr=0; a.by=id; a.m='held'; a.in=0; p.carry={t:'pet',i:a.i}; a.x=p.x; a.z=p.z; ev(S,'voice',a.x,a.z,a.s); }
function settle(S,id,a) { const p=S.players[id], k=myHouse(S,p); p.carry=null; S.pets.splice(S.pets.indexOf(a),1); a.by=0; a.fr=0; a.bed=-1; a.in=0; if (a.hb) { a.hb=0; const h=SPEC[a.s].hab; S.stock[h]=(S.stock[h]||0)+1; } a.hm=k; a.m='idle'; a._w=2; a._p=null; for (const q of NK) a[q]=Math.max(a[q],55); [a.x,a.z]=collide(S,p.x,p.z-.6,.3); S.hp.push(a); xp(S,2); ev(S,'moved',a.x,a.z,[a.n,S.hs[k].n]); }
const canSettle=(S,p,a)=>{ const k=myHouse(S,p); return k>=0&&inHome(S,k,p)&&a.vt>=3&&!a.ill&&hpets(S,k).length<hcap(S.hs[k]); };
function grab(S,id) { const p=S.players[id]; if (!p||p.act) return; if (!p.carry) { const a=grabbable(S,p); if (a) lift(S,id,a); return; } if (p.carry.t!=='pet') return; const a=byId(S,p.carry.i); if (!a) { p.carry=null; return; }
  if (canSettle(S,p,a)) return settle(S,id,a); p.carry=null; a.by=0; a.in=0; a.r=p.r; a._w=inTown(p)?100:0; [a.x,a.z]=collide(S,p.x+Math.sin(p.r)*.8,p.z+Math.cos(p.r)*.8,.3); if (inYard(p)&&inYard(a)) { a.m='yard'; a.zn=''; a._w=0; a._nd=a.e<35; a.e=Math.min(a.e,70); } else { a.m='free'; a.fr=1; } ev(S,'pop',a.x,a.z,0); }
function dropPlayer(S,id) { const p=S.players[id]; if (!p) return; unload(S,p); if (p.act) { const a=any(S,p.act.id); p.act=null; if (a&&a.by===id) { a.by=0; if (a.m==='bath'||a.m==='pose') goHome(S,a); else if (a.m!=='table'&&a.m!=='wild'&&a.m!=='yard') a.m='idle'; } } letGo(S,id); for (const v of S.vis) if (v.by===id) { v.by=0; v.m='wait'; } delete S.players[id]; ev(S,'left',0,0,p.n); }

/* todo lo que se le puede hacer a un animal que tienes al lado */
const DO={ clean:{l:'Clean the kennel',ic:'poop',d:2,k:'k'}, hab:{l:'Set up its corner',ic:'tree',d:2.2}, cuddle:{l:'Cuddle',ic:'heart',d:1.9,k:'l'}, brush:{l:'Brush',ic:'brush',d:2.1}, play:{l:'Play ball',ic:'ball',d:2.2}, train:{l:'Teach a trick',ic:'train',d:2.4}, out:{l:'Take out',ic:'leash'}, treat:{l:'Give a treat',ic:'treat',d:1.5}, toy:{l:'Give a toy',ic:'teddy',d:1.3}, dress:{l:'Dress up',ic:'tiara',d:1.4}, join:{l:'Play',ic:'ball',d:3}, hfeed:{l:'Feed',ic:'food',d:1.2}, hwater:{l:'Give water',ic:'water',d:1.2}, hwash:{l:'Wash',ic:'tub',d:2} }, HK={f:'hfeed',q:'hwater',k:'clean',w:'hwash',e:'play',l:'cuddle',h:'hab'};
const near=(S,p)=>{ let b=null,m=9; for (const a of [...S.pets,...S.hp]) { if (a.by||['leave','basket','meet','home','toyard','shake','bye'].includes(a.m)) continue; const c=a.in?front(a.bed):[a.x,a.z], d=dist(p.x,p.z,...c)+(a.in?dist(p.x,p.z,a.x,a.z)*.05:0); if (d<(a.in?1.05:1.6)&&d<m) { m=d; b=a; } } return b; };
function findTarget(S,p) {
  const L=[], add=(k,id,l,ic,pr)=>L.push({k,id,l,ic,pr}), D=o=>dist(p.x,p.z,o.x,o.z), cnt=o=>Math.abs(p.x-o.x)<1.05&&p.z<-3.1&&inside(p), a=near(S,p), T=S.pets.find(a=>a.m==='table');
  if (p.carry&&p.carry.t!=='pet') { const t=p.carry.t;
    if (a&&(a.in||a.fr)&&a.m!=='eat'&&t==='food'&&a.f<80) add('give',a.i,'Feed '+a.n,'food',5); if (a&&(a.in||a.fr)&&a.m!=='eat'&&t==='water'&&a.q<80) add('give',a.i,'Give water to '+a.n,'water',5); if (a&&a.in&&t==='blanket'&&!a.bl) add('give',a.i,'Give '+a.n+' a blanket','blanket',5);
    if (t==='food'&&cnt(FOOD)||t==='water'&&cnt(SINK)||t==='blanket'&&cnt(WASH)) add('back',0,'Put it back',t,3);
  } else if (p.carry) { const c=byId(S,p.carry.i); if (!c) return null;
    if (D(TABLE)<1.75&&!T&&(c.vt<3||c.ill)) add('table',c.i,'Put '+c.n+' on the table','vet',9);
    if (D(TUB)<2&&c.w<85&&!S.pets.some(q=>q.m==='bath')) add('bath',c.i,'Give '+c.n+' a bath','tub',8);
    if (inYard(p)&&c.e<85) add('run',c.i,'Let '+c.n+' run!','ball',8);
    if (D(PHOTO)<1.7&&!c.ph) add('photo',c.i,'Take a photo of '+c.n,'photo',7);
    { const k=myHouse(S,p); if (k>=0&&inHome(S,k,p)) { if (c.vt>=3&&!c.ill&&hpets(S,k).length<hcap(S.hs[k])) add('settle',c.i,c.n+' lives here now','home2',9); else add('nohome',c.i,c.vt<3||c.ill?c.n+' needs the vet first':'Your house is full','home2',9); } }
    if (!inTown(p)&&c.bed>=0) add('put',c.i,'To the kennel','leash',1); else add('down',c.i,'Put '+c.n+' down','leash',0);
  } else {
    { const g=S.vis.find(v=>v.m==='pick'&&v.at&&(b=>b&&b.in&&!b.by&&dist(p.x,p.z,...front(b.bed))<1.35)(byId(S,v.gp))); if (g) add('gate',g.gp,'Open the kennel for '+g.n,'key',12); }
    for (const w of S.wild) if (!w.by&&D(w)<1.8) add(w.ok?'take':'help',w.i,w.ok?'Pick up the '+SPEC[w.s].n:ST[w.st].l+SPEC[w.s].n,w.ok?'leash':ST[w.st].ic,9-D(w)*.1);
    const v=S.vis.find(v=>v.m==='wait'&&v.q===0&&v.at); if (v&&(D(DESK)<1.75||D(v)<1.4)) add('talk',v.i,'Meet '+v.n,'letter',9);
    for (const b of S.pets) if (b.m==='basket'&&!b.by&&D(b)<1.5) add('open',b.i,'Open the basket','basket',8-D(b)*.1);
    if (T&&!T.by&&D(TABLE)<1.8) { const s=T.vt<3?STEP[T.vt]:T.ill?{k:'cure',n:0}:null; if (s) add('vet',T.i,s.n?s.n+' for '+T.n:(CURE[T.ik]||CURE.fever)+T.n,s.k,9); }
    if (a&&atHome(a)) { if (a.m!=='eat') { const q=need(a); if (q==='v') add('out',a.i,'Take '+a.n+' to the vet','sick',5); else { const k=q?HK[q]:'cuddle'; add(k,a.i,DO[k].l+' '+a.n,DO[k].ic,q?5:1); } } }
    else if (a&&a.m==='yard') { if (a.zn) add('join',a.i,ZONES[a.zn].j+a.n,a.zn,5); else add('play',a.i,'Throw the ball','ball',4); }
    else if (a&&a.fr&&a.m==='free') { const q=need(a); if (q==='v'||q==='w'||q==='h') add('out',a.i,'Pick up '+a.n,q==='v'?'sick':q==='w'?'tub':'leash',5); else { const k=q&&q!=='k'?HK[q]:'cuddle'; add(k,a.i,DO[k].l+' '+a.n,DO[k].ic,q?5:2); } }
    else if (a&&a.in&&a.m!=='eat') { const q=need(a); if (q==='v') add('out',a.i,'Take out '+a.n,'leash',7); else if (q==='k') add('clean',a.i,DO.clean.l,'poop',6); else if (q==='w'||q==='e') add('out',a.i,'Take out '+a.n,q==='w'?'tub':'leash',5); else if (q==='h') add('hab',a.i,'Set up the '+ITEMS[SPEC[a.s].hab].n.toLowerCase(),SPEC[a.s].hab,5); else add('cuddle',a.i,'Cuddle '+a.n,'heart',q==='l'?5:1); }
    else if (a&&!a.in&&a.m==='idle') add('out',a.i,'Pick up '+a.n,'leash',4);
    if (cnt(FOOD)) add('food',0,'Take food ('+FOODS.reduce((n,k)=>n+(S.stock[k]||0),0)+')','food',4); if (cnt(SINK)) add('water',0,'Take water','water',4); if (cnt(WASH)) add('blanket',0,'Take a clean blanket','blanket',4);
  }
  if (!p.carry&&dist(p.x,p.z,COMP.x+.9,COMP.z)<1.05) add('pc',0,'Look at the cameras','pc',6);
  for (const t of STORES) if (Math.abs(p.x-t.x)<1.6&&p.z>t.z&&p.z-t.z<1.5) add('store',t.k,t.n,t.ic,6);
  return L.sort((a,b)=>b.pr-a.pr)[0]||null;
}
function xp(S,n) { S.xp+=n; while (S.xp>=xpFor(S.lvl)) { S.xp-=xpFor(S.lvl); S.lvl++; ev(S,'level',0,0,S.lvl); } }
const rep=(S,n)=>{ S.rep=clamp(S.rep+n,5,100); };
function cared(S,a,k,to=100) { const was=a[k]<35, r0=ready(a); a[k]=Math.max(a[k],to); if (was) { a.h=Math.min(5,a.h+1); xp(S,1); ev(S,'heart',a.x,a.z,a.h); } else ev(S,'love',a.x,a.z,0); if (!r0&&ready(a)&&!atHome(a)) ev(S,'ready',a.x,a.z,a.n); }
const START=(S,id,k,a,d,m)=>{ const p=S.players[id]; ev(S,'act',a.x,a.z,k); a.by=id; if (m) a.m=m; p.act={k,id:a.i,t:0,d}; };
/* acción directa sobre el animal: botón principal o rueda de "More" */
function doPet(S,id,k,a) {
  const p=S.players[id]; if (!Object.hasOwn(DO,k)||p.act||p.carry||!a||near(S,p)!==a&&!((k==='play'||k==='join')&&a.m==='yard')) return; if (k==='join'&&!(a.m==='yard'&&a.zn)) return;
  if (k==='out') { if (a.m==='eat') return; if (a.rv) return ev(S,'no',0,0,[id,a.n+' is waiting for the new family']); return lift(S,id,a); }
  if (k==='clean'&&!a.in&&!atHome(a)||['hfeed','hwater','hwash'].includes(k)&&!atHome(a)&&!a.fr) return; if (k==='hfeed'&&!has(S,p,fd(a))) return ev(S,'no',0,0,[id,noFood(fd(a))]); if (k==='hab') { if (!a.in||!noHab(a)) return; const h=SPEC[a.s].hab; if (!has(S,p,h)) return ev(S,'no',0,0,[id,a.n+' needs a '+ITEMS[h].n.toLowerCase()+'. Buy it at Habitats in the mall!']); } if (k==='train'&&(a.tr>=3||a._tr>0)) return ev(S,'no',0,0,[id,a.tr>=3?a.n+' knows every trick!':a.n+' is tired. Try again soon']);
  const no=t=>ev(S,'no',0,0,[id,t]); if (k==='treat'&&!has(S,p,'treat')) return no('No treats. Buy some at the Pet Shop'); if (k==='toy'&&!TOYS.some(q=>S.stock[q]>0)) return no('No toys. Buy some at the Toy Store'); if (k==='dress'&&!HATS.some(q=>S.stock[q]>0)) return no('No outfits. Go to Pet Fashion in the mall'); if ((k==='toy'||k==='dress')&&!a.in&&!atHome(a)) return;
  a.r=Math.atan2(p.x-a.x,p.z-a.z); START(S,id,k,a,DO[k].d,k==='join'?'yard':k==='clean'||k==='toy'||k==='hab'||k==='hfeed'||k==='hwater'?'idle':k==='treat'||k==='dress'||k==='hwash'?'cuddle':k); if (k!=='clean') ev(S,'voice',a.x,a.z,a.s); else ev(S,'scrub',a.x,a.z,0);
}
/* un animal salvaje llega con comida para empezar */
function snack(S,a) { const k=fd(a); if (k!=='food'&&!a.sn) { a.sn=1; S.stock[k]=(S.stock[k]||0)+4; } }
function doAct(S,id) {
  const p=S.players[id]; if (!p||p.act) return; const t=findTarget(S,p); if (!t) return; const a=byId(S,t.id);
  if (Object.hasOwn(DO,t.k)) return doPet(S,id,t.k,a);
  if (t.k==='food'&&!FOODS.some(k=>S.stock[k]>0)) ev(S,'no',0,0,[id,noFood('food')]);
  else if (['food','water','blanket'].includes(t.k)) { p.carry={t:t.k}; ev(S,'pop',p.x,p.z,0); }
  else if (t.k==='back') { p.carry=null; ev(S,'pop',p.x,p.z,0); }
  else if (t.k==='gate') { a.r=FZ(a.bed)>0?0:Math.PI; a.m='idle'; a.z=SLOT[a.bed][1]+FZ(a.bed)*.45; START(S,id,'gate',a,1.1); }
  else if (t.k==='down') grab(S,id);
  else if (t.k==='give') { const c=p.carry.t; if (c==='food'&&!has(S,p,fd(a))) return ev(S,'no',0,0,[id,noFood(fd(a))]); p.carry=null; if (c==='blanket') { a.bl=1; cared(S,a,'l',Math.min(100,a.l+30)); } else { if (c==='food') use(S,p,fd(a)); a.m='eat'; a._e=c==='food'?'f':'q'; a._w=2.2; if (a.in) { [a.x,a.z]=[SLOT[a.bed][0]+.1,SLOT[a.bed][1]+(FZ(a.bed)>0?.35:-.35)]; a.r=FZ(a.bed)>0?0:Math.PI; } ev(S,c==='food'?'pour':'splash2',a.x,a.z,0); } }
  else if (t.k==='settle') settle(S,id,a);
  else if (t.k==='help') { const w=S.wild.find(w=>w.i===t.id); w.r=Math.atan2(p.x-w.x,p.z-w.z); START(S,id,'help',w,2); ev(S,'voice',w.x,w.z,w.s); }
  else if (t.k==='take') { const w=S.wild.find(w=>w.i===t.id); if (room(S)<1) return ev(S,'no',0,0,[id,'Every kennel is full. Buy a bed first!']); S.wild.splice(S.wild.indexOf(w),1); w.bed=freeBeds(S)[0]; w.m='held'; w.by=id; delete w.st; delete w.sp; delete w.ok; S.pets.push(w); snack(S,w); p.carry={t:'pet',i:w.i}; xp(S,3); rep(S,1); ev(S,'hello',w.x,w.z,{i:w.i,n:w.n,s:w.s,by:id,w:1}); }
  else if (t.k==='open') { const fb=freeBeds(S); if (a.bed<0) a.bed=fb.length?fb[0]:-1; a.m='held'; a.by=id; p.carry={t:'pet',i:a.i}; snack(S,a); ev(S,'hello',a.x,a.z,{i:a.i,n:a.n,s:a.s,by:id}); }
  else if (t.k==='put') { letGo(S,id); ev(S,'pop',p.x,p.z,0); }
  else if (t.k==='table') { p.carry=null; a.by=0; a.m='table'; a.x=TABLE.x; a.z=TABLE.z+(big(a)?1.5:0); a.r=big(a)?.7:0; ev(S,'pop',a.x,a.z,0); }
  else if (t.k==='vet') { const s=a.vt<3?STEP[a.vt]:{k:'cure',d:2}; START(S,id,s.k,a,s.d*(S.up.clinic?.55:1)); ev(S,s.k,a.x,a.z,0); }
  else if (t.k==='bath') { p.carry=null; a.x=TUB.x; a.z=TUB.z; a.r=0; START(S,id,'bath',a,S.up.spa?1.5:3,'bath'); ev(S,'splash',TUB.x,TUB.z,0); }
  else if (t.k==='run') { p.carry=null; a.by=0; a._nd=a.e<35; a.e=Math.min(a.e,40); a.m='yard'; a.zn=''; a._w=0; ev(S,'voice',a.x,a.z,a.s); }
  else if (t.k==='photo') { p.carry=null; a.x=PHOTO.x; a.z=PHOTO.z+.25; a.r=0; START(S,id,'photo',a,1.5,'pose'); }
  else if (t.k==='talk') { const v=S.vis.find(v=>v.i===t.id); v.by=id; v.m='talk'; ev(S,'bell',v.x,v.z,0); }
}
function finish(S,id) {
  const p=S.players[id], c=p.act, a=any(S,c.id); p.act=null; if (!a) return; a.by=0;
  if (c.k==='gate') { const v=S.vis.find(v=>v.i===a.rv&&v.m==='pick'); if (v) release(S,v,a); return; }
  if (c.k==='help') { a.ok=1; if (a.st==='sad') a.l=60; if (a.st==='hungry') a.f=60; if (a.ill&&use(S,p,'kit')) { a.ill=0; a.ik=''; ev(S,'done',a.x,a.z,'All better! The first aid kit worked'); } else if (!a.ill&&use(S,p,'treat')) { a.h=1; ev(S,'done',a.x,a.z,'Yum! It trusts you already'); } ev(S,'heart',a.x,a.z,1); return; }
  if (STEP.some(s=>s.k===c.k)) { const r0=ready(a); a.vt++; xp(S,1); ev(S,'done',a.x,a.z,STEP.find(s=>s.k===c.k).n+' done!'); if (c.k==='exam'&&a.ill) ev(S,'done',a.x,a.z,a.n+' '+(ILLN[a.ik]||'is sick')+' and needs medicine'); if (!r0&&ready(a)) ev(S,'ready',a.x,a.z,a.n); if (a.vt>=3&&!a.ill) goHome(S,a); }
  else if (c.k==='cure') { a.ill=0; a.ik=''; a._im=200; for (const k of NK) a[k]=Math.max(a[k],60); xp(S,2); ev(S,'done',a.x,a.z,a.n+' will rest and get better'); const u=S.pets.filter(q=>q.m==='rec').map(q=>q._b); a._b=u.includes(0)?1:0; if (u.length>=2) goHome(S,a); else { a.m='rec'; [a.x,a.z]=RECO[a._b]; a._w=14; a.r=Math.PI; } }
  else if (c.k==='bath') { a.x=TUB.x+1.6; a.z=TUB.z-.7; a.r=.3; ev(S,'clean',a.x,a.z,0); cared(S,a,'w'); if (use(S,p,'soap')) a.so=today(S)+1; a.m='shake'; a._w=1.5; }
  else if (c.k==='photo') { a.ph=1; xp(S,1); ev(S,'flash',a.x,a.z,a.n); goHome(S,a); }
  else if (c.k==='join') { a.m='yard'; a._w=Math.max(a._w||0,2.5); a.l=Math.min(100,a.l+25); a.e=Math.min(96,a.e+25); xp(S,1); ev(S,'heart',a.x,a.z,1); }
  else { const y=c.k==='play'&&!a.in&&!atHome(a)&&!a.fr; a.m=y?'yard':a.fr?'free':'idle'; if (c.k==='hab'&&use(S,p,SPEC[a.s].hab)) { const r0=ready(a); a.hb=1; a.l=100; xp(S,3); ev(S,'dress',a.x,a.z,[a.n,ITEMS[SPEC[a.s].hab].n]); if (!r0&&ready(a)) ev(S,'ready',a.x,a.z,a.n); } a._w=1.2; if (c.k==='hfeed'&&use(S,p,fd(a))) { a.m='eat'; a._e='f'; a._w=2.2; } if (c.k==='hwater') { a.m='eat'; a._e='q'; a._w=1.8; } if (c.k==='hwash') { ev(S,'clean',a.x,a.z,0); cared(S,a,'w'); } if (c.k==='play'&&atHome(a)) { a.e=100; } if (c.k==='clean') cared(S,a,'k'); if (c.k==='treat'&&use(S,p,'treat')) { a.f=Math.min(100,a.f+15); cared(S,a,'l',Math.min(100,a.l+40)); } if (c.k==='toy'||c.k==='dress') { const L=c.k==='toy'?TOYS:HATS, f=c.k==='toy'?'ty':'hat', j=L.indexOf(a[f]), n=[...L.slice(j+1),...L.slice(0,j+1)].find(q=>S.stock[q]>0&&q!==a[f]); if (n) { use(S,p,n); if (a[f]) S.stock[a[f]]=(S.stock[a[f]]||0)+1; a[f]=n; cared(S,a,'l',Math.min(100,a.l+30)); ev(S,'dress',a.x,a.z,[a.n,ITEMS[n].n]); } } if (c.k==='cuddle') cared(S,a,'l'); if (c.k==='brush') { cared(S,a,'l',Math.min(100,a.l+25)); a.w=Math.min(100,a.w+20); } if (c.k==='play') { cared(S,a,'e',Math.min(100,a.e+(y?45:20))); a.l=Math.min(100,a.l+10); } if (c.k==='train') { a.tr++; a._tr=45; xp(S,2); ev(S,'trick',a.x,a.z,[a.n,a.tr]); } }
}
function buy(S,id,k,v) {
  const no=t=>ev(S,'no',0,0,[id,t]), pay=(o,f)=>{ if (S.lvl<(o.l||1)) return no('You need level '+o.l); if (o.req&&!S.up[o.req]) return no('First buy: '+UPS[o.req].n); if (S.money<o.p) return no('You need $'+Math.ceil(o.p-S.money)+' more'); S.money-=o.p; f(); ev(S,'bought',0,0,[id,o.n]); };
  if (k==='bed'&&int(v,0,5)) { let i=SLOT.findIndex((_,j)=>S.beds[j]<0&&slotOpen(S,j)); if (i<0) { let m=9; S.beds.forEach((b,j)=>{ if (slotOpen(S,j)&&b<m) { m=b; i=j; } }); if (m>=v) return no(S.up.row4?'All your beds are nicer than this one':'Every kennel is full. Buy a new kennel row in Upgrades!'); }
    pay(BEDS[v],()=>{ S.beds[i]=v; for (const a of S.pets) if (a.bed<0&&a.m!=='leave') { a.bed=i; if (a.m==='idle') goHome(S,a); break; } ev(S,'built',SLOT[i][0],SLOT[i][1],0); }); }
  else if (k==='up'&&Object.hasOwn(UPS,v)&&!S.up[v]) pay(UPS[v],()=>{ S.up[v]=1; const q=ZONES[v]||{x:DOORX,z:-1}; ev(S,'built',q.x,q.z,1); });
  else if (k==='hup'&&Object.hasOwn(HUPS,v)) { const q=myHouse(S,S.players[id]), h=S.hs[q]; if (h&&!h.up[v]) pay(HUPS[v],()=>{ h.up[v]=1; ev(S,'built',HX[q],HZ-2,1); }); }
  else if (k==='paint'&&int(v,0,5)) { const h=S.hs[myHouse(S,S.players[id])]; if (h) { if (h.oc.includes(v)) h.c=v; else pay(PAINT[v],()=>{ h.oc.push(v); h.c=v; }); } }
  else if (k==='fit'&&int(v,0,FITS.length-1)) { const f=()=>{ S.players[id].fit=v; ev(S,'fit',S.players[id].x,S.players[id].z,[id,FITS[v].n]); }; if (v<6||S.fits.includes(v)) f(); else pay(FITS[v],()=>{ S.fits.push(v); f(); }); }
  else if (k==='deco'&&Object.hasOwn(DECO,v)&&!S.deco.includes(v)) pay(DECO[v],()=>S.deco.push(v));
  else if (k==='item'&&Object.hasOwn(ITEMS,v)) { const p=S.players[id], o=ITEMS[v], q=STORES.find(q=>dist(p.x,p.z,q.x,q.z)<2.6); if (!q||!q.items.includes(v)) return; if (o.svc) { const a=p.carry&&p.carry.t==='pet'&&byId(S,p.carry.i); if (!a) return no('Bring a pet with you!'); if (v==='class'&&a.tr>=3) return no(a.n+' knows every trick!'); if (S.money<o.p) return no('You need $'+Math.ceil(o.p-S.money)+' more'); S.money-=o.p; if (v==='class') { a.tr++; ev(S,'trick',p.x,p.z,[a.n,a.tr]); } else { a.w=100; cared(S,a,'l'); ev(S,'clean',p.x,p.z,0); } return; }
    const free=FOODS.includes(v)&&!has(S,p,v)&&S.money<o.p; if (v==='cone'&&!S.pets.some(a=>a.in)) return no('No pets in the kennels yet'); if (!free&&S.money<o.p) return no('You need $'+Math.ceil(o.p-S.money)+' more'); if (!free) S.money-=o.p; if (v==='cocoa') p.fast=75; else if (v==='guest') S.buf={...S.buf,wait:today(S)+1}; else if (v==='bouq') S.buf={...S.buf,pay:today(S)+1}; else if (v==='vita') S.buf={...S.buf,vita:today(S)+1}; else if (v==='cake') { for (const a of S.pets) if (!['basket','leave','bye'].includes(a.m)) cared(S,a,'l'); } else if (v==='cone') { for (let i=0;i<2;i++) S.vis.push(newVisitor(S)); ev(S,'visitor',DOORX,-5,0); } else { const t=o.as||v; p.bag[t]=(p.bag[t]||0)+o.q; } ev(S,'bought',0,0,[id,free?'A gift from the shop. '+o.n:o.n]); }
  else if (Object.hasOwn(STYLE,k)&&int(v,0,STYLE[k].length-1)) { if (S.own[k].includes(v)) S.look[k]=v; else pay(STYLE[k][v],()=>{ S.own[k].push(v); S.look[k]=v; }); }
}
const canGo=a=>ready(a)&&!a.by&&!a.rv&&!['meet','table','bath','pose','shake'].includes(a.m);
/* tu decisión: sin animal es "hoy no" */
function decide(S,id,vid,pid) {
  const v=S.vis.find(v=>v.i===vid); if (!v||v.by!==id||v.m!=='talk') return; const R=S.pets.filter(canGo);
  if (!pid) {
    const bad=isBad(v), fit=R.some(a=>badness(a.nd,v)===0); leave(S,v); v.sad=bad||fit?1:0;
    if (bad) { rep(S,3); xp(S,3); ev(S,'said',v.x,v.z,[id,'Good call! That was not a safe home.',1]); } else if (fit) { rep(S,-3); ev(S,'said',v.x,v.z,[id,v.n+' was a good family. Look at the pictures!',0]); } else { xp(S,2); ev(S,'said',v.x,v.z,[id,'Good idea. That was not the right home.',1]); }
    return;
  }
  const a=R.find(a=>a.i===pid); if (!a) return; a.rv=v.i; v.gp=a.i; v.by=0; v.m='pick'; v.q=0; v.at=0; v._q=-2; v.pat=100; xp(S,2); if (!a.in) goHome(S,a); ev(S,'said',v.x,v.z,[id,"Yes! Now open "+a.n+"'s kennel for "+v.n,1]);
}
/* se abre la jaula: el animal sale, lo acarician, le ponen la correa y se van juntos hasta salir del pueblo */
function release(S,v,a) { const f=a.bed>=0?[SLOT[a.bed][0],front(a.bed)[1]+FZ(a.bed)*.15]:[a.x,a.z]; a.m='bye'; a.by=0; a.fr=0; a.zn=''; a.in=0; a._p=a.bed>=0?[f]:[]; v.m='greet'; v._w=3.6; v._h=0; ev(S,'gate',a.x,a.z,a.n); }
function deal(S,v,a) {
  const b=badness(a.nd,v), $=feeOf(S,a), h=SPEC[a.s].hab; S.money+=$; xp(S,4+(SPEC[a.s].wild?3:0)); leave(S,v); v.pet=a.i; if (a.hb) S.stock[h]=(S.stock[h]||0)+1; Object.assign(a,{m:'leave',zn:'',vi:v.i,rv:0,in:0,bed:-1,by:0,hb:0}); ev(S,'adopt',v.x,v.z,[a.n,v.n,$]);
  let fate=''; if (b>1) fate=isBad(v)?SPEC[a.s].wild&&Math.random()<.4?'circus':pick(FOR[PASTBAD.includes(v.past)&&(!PLAN[v.plan].bad||Math.random()<.5)?v.past:v.plan]):a.nd.includes('ranch')&&v.home!=='ranch'?pick(['police','police','ran']):pick(['box','hurt','ran','thin']);
  const why=(NEED[a.nd.find(k=>!NEED[k].ok(v))]||{}).miss||'';
  S.post.push({t:rnd(45,65),v:v.n,k:v.k,res:b===0?2:b===1?1:0,fate,why,$:Math.round($*.5),a:{...JSON.parse(JSON.stringify(a)),m:'basket',by:0,vi:0}});
}
const EDGE=43.4; function leave(S,v) { v.by=0; v.m='out'; v._p=[...route(S,v.x,v.z,DOORX,-4),[DOORX,-5.7],[DOORX,-17.4],[EDGE,-17.4]]; }
/* conocerse antes: el animal muestra si se siente bien con esa familia */
function meet(S,id,vid,pid) { const v=S.vis.find(v=>v.i===vid), a=S.pets.find(a=>a.i===pid&&canGo(a)); if (!v||v.by!==id||v.m!=='talk'||!a||v.met[pid]) return; v.by=0; v.m='meet'; v.mp=pid; v._w=5; v._p=route(S,v.x,v.z,MEET.x+.7,MEET.z); a.m='meet'; a.in=0; a.by=0; const f=a.bed>=0?front(a.bed):[a.x,a.z]; [a.x,a.z]=f; a._p=route(S,...f,MEET.x-.6,MEET.z); a._t=0; }
function handle(S,id,m) {
  const p=S.players[id]; if (!p||!m) return;
  if (m.t==='p') { if (num(m.x)&&num(m.z)&&!p.act) { [p.x,p.z]=collide(S,m.x,m.z); p.r=num(m.r)?m.r:0; p.mv=m.mv?1:0; } else p.mv=0; }
  else if (m.t==='a') doAct(S,id);
  else if (m.t==='g') grab(S,id);
  else if (m.t==='do') doPet(S,id,m.k,byId(S,m.i));
  else if (m.t==='buy') buy(S,id,m.k,m.v);
  else if (m.t==='dec') decide(S,id,m.v,m.p);
  else if (m.t==='invite'&&int(m.k,0,NPCS.length-1)) { if (S.asked[m.k]===S.day) return; S.asked[m.k]=S.day; if (S.vis.some(v=>v.k===NPCS[m.k].look)||!S.pets.some(a=>a.in)) return; const v=newVisitor(S); v.k=NPCS[m.k].look; v.n=NPCS[m.k].n; S.vis.push(v); ev(S,'visitor',DOORX,-5,0); }
  else if (m.t==='meet') meet(S,id,m.v,m.p);
  else if (m.t==='later') { for (const v of S.vis) if (v.by===id) { v.by=0; v.m='wait'; } }
  else if (m.t==='name') { const a=byId(S,m.i), n=typeof m.n==='string'?m.n.replace(/[^\p{L}\p{N} ]/gu,'').trim().slice(0,12):''; if (a&&n) a.n=n; }
  else if (m.t==='send'&&(m.k==='f'||m.k==='q')) { const k=myHouse(S,p), h=S.hs[k]; if (!h||!h.up.bowls) return; let n=0; for (const a of hpets(S,k)) if (a[m.k]<70&&!a.by&&a.m!=='eat') { if (m.k==='f'&&!use(S,p,fd(a))) { ev(S,'no',0,0,[id,noFood(fd(a))]); continue; } a.m='eat'; a._e=m.k; a._w=2.2; a._p=null; a.mv=0; n++; } if (n) ev(S,m.k==='f'?'pour':'splash2',HX[k],HZ-2,0); }
  else if (m.t==='hint'&&num(m.i)) p.hint=m.i;
  else if (m.t==='goh') p.goh=m.v?1:0;
  else if (m.t==='em'&&int(m.k,1,4)) { p.em=m.k; p._em=2.6; }
}
function newVisitor(S) {
  const R=S.pets.filter(ready), aim=R.length?pick(R):null; let v;
  for (let n=0;n<40;n++) { v={home:Math.random()<(aim&&SPEC[aim.s].wild?.5:.07)?'ranch':Math.random()<.5?'yard':'flat',time:pick(['home','eve','away']),fam:pick(['kids','alone','granny','dog','cat']),plan:'life',past:'first'}; if (!aim||Math.random()>.62||badness(aim.nd,v)===0) break; }
  const red=Math.random()<.5&&S.homes>0, w=Math.random(); v.plan=pick(Object.keys(PLAN).filter(k=>!!PLAN[k].bad===(red&&w<.65))); v.past=pick(Object.keys(FACT.past).filter(k=>PASTBAD.includes(k)===(red&&w>.4)));
  /* recorre las jaulitas antes de decidir a quién quiere */
  const inn=S.pets.filter(a=>a.in&&a.bed>=0), T=inn.sort(()=>Math.random()-.5).slice(0,3); if (aim&&aim.in&&!T.includes(aim)) T.splice(T.length>2?2:T.length,1,aim); const just=!aim||Math.random()<.2, und=!just&&aim.in&&inn.length>2&&Math.random()<.6;
  /* indecisos: miran varios, vuelven a alguno y al final eligen */
  if (und) { const O=inn.filter(a=>a!==aim).slice(0,2+(Math.random()*4|0)); T.length=0; T.push(...O); T.splice(1+(Math.random()*O.length|0),0,aim); if (O.length>2&&Math.random()<.5) T.push(O[0]); if (T[T.length-1]!==aim) T.push(aim); } const u=S.vis.map(q=>q.n);
  return Object.assign(v,{i:S.nid++,n:pick(VNAMES.filter(n=>!u.includes(n))),k:Math.random()*1e4|0,fav:just||!aim?0:aim.i,just:just?1:0,und:und?1:0,tour:T.map(a=>a.i),x:PATH[0][0],z:PATH[0][1],r:0,m:'in',q:0,pat:100,by:0,mv:1,at:0,met:{},_p:PATH.slice(1)});
}
function walk(o,x,z,sp,dt) { const d=dist(o.x,o.z,x,z); if (d<.06) { o.mv=0; return true; } const k=Math.min(d,sp*dt); o.r=Math.atan2(x-o.x,z-o.z); o.x+=(x-o.x)/d*k; o.z+=(z-o.z)/d*k; o.mv=1; return d-k<.06; }
const trail=(o,sp,dt)=>{ if (!o._p||!o._p.length) { o.mv=0; return true; } if (walk(o,...o._p[0],sp,dt)) o._p.shift(); if (!o._p.length) { o.mv=0; return true; } return false; };

function step(S,dt) {
  S.T+=dt; S._wild-=dt; if (S._wild<=0) { S._wild=S.wild.length<3?.2:rnd(22,38); if (S.wild.length<6) stray(S); }
  S.t+=dt/DAY; if (S.t>=1) { S.t-=1; S.day++; S.stock.food=(S.stock.food||0)+3; const hh=S.hp.filter(a=>!need(a)).length*3, g=10+Math.round(stars(S)*6)+(S.up.donate?20:0)+hh; S.money+=g; ev(S,'day',0,0,[S.day,g]); }
  const fb=freeBeds(S), bk=S.pets.filter(a=>a.m==='basket').length; S._arr-=dt;
  if (S._arr<=0) { S._arr=rnd(38,60); if (fb.length&&bk<4) { let a=newPet(S); if (big(a)&&S.pets.filter(q=>q.m==='basket'&&big(q)).length>1) { S.nid--; a=newPet(S,pick(KINDS.filter(k=>!SPEC[k].big&&SPEC[k].l<=S.lvl))); } if (S.lvl>=2&&Math.random()<.4) makeIll(a); if (Math.random()<.35) a.w=rnd(8,28); basket(S,a,fb[0]); ev(S,'arrive',a.x,a.z,0); if (S.first<2) S._arr=30; } }
  S._vis-=dt; if (S._vis<=0) { S._vis=rnd(16,26)-S.rep*.08-(S.up.garden?6:0); if (S.vis.filter(v=>v.m!=='out').length<(S.pets.length>9?5:4)&&!isNight(S)&&S.pets.some(a=>a.in)&&(S.pets.some(ready)||Math.random()<.35)) { S.vis.push(newVisitor(S)); ev(S,'visitor',DOORX,-5,0); } }
  let q=0; for (const v of S.vis) if (['wait','talk'].includes(v.m)) v.q=q++;
  for (const v of [...S.vis]) {
    if (v.m==='in') { if (trail(v,1.9,dt)) { v.m='tour'; v._w=0; v._p=null; } }
    else if (v.m==='tour') { v.look=0; if (v._go) { if (trail(v,1.9,dt)) { const a=byId(S,v.tour[0]); if (a&&a.in) { v.r=FZ(a.bed)>0?Math.PI:0; v.look=v.und&&v.tour.length>1?3:a.i===v.fav?2:1; } v._w-=dt; if (v._w<=0||!a||!a.in) { v._go=0; v.tour.shift(); } } }
      else { const a=byId(S,v.tour[0]); if (a&&a.in) { const f=front(a.bed); v._p=route(S,v.x,v.z,f[0]+rnd(-.25,.25),f[1]+(FZ(a.bed)>0?.55:-.55)); v._go=1; v._w=a.i===v.fav?4.5:rnd(2.5,4); } else if (v.tour.length) v.tour.shift(); else if (v.just) { const g=(5+Math.round(stars(S)*2))*(S.up.donate?2:1); S.money+=g; ev(S,'tip',v.x,v.z,g); leave(S,v); } else { v.m='wait'; v.q=9; v._q=-1; } } }
    else if (v.m==='wait') { if (v._q!==v.q) { v._q=v.q; v._p=route(S,v.x,v.z,...QUEUE[Math.min(2,v.q)]); } v.at=trail(v,1.9,dt)?1:0; if (v.at) { v.r=v.q?1:1.57; if (v.q===0) v.pat-=dt*(S.up.sofa?.6:1)*(buff(S,'wait')?.5:1); if (v.pat<=0) { leave(S,v); v.sad=1; rep(S,-2); ev(S,'tired',v.x,v.z,v.n); } } }
    else if (v.m==='talk') { v.mv=0; const p=S.players[v.by]; if (p) v.r=Math.atan2(p.x-v.x,p.z-v.z); else { v.by=0; v.m='wait'; } }
    else if (v.m==='pick') { const a=byId(S,v.gp); if (!a||a.rv!==v.i) { leave(S,v); continue; } if (a.m==='idle'&&!a.in&&a.bed<0||a.in&&a.bed>=0||a.m==='home') { const g=a.bed>=0?[SLOT[a.bed][0]-.8,front(a.bed)[1]+FZ(a.bed)*.1]:[a.x-.85,a.z+.2], key=g.join(); if (v._q!==key) { v._q=key; v._p=route(S,v.x,v.z,...g); } } v.at=trail(v,1.9,dt)?1:0; if (v.at) { v.r=a.bed>=0?(FZ(a.bed)>0?Math.PI-.6:.6):1.2; if (a.bed<0&&!a.in&&a.m==='idle'&&!a.by) release(S,v,a); else v.pat-=dt*.5; if (v.pat<=0&&!a.by) { a.rv=0; leave(S,v); v.sad=1; rep(S,-2); ev(S,'tired',v.x,v.z,v.n); } } }
    else if (v.m==='greet') { const a=byId(S,v.gp); v.mv=0; if (!a||a.m!=='bye') { leave(S,v); continue; } v.r=Math.atan2(a.x-v.x,a.z-v.z); if (!a._p||!a._p.length) { a.r=Math.atan2(v.x-a.x,v.z-a.z); v._w-=dt; if ((v._h-=dt)<0) { v._h=1; ev(S,'love',a.x,a.z,0); } if (v._w<=0) deal(S,v,a); } }
    else if (v.m==='meet') { const a=byId(S,v.mp); if (!a||a.m!=='meet') { v.m='wait'; v._q=-1; continue; } const u=trail(v,1.9,dt); if (u&&!a._p.length) { v.r=-1.57; a.r=1.57; const b=badness(a.nd,v); if (v._w===5) ev(S,'voice',a.x,a.z,a.s); v._w-=dt; v.mood=b===0?2:b===1?1:0; if (v._w<=0) { v.met[a.i]=v.mood+1; v.mood=undefined; ev(S,'met',a.x,a.z,[a.n,v.n,b===0?2:b===1?1:0]); goHome(S,a); v.m='wait'; v._q=-1; v.pat=Math.max(v.pat,50); } } }
    else if (v.m==='out') { const a=v.pet&&byId(S,v.pet); if (a&&dist(a.x,a.z,v.x,v.z)>(big(a)?2.4:1.7)) { v.mv=0; v.r=Math.atan2(a.x-v.x,a.z-v.z); } else if (trail(v,1.8,dt)) { S.vis.splice(S.vis.indexOf(v),1); if (a) S.pets.splice(S.pets.indexOf(a),1); } }
  }
  for (const o of [...S.post]) { o.t-=dt; if (o.t>0) continue; S.post.splice(S.post.indexOf(o),1); const a=o.a, F=FATE[o.fate], put=x=>{ S.album.push({n:a.n,s:a.s,c:a.c,b:a.b,v:o.v,k:o.k,ok:x}); if (S.album.length>90) S.album.shift(); };
    if (o.res===2) { S.homes++; put(2); S.money+=o.$; rep(S,5); xp(S,6); } else if (o.res===1) { S.homes++; put(1); rep(S,-1); } else if (F&&F.gone) { put(0); rep(S,-10); } else { rep(S,-6); a.h=1; a.f=a.q=a.l=22; if (o.fate==='box'||o.fate==='thin'||o.fate==='police') a.w=10; a.ill=0; if (F&&F.ill) makeIll(a,HURT.includes(o.fate)?'hurt':pick(['fever','cold','spots'])); const f=freeBeds(S); basket(S,a,f.length?f[0]:-1); }
    ev(S,'post',0,0,{res:o.res,fate:o.fate,n:a.n,s:a.s,c:a.c,b:a.b,v:o.v,k:o.k,why:o.why,$:o.$}); }
  /* animales */
  const ease=clamp(4.5/Math.max(1,S.pets.length)*(1+.5*(Object.keys(S.players).length-1)),.2,1);      /* con más animales, cada uno pide menos seguido */
  for (const a of [...S.pets]) {
    if (a.m==='basket') continue;
    if (a.m==='bye') { trail(a,big(a)?1.5:1.2,dt); continue; }
    if (a.m==='leave') { const v=S.vis.find(v=>v.i===a.vi); if (!v) { S.pets.splice(S.pets.indexOf(a),1); continue; } const d=dist(a.x,a.z,v.x,v.z); const g=big(a)?1.55:1.05; if (d>g) walk(a,v.x,v.z,d>g+.5?3.2:1.85,dt); else a.mv=0; continue; }
    const cm=a.bed>=0?S.beds[a.bed]:0, k=dt*(a.m==='sleep'?.5:1)*(1-cm*.05)*ease; if (a._im>0) a._im-=dt; if (a._tr>0) a._tr-=dt; a.f=Math.max(0,a.f-k*.42*rate(a,'f')*(S.up.kitchen?.7:1)); a.q=Math.max(0,a.q-k*.48*rate(a,'q')*(S.up.kitchen?.8:1)*(S.up.water?.35:1)); a.w=Math.max(0,a.w-k*.16*rate(a,'w')*(a.so>today(S)?.15:1)); a.l=Math.max(0,a.l-k*.3*rate(a,'l')*(a.bl?.65:1)*(a.ty?.75:1)); if (a.m!=='yard') a.e=Math.max(0,a.e-k*.22*rate(a,'e')*(1-zonesOf(S).length*.05)*(a.ty?.7:1)); if (a.in) { const o=a.k; a.k=Math.max(0,a.k-k*.4*(S.up.robot?.3:1)); if (o>=35&&a.k<35) a.bl=0; }
    if (!a.ill&&a.vt>=3&&(a.k<=0||a.f<=0||a.q<=0)&&!(a._im>0)&&!buff(S,'vita')&&S.pets.filter(q=>q.ill).length<2&&Math.random()<dt/90) { makeIll(a,pick(['fever','cold','spots'])); ev(S,'ill',a.x,a.z,a.n+' '+ILLN[a.ik]); }
    if (a.m==='held') { const p=S.players[a.by]; if (p&&p.mv&&!inside(p)) { if (a.e<35) a._wk=1; a.e=Math.min(100,a.e+dt*7); if (a._wk&&a.e>=99) { a._wk=0; a.e=30; cared(S,a,'e'); } } if (!p) toCage(S,a); else if (!p.carry||p.carry.i!==a.i) goHome(S,a); else if (LEASH.includes(a.s)) { const d=dist(a.x,a.z,p.x,p.z); if (d>5) { a.x=p.x; a.z=p.z; } else if (d>(big(a)?1.45:1.05)) walk(a,p.x,p.z,Math.min(11,2.2+d*2.6),dt); else a.mv=0; } else { a.x=p.x; a.z=p.z; a.r=p.r; } continue; }
    if (a.m==='home'||a.m==='meet') { a._t=(a._t||0)+dt; const done=trail(a,2.6,dt); if (a.m==='home'&&(done||a._t>25)) { if (a.bed>=0) { a.m='idle'; a.in=1; a.x=SLOT[a.bed][0]; a.z=SLOT[a.bed][1]+(FZ(a.bed)>0?.4:-.4); a._w=1; ev(S,'pop',a.x,a.z,0); } else { a.m='idle'; } } continue; }
    if (a.m==='rec') { a.mv=0; a._w-=dt; if (a._w<=0) { ev(S,'done',a.x,a.z,a.n+' feels great again!'); [a.x,a.z]=[RECO[a._b][0],2.35]; goHome(S,a); } continue; }
    if (a.m==='shake') { a.mv=0; a._w-=dt; if (a._w<=0) goHome(S,a); continue; }
    if (a.m==='toyard') { a._t=(a._t||0)+dt; if (trail(a,2.4,dt)||a._t>25) { a.m='yard'; a.zn=''; a._w=0; a.x=clamp(a.x,YARD.a+.5,YARD.b-.5); a.z=clamp(a.z,YARD.c+.5,YARD.d-.4); } continue; }
    if (a.m==='yard') { if (a.by) { a.mv=0; continue; } a.e=Math.min(100,a.e+dt*(a.zn?4:2.4)); if (a.zn) a.l=Math.min(100,a.l+dt*2.5); a._w-=dt;
      if (a.zn) { a.mv=0; if (a._w<=0) { const q=ZONES[a.zn]; a.zn=''; a.z=clamp(q.z+1.5,YARD.c+.5,YARD.d-.4); a._w=0; } continue; }
      if (a.e>=100) { if (a._nd) { a.e=30; cared(S,a,'e'); a._nd=0; } goHome(S,a); continue; }
      if (a._w<=0||walk(a,a.tx,a.tz,2.4,dt)) { if (a._zg&&dist(a.x,a.z,a.tx,a.tz)<.3) { a.zn=a._zg; a._zg=''; a._w=rnd(7,11); const q=ZONES[a.zn]; a.x=q.x+(a.i%2?.55:-.55); a.z=q.z; a.r=0; ev(S,'zone',a.x,a.z,[a.zn,a.n]); continue; } a._w=5; a._zg=''; const Z=zonesOf(S).filter(k=>S.pets.filter(b=>b!==a&&(b.zn===k||b._zg===k)).length<2); if (Z.length&&Math.random()<.85) { a._zg=pick(Z); const q=ZONES[a._zg]; a.tx=q.x+(a.i%2?.4:-.4); a.tz=q.z+(a._zg==='slide'?1.1:.9); a._w=9; } else [a.tx,a.tz]=collide(S,rnd(YARD.a+.8,YARD.b-.8),rnd(YARD.c+.7,YARD.d-.6),.35); } [a.x,a.z]=collide(S,a.x,a.z,.26); a.x=clamp(a.x,YARD.a+.4,YARD.b-.4); a.z=clamp(a.z,YARD.c+.4,YARD.d-.3); continue; }
    if (a.m==='free'&&!a.by) { a.mv=0; if (out(a)&&!inYard(a)&&inTown(a)) a._w=(a._w||0)-dt; else a._w=9; if (a._w<=0||Math.min(a.f,a.q)<=0) goHome(S,a); continue; }
    if (a.by||a.m==='table'||a.m==='pose') { a.mv=0; continue; }
    if (a.m==='eat') { a.mv=0; a._w-=dt; if (a._w<=0) { a.m=a.fr?'free':'idle'; a._w=9; cared(S,a,a._e||'f'); if (a.in) a._w=1; } continue; }
    if (!a.in) { a.mv=0; if (a.bed>=0) goHome(S,a); else { const f=freeBeds(S); if (f.length) goHome(S,a); } continue; }
    /* dentro de la jaulita */
    const [cx,cz]=SLOT[a.bed], fz=FZ(a.bed)>0?1:-1; a._w=(a._w??rnd(1,3))-dt; const vis=S.vis.some(v=>v.m==='tour'&&v._go&&v.look&&v.tour[0]===a.i);
    if (vis&&a.m!=='walk'&&a._see!==1) { a._see=1; a.m='walk'; a.tx=cx+.1; a.tz=cz+fz*.5; a._goal=''; a._w=5; } else if (!vis) a._see=0;
    if (a.m==='walk') { if (walk(a,a.tx,a.tz,.75,dt)) { a.m=a._goal||'idle'; a._w=a._goal?rnd(10,20):rnd(2,6); a.r=a._goal?(fz>0?0:Math.PI):fz>0?rnd(-.6,.6):Math.PI+rnd(-.6,.6); a._goal=''; } }
    else if (a._w<=0) { a.m='walk'; if (Math.random()<(isNight(S)?.85:.28)) { a._goal='sleep'; a.tx=cx-.3; a.tz=cz-fz*.25; } else { a._goal=''; a.tx=cx+rnd(-.42,.42); a.tz=cz+rnd(.15,.55)*fz; } }
    else a.mv=0;
  }
  /* recreo: con zonas de juego, los animales de las jaulitas salen solos al patio y vuelven */
  S._rc=(S._rc??8)-dt; if (S._rc<=0) { S._rc=rnd(9,16); const Z=zonesOf(S), n=S.pets.filter(a=>a.m==='yard'||a.m==='toyard').length; if (Z.length&&n<Math.min(6,Z.length+1)&&!isNight(S)) { const L=S.pets.filter(a=>a.in&&!a.by&&!a.rv&&['idle','walk'].includes(a.m)&&a.vt>=3&&!a.ill&&a.f>35&&a.q>35&&a.e<92&&!S.vis.some(v=>v.fav===a.i||v.m==='tour'&&v.tour[0]===a.i)); if (L.length) { const a=pick(L); a._nd=0; a.in=0; a.m='toyard'; a._t=0; [a.x,a.z]=front(a.bed); a._p=route(S,a.x,a.z,YARD.b-1,GATEZ); ev(S,'recess',a.x,a.z,a.n); } } }
  /* animales que viven con cada jugador: piden cuidados más despacio, y solo cuando su dueño está jugando */
  for (const a of [...S.hp]) {
    const h=S.hs[a.hm], P=Object.values(S.players); if (a.by&&!S.players[a.by]) { a.by=0; a.m='idle'; } if (!P.some(p=>p.u===h.u)) { a.mv=0; continue; } if (a._tr>0) a._tr-=dt;
    const t=dt*(a.m==='sleep'?.6:1); a.f=Math.max(0,a.f-t*.11*(h.up.bowls?.8:1)); a.q=Math.max(0,a.q-t*.12*(h.up.bowls?.8:1)); a.k=Math.max(0,a.k-t*.09); a.w=Math.max(0,a.w-t*.05); a.l=Math.max(0,a.l-t*.085*(h.up.toys?.6:1)*(a.ty?.75:1)); a.e=Math.max(0,a.e-t*.08*(h.up.garden?.4:1));
    const lo=Math.min(...NK.map(k=>a[k])); if (lo<15&&!a.al) { a.al=1; ev(S,'alarm',0,0,[h.u,a.n,need(a)]); } else if (lo>=35&&a.al) a.al=0; if (lo<=0&&!a.ill&&Math.random()<dt/150) { makeIll(a,pick(['fever','cold','spots'])); a.al=1; ev(S,'alarm',0,0,[h.u,a.n,'v']); }
    if (a.by) { a.mv=0; continue; } if (a.m==='eat') { a.mv=0; a._w-=dt; if (a._w<=0) { a.m='idle'; a._w=1; cared(S,a,a._e||'f'); } continue; }
    if (a.m==='walk') { a._t=(a._t||0)+dt; if (trail(a,a._run?2.4:1,dt)||a._t>14) { a.mv=0; a.m=a._goal||'idle'; a._w=a._goal==='sleep'?rnd(12,25):a._goal?rnd(5,9):rnd(2,6); a._goal=''; } continue; }
    a.mv=0; a._w=(a._w??rnd(1,4))-dt; if (a._w>0) continue; const b=hbox(h,a.hm), u=Math.random(); a._goal=u<(isNight(S)?.8:.25)?'sleep':u>.8?'play':''; a._run=Math.random()<.25; let x=rnd(b.L+.7,b.R-.7), z=rnd(HB0+2.6,HZ-.8); if (h.up.garden&&a._goal!=='sleep'&&Math.random()<.4) { x=rnd(HX[a.hm]-4,HX[a.hm]+4); z=rnd(-5.4,-2.4); } a._p=route(S,a.x,a.z,x,z); a._t=0; a.m='walk';
  }
  /* voluntaria: reparte comida y agua */
  if (S.up.vol) { const o=S.vol=S.vol||{x:-6,z:1,r:0,mv:0,c:''}; if (o._id) { const a=byId(S,o._id); if (!a||!a.in||a.by||a.m==='eat') { o._id=0; o.c=''; } else if (o._s===0) { if (trail(o,2.4,dt)) { o._s=1; o.c=o._k==='f'?'food':'water'; o._p=route(S,o.x,o.z,...front(a.bed)); } } else if (trail(o,2.4,dt)) { if (o._k==='f'&&!(S.stock[fd(a)]-->0)) { S.stock[fd(a)]=0; o._id=0; o.c=''; } else { a.m='eat'; } a._e=o._k; a._w=2.2; a.x=SLOT[a.bed][0]+.1; a.z=SLOT[a.bed][1]+(FZ(a.bed)>0?.35:-.35); a.r=FZ(a.bed)>0?0:Math.PI; o._id=0; o.c=''; o._w=3; } } else { o.mv=0; o._w=(o._w||0)-dt; if (o._w<=0) { o._w=1; const a=S.pets.filter(a=>a.in&&!a.by&&a.m!=='eat'&&(a.q<34||a.f<34&&S.stock[fd(a)]>0)).sort((a,b)=>Math.min(a.f,a.q)-Math.min(b.f,b.q))[0]; if (a) { o._id=a.i; o._k=a.f<34&&S.stock[fd(a)]>0&&(a.f<a.q||a.q>=34)?'f':'q'; o._s=0; const g=o._k==='f'?FOOD:SINK; o._p=route(S,o.x,o.z,g.x,g.z+.9); } } } }
  for (const i in S.players) { const p=S.players[i]; if (p.fast>0) p.fast=Math.max(0,p.fast-dt); if (inside(p)) for (const k in p.bag) { ev(S,'unload',p.x,p.z,+i); unload(S,p); break; } if (p._em>0&&(p._em-=dt)<=0) p.em=0; if (p.act) { p.mv=0; p.act.t+=dt; if (p.act.t>=p.act.d) finish(S,i); } }
}
function basket(S,a,bed) { const u=S.pets.filter(q=>q.m==='basket'&&q!==a).map(q=>q.x+','+q.z), b=(big(a)?BASKB:BASK).find(b=>!u.includes(b.join()))||BASK[0]; a.m='basket'; a.by=0; a.in=0; a.bed=bed; a.mv=0; a.x=b[0]; a.z=b[1]; a.r=0; S.pets.push(a); }
/* lo que pasa en tu casa */
const NW={h:'needs its own corner',v:'is sick',f:'is hungry',q:'is thirsty',k:'made a mess',w:'needs a bath',e:'wants to play',l:'feels lonely'}, NICN={h:'tree',v:'sick',f:'food',q:'water',k:'poop',w:'tub',e:'ball',l:'heart'};
function homeTip(S,p,all) { const k=myHouse(S,p); if (k<0) return null; const at=houseAt(p)===k||Math.abs(p.x-HX[k])<7&&out(p)&&p.z>HB0, a=hpets(S,k).filter(a=>!a.by&&a.m!=='eat'&&need(a)&&(at||all||a.al)).sort((a,b)=>Math.min(...NK.map(q=>a[q]))-Math.min(...NK.map(q=>b[q])))[0]; if (!a) return null; const q=need(a); if (q==='f'&&!has(S,p,fd(a))) return [a.n+' is hungry. '+noFood(fd(a)),fd(a),foodAt(fd(a)).x,foodAt(fd(a)).z+.9]; return [a.n+(at?' ':' at home ')+NW[q]+(at?'':'! Go home'),NICN[q],at?a.x:HX[k],at?a.z+.7:HZ+1]; }
/* qué conviene hacer ahora: texto, icono y a dónde ir */
function advice(S,p) {
  const P=S.pets.filter(a=>a.m!=='leave'), H=P.filter(a=>a.in&&!a.by&&a.m!=='eat'), at=a=>a.in?stand(a.bed):[a.x,a.z];
  if (p.carry&&p.carry.t!=='pet') { const t=p.carry.t, k={food:'f',water:'q'}[t], a=k?H.filter(a=>a[k]<35).sort((a,b)=>a[k]-b[k])[0]:H.filter(a=>!a.bl)[0], g={food:FOOD,water:SINK,blanket:WASH}[t]; return a?[{food:'Feed ',water:'Give water to ',blanket:'Give the blanket to '}[t]+a.n,'pet:'+a.i,...at(a)]:['Put it back',t,g.x,g.z+.9]; }
  const town=inTown(p), W=S.wild.filter(a=>!a.by), nw=W.sort((a,b)=>dist(p.x,p.z,a.x,a.z)-dist(p.x,p.z,b.x,b.z))[0], cap=room(S)>0;
  if (p.carry) { const a=byId(S,p.carry.i); if (!a) return null; { const k=myHouse(S,p); if (k>=0&&a.vt>=3&&!a.ill&&(houseAt(p)===k||p.goh)) return [hpets(S,k).length<hcap(S.hs[k])?a.n+' can live here!':'Your house is full. Make it bigger','home2',HX[k],HZ-2.2]; } if (a.vt<3||a.ill) return S.pets.some(q=>q.m==='table')?['The vet table is busy. Take '+a.n+' home','pet:'+a.i,...(a.bed>=0?stand(a.bed):[p.x,p.z])]:['Take '+a.n+' to the vet','vet',TABLE.x+1.4,TABLE.z]; const w=a.w<35, e=a.e<35; return w&&(!e||a.w<a.e)?['Take '+a.n+' to the bath','tub',TUB.x,TUB.z-1]:e?['Take '+a.n+' to the play yard','ball',YARD.b-1,GATEZ]:['Take '+a.n+' to the kennel','pet:'+a.i,...(a.bed>=0?stand(a.bed):[p.x,p.z])]; }
  { const h=homeTip(S,p); if (h) return h; if (p.goh) { const k=myHouse(S,p); if (k>=0&&houseAt(p)!==k) return ['This way to your house','home2',HX[k],HZ+1]; } }
  if (town) { const nh=H.find(a=>a.vt>=3&&noHab(a)&&!has(S,p,SPEC[a.s].hab)&&S.money>=ITEMS[SPEC[a.s].hab].p), nf=H.find(a=>fd(a)!=='food'&&a.f<50&&!has(S,p,fd(a))); if (nf) return [nf.n+' eats '+ITEMS[fd(nf)].n.toLowerCase()+'. Buy it at Wild Food in the mall',fd(nf),MK.x,MK.z+.9]; if (nh&&p.z<-22) return [nh.n+' needs a '+ITEMS[SPEC[nh.s].hab].n.toLowerCase()+'. Go to Habitats in the mall',SPEC[nh.s].hab,HOS.x,HOS.z+.9]; if (!has(S,p,'food')) { const t=STORES[0]; return ['Buy food at the Pet Shop','food',t.x,t.z+.9]; } const h=W.find(a=>a.i===p.hint)||nw; if (h&&cap) return [h.ok?'Pick up the '+SPEC[h.s].n:'A '+ST[h.st].n+' '+SPEC[h.s].n+' needs you '+SPOTS[h.sp][2],h.ok?'leash':ST[h.st].ic,h.x+.9,h.z+.3]; if (!cap&&bedsN(S)<slotsN(S)&&S.money>=BEDS[0].p) return ['Your kennels are full. Buy a bed','bed0',null,null]; return ['Your kennels are full. Go back home','leash',DOORX,-4]; }
  const T=P.find(a=>a.m==='table'&&!a.by); if (T) { const s=T.vt<3?STEP[T.vt]:{k:'cure',n:{hurt:'Clean bandages',cold:'Warm syrup',spots:'Skin cream'}[T.ik]||'Medicine'}; return [T.n+': '+s.n,s.k,TABLE.x+1.4,TABLE.z]; }
  const g=S.vis.find(v=>v.m==='pick'&&byId(S,v.gp)); if (g) { const a=byId(S,g.gp); if (a.bed>=0) return ['Open '+a.n+"'s kennel for "+g.n,'key',...stand(a.bed)]; }
  const v=S.vis.find(v=>v.m==='wait'&&v.q===0&&v.at); if (v) return [v.n+' wants to adopt! Go to the desk','letter',DESK.x+1,DESK.z];
  const ill=H.find(a=>a.ill||a.vt<3), L=()=>{ const n=H.filter(a=>need(a)&&need(a)!=='v'&&(need(a)!=='h'||has(S,p,SPEC[a.s].hab)||S.money>=ITEMS[SPEC[a.s].hab].p)).sort((a,b)=>Math.min(...NK.map(k=>a[k]))-Math.min(...NK.map(k=>b[k])))[0]; if (!n) return null; const q=need(n), f=stand(n.bed); return q==='h'?has(S,p,SPEC[n.s].hab)?['Set up the '+ITEMS[SPEC[n.s].hab].n.toLowerCase()+' for '+n.n,SPEC[n.s].hab,...f]:[n.n+' needs a '+ITEMS[SPEC[n.s].hab].n.toLowerCase()+'. Go to Habitats in the mall',SPEC[n.s].hab,HOS.x,HOS.z+.9]:q==='f'&&!(S.stock[fd(n)]>0)?[n.n+' is hungry. '+noFood(fd(n)),fd(n),foodAt(fd(n)).x,foodAt(fd(n)).z+.9]:q==='f'?[n.n+' is hungry. Take the food','food',FOOD.x,FOOD.z+.9]:q==='q'?[n.n+' is thirsty. Take the water','water',SINK.x,SINK.z+.9]:q==='k'?["Clean "+n.n+"'s kennel",'poop',...f]:q==='w'?[n.n+' needs a bath','tub',...f]:q==='e'?[n.n+' wants to go out and play','ball',...f]:[n.n+' wants a cuddle','heart',...f]; };
  { const u=H.filter(a=>Math.min(a.f,a.q)<8&&a.vt>=3)[0]; if (u&&!(ill&&ill.vt<3)) { const o=L(); if (o) return o; } }
  if (ill) return [ill.ill&&ill.vt>=3?ill.n+' '+(ILLN[ill.ik]||'is sick')+'! Take out for the vet':ill.n+' needs the vet','vet',...stand(ill.bed)];
  const b=P.find(a=>a.m==='basket'&&!a.by); if (b) return ['Someone is at the door! Open the basket','basket',b.x,b.z];
  return L()||((S.stock.food||0)<4?['Almost no food. Go to the Pet Shop in town','food',STORES[0].x,STORES[0].z+.9]:null)||(cap&&nw?['Someone needs help in town. Go out!',ST[nw.st].ic,nw.x+.9,nw.z+.3]:null)||(bedsN(S)<slotsN(S)&&S.money>=BEDS[0].p&&!freeBeds(S).length?['Buy a bed to open another kennel','bed0',null,null]:null);
}
if (typeof module!=='undefined') module.exports={newGame,addPlayer,step,handle,findTarget,decide,badness,need,ready,saveOf,okSave,BEDS,UPS,STYLE,DECO,advice,bedsN,slotsN,PLAN,NEED,FATE,collide,dist,freeBeds,dropPlayer,feeOf,SPEC,route,canGo,front,npcPos,NPCS,SPOTS,TREES,STORES,upgrade,TOWN,obst,inTown,ITEMS,has,HX,HUPS,hcap,hpets,myHouse,houseAt,COMP,need,ZONES,FITS,noHab,grabbable,FOODS,HOS,MK,fd,KINDS,newPet,toCage};
