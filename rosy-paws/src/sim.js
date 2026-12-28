/* ===== Rosy Paws: reglas del juego. Corre en la compu del anfitrión; los amigos reciben el estado ===== */
const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0], clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), dist=(a,b,c,d)=>Math.hypot(a-c,b-d), num=v=>typeof v==='number'&&isFinite(v);
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;

/* --- catálogo --- */
/* 20 tipos, todos chicos o medianos. Los salvajes (wild) comen otra cosa, piden un rincón en el refugio y rt dice qué se les acaba más rápido */
const SPEC={ cat:{n:'cat',N:'Cat',fee:40,l:1}, dog:{n:'dog',N:'Dog',fee:45,l:1}, hamster:{n:'hamster',N:'Hamster',fee:35,l:1}, duck:{n:'duck',N:'Duck',fee:45,l:1}, frog:{n:'frog',N:'Frog',fee:45,l:2}, bunny:{n:'bunny',N:'Bunny',fee:50,l:2}, hedgehog:{n:'hedgehog',N:'Hedgehog',fee:55,l:3}, turtle:{n:'turtle',N:'Turtle',fee:60,l:4}, guinea:{n:'guinea pig',N:'Guinea pig',fee:60,l:5}, piglet:{n:'piglet',N:'Piglet',fee:70,l:6}, sheep:{n:'lamb',N:'Lamb',fee:80,l:8},
  squirrel:{n:'squirrel',N:'Squirrel',fee:85,l:4,wild:1,hab:'tree',rt:{e:1.7}}, fox:{n:'fox',N:'Fox',fee:95,l:5,wild:1,hab:'den',rt:{e:1.6}}, skunk:{n:'skunk',N:'Skunk',fee:105,l:7,wild:1,hab:'den',rt:{w:1.8}}, raccoon:{n:'raccoon',N:'Raccoon',fee:120,l:9,wild:1,hab:'den',rt:{f:1.7}}, penguin:{n:'penguin',N:'Penguin',fee:135,l:11,wild:1,food:'fish',hab:'ice',rt:{w:1.9}}, owl:{n:'owl',N:'Owl',fee:150,l:13,wild:1,hab:'tree',rt:{l:1.6}}, otter:{n:'otter',N:'Otter',fee:185,l:15,wild:1,food:'fish',hab:'ice',rt:{e:1.7,w:1.4}}, redpanda:{n:'red panda',N:'Red panda',fee:230,l:18,wild:1,food:'leaf',hab:'tree',rt:{f:1.6}}, koala:{n:'koala',N:'Koala',fee:260,l:21,wild:1,food:'leaf',hab:'tree',rt:{l:1.8}} };
const KINDS=Object.keys(SPEC).sort((a,b)=>SPEC[a].l-SPEC[b].l||SPEC[a].fee-SPEC[b].fee);
/* de cuánto grandes son: todos se dibujan a esta escala */
const PETK=1.16;
const SPD={hamster:3.4,duck:3,hedgehog:2.8,turtle:1.6,squirrel:7,piglet:4.6,sheep:4.8,raccoon:5.4,koala:2.6,cat:5.8,dog:5.4,bunny:6.8,guinea:3.2,fox:7.2,penguin:2.7,frog:4.4,skunk:4.2,owl:3.6,otter:4.6,redpanda:4.8}, BODY={hamster:.16,duck:.18,hedgehog:.18,turtle:.21,squirrel:.18,piglet:.22,sheep:.25,raccoon:.22,koala:.22,cat:.21,dog:.22,bunny:.19,guinea:.19,fox:.22,penguin:.21,frog:.18,skunk:.21,owl:.19,otter:.22,redpanda:.22};
const RTN={f:'Eats a lot',q:'Drinks a lot',w:'Gets dirty fast',e:'Needs lots of exercise',l:'Needs lots of love'}, FOODS=['food','fish','leaf'], fd=a=>SPEC[a.s].food||'food', rarity=k=>!SPEC[k].wild?10:SPEC[k].fee<200?8:6.5;
const wpick=L=>{ let t=L.reduce((n,k)=>n+rarity(k),0)*Math.random(); for (const k of L) if ((t-=rarity(k))<=0) return k; return L[0]; }, rate=(a,k)=>{ const r=(SPEC[a.s].rt||{})[k]||1; return a.hb?1+(r-1)*.35:r; };
/* qué tiene un animal enfermo: se le nota en el cuerpo */
const ILLS=['hurt','fever','cold','spots'], ILLN={hurt:'is hurt',fever:'has a fever',cold:'has a cold',spots:'has itchy spots'}, CURE={hurt:'Heal the wounds',fever:'Give medicine',cold:'Warm syrup',spots:'Skin cream'}, makeIll=(a,k)=>{ a.ill=1; a.ik=k||pick(ILLS); };
/* lo que necesita cada animal. ok(v) dice si la familia lo cumple; miss es lo que cuenta la postal */
const NEED={ ranch:{n:'Needs a big wildlife reserve',ok:v=>v.home==='ranch',miss:'has no space to live'}, yard:{n:'Needs a garden to run',ok:v=>v.home!=='flat',miss:'misses having a garden'}, time:{n:'Hates being alone all day',ok:v=>v.time!=='away',miss:'feels alone all day'},
  quiet:{n:'Needs a quiet home',ok:v=>v.fam==='alone'||v.fam==='granny',miss:'gets scared of the noise'}, solo:{n:'Wants to be the only pet',ok:v=>v.fam!=='dog'&&v.fam!=='cat',miss:'does not get along with the other pet'},
  buddy:{n:'Loves kids and other pets',ok:v=>v.fam==='kids'||v.fam==='dog'||v.fam==='cat',miss:'has nobody to play with'} };
const FACT={ home:{yard:'House with a garden',flat:'Small apartment, no garden',ranch:'Big wildlife reserve, with a permit'}, time:{home:'At home all day',eve:'At home every evening',away:'Away from home all day'},
  fam:{kids:'Two little kids',alone:'Lives alone, very calm',granny:'Lives with grandma, very calm',dog:'Has a big dog',cat:'Has another cat'},
  past:{long:'Had a dog for 12 years',vet:'Goes to the vet every spring',first:'This is the first pet',oldd:'Lost a dog last year. It was 16 years old',wing:'Found a hurt bird and fixed its wing',summer:"Took care of a neighbor's cat all summer",
    farm:'Says the last cat "went to live on a farm"',many:'Had five dogs in the last two years',noname:'Does not remember the name of the last pet',ranoff:'The last two pets "ran away"',coin:'Sold some puppies last year, for good money',call:'A neighbor once called the police about a dog'} };
const PASTBAD=['farm','many','noname','ranoff','coin','call'];
/* lo que dice al llegar. bad = mala señal, aunque suene bonito */
const PLAN={ life:{n:'I want a friend for life.'}, bowls:{n:'I already bought a bed and two bowls.'}, nervous:{n:'Sorry, I am nervous. I never did this before.'}, teach:{n:'Can you teach me how to brush it?'}, old:{n:'I do not mind if it is old or a bit sick.'}, mess:{n:'My house is a mess, but it is full of love.'}, slow:{n:'Can I visit a few times before we decide?'}, cost:{n:'Is the food expensive? I want to plan for it.'}, grump:{n:'I do not smile much. Animals like me anyway.'}, work:{n:'I left work early to be here. What does it need?'},
  video:{n:'It will look amazing in my videos!',bad:1}, gift:{n:'It is a surprise gift. She has no idea!',bad:1}, small:{n:'I love babies! When they grow up, I get a new one.',bad:1}, balcony:{n:'It can live on my balcony. The view is great!',bad:1}, papers:{n:'I can pay double if we skip the papers.',bad:1}, party:{n:'I need it by Friday. My party will be so cute!',bad:1}, pizza:{n:'It will eat pizza and chocolate with me, yum!',bad:1}, tea:{n:'No vet, please. I cure everything with tea.',bad:1}, strong:{n:'I travel every week, but it is strong. It can wait.',bad:1}, show:{n:'It will be a star! Shows all day, every day.',bad:1}, pair:{n:'A boy and a girl, please. I want many babies.',bad:1}, guard:{n:'A strong one, to guard my yard all night.',bad:1}, friends:{n:'All my friends have one. I need one too!',bad:1} };
/* lo que tú notas al mirarlo: a veces no calza con lo que dice */
const SEE={ blanket:'Brought a soft blanket from home', mud:'Has mud on the boots', clock:'Keeps looking at the clock', photos:'Took ten photos already', snack:'Has pet treats in the pocket', scratch:'Has small scratches on the arms', quiet:'Talks very little', tower:'The key tag says: Tower 3, apartment 12', stamp:'The wildlife permit has no stamp', ticket:'A plane ticket sticks out of the bag', boss:'The phone rings: "Boss, I am coming!"', bottle:'There is a baby bottle in the bag', bites:'Has big bite marks on the shoes', hair:'There is cat hair on the coat' };
const SEEN=['blanket','mud','clock','photos','snack','scratch','quiet'], TRUTH={home:{flat:['tower']},time:{away:['ticket','boss']},fam:{kids:['bottle'],dog:['bites'],cat:['hair']}}, said=(v,g)=>v.say&&v.say[g]||v[g];
/* respuestas cuando preguntas: quien miente se pone nervioso */
const ANS={ home:{ok:['Here is a photo of the front door.','You can come and see it any day.'],no:['A photo? My phone has no battery.','Well… it is a bit different, but it is fine.']}, time:{ok:['Yes. You can ask my neighbor.','Yes, that is how my days are.'],no:['Hmm… most days. Some days. It depends.','Can I answer that later?']}, fam:{ok:['Yes. Look, this is our family photo.','Yes, just like I said.'],no:['That noise? That is… the TV.','Nobody else. Well, almost nobody.']},
  past:{ok:['I still keep the collar.','I can give you the name of my vet.','Ask me anything. I like to talk about it.'],no:['I do not like that question.','It was a long time ago. Does it matter?','I will tell you another day.']}, plan:{ok:['I thought about it for months.','Because my home feels empty.','I want to do this well.'],no:['Is this an exam?','Why so many questions?','Because I want it. Is that not enough?']} };
const asks=(v,g)=>{ const no=g==='plan'?!!PLAN[v.plan].bad:g==='past'?PASTBAD.includes(v.past):!!(v.say&&v.say[g]), L=ANS[g][no?'no':'ok']; return L[(v.k+g.length)%L.length]; };
const isBad=v=>!!PLAN[v.plan].bad||PASTBAD.includes(v.past);
/* cartas malas: gone = no vuelve; si no, regresa lastimado o triste */
const FATE={ sickdied:{t:'{p} got very sick. {v} never went to the vet. {p} died.',gone:1,h:'Sad news'}, poison:{t:'{p} ate something bad on the street and died.',gone:1,h:'Sad news'}, cold:{t:'{p} slept outside in the rain and the cold. {p} died.',gone:1,h:'Sad news'}, car:{t:'{v} left the door open. A car hit {p}. {p} died.',gone:1,h:'Sad news'},
  peru:{t:'{v} took {p} to Peru. Nobody ever heard from them again.',gone:1,h:'{p} is gone'}, ran:{t:'{p} ran away and nobody went to look. {p} is lost.',gone:1,h:'{p} is lost'}, sold:{t:'{v} sold {p} at a market. Nobody knows who has {p} now.',gone:1,h:'{p} was sold'},
  hurt:{t:'{p} fell from a balcony and got hurt. A neighbor brought {p} back.',h:'{p} is hurt',ill:1}, bite:{t:'{v} left {p} alone with a big dog. {p} is hurt and came back.',h:'{p} is hurt',ill:1}, thin:{t:'{v} forgot to feed {p}. {p} came back thin and sick.',h:'{p} is back',ill:1}, box:{t:'{v} left {p} in a box on the street. {p} is back at our door.',h:'{p} is back'},
  circus:{t:'{v} sold {p} to a circus. We could not get {p} back.',gone:1,h:'{p} is gone'}, police:{t:'{v} had no space for {p}. The police found {p} locked in a room.',h:'{p} is back',ill:1} };
const FOR={video:['ran','hurt','thin'],gift:['box','ran','thin'],small:['box','sold','peru'],balcony:['hurt','cold','ran'],papers:['sold','peru','circus'],party:['box','ran','poison'],pizza:['poison','sickdied','poison'],tea:['sickdied','thin','sickdied'],strong:['thin','peru','ran'],show:['circus','circus','hurt'],pair:['sold','sold','thin'],guard:['cold','car','sickdied'],friends:['box','sold','box'],farm:['box','peru','sold'],many:['sold','car','poison'],noname:['thin','sickdied','ran'],ranoff:['ran','car','bite'],coin:['sold','sold','peru'],call:['hurt','bite','cold']};
const HURT=['hurt','bite'];
const BEDF=[0,6,13,21,30,42], BEDS=[{n:'Cushion',p:40,l:1},{n:'Cloud bed',p:240,l:3},{n:'Strawberry',p:620,l:8},{n:'Seashell',p:1200,l:13},{n:'Canopy bed',p:2000,l:19},{n:'Castle bed',p:3300,l:24}];
const UPS={ cakes:{n:'Cake display',d:'Guests can order cake too',p:140,l:2}, tabs:{n:'Two more tables',d:'More guests at the same time',p:420,l:4}, machine:{n:'Pink coffee machine',d:'Drinks are ready at once, and guests pay more',p:2200,l:12}, shake:{n:'Milkshake machine',d:'Guests can order milkshakes. They pay the most!',p:1300,l:9}, tabs2:{n:'Two flower tables',d:'More guests at the same time',p:3600,l:16,req:'tabs'},
  den:{n:'Cozy den',d:'A corner for foxes, raccoons and skunks',p:160,l:5,hab:1}, tree:{n:'Leafy tree',d:'A corner for squirrels, owls, koalas and red pandas',p:220,l:4,hab:1}, ice:{n:'Ice corner',d:'A corner for penguins and otters',p:520,l:11,hab:1}, sand:{n:'Sandbox',d:'Pets dig, dig, dig next to a sand castle',p:130,l:1,zone:1}, swing:{n:'Swings',d:'Pets fly high on two pink swings',p:1300,l:10,zone:1}, plush:{n:'Plush corner',d:'A mountain of teddies to hug and nap on',p:260,l:3,zone:1}, tramp:{n:'Trampoline',d:'Boing! Pets jump up high and do flips',p:560,l:6,zone:1}, pool:{n:'Swimming pool',d:'Pets float on pink rings and splash',p:2800,l:14,zone:1}, slide:{n:'Rainbow slide',d:'Up the ladder and down the slide',p:4800,l:19,zone:1} ,
  kitchen:{n:'Big feeders',d:'The food and water last much longer',p:650,l:7}, spa:{n:'Bubble spa',d:'Baths are twice as fast',p:380,l:5}, clinic:{n:'Modern clinic',d:'Everything at the vet is twice as fast',p:850,l:8},
  sofa:{n:'Heart sofa',d:'Guests and families wait longer',p:720,l:7}, donate:{n:'Donation box',d:'Guests leave double tips, and $20 every morning',p:1250,l:10}, garden:{n:'Rose garden',d:'More people visit. See it from the windows!',p:2500,l:17},
  water:{n:'Water fountain',d:'The water never runs out',p:2000,l:15}, robot:{n:'Cleaning robot',d:'The floor stays clean for much longer',p:3300,l:20}, vol:{n:'Volunteer',d:'She fills the food and the water by herself',p:4200,l:22}, neon:{n:'Big heart sign',d:'Families leave 15% more money',p:5500,l:25} };
/* zonas de juego del patio: dónde están y qué dice el botón para jugar con ellos */
const ZX=[-9.6,-4,1.6], ZZ=[-12.95,-8.7], ZSC=.9, zat=(i,r,j)=>({x:ZX[i],z:ZZ[r],j});
const ZONES={ slide:zat(0,0,'Slide too!'), swing:zat(1,0,'Push!'), tramp:zat(2,0,'Jump too!'), pool:zat(0,1,'Splash!'), sand:zat(1,1,'Dig too!'), plush:zat(2,1,'Hug teddies') }, ZK=Object.keys(ZONES), zonesOf=S=>ZK.filter(k=>S.up[k]);
const ZSOLID={pool:1.6,plush:1.46,tramp:1.3};
/* trajes para las personas. Los primeros 6 son gratis */
const FITS=[{k:'apron',n:'Shelter apron',p:0},{k:'princess',n:'Princess',p:0},{k:'bunny',n:'Bunny pajamas',p:0},{k:'nurse',n:'Pet nurse',p:0},{k:'ballet',n:'Ballerina',p:0},{k:'rain',n:'Raincoat',p:0},{k:'kitty',n:'Kitty pajamas',p:60,l:1},{k:'baker',n:'Baker',p:70,l:1},{k:'berry',n:'Strawberry',p:90,l:2},{k:'bee',n:'Little bee',p:110,l:2},{k:'fairy',n:'Fairy',p:140,l:3},{k:'flower',n:'Sunflower',p:140,l:3},{k:'witch',n:'Sweet witch',p:180,l:4},{k:'mermaid',n:'Mermaid',p:220,l:4},{k:'unicorn',n:'Unicorn',p:280,l:5},{k:'star',n:'Pop star',p:340,l:6}];
/* mejoras de la casita de cada jugador */
const HUPS={ left:{n:'Pet room',d:'A new room. Space for 3 more pets',p:320,l:2}, toys:{n:'Toy box',d:'Pets feel loved for longer',p:420,l:4}, garden:{n:'Garden with pool',d:'Pets play outside and get tired less',p:850,l:8}, right:{n:'Kitchen and bathroom',d:'A new room. Space for 3 more pets',p:1300,l:12}, bowls:{n:'Smart bowls',d:'Bigger bowls. Fill them from the home cameras',p:900,l:10}, floor2:{n:'Second floor',d:'A tall house. Space for 2 more pets',p:4600,l:18}, arch:{n:'Rose arch',d:'Pink roses over your door path. Pets at home feel loved longer',p:1700,l:14}, fairy:{n:'Fairy lights',d:'Your house shines at night',p:2600,l:20}, tower:{n:'Princess tower',d:'A tower on the roof. Space for 2 more pets',p:7000,l:26}, balloon:{n:'Dream balloon',d:'A big heart balloon over your house',p:12000,l:33} };
const PAINT=[{n:'Pink',c:'#ffd3e4',r:'#ff7fb5',p:0},{n:'Lilac',c:'#e9dcff',r:'#b07be6',p:60},{n:'Peach',c:'#ffe3cf',r:'#f0956b',p:60},{n:'Mint',c:'#d3f3e4',r:'#5fc0a0',p:60},{n:'Sky',c:'#d6eefb',r:'#62b4e0',p:60},{n:'Strawberry',c:'#fff3f7',r:'#ef4f7f',p:120},{n:'Lemon cake',c:'#fff6d3',r:'#ffc94d',p:400,l:8},{n:'Blueberry',c:'#dfe3ff',r:'#6f7fe0',p:700,l:12},{n:'Chocolate',c:'#ffe9dc',r:'#a9705a',p:1100,l:16},{n:'Rose gold',c:'#ffe3e0',r:'#e79a94',p:1700,l:21},{n:'Pearl',c:'#fbf7ff',r:'#d9c8ee',p:2600,l:27},{n:'Golden dream',c:'#fff3cf',r:'#f5b93d',p:4200,l:34}];
const STYLE={ wall:[{n:'Hearts',p:0},{n:'Lilac stripes',p:60},{n:'Pink gingham',p:80},{n:'Mint dots',p:80},{n:'Little stars',p:120},{n:'Roses',p:160},{n:'Clouds',p:500,l:9},{n:'Strawberries',p:900,l:14},{n:'Golden dots',p:1500,l:19},{n:'Rainbow',p:2400,l:25},{n:'Night sky',p:3800,l:32}],
  floor:[{n:'Pink checks',p:0},{n:'Blush wood',p:70},{n:'Heart tiles',p:110},{n:'Lilac marble',p:150},{n:'Fluffy carpet',p:180},{n:'Mint checks',p:600,l:10},{n:'Flower tiles',p:1100,l:15},{n:'Caramel wood',p:1800,l:22},{n:'Golden marble',p:3200,l:29}],
  curt:[{n:'Pink',p:0,c:'#ff8fbe'},{n:'Lilac',p:50,c:'#c3a0ee'},{n:'Peach',p:50,c:'#ffb59a'},{n:'Mint',p:50,c:'#9ddcc8'},{n:'White lace',p:90,c:'#fffafd'},{n:'Raspberry',p:90,c:'#e0447f'},{n:'Sky',p:450,l:8,c:'#8fc7ec'},{n:'Lemon',p:800,l:13,c:'#ffd76b'},{n:'Royal purple',p:1400,l:18,c:'#8a5fc8'},{n:'Champagne',p:2300,l:26,c:'#ecd3a4'}] };
const DECO={ rug:{n:'Heart rug',p:90,l:1}, lights:{n:'Fairy lights',p:180,l:3}, flowers:{n:'Window flowers',p:320,l:5}, bear:{n:'Giant teddy',p:520,l:7}, balloons:{n:'Balloon arch',p:800,l:10}, chand:{n:'Chandelier',p:1900,l:13}, piano:{n:'Pink piano',p:3400,l:17}, aqua:{n:'Aquarium',p:5200,l:21}, paw:{n:'Golden paw',p:9000,l:26} };
const PNAMES='Luna,Coco,Bella,Mimi,Kira,Lola,Nube,Miel,Perla,Nala,Rosie,Daisy,Peach,Bonnie,Toffee,Cookie,Mochi,Honey,Pearl,Ruby,Sugar,Maple,Poppy,Olive,Pepper,Biscuit,Muffin,Candy,Willow,Teddy,Bubbles,Berry,Cherry,Pudding,Waffle,Clover,Star,Snow,Cinnamon,Marble'.split(',');
const VNAMES='Ana,Sofia,Valeria,Camila,Emma,Julia,Grace,Mateo,Diego,Clara,Lucia,Marta,Nora,Alice,Leo,Hugo,Elena,Paula,Rosa,Iris,Tom,Max,Zoe,Eva,Carla,Andrea,Bruno,Vera,Noah,Lily'.split(',');

/* --- refugio compacto: clínica y cuidados | jaulitas | recepción. El patio está en el jardín, a la vista desde las ventanas --- */
const X0=-13.5, X1=12.5, DOORX=8.5, DOORZ=-5, ROOMS=[{k:'vet',n:'Pet playroom',a:-13.5,b:-4.5},{k:'ken',n:'Rosy Café',a:-4.5,b:4.5},{k:'rec',n:'Reception',a:4.5,b:12.5}];
/* el segundo piso vive en el mismo plano, 30 m más allá: así choques y caminos funcionan igual. La escalera une los dos */
const F2=30, H2=4.4, SX=10.78, up=p=>p.z>F2-6, ST0=5.4, ST1=0, onStair=(x,z)=>x>SX-.05&&(z>F2-6?z-F2:z)>ST1&&(z>F2-6?z-F2:z)<ST0, stairY=(x,z)=>{ if (!onStair(x,z)) return 0; const u=z>F2-6, h=(ST0-(u?z-F2:z))/(ST0-ST1)*H2; return u?h-H2:h; };
/* la escalera va pegada a la pared de la recepción, entre la puerta y las camitas */
const PUP=[[11.65,2.15],[11.65,F2+2.1]], PDN=[[11.65,F2+2.56],[11.65,2.66]];
const crossed=(x,z)=>x>SX?z<2.2&&z>1?z+F2:z>F2+2.5&&z<F2+ST0?z-F2:null:null;
const DESK={x:10.7,z:-2.3}, PHOTO={x:5.5,z:-4.2}, MEET={x:7.5,z:3.1}, SOFA={x:10.2,z:2.6}, COMP={x:5.15,z:2.95}, BOOKP={x:11.8,z:-4.35}, CAMP={x:5.0,z:4.4}, FEED={x:-1.35,z:5.95}, WATR={x:1.75,z:5.95};
/* arriba: cada tarea en su propio mueble */
const WASH={x:10.6,z:F2-4.45}, RECO=[[2,F2+3],[3.9,F2+3]];
const STN={ exam:{x:7,z:F2-3.3,n:'1. Check-up',y:.95}, vax:{x:4.25,z:F2-3.3,n:'2. Vaccine',y:.95}, chip:{x:1.5,z:F2-3.3,n:'3. Microchip',y:.95}, cure:{x:6.7,z:F2+3,n:'4. Medicine',y:.95}, bath:{x:-1.75,z:F2-3.3,n:'Bath',y:.42}, brush:{x:-4.2,z:F2-3.3,n:'Brushing',y:.95}, dress:{x:-6.4,z:F2-3.2,n:'Dressing',y:.3}, train:{x:-10.8,z:F2+.2,n:'Tricks',y:.06} }, SK=Object.keys(STN), TUB=STN.bath;
/* abajo a la izquierda: el gimnasio de los animales. x, z, alto, qué hacen y a dónde bajan */
const GYM=[[-10,-4.05,1.0,'nap',0,1.05],[-8.95,-4.05,1.45,'sit',0,1.05],[-7.9,-4.05,.85,'nap',0,1.05],[-6,-3.35,1.04,'sit',-.3,1.2],[-5.5,-3.85,1.95,'sit',-.8,1.7],[-10.35,-.9,.16,'run',0,1.15],[-9.3,3.75,1.12,'sit',0,-1.05],[-8.2,3.75,1.12,'nap',0,-1.05],[-7.6,.35,0,'scratch',0,.55],[-6.25,2.95,.2,'nap',-.3,-1.25],[-5.75,3.45,.2,'sit',-.9,-1.6]];
const YARD={a:-12.4,b:4.2,c:-14.9,d:-6.9}, inYard=p=>p.x>YARD.a&&p.x<YARD.b&&p.z>YARD.c&&p.z<YARD.d , GATEZ=-11.05;

/* 20 camitas desde el inicio, en dos filas con un pasillo al medio */
const BX=[-1.9,-.6,.7,2,3.3,6.3,7.6,8.9,10.2,11.5], NBED=20, SLOT=[8.5,11.3].flatMap(z=>BX.map(x=>[x,z])), front=i=>[SLOT[i][0],SLOT[i][1]+.85], stand=front;
/* el café: mostrador, mesitas con dos bancos cada una y lo que se puede pedir */
const CAFE={x:-1.45,z:-4.45}, BAR={cocoa:{x:-3.35,z:-4.45},tea:{x:-1.45,z:-4.45},cake:{x:.45,z:-4.45},shake:{x:2.35,z:-4.45}}, TBL=[[0,-1.35],[0,3.35],[-3,3.35],[3,-1.35],[3,3.35],[-3,-1.35]], tabN=S=>2+(S.up.tabs?2:0)+(S.up.tabs2?2:0), SEAT=i=>[TBL[i>>1][0],TBL[i>>1][1]+(i&1?.85:-.85)], SEATF=i=>[TBL[i>>1][0]+(TBL[i>>1][0]>1?-.8:.8),SEAT(i)[1]], atBar=(p,k)=>inside(p)&&Math.abs(p.x-BAR[k].x)<.92&&p.z<-3.05;
const MENU={ cocoa:{n:'hot cocoa',p:5}, tea:{n:'flower tea',p:4}, cake:{n:'berry cake',p:8}, shake:{n:'milkshake',p:12} }, HABP={ice:[-3.8,6.6],tree:[-3.8,9.1],den:[-3.8,11.6]};
const HALL={a:-4.6,b:X1,d:12.6};   /* sala de las camitas */
const QUEUE=[[9.6,-2.3],[8.9,-1.2],[7.9,-1.2]], PATH=[[21,-19.2],[DOORX-.36,-17.4],[DOORX-.36,-5.7],[DOORX-.36,-4]];
/* --- el pueblo: x, frente (z), ancho, fondo. Todos los edificios se pueden visitar --- */
const TOWN=[ {k:'h1',t:'house',n:'Rose House',x:-28,z:-23,w:7.4,d:7,c:'#ffd3e4',r:'#ff7fb5'}, {k:'pet',t:'shop',n:'Pet Shop',x:-18,z:-23,w:9,d:7,c:'#e2d3ff',r:'#a985e6',ic:'food',items:['food','sack','treat']}, {k:'cafe',t:'shop',n:'Cocoa Café',x:-8,z:-23,w:8,d:7,c:'#ffe3cf',r:'#e8926b',ic:'cocoa',items:['cocoa','guest']},
  {k:'toy',t:'shop',n:'Toy Store',x:8.5,z:-23,w:8,d:7,c:'#cdeffa',r:'#5fb9dd',ic:'teddy',items:['ball','teddy','duck']}, {k:'h2',t:'house',n:'Sunny House',x:18,z:-23,w:7.4,d:7,c:'#fff0c4',r:'#f2ab4a'}, {k:'h3',t:'house',n:'Mint House',x:27.6,z:-23,w:7.4,d:7,c:'#d3f3e4',r:'#5fc0a0'},
  {k:'h4',t:'house',n:'Lilac House',x:-27,z:-39,w:7.4,d:7,c:'#e9dcff',r:'#b07be6'}, {k:'flo',t:'shop',n:'Flower Shop',x:-17,z:-39,w:7.4,d:7,c:'#dff6d8',r:'#ff8fbe',ic:'bouq',items:['bouq','crown','sun']}, {k:'mall',t:'mall',n:'Rosy Mall',x:0,z:-39,w:21,d:11.5,c:'#ffe9f3',r:'#ff5fa0'} ];
TOWN.push({k:'bak',t:'shop',n:'Bakery',x:-37.6,z:-23,w:8,d:7,c:'#ffe8c9',r:'#eda24f',ic:'cake',items:['treat','cake']},{k:'h5',t:'house',n:'Honey House',x:37.6,z:-23,w:7.4,d:7,c:'#fff0c4',r:'#f0a93f'},{k:'h6',t:'house',n:'Berry House',x:-36.9,z:-39,w:7.4,d:7,c:'#ffd9e0',r:'#e8557f'},{k:'h7',t:'house',n:'Candy House',x:38.5,z:-39,w:7.4,d:7,c:'#dcefff',r:'#7fb2ea'},
  {k:'h8',t:'house',n:'Cloud House',x:-34,z:-65,w:7.4,d:7,c:'#eef3ff',r:'#8fa8e8'},{k:'hc',t:'shop',n:'Home Center',x:-22,z:-65,w:10,d:7,c:'#ffdce9',r:'#ff6fa8',ic:'left',items:[]},{k:'h9',t:'house',n:'Peach House',x:-10,z:-65,w:7.4,d:7,c:'#ffe3cf',r:'#f0956b'},{k:'sch',t:'shop',n:'Pet School',x:3,z:-65,w:9,d:7,c:'#dff6d8',r:'#6cc08a',ic:'train',items:['class','treat']},{k:'sal',t:'shop',n:'Pet Salon',x:15,z:-65,w:8.4,d:7,c:'#f0e2ff',r:'#c07be0',ic:'brush',items:['spaday','soap']},{k:'h10',t:'house',n:'Tulip House',x:27,z:-65,w:7.4,d:7,c:'#ffd3e4',r:'#ff7fb5'},{k:'ice',t:'shop',n:'Ice Cream',x:38,z:-65,w:8,d:7,c:'#d9f5f0',r:'#ff9ec4',ic:'cone',items:['cone','party']});
const DOORW=b=>b.t==='mall'?2:1.05, bk=b=>b.z-b.d, inB=(b,p,m=0)=>Math.abs(p.x-b.x)<b.w/2+m&&p.z<b.z+m&&p.z>bk(b)-m, bOf=p=>TOWN.find(b=>inB(b,p));
const STORES=[...TOWN.filter(b=>b.t==='shop').map(b=>({k:b.k,n:b.n,x:b.x,z:bk(b)+2.1,items:b.items,ic:b.ic})), {k:'mk',n:'Wild Food',x:-7.8,z:-48.4,items:['fish','leaf'],ic:'leaf'},{k:'fa',n:'Pet Fashion',x:-2.6,z:-48.4,items:['tiara','party','sun','crown'],ic:'tiara'},{k:'ho',n:'Habitats',x:2.6,z:-48.4,items:['den','ice','tree'],ic:'tree'},{k:'sw',n:'Pharmacy',x:7.8,z:-48.4,items:['kit','vita','soap'],ic:'kit'}];
/* para qué sirve cada tienda */
const SAY={pet:'Food for cats, dogs and all the small pets.',cafe:'Warm things that help you and your visitors.',toy:'With a toy, a pet gets bored and lonely more slowly.',flo:'Pretty things make families pay more.',bak:'Sweets that win hearts fast.',sch:'Every trick makes families pay more.',sal:'Clean pets, without the work.',ice:'Bring more families to the shelter.',mk:'Wild animals do not eat pet food!',fa:'A dressed up pet gets $12 more from families.',ho:'Wild animals need their own corner in your shelter.',sw:'Keep everybody healthy.'}, MK=STORES.find(t=>t.k==='mk'), HOS=STORES.find(t=>t.k==='ho'), foodAt=k=>k==='food'?STORES[0]:MK, noFood=k=>k==='food'?'No food left. Buy more at the Pet Shop in town!':'No '+ITEMS[k].n.toLowerCase()+' left. Buy it at Wild Food in the mall!';
const ITEMS={ food:{n:'Pet food',d:'12 meals',p:15,q:12}, sack:{n:'Big food sack',d:'40 meals',p:42,q:40,as:'food'}, fish:{n:'Fresh fish',d:'10 meals for penguins and otters',p:24,q:10}, leaf:{n:'Green leaves',d:'10 meals for koalas and red pandas',p:22,q:10},
  treat:{n:'Treats',d:'4 treats. A shy animal gets its first heart',p:8,q:4}, kit:{n:'First aid kit',d:'2 uses. Heals a sick or hurt animal on the street',p:14,q:2}, soap:{n:'Bubble soap',d:'3 baths. The pet stays clean for a whole day',p:18,q:3},
  ball:{n:'Ball',d:'A gift for a pet. Less bored, less lonely',p:14,q:1,ty:1}, teddy:{n:'Teddy',d:'A gift for a pet. Less bored, less lonely',p:20,q:1,ty:1}, duck:{n:'Rubber duck',d:'A gift for a pet. Less bored, less lonely',p:14,q:1,ty:1}, crown:{n:'Flower crown',d:'Dress up a pet: families pay $12 more',p:22,q:1,hat:1}, sun:{n:'Sun hat',d:'Dress up a pet: families pay $12 more',p:20,q:1,hat:1}, tiara:{n:'Tiara',d:'Dress up a pet: families pay $12 more',p:45,q:1,hat:1}, party:{n:'Party hat',d:'Dress up a pet: families pay $12 more',p:16,q:1,hat:1},
  ...Object.fromEntries(['den','tree','ice'].map(k=>[k,{n:UPS[k].n,d:UPS[k].d,p:UPS[k].p,q:0,up:1}])),
  class:{n:'Training class',d:'Bring a pet with you. It learns a trick, and families pay $8 more',p:18,q:0,svc:1}, spaday:{n:'Spa day',d:'Bring a pet with you. Bath, brush and love',p:14,q:0,svc:1}, cocoa:{n:'Hot cocoa',d:'You walk much faster for a while',p:4,q:0,use:1}, guest:{n:'Cookies for guests',d:'Families wait twice as long, for one day',p:16,q:0,use:1}, bouq:{n:'Flowers for the desk',d:'Families pay 15% more, for one day',p:35,q:0,use:1}, cake:{n:'Party cake',d:'Every pet in the shelter feels loved right now',p:28,q:0,use:1}, cone:{n:'Free ice cream',d:'Two guests go to your shelter right now',p:12,q:0,use:1}, vita:{n:'Vitamins',d:'No pet of the shelter gets sick, for one day',p:30,q:0,use:1} };
const TOYS=Object.keys(ITEMS).filter(k=>ITEMS[k].ty), HATS=Object.keys(ITEMS).filter(k=>ITEMS[k].hat);
const ST={ sad:{n:'sad',l:'Comfort',ic:'sad'}, hungry:{n:'hungry',l:'Feed',ic:'food'}, sick:{n:'sick',l:'Help',ic:'sick'}, hurt:{n:'hurt',l:'Bandage',ic:'hurt'} };
const SPOTS=[[-32.4,-27,'behind Rose House'],[-23.2,-27,'next to the Pet Shop'],[-12.9,-27.5,'next to the café'],[3.3,-28,'by the Toy Store'],[13.3,-26,'next to the Toy Store'],[22.8,-27.5,'by Sunny House'],[32.4,-28,'behind Mint House'],[-22,-43,'by the Flower Shop'],[-31.8,-42,'behind Lilac House'],[-12,-44,'next to the mall'],[12.2,-45,'next to the mall'],[16.2,-54.5,'in the park'],[30.6,-40.6,'in the park'],[29,-55.5,'in the park'],[-28,-53,'in the forest'],[-18,-54,'in the forest'],[-7,-55,'behind the mall'],[7,-55,'behind the mall'],[-24,-18,'on Main Street'],[26,-18,'on Main Street'],[-6,-41.5,'inside the mall'],[17,-42.5,'in the park'],[-28.6,-68.5,'by the Home Center'],[9.2,-69,'by the Pet School'],[21.3,-68.5,'by the Pet Salon'],[-15.4,-74,'behind Peach House'],[30,-74,'behind Tulip House'],[-41.5,-49,'in the forest'],[41,-50,'near Rosy Park'],[42.8,-28,'behind Honey House'],[-42.8,-27,'behind the Bakery'],[-5,-58,'on Rainbow Street']];
/* rutas de los vecinos: se calculan con la hora, así todos los jugadores los ven en el mismo lugar */
const LOOPS=[[[-41,-22.1],[-13,-22.1],[4,-22.1],[41,-22.1],[41,-17.45],[4.6,-17.45],[-4.6,-17.45],[-41,-17.45]],[[-41,-32],[-12,-32],[12,-32],[41,-32],[41,-37.2],[12,-37.2],[-12,-37.2],[-41,-37.2]],[[-2.6,-22.1],[-2.6,-37.9],[2.6,-37.9],[2.6,-22.1]],[[15,-40.8],[31.6,-40.8],[31.6,-55],[15,-55]],[[-1,-37.5],[-1,-41.6],[-8,-41.6],[8,-41.6],[1,-41.6],[1,-37.5]],[[-40,-63.5],[-8,-63.5],[14,-63.5],[41,-63.5],[41,-58.9],[14,-58.9],[-8,-58.9],[-40,-58.9]]].map(L=>{ const S=[]; let T=0; L.forEach((a,i)=>{ const b=L[(i+1)%L.length], d=dist(...a,...b); S.push([T,3.5,a,a]); T+=3.5; S.push([T,d/1.15,a,b]); T+=d/1.15; }); return {S,T}; });
const NPCS=[['Ana',0,0],['Mateo',0,.3],['Sofia',0,.62],['Hugo',0,.85],['Clara',1,.1],['Diego',1,.45],['Nora',1,.78],['Leo',2,.2],['Emma',2,.7],['Lucia',3,.05],['Bruno',3,.5],['Alice',3,.8],['Vera',4,.1],['Tom',4,.55],['Marta',5,.05],['Max',5,.22],['Julia',5,.4],['Carla',5,.6],['Noah',5,.8],['Zoe',1,.6],['Andrea',0,.45]].map(([n,l,o],i)=>({n,l,o,look:i*53+17,dir:i%2?-1:1}));
function npcPos(k,T) { const q=NPCS[k], L=LOOPS[q.l]; let t=((T*q.dir+q.o*L.T)%L.T+L.T)%L.T, s=L.S[0]; for (const e of L.S) if (e[0]<=t) s=e; const u=clamp((t-s[0])/s[1],0,1), [,,a,b]=s, mv=a!==b, d=mv?Math.atan2((b[0]-a[0])*q.dir,(b[1]-a[1])*q.dir):k*1.3; const e=mv?b:L.S[(L.S.indexOf(s)+1)%L.S.length][3], c=mv?a:L.S[(L.S.indexOf(s)+L.S.length-1)%L.S.length][2], nrm=(p,q)=>{ const m=dist(...p,...q)||1; return [(q[1]-p[1])/m,-(q[0]-p[0])/m]; }, sd=q.dir*(.26+(k%2)*.24); let n0=nrm(a,b); if (!mv) { const p=nrm(c,a), w=nrm(a,e), g=u*u*(3-2*u); n0=[p[0]+(w[0]-p[0])*g,p[1]+(w[1]-p[1])*g]; } return {x:a[0]+(b[0]-a[0])*u-n0[0]*sd,z:a[1]+(b[1]-a[1])*u-n0[1]*sd,r:d,mv:mv?1:0}; }
/* need: qué tan rápido piden cosas; pat: qué tan rápido se cansa la gente; ill, run, lie: qué tan seguido se enferman, escapan o mienten */
const DIF=[{n:'Easy',d:'Pets ask for little and guests are very patient',need:.27,pat:.5,ill:.35,run:.4,lie:.5,vis:1.15,pay:1},{n:'Normal',d:'A calm day at the café',need:.5,pat:.9,ill:.8,run:1,lie:1,vis:1,pay:1},{n:'Hard',d:'Busy days, tricky people. Families pay 20% more',need:1.05,pat:1.5,ill:1.6,run:1.4,lie:1.5,vis:.8,pay:1.2}], dif=S=>DIF[S.dif]||DIF[1];
const DAY=270, isNight=S=>S.t>.82, inside=p=>p.z>-5&&p.x>X0-.1&&p.x<X1+.1, out=p=>!(p.z>-5.25&&p.x>X0-.1&&p.x<X1+.1), inTown=p=>p.z<-16||out(p)&&(p.x<X0-.3||p.x>X1+.3), roomAt=p=>{ if (up(p)) return p.x<-8?'Training room':p.x<0?'Salon':p.x<8.7?'Clinic':'Upstairs'; if (inside(p)&&p.z>5) return 'Bedroom'; if (inside(p)) return (ROOMS.find(r=>p.x<r.b)||ROOMS[2]).n; if (!inTown(p)) return inYard(p)?'Play yard':'Garden'; const mk=houseAt(p); if (mk>=0) return HNAME(mk); if (p.z>-16) return 'Rosy Lane'; const b=bOf(p); return b?b.n:p.z>-22.9?'Main Street':p.x>13&&p.z<-39?'Rosy Park':p.z<-57?(p.z<-65.1?'Rosy Town':'Rainbow St'):p.z<-46?'Forest':p.z<-30.5&&p.z>-39?'Mall Street':'Rosy Town'; };
/* --- casitas de los jugadores: hasta 4, a los lados del refugio --- */
const HX=[21.5,-22.5,35,-36], HZ=-6.5, HD=6.5, HB0=HZ-HD; let HNAMES=[]; const HNAME=k=>HNAMES[k]||'Free lot';
const hbox=(h,k)=>{ const L=HX[k]-2.7-(h&&h.up.left?3.1:0), Q=HX[k]+2.7+(h&&h.up.right?3.1:0); return {k,L,R:Q,x:(L+Q)/2,w:Q-L,z:HZ,d:HD}; }, houseAt=p=>{ if (p.z>HZ+.1||p.z<HB0) return -1; return HX.findIndex(x=>Math.abs(p.x-x)<6); }, myHouse=(S,p)=>S.hs.findIndex(h=>h&&h.u===p.u), inHome=(S,k,p)=>{ const h=S.hs[k]; if (!h) return false; const b=hbox(h,k); return p.x>b.L&&p.x<b.R&&p.z<b.z+.1&&p.z>HB0; }, hcap=h=>2+(h.up.left?3:0)+(h.up.right?3:0)+(h.up.floor2?2:0)+(h.up.tower?2:0), hpets=(S,k)=>S.hp.filter(a=>a.hm===k), atHome=a=>a.hm!==undefined;
const
  KENP=[0,0,40,55,75,100,130,165,205,250,300,355,415,480,550,625,705,790,880,980]; /* precios de las jaulitas de antes: se devuelven */
const HOME=['idle','free','walk','sleep'], calm=a=>!a.by&&(a.m==='perch'||a.m==='free'||a.m==='sleep'||a.m==='idle');
const STEP=[{k:'exam',n:'Check-up',d:1.8},{k:'vax',n:'Vaccine',d:1.2},{k:'chip',n:'Microchip',d:1.2}];
const noHab=a=>!!SPEC[a.s].hab&&!a.hb&&!atHome(a), ready=a=>a.h>=3&&a.vt>=3&&!a.ill&&!noHab(a)&&!['leave','bye','pair'].includes(a.m);
const NK=['f','q','k','w','e','l'];                                                   /* comida, agua, jaula limpia, baño, paseo, cariño */
const need=a=>{ if (a.ill||a.vt<3) return 'v'; let b='',m=35; for (const k of NK) if (a[k]<m&&(k!=='k'||a.po||atHome(a))) { m=a[k]; b=k; } return b||(noHab(a)?'h':''); }, today=S=>S.day+S.t, buff=(S,k)=>(S.buf||{})[k]>today(S);
const charm=S=>S.deco.length+['wall','floor','curt'].filter(k=>S.look[k]>0).length, stars=S=>S.rep/20, xpFor=l=>Math.round(20+8*l+.55*l*l);
const misfit=(nd,v)=>nd.reduce((n,k)=>n+(NEED[k].ok(v)?0:k==='ranch'?2:1),0), badness=(nd,v)=>misfit(nd,v)+(isBad(v)?2:0);
/* se paga una parte al adoptar; si la familia era la correcta, después llega un regalo más grande. Un refugio con buena fama cobra más */
const GIFT=1.35, feeOf=(S,a)=>Math.round((.8+.4*S.rep/100)*(SPEC[a.s].fee+a.h*5+a.tr*8+(a.ph?12:0)+(a.hat?12:0)+0)*(1+BEDF[Math.max(0,S.beds[a.bed]||0)]/100)*(1+charm(S)*.04+zonesOf(S).length*.03)*(S.up.neon?1.15:1)*(1+.05*pl(S,'fam'))*(isEv(S,'love')?1.3:1)*(buff(S,'pay')?1.15:1)*dif(S).pay);
const LEASH=['dog'];

function obst(S) {
  const key=['bear','piano','aqua','paw'].filter(k=>S.deco.includes(k)).join()+tabN(S)+['den','tree','ice'].filter(k=>S.up[k]).join()+ZK.filter(k=>S.up[k]).join()+(S.up.donate?'d':'')+(S.up.garden?'g':'')+'|'+S.hs.map(h=>h?(h.up.left?1:0)+(h.up.right?2:0)+(h.up.garden?4:0)+(h.up.toys?8:0)+(h.up.bowls?16:0)+(h.up.arch?32:0):'x').join(); if (S._ok===key&&S._ob) return S._ob;
  const o=[[DESK.x,DESK.z,.5,1],[FEED.x,FEED.z,1.2,.24],[WATR.x,WATR.z,1.2,.24],[WASH.x,WASH.z,.95,.45],[TUB.x,TUB.z,1.05,.6],...['exam','vax','chip','cure','brush'].map(k=>[STN[k].x,STN[k].z,.78,.48]),[STN.dress.x,STN.dress.z,.6,.45],[CAMP.x,CAMP.z,.3,.5],[PHOTO.x,PHOTO.z-.45,.8,.25],[SOFA.x,SOFA.z,.4,.95],[COMP.x,COMP.z,.4,.7],[BOOKP.x,BOOKP.z,.36,.3],[2.95,F2+3.25,1.95,1.02]];
  /* escalera, su baranda y las paredes de arriba */
  o.push([10.68,2.7,.09,2.7],[11.6,.72,.95,.74],[10.68,F2+2.95,.09,2.4],[11.6,F2+4.35,.95,.95],[0,F2-5.6,60,.6],[0,F2+5.4,60,.5],[X0-.5,F2,.5,5.3],[X1+.5,F2,.5,5.3]); for (const x of [-8,0,8.7]) o.push([x,F2-3.7,.1,1.3],...(x>8?[]:[[x,F2+3.6,.1,1.4]])); /* cabeceras de las camitas */ for (const z of [8.5,11.3]) o.push([.7,z-.66,3.2,.1],[8.9,z-.66,3.2,.1]);
  /* gimnasio */
  o.push([-8.95,-4.35,1.75,.5,1],[-5.75,-3.75,.72,.72,1],[-10.35,-.9,.95,.4,1],[-8.75,3.8,1.75,.3,1],[-7.6,0,.25,0,1],[-6,3.2,1.05,0,1]);
  for (const k in BAR) o.push([BAR[k].x,BAR[k].z,.8,.45]); for (let i=0;i<tabN(S);i++) o.push([...TBL[i],.5,0],[...SEAT(i*2),.24,0],[...SEAT(i*2+1),.24,0]); for (const k in HABP) if (S.up[k]) o.push([...HABP[k],.5,0]); for (const [k,q] of [['piano',[-12.6,2.4,.75,.55]],['aqua',[-12.75,-.9,.5,1]],['paw',[-12.6,-3.7,.6,0]]]) if (S.deco.includes(k)) o.push(q); if (S.deco.includes('bear')) o.push([4.8,12.1,.5,.35]); for (const x of [-4.5,4.5]) o.push([x,-3.4,.1,1.6],[x,3.6,.1,1.4]);
  /* paredes del refugio y lo que queda a los lados */
  const L=DOORX-1.05, Q=DOORX+1.05; o.push([(X0+L)/2,-5.14,(L-X0)/2,.16],[(Q+X1)/2,-5.14,(X1-Q)/2,.16],[X0-.16,0,.16,5.3],[X1+.16,0,.16,5.3]);
  o.push([(HALL.a-60)/2,9,(60+HALL.a)/2,4],[(HALL.b+60)/2,9,(60-HALL.b)/2,4],[0,HALL.d+1,60,1]);
  /* casitas */
  S.hs.forEach((h,k)=>{ if (!h) return; const b=hbox(h,k), m=(HZ+HB0)/2, x=HX[k]; o.push([b.x,HB0,b.w/2,.14],[b.L,m,.14,HD/2],[b.R,m,.14,HD/2],[(b.L+x-.95)/2,HZ,(x-.95-b.L)/2,.14],[(b.R+x+.95)/2,HZ,(b.R-x-.95)/2,.14],[x-1.75,HB0+1.2,.75,1.05],[x+1.55,HB0+.55,.95,.4]); if (h.up.right) o.push([x+4.4,HB0+.95,.95,.55]); if (h.up.left) o.push([x-4.6,HB0+.5,.9,.35]); });
  /* patio, cerca y jardín */
  const {a,b,c,d}=YARD, f=(x0,x1,z)=>o.push([(x0+x1)/2,z,(x1-x0)/2,.1]), g=(x,z0,z1)=>o.push([x,(z0+z1)/2,.1,(z1-z0)/2]); f(a,b,d); f(a,b,c); g(a,c,d); g(b,c,GATEZ-1.1); g(b,GATEZ+1.1,d); f(-45,-16.3,-16); f(-14.1,DOORX-1.6,-16); f(DOORX+1.6,13.2,-16); f(15.4,45,-16); for (const k of ZK) { const q=ZONES[k]; if (!S.up[k]) continue; if (ZSOLID[k]) o.push([q.x,q.z-(k==='tea'?.12:0),ZSOLID[k],0,1]); if (k==='slide') o.push([q.x+.1,q.z,1.45,.42,1]); if (k==='swing') o.push([q.x-1.3,q.z,.12,.45,1],[q.x+1.3,q.z,.12,.45,1]); }
  /* cosas sueltas: faroles, fuentes, macetas y muebles chicos. Con 0 de fondo son redondas */
  for (const [x,z] of LAMPS) o.push([x,z,.1,0]); for (const k of [-1,1]) o.push([DOORX+k*1.6,-16,.2,0],[14.3+k*1.1,-16,.14,0],[-15.2+k*1.1,-16,.14,0]); if (S.up.garden) { o.push([DOORX+4,-8,1.15,0]); for (const k of [-1,1]) o.push([DOORX+k*1.55,-7.8,.3,0]); } if (S.up.donate) o.push([9.95,-3.75,.28,0]);
  S.hs.forEach((h,k)=>{ if (!h) return; const x=HX[k]; o.push([x+1.5,-1.3,.2,0]); if (h.up.arch) for (const q of [-1,1]) o.push([x+q*1.3,-1.5,.13,0]); if (h.up.garden) o.push([x+3.6,-3.9,1.55,1.1],[x-4.4,-4.4,.42,0]); if (h.up.toys) o.push([x+2.15,HZ-.75,.48,.28]); o.push([x+.12,HB0+1.62,.42,.2]); if (h.up.right) o.push([x+4.5,(HZ+HB0)/2+1.4,.62,0]); });
  /* pueblo */
  for (const t of TOWN) { const w=t.w/2, k=DOORW(t), B=bk(t), m=(t.z+B)/2; o.push([t.x,B,w,.14],[t.x-w,m,.14,t.d/2],[t.x+w,m,.14,t.d/2],[t.x-(w+k)/2,t.z,(w-k)/2,.14],[t.x+(w+k)/2,t.z,(w-k)/2,.14]); if (t.t==='shop') o.push([t.x-w+.55,m-.2,.4,t.d/2-1.7],[t.x+w-.55,m-.2,.4,t.d/2-1.7]); if (t.t==='house') o.push([t.x-w+1.35,B+1.35,.95,1.1],[t.x+w-.85,m+.6,.5,1.1],[t.x-.2,B+.55,.9,.4]); }
  for (const t of STORES) o.push([t.x,t.z,1.55,.36]); o.push([0,-44.6,1.08,0],[-8.9,-40.6,.6,.45],[8.9,-40.6,.6,.45],[0,-19.6,1.55,0]);
  for (const q of CARS) o.push([q[0],q[1],1.15,.62]); for (const q of BENCH) o.push([q[0],q[1],.8,.3]); o.push([23,-48,4.6,2.6],[23,-48,3.2,3.7],[18.2,-50.8,.5,.5],[28.7,-51.6,1.3,.5],[17.6,-46.4,.9,.5]);
  for (const t of TREES) o.push([t[0],t[1],.24,0]); for (const q of PROPS) o.push([q[1],q[2],q[3],0]);
  S._ok=key; S._gr=null; return S._ob=o;
}
const LAMPS=[[-30,-16.6],[-16.9,-16.7],[-4.6,-16.6],[12.6,-16.7],[27,-16.6],[-25,-38.4],[-11.6,-38.4],[11.6,-38.4],[26,-38.4],[-4,-31.4],[4,-31.4],[16,-44],[30,-49],[-20,-51],[-38,-16.6],[38,-16.6],[-41.6,-38.4],[33.6,-38.4],[-27.8,-57.2],[-15.6,-64.4],[-3.6,-57.2],[9.4,-64.4],[21.4,-57.2],[32.6,-64.4],[15.9,-2],[28.2,-2],[-16.8,-2],[-29.2,-2]];
/* cosas de la calle: clase, lugar y radio */
const PROPS=[['mail',-33,-21.02,.2],['plant',-23.3,-21.02,.22],['bin',-13,-21.02,.2],['plant',13.2,-21.02,.22],['hyd',22.8,-21.02,.18],['plant',32.6,-21.02,.22],['plant',-35,-16.48,.22],['plant',-22,-16.48,.22],['plant',-9,-16.48,.22],['mail',20,-16.48,.2],['plant',31.5,-16.48,.22],['plant',-32,-38.4,.22],['bin',-21.2,-38.4,.2],['plant',14.6,-38.4,.22],['mail',30.3,-38.4,.2],['plant',-39,-64.5,.22],['mail',-27.6,-64.5,.2],['bin',-5,-64.5,.2],['plant',8.3,-64.5,.22],['hyd',22.6,-64.5,.18],['sun',0,-25.6,.95],['heart',0,-29.3,1.05]];
const CARS=[[-22,-19.3],[14,-19.3],[-14,-34.9],[20,-34.9],[-30,-61.2],[8,-61.2],[34,-61.2]], BENCH=[[-5,-20.7],[5,-20.7],[17,-39.9],[25,-39.9],[-11.8,-33],[13,-33],[-15,-57.5],[24,-57.5]];
const TREES=[[-23.2,-24.6,.6],[-12.9,-24.6,.6],[13.3,-23.8,.6],[22.8,-24.6,.6],[-22,-40,.6],[14.2,-47.6,1],[32.8,-44,1.1],[32.6,-51,1],[20,-56.6,1.1],[25.6,-56.4,1],[14.2,-56.6,1.1],[-32.6,-48,1.2],[-29,-49.8,1],[-25,-51.6,1.1],[-21.4,-49.6,1.2],[-32,-56,1.2],[-25.4,-56.4,1.1],[-21,-56.6,1],[-15.6,-51.4,1.1],[-14.2,-56.4,1.2],[-10.6,-53,1],[-3.6,-56.8,1.1],[1.5,-53.4,1],[4,-57,1.1],[10.6,-53.4,1.1],[-28.6,-65.8,.6],[-15.4,-65.8,.6],[-4,-65.8,.6],[9.2,-65.8,.6],[21.3,-65.8,.6],[32.4,-65.8,.6],[-40,-53,1.2],[-37.5,-49,1.1],[-42,-56,1],[-36,-56.4,1.1],[36.5,-50,1.1],[41.5,-54.5,1.2],[37,-56,1],[-42.6,-71,1.1],[-39.6,-74.6,1],[-4,-74.4,1.1],[9.5,-74.6,1],[42.9,-74,1.1],[-42.8,-34.9,.6],[42.8,-34.9,.6],[-29.3,-3,.6],[28.3,-3,.6],[-43,-3.4,1],[42.6,-3,1]];
/* mover sin atravesar nada: de a pasitos, así ni corriendo ni con la pantalla lenta se cruza un muro */
function moveTo(S,x,z,nx,nz,r=.32) { const n=Math.max(1,Math.ceil(dist(x,z,nx,nz)/.11)), dx=(nx-x)/n, dz=(nz-z)/n; for (let i=0;i<n;i++) { const [a,b]=collide(S,x+dx,z+dz,r); if (dist(a,b,x,z)>.24) { const [c,d]=collide(S,x,z,r); if (dist(c,d,x,z)<.02) break; } x=a; z=b; } return [x,z]; }
const WB={x:43.8,z:-75.6,s:F2+4.7};
function collide(S,x,z,r=.32,pet=0) {
  x=clamp(x,-WB.x,WB.x); z=clamp(z,WB.z,WB.s); const O=obst(S);
  for (let k=0;k<3;k++) { let hit=0; for (const [a,b,w,d,soft] of O) { if (soft&&pet) continue; if (!d) { const p=x-a, q=z-b, m=Math.hypot(p,q); if (m<w+r) { hit=1; if (m<.001) z+=w+r; else { x=a+p/m*(w+r); z=b+q/m*(w+r); } } continue; } const dx=x-a, dz=z-b, ox=w+r-Math.abs(dx); if (ox<=0) continue; const oz=d+r-Math.abs(dz); if (oz>0) { hit=1; if (ox<oz) x+=dx<0?-ox:ox; else z+=dz<0?-oz:oz; } } if (!hit) break; }
  return [clamp(x,-WB.x,WB.x),clamp(z,WB.z,WB.s)];
}
/* camino que rodea muebles, casas y jaulas: rejilla del mundo entero */
const GG=.3, GW=Math.ceil(WB.x*2/GG)+1, GH=Math.ceil((WB.s+.1-WB.z)/GG)+1, gx=x=>clamp(Math.round((x+WB.x)/GG),0,GW-1), gz=z=>clamp(Math.round((z-WB.z)/GG),0,GH-1);
function grid(S) { const O=obst(S); if (S._gr) return S._gr; const g=new Uint8Array(GW*GH); for (const [a,b,w,d0] of O) { const d=d0||w, i0=Math.max(0,Math.ceil((a-w-.31+WB.x)/GG)), i1=Math.min(GW-1,Math.floor((a+w+.31+WB.x)/GG)), j0=Math.max(0,Math.ceil((b-d-.31-WB.z)/GG)), j1=Math.min(GH-1,Math.floor((b+d+.31-WB.z)/GG)); for (let j=j0;j<=j1;j++) if (d0) g.fill(1,j*GW+i0,j*GW+i1+1); else for (let i=i0;i<=i1;i++) if (dist(i*GG-WB.x,j*GG+WB.z,a,b)<w+.33) g[j*GW+i]=1; } return S._gr=g; }
const RQ=new Int32Array(GW*GH), RP=new Int32Array(GW*GH);
function route(S,x0,z0,x1,z1) { const a=z0>F2-6, b=z1>F2-6; if (a===b) return route1(S,x0,z0,x1,z1); const [e,o]=a?PDN:PUP, J=[...o]; J.j=1; return [...route1(S,x0,z0,...e),[...e],J,...route1(S,...o,x1,z1)]; }
function route1(S,x0,z0,x1,z1) {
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
  if (SPEC[s].wild) { nd.push('ranch'); K=K.filter(k=>k!=='yard'); } else if (s==='sheep'||s==='dog'&&Math.random()<.4) nd.push('yard'); else nd.push(pick(K));
  if (S.lvl>=3&&Math.random()<.55) { K=K.filter(k=>!nd.includes(k)&&!(k==='buddy'&&(nd.includes('quiet')||nd.includes('solo')))&&!((k==='quiet'||k==='solo')&&nd.includes('buddy'))&&!(k==='solo'&&nd.includes('quiet'))); nd.push(pick(K)); }
  return {i:S.nid++,n:pick(nm.length?nm:PNAMES),s,c:Math.random()*4|0,b:Math.random()*6|0,nd,bed:-1,f:rnd(45,70),q:rnd(45,70),w:rnd(26,75),l:rnd(36,60),e:rnd(55,90),k:100,h:0,vt:0,ill:0,tr:0,ph:0,bl:0,hat:'',ty:'',x:0,z:0,r:0,m:'free',by:0};
}
/* 20 camitas; si se llenan, los demás igual viven aquí y duermen donde quieran */
const PMAX=30, bedFor=(S,a)=>{ if (a.bed>=0) return; const u=S.pets.map(q=>q.bed), i=S.beds.findIndex((b,j)=>!u.includes(j)); if (i>=0) a.bed=i; };
/* 20 metas para llegar al día 100. Cada una pide tres cosas y paga más que la anterior */
const GOALS=1e9, GLEN={0:1,1:2,2:3,3:4}, GR={re:[1.5,'Rescue % animals','leash'],dr:[3.6,'Serve % guests','cocoa'],ad:[1,'Find % families','heart'],cu:[4.5,'Cuddle % times','heart'],gi:[.7,'Get % happy letters','letter'],ba:[1,'Give % baths','tub'],ph:[1.1,'Take % photos','photo'],tr:[.7,'Teach % tricks','train']}, GSET=[['re','dr','cu'],['re','dr','ad'],['ad','cu','ph'],['re','ba','gi'],['dr','tr','ad'],['gi','ph','re'],['ad','dr','cu']];
const goalOf=n=>{ const S3=GSET[n<2?n:1+(n-1)%6], L=S3.map(k=>({k,v:Math.max(1,Math.round(GR[k][0]*(GLEN[n]||5)*(n<3?.85:1)*(1+1.3*n/(n+16))))})); if (n%5===3&&n<20) L[2]={k:'kd',v:Math.min(20,5+Math.round(n*.8))}; return L; }, goalPay=n=>Math.round((60+n*45)/10)*10, gText=q=>q.k==='kd'?'Know '+q.v+' kinds of animals':(t=>q.v===1?t.replace(/s$/,'').replace('familie','family').replace('familys','family'):t)(GR[q.k][1].replace('%',q.v)), gIcon=q=>q.k==='kd'?'book':GR[q.k][2];
const gDone=(S,q)=>q.k==='kd'?Math.min(q.v,dexN(S)):Math.min(q.v,(S.st[q.k]||0)-((S.goal.b||{})[q.k]||0)), tally=(S,k)=>{ S.st={...S.st,[k]:(S.st[k]||0)+1}; };
function goals(S) { const n=S.goal.n; if (n>=GOALS||!goalOf(n).every(q=>gDone(S,q)>=q.v)) return; S.money+=goalPay(n); xp(S,8+n); S.goal={n:n+1,b:{...S.st}}; ev(S,'goal',0,0,[n+1,goalPay(n)]); }
/* cada 4 días pasa algo distinto */
const EVD=[{k:'rain',n:'Rainy day',d:'Animals run everywhere in town. Bring them inside!',w:7},{k:'snow',n:'Snow day',d:'Everything is white, and every drink pays 50% more',w:4},{k:'fest',n:'Town festival',d:'Many guests come to the café today',w:3},{k:'photo',n:'Photo day',d:'Family photos pay five times more',w:2},{k:'gift',n:'Thank-you day',d:'Happy letters bring double gifts',w:2},{k:'sweet',n:'Sweet day',d:'Every drink pays double',w:3},{k:'lazy',n:'Lazy day',d:'Pets and guests are very calm',w:2},{k:'sale',n:'Big sale',d:'Everything in the town shops costs half',w:3},{k:'star',n:'Magic day',d:'You level up twice as fast today',w:2},{k:'love',n:'Love day',d:'Families pay 30% more for a pet',w:3}],
  evOf=S=>EVD.find(q=>q.k===S.evt)||null, isEv=(S,k)=>S.evt===k||k==='fest'&&S.pty===S.day, WX=S=>['rain','snow','star','love'].includes(S.evt)?S.evt:'';
/* cada mañana se sortea el día: más o menos dos de cada tres traen algo */
const rollDay=S=>{ const o=S.evt; S.evt=''; if (S.day===2) S.evt='rain'; else if (Math.random()<.62) { const L=EVD.filter(q=>q.k!==o), T=L.reduce((n,q)=>n+q.w,0); let u=Math.random()*T; for (const q of L) if ((u-=q.w)<=0) { S.evt=q.k; break; } } if (S.evt==='rain') for (let i=0;i<9&&S.wild.length<14;i++) stray(S); };
/* sorpresas en cualquier momento del día */
const SUPS=['pack','vip','box','truck','joy','box'], DROPS=[[0,-20],[-12,-20.5],[12,-20.5],[4.8,-9.5],[-20,-20.5],[21,-20],[-2,-35],[8,-37]];
function surprise(S,k) {
  if (k==='pack') { const s=pick(KINDS.filter(q=>!SPEC[q].hab&&SPEC[q].l<=S.lvl)); if (S.wild.length>12) return 0; let n=0; for (let i=0;i<4;i++) { const m=S.wild.length; stray(S); const w=S.wild[m]; if (w) { w.s=s; w.c=i%4; w.b=0; w.ill=0; w.st='hungry'; w.sc=1; w.nd=newPet(S,s).nd; n++; } } if (!n) return 0; ev(S,'sup',0,0,[k,n+' '+SPEC[s].N.toLowerCase()+' ran away from a truck! Find them in town',s]); return 1; }
  if (k==='vip') { if (S.vis.some(v=>v.vip)||isNight(S)||!freeSeats(S).length||!S.pets.some(a=>a.vt>=3&&a.m!=='leave')) return 0; const v=newVisitor(S); v.vip=1; v.n=pick(['Princess Rosalie','Queen Violet','Lady Peony','Miss Glitter']); S.vis.push(v); ev(S,'visitor',DOORX,-5,0); ev(S,'sup',0,0,[k,v.n+' is coming to your café! Serve her well, she pays a lot']); return 1; }
  if (k==='box') { if ((S.drop=S.drop||[]).length>1) return 0; const [x,z]=collide(S,...pick(DROPS),.5); S.drop=[...S.drop,{i:S.nid++,x,z}]; ev(S,'sup',0,0,[k,'A present fell from the sky! Look for it outside']); return 1; }
  if (k==='truck') { for (const f of FOODS) if (f==='food'||S.pets.some(a=>fd(a)===f)) S.stock[f]=(S.stock[f]||0)+10; ev(S,'sup',0,0,[k,'The food truck left you free pet food!']); return 1; }
  if (k==='joy') { const L=S.pets.filter(calm); if (L.length<3) return 0; for (const a of L) { cared(S,a,'l'); cared(S,a,'e'); } S.joy=S.T+9; ev(S,'sup',0,0,[k,'Your pets are having a party!']); return 1; }
  return 0; }
/* mejoras sin límite: cada nivel cuesta más y siempre ayuda */
const PLUS={ rec:{n:'Secret recipes',g:'c',d:'Drinks and cakes pay 8% more',p:140,l:2}, fame:{n:'Famous café',g:'c',d:'Guests arrive more often',p:200,l:4}, vipl:{n:'Golden menu',g:'c',d:'Every guest leaves $1 more',p:260,l:8}, care:{n:'Loving care',g:'s',d:'Pets ask for things more slowly',p:180,l:3}, fam:{n:'Happy families',g:'s',d:'Families pay 5% more',p:240,l:5}, feed:{n:'Deep bowls',g:'s',d:'Four more portions in each food and water bowl',p:150,l:6}, home:{n:'Cozy home',g:'h',d:'$4 more every morning, and pets at home stay happy longer',p:200,l:3}, shoe:{n:'Comfy shoes',g:'m',d:'Everybody walks a little faster',p:180,l:4}, hand:{n:'Quick hands',g:'m',d:'Every task takes less time',p:220,l:5}, heart:{n:'Animal friend',g:'m',d:'You learn 4% faster',p:260,l:7} },
  pl=(S,k)=>(S.plus||{})[k]||0, plusP=(S,k)=>Math.round(PLUS[k].p*Math.pow(1+pl(S,k),1.45)/10)*10, plusL=(S,k)=>PLUS[k].l+Math.floor(pl(S,k)*.7), shopP=(S,v)=>isEv(S,'sale')?Math.ceil(ITEMS[v].p/2):ITEMS[v].p;
const RANKS=['Little helper','Pet friend','Kind heart','Animal hero','Café star','Town favorite','Golden heart','Pet angel','Queen of cuddles','Living legend'], rankOf=l=>{ const n=Math.floor(l/5); return n<RANKS.length?RANKS[n]:'Living legend '+(n-RANKS.length+2); }, PARTY={n:'Café party',p:1200,l:12};
/* comederos y bebedero: tú los llenas y los animales van solos. Cada comida tiene su parte */
const FCAP=S=>(S.up.kitchen?40:16)+4*pl(S,'feed'), ESLOT=(k,i)=>{ const o=k==='q'?WATR:FEED; return [o.x+((i%3)-1)*.78,o.z+(i<3?-.62:.62)]; }, HCAP=h=>h.up.bowls?30:12;
const fillN=(S,k)=>k==='q'?FCAP(S)-S.bowl.q:FOODS.reduce((n,f)=>n+Math.min(FCAP(S)-(S.bowl[f]||0),S.stock[f]||0),0);
function fillUp(S,k) { if (k==='q') S.bowl={...S.bowl,q:FCAP(S)}; else { const b={...S.bowl}; for (const f of FOODS) { const n=Math.max(0,Math.min(FCAP(S)-(b[f]||0),S.stock[f]||0)); if (n) { b[f]=(b[f]||0)+n; S.stock[f]-=n; if (S.stock[f]<=0) delete S.stock[f]; } } S.bowl=b; } }
/* lo que le falta a los comederos: 'q' agua, o la comida que se acabó y alguien de aquí necesita */
const lowBowl=S=>{ const H=S.pets.filter(a=>a.m!=='leave'); if (!H.length) return ''; if (S.bowl.q<3) return 'q'; return FOODS.find(f=>(S.bowl[f]||0)<2&&H.some(a=>fd(a)===f))||''; };
const SAVE=['plus','evt','pty','bowl','st','goal','dif','day','t','money','xp','lvl','rep','beds','up','look','own','deco','album','homes','nid','first','post','stock','hs','fits','buf','dex'];
function newGame(o) {
  const S={v:5,plus:{},evt:'',drop:[],dif:1,bowl:{food:8,fish:0,leaf:0,q:12},st:{},goal:{n:0,b:{}},fits:[],buf:{},dex:{},hs:[null,null,null,null],hp:[],T:0,stock:{food:14},wild:[],day:1,t:.1,money:100,xp:0,lvl:1,rep:50,beds:Array(NBED).fill(0),up:{},look:{wall:0,floor:0,curt:0},own:{wall:[0],floor:[0],curt:[0]},deco:[],pets:[],vis:[],post:[],album:[],homes:0,nid:1,first:0,players:{},vol:null,asked:{},_ev:[],_vis:30,_wild:9};
  if (!o) { for (const sp of [18,1,2]) stray(S,sp); return S; }
  for (const k of [...SAVE,'pets','hp']) if (o[k]!==undefined) S[k]=JSON.parse(JSON.stringify(o[k])); if (!S.buf||typeof S.buf!=='object') S.buf={}; if (!S.dex||typeof S.dex!=='object'||Array.isArray(S.dex)) S.dex={}; for (const k in S.dex) if (!SPEC[k]||!num(S.dex[k].c)||!num(S.dex[k].n)) delete S.dex[k];
  if (!Object.keys(S.dex).length) { for (const a of [...S.pets,...S.hp,...S.album]) dexOf(S,a.s).c|=1<<(a.c%4); for (const a of S.album) if (a.ok) dexOf(S,a.s).n++; } for (const k in GONEUP) if (S.up[k]) { S.money+=GONEUP[k]; delete S.up[k]; }
  const u=new Set(); for (const a of [...S.pets,...S.hp]) { a.rv=0; a.by=0; a.zn=''; if (a.ill&&!ILLS.includes(a.ik)) a.ik='fever'; } for (const a of S.hp) { a.m='idle'; a.bed=-1; }
  for (const a of S.pets) { if (a.bed<0||a.bed>=NBED||u.has(a.bed)) a.bed=-1; else u.add(a.bed); a.m='free'; if (!inside(a)) { [a.x,a.z]=pick(ROAM); } [a.x,a.z]=collide(S,a.x+rnd(-.3,.3),a.z+rnd(-.3,.3),.3); a._w=rnd(0,4); } for (const a of S.pets) bedFor(S,a);
  if (!int(S.dif,0,2)) S.dif=1; if (!S.bowl||!num(S.bowl.q)) S.bowl={food:8,fish:4,leaf:4,q:12}; if (!S.st||typeof S.st!=='object') S.st={}; if (!S.plus||typeof S.plus!=='object') S.plus={}; for (const k in S.plus) if (!PLUS[k]||!int(S.plus[k],0,1e6)) delete S.plus[k]; if (!EVD.some(q=>q.k===S.evt)) S.evt=''; if (S.evt==='rain') for (let i=0;i<6;i++) stray(S); if (!S.goal||!int(S.goal.n,0,GOALS)) { S.goal={n:Math.min(20,Math.floor(S.day/5)),b:{...S.st}}; } /* cada grupo de 5 camitas lleva el mismo modelo */ { const b=[...S.beds].sort((a,b)=>b-a); if ([0,1,2,3].some(z=>new Set(S.beds.slice(z*5,z*5+5)).size>1)) S.beds=[0,1,2,3].flatMap(z=>Array(5).fill(Math.ceil(b.slice(z*5,z*5+5).reduce((n,v)=>n+v,0)/5))); } if (o.nt) ev(S,'news',0,0,o.nt); return S;
}
const saveOf=S=>{ const o={v:5}; for (const k of SAVE) o[k]=S[k]; o.hp=S.hp; o.pets=S.pets.filter(a=>a.m!=='leave'); return JSON.parse(JSON.stringify(o,(k,v)=>k[0]==='_'?undefined:typeof v==='number'&&v%1?Math.round(v*100)/100:v)); };
const okPet=a=>a&&Object.hasOwn(SPEC,a.s)&&typeof a.n==='string'&&Array.isArray(a.nd)&&a.nd.every(k=>NEED[k])&&['i','c','b','bed','h','vt','ill','tr','x','z',...NK].every(k=>num(a[k])), okPet0=a=>a&&Object.hasOwn(SPEC,a.s)&&num(a.c)&&num(a.b);
const okSave=o=>!!(o&&typeof o==='object'&&o.v===5&&Array.isArray(o.hs)&&o.hs.length===4&&o.hs.every(h=>h===null||h&&typeof h.u==='string'&&h.up&&int(h.c,0,PAINT.length-1)&&Array.isArray(h.oc))&&Array.isArray(o.hp)&&o.hp.every(a=>okPet(a)&&int(a.hm,0,3)&&o.hs[a.hm])&&o.stock&&typeof o.stock==='object'&&Object.values(o.stock).every(num)&&['day','t','money','xp','lvl','rep','homes','nid','first'].every(k=>num(o[k]))&&Array.isArray(o.beds)&&o.beds.length===NBED&&o.beds.every(b=>int(b,0,5))&&o.up&&o.look&&['wall','floor','curt'].every(k=>int(o.look[k],0,STYLE[k].length-1)&&Array.isArray(o.own?.[k]))&&Array.isArray(o.deco)&&o.deco.every(k=>DECO[k])&&Array.isArray(o.album)&&o.album.every(okPet0)&&Array.isArray(o.pets)&&o.pets.every(okPet)&&Array.isArray(o.post)&&o.post.every(q=>q&&okPet(q.a)&&num(q.t)));
/* partida del refugio anterior: conserva dinero, nivel, camas y animales en el edificio nuevo */
function upgrade(o) { o=up3(o); if (o&&o.v===3&&Array.isArray(o.beds)) { o.beds=[...o.beds,...Array(20-o.beds.length).fill(-1)]; o.hs=[null,null,null,null]; o.hp=[]; o.v=4; } return up5(o); }
/* del refugio con jaulas al café: los animales grandes se van a una reserva y pagan por ellos; lo gastado en jaulitas vuelve */
const GONE={pony:130,alpaca:90,deer:160,zebra:230,panda:310,giraffe:520,lion:440,tiger:480,hippo:600,elephant:750};
function up5(o) { try { if (!o||o.v!==4||!Array.isArray(o.beds)||!Array.isArray(o.pets)) return o; o=JSON.parse(JSON.stringify(o)); let n=0, $=0, q=0; const ok=a=>{ if (!a||!GONE[a.s]) return true; n++; $+=GONE[a.s]; return false; };
    o.pets=o.pets.filter(ok); o.hp=(o.hp||[]).filter(ok); o.post=(o.post||[]).filter(p=>p&&ok(p.a)); o.album=(o.album||[]).filter(a=>a&&!GONE[a.s]); const k=o.beds.filter(b=>b>=0).length; for (let i=2;i<Math.min(20,k);i++) q+=KENP[i];
    o.beds=Array.from({length:NBED},(_,i)=>Math.max(0,o.beds[i]??0)); o.up=o.up||{}; o.stock=o.stock||{}; const HP={bamb:90,pond:140,den:60,ice:60,tree:75}; for (const a of o.pets) { if (a.hb) o.stock[SPEC[a.s]?.hab]=1; a.hb=0; } for (const h in HP) if (o.stock[h]>0) { if (UPS[h]) { o.up[h]=1; q+=HP[h]*(o.stock[h]-1); } else q+=HP[h]*o.stock[h]; delete o.stock[h]; } delete o.stock.undefined; if (o.stock.meat) { o.stock.food=(o.stock.food||0)+o.stock.meat; delete o.stock.meat; }
    o.money+=$+q; o.nt=[n,$,q]; o.v=5; return o; } catch { return null; } }
function up3(o) { try { if (!o||o.v!==2||!Array.isArray(o.beds)||!Array.isArray(o.pets)) return o; o=JSON.parse(JSON.stringify(o)); const b=o.beds.filter(b=>b>=0).sort((a,b)=>b-a).slice(0,10); o.beds=[...b,...Array(10-b.length).fill(-1)]; o.pets.forEach((a,i)=>{ a.bed=i<b.length?i:-1; if (a.m!=='basket') a.m='idle'; a.hat=''; a.ty=''; }); o.stock={food:20}; o.v=3; return o; } catch { return null; } }
/* cada jugador recibe una casita simple; si vuelve otro día, es la misma */
function claim(S,p) { let k=myHouse(S,p); if (k<0) { k=S.hs.indexOf(null); if (k<0) return; S.hs[k]={u:p.u,n:p.n,up:{},c:k%6,oc:[k%6]}; } S.hs[k].n=p.n; }
function addPlayer(S,id,o) { S.players[id]={n:String(o.n||'Friend').slice(0,14),c:int(o.c,0,7)?o.c:3,x:rnd(6.6,8.4),z:.6,r:0,mv:0,carry:null,act:null,bag:{},fast:0,fit:int(o.f,0,FITS.length-1)&&(o.f<6||S.fits.includes(o.f))?o.f:0,u:typeof o.h==='string'?o.h.slice(0,12):'p'+id}; claim(S,S.players[id]); ev(S,'join',0,0,S.players[id].n); }
const byId=(S,i)=>S.pets.find(a=>a.i===i)||S.hp.find(a=>a.i===i), any=(S,i)=>byId(S,i)||S.wild.find(a=>a.i===i);
const has=(S,p,k)=>(p.bag[k]||0)+(S.stock[k]||0), use=(S,p,k)=>{ const o=p.bag[k]>0?p.bag:S.stock; if (!(o[k]>0)) return false; if (--o[k]<=0) delete o[k]; return true; }, room=S=>PMAX-S.pets.length;
function unload(S,p) { for (const k in p.bag) S.stock[k]=(S.stock[k]||0)+p.bag[k]; p.bag={}; }
/* animales de la calle que necesitan ayuda */
function stray(S,at) { const u=S.wild.map(a=>a.sp), F=at!==undefined?[at]:SPOTS.map((_,i)=>i).filter(i=>!u.includes(i)&&!Object.values(S.players).some(p=>dist(p.x,p.z,SPOTS[i][0],SPOTS[i][1])<9)); if (!F.length) return; const f=S.first; if (at===undefined) S.first=9; const a=newPet(S), sp=pick(F); if (at===undefined) S.first=f; [a.x,a.z]=collide(S,SPOTS[sp][0],SPOTS[sp][1],.35); a.st=at===undefined?pick(Object.keys(ST)):pick(['sad','hungry']); a.sp=sp; a.m='wild'; a.ok=0; a.r=rnd(-.7,.7); a.f=a.st==='hungry'?6:26; a.l=a.st==='sad'?6:26; a.w=rnd(5,25); if (a.st==='hurt') makeIll(a,'hurt'); else if (a.st==='sick') makeIll(a,pick(['fever','cold','spots'])); a.sc=at===undefined&&Math.random()<(a.st==='hurt'?.2:.55)*dif(S).run?1:0; S.wild.push(a); }
/* asustadizo: si te acercas, corre. Las golosinas lo convencen */
function roam(S,w,dt) {
  if (isEv(S,'rain')&&!w.by&&!w.ok&&!(w._run>0)&&w.st!=='hurt') { let near=0; for (const i in S.players) near=near||dist(S.players[i].x,S.players[i].z,w.x,w.z)<(w.sc?6.4:2.5); if (!near) { if (w._p&&w._p.length) { trail(w,SPD[w.s]*.72,dt); return; } if ((w._rw=(w._rw||0)-dt)<=0) { w._rw=rnd(.2,1.6); const L=SPOTS.map((q,i)=>i).filter(i=>i!==w.sp&&!S.wild.some(o=>o.sp===i)&&dist(SPOTS[i][0],SPOTS[i][1],w.x,w.z)<30); if (L.length) { w.sp=pick(L); w._p=route(S,w.x,w.z,SPOTS[w.sp][0],SPOTS[w.sp][1]); } } w.mv=0; return; } }
  if (w.by||w.ok||!w.sc) { w.mv=0; w._p=null; return; } let p=null, m=w._run>0?11:6.4; for (const i in S.players) { const q=S.players[i], d=dist(q.x,q.z,w.x,w.z); if (d<m) { m=d; p=q; } }
  if (m<3.4&&has(S,p,'treat')&&use(S,p,'treat')) { w.sc=0; w._p=null; w.mv=0; ev(S,'done',w.x,w.z,'It smells your treat. It is not scared now!'); return; }
  /* mientras lo persigas no se detiene: solo va cada vez más lento, y ahí lo alcanzas */
  const on=w._run>0; w._run=p?2.4:(w._run||0)-dt; if (w._run<=0) { w.mv=0; w._p=null; w._tf=Math.max(0,(w._tf||0)-dt*.6); return; } if (!on) { w.fl=(w.fl||0)+1; w._p=null; ev(S,'flee',w.x,w.z,[w.s,w.fl]); }
  w._tf=(w._tf||0)+dt; w._pk=(w._pk||0)-dt; const sp=SPD[w.s]*(w.st==='hurt'?.62:.95)*(1+.3*clamp(1-w._tf/2.5,0,1))*(1-.5*clamp(w._tf/16,0,1)); if (w._p&&w._p.length&&!(m<2.6&&w._pk<=0&&((w._p[0][0]-w.x)*(p.x-w.x)+(w._p[0][1]-w.z)*(p.z-w.z))>0)) { trail(w,sp,dt); if (w._p&&w._p.length) return; }
  w._pk=.7; const q0=p||{x:w.x-Math.sin(w.r),z:w.z-Math.cos(w.r)};
  const O=S.wild.map(o=>o.sp), L=SPOTS.map((q,i)=>({i,d:dist(q[0],q[1],w.x,w.z),k:((q[0]-w.x)*(w.x-q0.x)+(q[1]-w.z)*(w.z-q0.z))})).filter(q=>!O.includes(q.i)&&q.d>4&&q.d<34).sort((a,b)=>(b.k>0)-(a.k>0)||a.d-b.d).slice(0,4); if (!L.length) return;
  const q=pick(L); w.sp=q.i; w._p=route(S,w.x,w.z,SPOTS[q.i][0],SPOTS[q.i][1]); trail(w,sp,dt);
}
const PENF=k=>[RECO[k][0],F2+1.6];
/* bajarse de un mueble de un salto, y recién ahí caminar */
const hop=(a,x,z)=>{ a.x=x; a.z=z; a._hp=.55; };
/* camino desde donde está, saliendo por la puerta si está en la enfermería */
function path(S,a,x,z) { const f=a.m==='rec'?PENF(a._b):null; return f?[f,...route(S,...f,x,z)]:route(S,a.x,a.z,x,z); }
const ROAM=[[-9.6,1.3],[-6,1.2],[-8.8,1.9],[-9,-2.2],[-2.5,.9],[0,1],[2.6,.9],[6.6,.8],[8.4,1.6],[9.4,.4],[6,4.4],[4.9,6.4],[1.2,6.9],[-2.6,7],[4.8,9.7],[1,9.8],[8.6,9.8],[-1.6,9.8],[9,6.6],[2.6,-3.4],[7,-2.6]];
/* deja lo que estaba haciendo y vuelve a pasear por el refugio. Si una familia lo espera, se queda quieto para que se lo entregues */
function goHome(S,a) { if (a.m==='perch') hop(a,...gymF(a.gy)); const f=out(a)?path(S,a,rnd(5.8,8),rnd(-.4,1.4)):up(a)&&!(a.rv&&0)?path(S,a,rnd(-2.5,8.5),rnd(5.2,7)):a.m==='rec'?[PENF(a._b)]:a.rv&&dist(...collide(S,a.x,a.z,.5),a.x,a.z)>.04?route(S,a.x,a.z,...[...ROAM].sort((p,q)=>dist(...p,a.x,a.z)-dist(...q,a.x,a.z))[0]):null; a.by=0; a.zn=''; a._zg=''; a._v=0; a._p=f; a._t=0; bedFor(S,a); if (f) a.m='home'; else rest(a); }
const gymF=i=>[GYM[i][0]+GYM[i][4],GYM[i][1]+GYM[i][5]];
function rest(a) { a.mv=0; a._p=null; a.m=a.rv?'stay':'free'; a._w=rnd(.4,2.4); a._g=''; }
function letGo(S,id) { const p=S.players[id]; if (!p) return; if (p.carry&&p.carry.t==='pet') { const a=byId(S,p.carry.i); if (a) { if (inTown(p)) { a.x=7.5; a.z=.4; } else [a.x,a.z]=collide(S,p.x+Math.sin(p.r)*.5,p.z+Math.cos(p.r)*.5,.3); goHome(S,a); } } p.carry=null; }
/* cargar un animal y bajarlo donde quieras */
const GRAB=['idle','walk','sleep','free','yard','toyard','home','rec','play','perch'];
function grabbable(S,p) { let b=null, m=9; for (const a of [...S.pets,...S.hp]) { if (a.by||a.rv&&a.m!=='flee'||!GRAB.includes(a.m)&&a.m!=='flee') continue; const d=dist(p.x,p.z,a.x,a.z); if (d<(a.zn?2.35:1.7)&&d<m) { m=d; b=a; } } return b; }
function lift(S,id,a) { const p=S.players[id]; if (atHome(a)) { S.hp.splice(S.hp.indexOf(a),1); delete a.hm; a.bed=-1; S.pets.push(a); bedFor(S,a); } const L=LEASH.includes(a.s); a._out=L&&a.m==='rec'?[PENF(a._b)]:null; a._p=null; a._zg=''; a.zn=''; a._v=0; a._q=null; a.by=id; a.m='held'; p.carry={t:'pet',i:a.i}; if (!L) { a.x=p.x; a.z=p.z; } ev(S,'voice',a.x,a.z,a.s); }
function settle(S,id,a) { const p=S.players[id], k=myHouse(S,p); p.carry=null; S.pets.splice(S.pets.indexOf(a),1); a.by=0; a.bed=-1; a.po=0; a.rv=0; a.hm=k; a.m='idle'; a._w=2; a._p=null; for (const q of NK) a[q]=Math.max(a[q],55); [a.x,a.z]=collide(S,p.x,p.z-.6,.3); S.hp.push(a); xp(S,2); ev(S,'moved',a.x,a.z,[a.n,S.hs[k].n]); }
const canSettle=(S,p,a)=>{ const k=myHouse(S,p); return k>=0&&inHome(S,k,p)&&a.vt>=3&&!a.ill&&hpets(S,k).length<hcap(S.hs[k]); };
function grab(S,id) { const p=S.players[id]; if (!p||p.act) return; if (!p.carry) { const a=grabbable(S,p); if (a) lift(S,id,a); return; } if (p.carry.t!=='pet') return; const a=byId(S,p.carry.i); if (!a) { p.carry=null; return; }
  if (canSettle(S,p,a)) return settle(S,id,a); p.carry=null; a.by=0; a.r=p.r; [a.x,a.z]=collide(S,p.x+Math.sin(p.r)*.7,p.z+Math.cos(p.r)*.7,.3); ev(S,'pop',a.x,a.z,0); if (a.rv) return goHome(S,a); if (inYard(p)&&inYard(a)) { a.m='yard'; a.zn=''; a._w=0; a._nd=a.e<35; a.e=Math.min(a.e,70); } else { rest(a); a._w=inTown(p)?100:rnd(1.5,3); } }
function dropPlayer(S,id) { const p=S.players[id]; if (!p) return; unhand(S,id); unload(S,p); if (p.act) { const a=any(S,p.act.id); p.act=null; if (a&&a.by===id) { a.by=0; if (a.m==='stn'||a.m==='pose') goHome(S,a); else if (a.m!=='wild'&&a.m!=='yard') a.m=atHome(a)?'idle':'free'; } } letGo(S,id); for (const v of S.vis) if (v.by===id) { v.by=0; v.m='wait'; } delete S.players[id]; ev(S,'left',0,0,p.n); }

/* todo lo que se le puede hacer a un animal que tienes al lado */
const DO={ clean:{l:'Clean up',ic:'poop',d:1.7,k:'k'}, cuddle:{l:'Cuddle',ic:'heart',d:1.9,k:'l'}, brush:{l:'Brush',ic:'brush',d:2.1}, play:{l:'Play ball',ic:'ball',d:2.2}, train:{l:'Teach a trick',ic:'train',d:2.4}, out:{l:'Take out',ic:'leash'}, treat:{l:'Give a treat',ic:'treat',d:1.5}, toy:{l:'Give a toy',ic:'teddy',d:1.3}, dress:{l:'Dress up',ic:'tiara',d:1.4}, join:{l:'Play',ic:'ball',d:3}, hwash:{l:'Wash',ic:'tub',d:2} }, HK={k:'clean',w:'hwash',e:'play',l:'cuddle'};
const BUSY=['flee','pair','leave','meet','home','toyard','torec','shake','bye','visit','lap','stay','rec','stn','pose'];
/* want: el que ya estaba elegido se queda elegido aunque otro pase cerca */
const near=(S,p,ok,want)=>{ let b=null,m=9; for (const a of [...S.pets,...S.hp]) { if (a.by||ok&&!ok(a)||BUSY.includes(a.m)) continue; const d=dist(p.x,p.z,a.x,a.z), e=d-(a.i===want?.5:0); if (d<(a.zn?2.35:1.6)&&e<m) { m=e; b=a; } } return b; };
/* a quién le toca que le preparen algo: el que lleva más rato esperando */
const nextOrder=(S,k)=>S.vis.filter(v=>v.m==='sit'&&v.od&&(!k||v.od===k)&&!Object.values(S.players).some(p=>p.act&&p.act.k==='brew'&&p.act.id===v.i||p.carry&&p.carry.t==='cup'&&p.carry.v===v.i)).sort((a,b)=>a.pat-b.pat)[0];
const STL={exam:'Check-up',vax:'Vaccine',chip:'Microchip',cure:'Give medicine',bath:'Give a bath',brush:'Brush',dress:'Dress up',train:'Teach a trick'};
/* por qué todavía no se puede usar esa estación con ese animal; vacío = se puede */
const stnWhy=(S,c,k)=>{ const i=STEP.findIndex(q=>q.k===k); if (i>=0) return c.vt===i?'':c.vt>i?'Already done':'First: '+STEP[c.vt].n; if (k==='cure') return !c.vt?'First: Check-up':c.ill?'':'Not sick'; if (k==='bath') return c.w<85?'':'So clean!'; if (k==='train') return c.tr>=3?'Knows all tricks':c._tr>0?'Tired. Try later':''; if (k==='dress') return HATS.some(q=>S.stock[q]>0)?'':'No outfits yet'; return ''; };
const upNeeds=a=>a.vt<3||a.ill||a.w<35;
function findTarget(S,p,want) {
  const L=[], add=(k,id,l,ic,pr)=>L.push({k,id,l,ic,pr}), D=o=>dist(p.x,p.z,o.x,o.z), cnt=o=>Math.abs(p.x-o.x)<.98&&p.z>o.z&&p.z<o.z+1.45, t=p.carry&&p.carry.t, a=near(S,p,{blanket:a=>!a.bl&&!atHome(a)}[t],want)||near(S,p,null,want), P=S.vis.find(v=>v.m==='pose'&&!v.snap);
  if (t!=='pet') { const a=P&&byId(S,P.gp); if (a&&!a.by&&D(PHOTO)<2.9&&p.z>PHOTO.z+.9) add('snap',a.i,'Take the photo!','photo',13); const f=S.pets.find(f=>f.m==='flee'&&!f.by&&D(f)<1.8); if (f) add('catch',f.i,'Catch!','hand',14); }
  if (t==='cup') { const v=S.vis.filter(v=>v.m==='sit'&&v.od===p.carry.k&&D(v)<1.75).sort((a,b)=>D(a)-D(b))[0]; if (v) add('serve',v.i,'Serve '+v.n,p.carry.k==='tea'?'cup':p.carry.k,8); if (atBar(p,p.carry.k)) add('back',0,'Put it back','cup',3); }
  else if (t&&t!=='pet') {
    if (a&&calm(a)&&t==='blanket'&&!a.bl&&!atHome(a)) add('give',a.i,'Give the blanket','blanket',5);
    if (t==='blanket'&&cnt(WASH)) add('back',0,'Put it back',t,3);
  } else if (t) { const c=byId(S,p.carry.i); if (!c) return null;
    { const v=c.rv&&S.vis.find(v=>v.i===c.rv&&v.m==='pick'); if (v&&D(v)<2.1) add('hand',c.i,'Give to '+v.n,'heart',13); }
    { const k=SK.filter(k=>D(STN[k])<1.75).sort((a,b)=>D(STN[a])-D(STN[b]))[0]; if (k&&!S.pets.some(q=>q.m==='stn'&&q.sk===k)) { const w=stnWhy(S,c,k); if (!w) add('stn_'+k,c.i,STL[k],k==='bath'?'tub':k==='dress'?'tiara':k,9); else add('stnno',c.i,w,'heart',4); } }
    if (inYard(p)&&c.e<85) add('run',c.i,'Run and play!','ball',8);
    if (D(PHOTO)<1.7&&!c.ph&&!S.vis.some(v=>v.bk||v.m==='pose')) add('photo',c.i,'Take a photo','photo',7);
    { const k=myHouse(S,p); if (k>=0&&inHome(S,k,p)) { if (c.vt>=3&&!c.ill&&hpets(S,k).length<hcap(S.hs[k])) add('settle',c.i,'Live here!','home2',9); else add('nohome',c.i,c.vt<3||c.ill?'Vet first':'Your house is full','home2',9); } }
    add('down',c.i,'Put down','leash',inside(p)?1:0);
  } else {
    { const g=S.vis.find(v=>v.m==='pick'&&v.at&&(b=>b&&b.m==='stay'&&!b.by&&D(b)<1.75)(byId(S,v.gp))); if (g) add('gate',g.gp,'Give to '+g.n,'heart',12); }
    for (const b of S.pets) if (b.po&&dist(p.x,p.z,b.px,b.pz)<1.35) add('clean',b.i,'Clean up','poop',7-dist(p.x,p.z,b.px,b.pz)*.1);
    for (const w of S.wild) if (!w.by&&D(w)<1.8) add(w.ok?'take':'help',w.i,w.ok?'Pick up':ST[w.st].l,w.ok?'leash':ST[w.st].ic,9-D(w)*.1);
    const v=S.vis.find(v=>v.m==='wait'&&v.q===0&&v.at); if (v&&(D(DESK)<1.75||D(v)<1.4)) add('talk',v.i,'Meet '+v.n,'letter',9);
    for (const k in BAR) if (atBar(p,k)) { const v=nextOrder(S,k); if (v) add('brew',v.i,'Make '+({cocoa:'cocoa',tea:'tea',cake:'cake',shake:'milkshake'})[v.od],v.od==='tea'?'cup':v.od,8); }
    if (a&&atHome(a)) { if (a.m!=='eat') { const q=need(a); if (q==='v') add('out',a.i,'Pick up','sick',5); else { const k=HK[q]||'cuddle'; add(k,a.i,DO[k].l,DO[k].ic,HK[q]?5:1); } } }
    else if (a&&a.m==='yard') { if (a.zn) add('join',a.i,ZONES[a.zn].j,a.zn,5); else add('play',a.i,'Throw the ball','ball',4); }
    else if (a&&calm(a)) { const q=need(a); if (q==='v'||q==='w') add('out',a.i,'Pick up',q==='v'?'sick':'tub',5); else { const k=q==='e'?'play':'cuddle'; add(k,a.i,DO[k].l,DO[k].ic,q?5:2); } }
    for (const [k,o] of [['f',FEED],['q',WATR]]) if (Math.abs(p.x-o.x)<1.5&&Math.abs(p.z-o.z)<1.2) { if (fillN(S,k)>1) add('fill'+k,0,k==='f'?'Fill the food':'Fill the water',k==='f'?'food':'water',6.5); else if (k==='f'&&lowBowl(S)&&lowBowl(S)!=='q') add('nofood',0,'No food left',lowBowl(S),4); }
    { const k=myHouse(S,p); if (k>=0&&inHome(S,k,p)&&dist(p.x,p.z,HX[k]+.12,HB0+1.62)<1.35) { const h=S.hs[k], c=HCAP(h); if ((h.bf??6)<c-1&&has(S,p,'food')||(h.bq??6)<c-1) add('hfill',k,'Fill the bowls','food',6); } }
    if (cnt(WASH)) add('blanket',0,'Take a blanket','blanket',4);
  }
  if (!p.carry&&dist(p.x,p.z,COMP.x+.9,COMP.z)<1.05) add('pc',0,'Shelter computer','pc',6);
  if (!p.carry&&dist(p.x,p.z,CAMP.x+.85,CAMP.z)<.85) add('cam',0,'Home cameras','eye',6);
  if (!p.carry&&dist(p.x,p.z,BOOKP.x,BOOKP.z+.75)<.95) add('dex',0,'Animal book','book',5);
  for (const t of STORES) if (Math.abs(p.x-t.x)<1.6&&p.z>t.z&&p.z-t.z<1.5) add('store',t.k,t.n,t.ic,6);
  if (want&&want.k) { const q=L.find(q=>q.k===want.k&&q.id===want.id); if (q) return q; } return L.sort((a,b)=>b.pr-a.pr)[0]||null;
}
function xp(S,n) { S.xp+=n*(isEv(S,'star')?2:1)*(1+.04*pl(S,'heart')); while (S.xp>=xpFor(S.lvl)) { S.xp-=xpFor(S.lvl); S.lvl++; const g=S.lvl%5?10+S.lvl*4:100+S.lvl*20; S.money+=g; ev(S,'level',0,0,[S.lvl,g]); } }
const rep=(S,n)=>{ S.rep=clamp(S.rep+n,5,100); };
function cared(S,a,k,to=100) { const was=a[k]<35||!((a.hc||0)>S.T), r0=ready(a); if (was) a.hc=Math.round(S.T+14); a[k]=Math.max(a[k],to); if (was) { a.h=Math.min(5,a.h+1); xp(S,1); ev(S,'heart',a.x,a.z,a.h); } else ev(S,'love',a.x,a.z,0); if (!r0&&ready(a)&&!atHome(a)) ev(S,'ready',a.x,a.z,a.n); }
const START=(S,id,k,a,d,m)=>{ const p=S.players[id]; ev(S,'act',a.x,a.z,k); a.by=id; if (m) a.m=m; p.act={k,id:a.i,t:0,d}; };
/* acción directa sobre el animal: botón principal o rueda de "More" */
function doPet(S,id,k,a) {
  const p=S.players[id]; if (!Object.hasOwn(DO,k)||p.act||p.carry||!a||a.by||BUSY.includes(a.m)||dist(p.x,p.z,a.x,a.z)>(a.m==='yard'?3.2:2.3)||!atHome(a)&&['brush','train','dress','hwash'].includes(k)) return; if (k==='join'&&!(a.m==='yard'&&a.zn)) return;
  if (k==='out') { if (a.m==='eat') return; if (a.rv) return ev(S,'no',0,0,[id,a.n+' is waiting for the new family']); return lift(S,id,a); }
  if (k==='clean'&&!atHome(a)) return;  if (k==='train'&&(a.tr>=3||a._tr>0)) return ev(S,'no',0,0,[id,a.tr>=3?a.n+' knows every trick!':a.n+' is tired. Try again soon']);
  const no=t=>ev(S,'no',0,0,[id,t]); if (k==='treat'&&!has(S,p,'treat')) return no('No treats. Buy some at the Pet Shop'); if (k==='toy'&&!TOYS.some(q=>S.stock[q]>0)) return no('No toys. Buy some at the Toy Store'); if (k==='dress'&&!HATS.some(q=>S.stock[q]>0)) return no('No outfits. Go to Pet Fashion in the mall');
  a.r=Math.atan2(p.x-a.x,p.z-a.z); START(S,id,k,a,DO[k].d,k==='join'?'yard':k==='clean'||k==='toy'?'idle':k==='treat'||k==='dress'||k==='hwash'?'cuddle':k); if (k!=='clean') ev(S,'voice',a.x,a.z,a.s); else ev(S,'scrub',a.x,a.z,0);
}
/* libro de colección: especies y colores que ya conociste. Cada hallazgo da un premio */
const GONEUP={row2:400,row3:900,row4:1600,toys:240,tea:520,dance:700,seesaw:170,wheel:620}, dexOf=(S,k)=>S.dex[k]||(S.dex[k]={c:0,n:0}), dexN=S=>KINDS.filter(k=>S.dex[k]).length;
function dexAdd(S,a) { const nw=!S.dex[a.s], d=dexOf(S,a.s), b=1<<(a.c%4); if (d.c&b) return; S.dex={...S.dex,[a.s]:{...d,c:d.c|b}}; const g=nw?10+Math.round(SPEC[a.s].fee*.25):6, all=nw&&dexN(S)===KINDS.length; S.money+=g+(all?1500:0); if (nw) xp(S,2); ev(S,'dex',a.x,a.z,[a.s,nw?1:0,g,dexN(S),all?1:0]); }
/* un animal salvaje llega con comida para empezar */
function snack(S,a) { dexAdd(S,a); const k=fd(a); if (k!=='food'&&!a.sn) { a.sn=1; S.stock[k]=(S.stock[k]||0)+4; } }

function doAct(S,id,want) {
  const p=S.players[id]; if (!p||p.act) return; const t=findTarget(S,p,want); if (!t) return; const a=byId(S,t.id);
  if (t.k==='clean'&&!atHome(a)) { p.act={k:'clean',id:a.i,t:0,d:DO.clean.d,x:a.px,z:a.pz}; return ev(S,'scrub',a.px,a.pz,0); }
  if (Object.hasOwn(DO,t.k)) return doPet(S,id,t.k,a);
  if (t.k==='nofood') ev(S,'no',0,0,[id,noFood(lowBowl(S))]);
  else if (t.k==='fillf'||t.k==='fillq') { const o=t.k==='fillq'?WATR:FEED; p.act={k:t.k,id:0,x:o.x,z:o.z,t:0,d:1.6}; ev(S,t.k==='fillq'?'splash2':'pour',o.x,o.z,0); }
  else if (t.k==='hfill') { p.act={k:'hfill',id:t.id,x:HX[t.id]+.12,z:HB0+1.62,t:0,d:1.6}; ev(S,'pour',p.x,p.z,0); }
  else if (t.k==='blanket') { p.carry={t:t.k}; ev(S,'pop',p.x,p.z,0); }
  else if (t.k==='back') { p.carry=null; ev(S,'pop',p.x,p.z,0); }
  else if (t.k==='brew') { const w=S.vis.find(v=>v.i===t.id); p.act={k:'brew',id:t.id,x:BAR[w.od].x,z:BAR[w.od].z,t:0,d:S.up.machine?.7:1.9}; ev(S,'act',p.x,p.z,'brew'); }
  else if (t.k==='serve') { const v=S.vis.find(v=>v.i===t.id), o=MENU[v.od], g=Math.round(o.p*(S.up.machine?1.6:1)*(S.up.donate?1.5:1)*(1+.08*pl(S,'rec'))*(isEv(S,'sweet')?2:isEv(S,'snow')?1.5:1)*(v.vip?6:1))+(v.pat>60?2:0)+pl(S,'vipl')+(v.vip?20+S.lvl*3:0); tally(S,'dr'); p.carry=null; S.money+=g; v.sv=v.od; v.od=''; v.pat=100; v._w=rnd(6,9); xp(S,1); ev(S,'served',v.x,v.z,[v.n,g]); }
  else if (t.k==='gate') { START(S,id,'gate',a,1.1,'stay'); }
  else if (t.k==='down') grab(S,id);
  else if (t.k==='snap') START(S,id,'snap',a,2.5);
  else if (t.k==='catch') { p.carry=null; lift(S,id,a); a.l=Math.min(100,a.l+10); ev(S,'love',a.x,a.z,0); ev(S,'done',a.x,a.z,'You caught '+a.n+'!'); }
  else if (t.k==='hand') { const v=S.vis.find(v=>v.i===a.rv&&v.m==='pick'); p.carry=null; [a.x,a.z]=[v.x+.85,v.z+.1]; release(S,v,a); }
  else if (t.k==='give') { p.carry=null; a.bl=1; cared(S,a,'l',Math.min(100,a.l+30)); }
  else if (t.k==='settle') settle(S,id,a);
  else if (t.k==='help') { const w=S.wild.find(w=>w.i===t.id); w.r=Math.atan2(p.x-w.x,p.z-w.z); START(S,id,'help',w,2); ev(S,'voice',w.x,w.z,w.s); }
  else if (t.k==='take') { const w=S.wild.find(w=>w.i===t.id); if (room(S)<1) return ev(S,'no',0,0,[id,'The shelter has '+PMAX+' pets. Find a family for one first']); S.wild.splice(S.wild.indexOf(w),1); w.bed=-1; w.m='held'; w.by=id; w._p=null; w.mv=0; for (const k of ['st','sp','ok','sc','fl']) delete w[k]; S.pets.push(w); tally(S,'re'); bedFor(S,w); snack(S,w); p.carry={t:'pet',i:w.i}; xp(S,3); rep(S,1); ev(S,'hello',w.x,w.z,{i:w.i,n:w.n,s:w.s,by:id,w:1}); }




  else if (t.k==='stnno') ev(S,'no',0,0,[id,t.l]);
  else if (t.k.startsWith('stn_')) { const k=t.k.slice(4), q=STN[k]; p.carry=null; a.x=q.x; a.z=q.z; a.r=0; a.sk=k; START(S,id,k,a,({exam:1.8,vax:1.3,chip:1.3,cure:2}[k]||0)*(S.up.clinic?.55:1)||(k==='bath'?S.up.spa?1.5:3:k==='train'?2.6:2.2),'stn'); ev(S,k==='bath'?'splash':k,a.x,a.z,0); }
  else if (t.k==='run') { p.carry=null; a.by=0; a._nd=a.e<35; a.e=Math.min(a.e,40); a.m='yard'; a.zn=''; a._w=0; ev(S,'voice',a.x,a.z,a.s); }
  else if (t.k==='photo') { p.carry=null; a.x=PHOTO.x; a.z=PHOTO.z+.25; a.r=0; START(S,id,'photo',a,1.5,'pose'); }
  else if (t.k==='talk') { const v=S.vis.find(v=>v.i===t.id); v.by=id; v.m='talk'; ev(S,'bell',v.x,v.z,0); }
}
function fillHome(S,k,w) { const h=S.hs[k]; if (!h) return 0; const c=HCAP(h); if (w==='q') { h.bq=c; return 1; } const n=Math.min(c-(h.bf??6),S.stock.food||0); if (n<=0) return (h.bf??6)>=c?1:0; h.bf=(h.bf??6)+n; S.stock.food-=n; if (S.stock.food<=0) delete S.stock.food; return 1; }
function finish(S,id) {
  const p=S.players[id], c=p.act, a=any(S,c.id); p.act=null;
  if (c.k==='fillf'||c.k==='fillq') { fillUp(S,c.k[4]); xp(S,1); ev(S,'done',c.x,c.z,c.k==='fillq'?'Fresh water!':'Dinner is ready!'); return; }
  if (c.k==='hfill') { if (p.bag.food) { S.stock.food=(S.stock.food||0)+p.bag.food; p.bag={...p.bag}; delete p.bag.food; } fillHome(S,c.id,'f'); fillHome(S,c.id,'q'); ev(S,'done',p.x,p.z,'The bowls are full!'); return; }
  if (c.k==='brew') { const v=S.vis.find(v=>v.i===c.id&&v.od); if (v) { p.carry={t:'cup',k:v.od,v:v.i}; ev(S,'poured',p.x,p.z,0); } return; }
  if (!a) return; if (c.k==='clean'&&!atHome(a)) { if (a.po) { a.po=0; cared(S,a,'k'); a.k=100; } return; } a.by=0; const st=a.m==='stn', after=()=>{ if (upNeeds(a)&&!p.carry) lift(S,id,a); else { hop(a,a.x,a.z+1.05); goHome(S,a); } };
  if (c.k==='snap') { const v=S.vis.find(v=>v.i===a.rv&&v.m==='pose'); if (v) { const tip=(5+Math.round(SPEC[a.s].fee*.08))*(isEv(S,'photo')?5:1); tally(S,'ph'); ev(S,'snap',a.x,a.z,[a.n,v.n,a.i,v.i,tip]); S.money+=tip; xp(S,1); rep(S,1); v.snap=1; v.pat=2.2; } return; }
  if (c.k==='gate') { a.m='stay'; const v=S.vis.find(v=>v.i===a.rv&&v.m==='pick'); if (v) { if (!a._esc&&S.album.length+S.post.length>=2&&Math.random()<(SPEC[a.s].wild?.3:.2)*dif(S).run) { a._esc=1; Object.assign(a,{m:'flee',by:0,zn:'',_p:route(S,a.x,a.z,...RUNTO[0]),_rs:0,_st:7,_fn:1,_ft:0}); ev(S,'escape',a.x,a.z,a.n); } else release(S,v,a); } return; }
  if (c.k==='help') { a.ok=1; if (a.st==='sad') a.l=60; if (a.st==='hungry') a.f=60; if (a.ill&&use(S,p,'kit')) { a.ill=0; a.ik=''; ev(S,'done',a.x,a.z,'All better! The first aid kit worked'); } else if (!a.ill&&use(S,p,'treat')) { a.h=1; ev(S,'done',a.x,a.z,'Yum! It trusts you already'); } ev(S,'heart',a.x,a.z,1); return; }
  if (STEP.some(s=>s.k===c.k)) { const r0=ready(a); a.vt++; xp(S,1); ev(S,'done',a.x,a.z,STEP.find(s=>s.k===c.k).n+' done!'); if (c.k==='exam'&&a.ill) ev(S,'done',a.x,a.z,a.n+' '+(ILLN[a.ik]||'is sick')+' and needs medicine'); if (!r0&&ready(a)) ev(S,'ready',a.x,a.z,a.n); after(); }
  else if (c.k==='cure') { a.ill=0; a.ik=''; a._im=200; for (const k of NK) a[k]=Math.max(a[k],60); xp(S,2); ev(S,'done',a.x,a.z,a.n+' will rest and get better'); const u=S.pets.filter(q=>q.m==='rec'||q.m==='torec').map(q=>q._b); a._b=u.includes(0)?1:0; if (u.length>=2) goHome(S,a); else { hop(a,a.x-.2,a.z-1.05); a.m='torec'; a._t=0; a._p=[...route(S,a.x,a.z,...PENF(a._b)),RECO[a._b]]; } }
  else if (c.k==='bath') { a.x=TUB.x-.4; a.z=TUB.z+1.25; a.r=.3; ev(S,'clean',a.x,a.z,0); cared(S,a,'w'); tally(S,'ba'); if (use(S,p,'soap')) a.so=today(S)+1; if (a.ill||a.vt<3) lift(S,id,a); else { a.m='shake'; a._w=1.5; } }
  else if (c.k==='photo') { a.ph=1; tally(S,'ph'); xp(S,1); ev(S,'flash',a.x,a.z,a.n); goHome(S,a); }
  else if (c.k==='join') { a.m='yard'; a._w=Math.max(a._w||0,2.5); a.l=Math.min(100,a.l+25); a.e=Math.min(96,a.e+25); xp(S,1); ev(S,'heart',a.x,a.z,1); }
  else { const y=c.k==='play'&&!atHome(a)&&inYard(a); a.m=y?'yard':atHome(a)?'idle':'free'; a._w=1.2; if (c.k==='hwash') { ev(S,'clean',a.x,a.z,0); cared(S,a,'w'); } if (c.k==='play'&&atHome(a)) { a.e=100; } if (c.k==='clean') cared(S,a,'k'); if (c.k==='treat'&&use(S,p,'treat')) { a.f=Math.min(100,a.f+15); cared(S,a,'l',Math.min(100,a.l+40)); } if (c.k==='toy'||c.k==='dress') { const L=c.k==='toy'?TOYS:HATS, f=c.k==='toy'?'ty':'hat', j=L.indexOf(a[f]), n=[...L.slice(j+1),...L.slice(0,j+1)].find(q=>S.stock[q]>0&&q!==a[f]); if (n) { use(S,p,n); if (a[f]) S.stock[a[f]]=(S.stock[a[f]]||0)+1; a[f]=n; cared(S,a,'l',Math.min(100,a.l+30)); ev(S,'dress',a.x,a.z,[a.n,ITEMS[n].n]); } } if (c.k==='cuddle') { cared(S,a,'l'); tally(S,'cu'); } if (c.k==='brush') { cared(S,a,'l',Math.min(100,a.l+25)); a.w=Math.min(100,a.w+20); } if (c.k==='play') { cared(S,a,'e',Math.min(100,a.e+(y?45:20))); a.l=Math.min(100,a.l+10); } if (c.k==='train') { a.tr++; tally(S,'tr'); a._tr=45; xp(S,2); ev(S,'trick',a.x,a.z,[a.n,a.tr]); } if (st) after(); }
}
function buy(S,id,k,v) {
  const no=t=>ev(S,'no',0,0,[id,t]), pay=(o,f)=>{ if (S.lvl<(o.l||1)) return no('You need level '+o.l); if (o.req&&!S.up[o.req]) return no('First buy: '+UPS[o.req].n); if (S.money<o.p) return no('You need $'+Math.ceil(o.p-S.money)+' more'); S.money-=o.p; f(); ev(S,'bought',0,0,[id,o.n]); };
  if (k==='party') { if (S.pty===S.day||isEv(S,'fest')) return no('There is already a party today!'); pay(PARTY,()=>{ S.pty=S.day; S._vis=Math.min(S._vis,4); xp(S,40); ev(S,'party',p.x,p.z,0); }); }
  if (k==='plus'&&Object.hasOwn(PLUS,v)) { const o={n:PLUS[v].n+' '+(pl(S,v)+1),p:plusP(S,v),l:plusL(S,v)}; return pay(o,()=>{ S.plus={...S.plus,[v]:pl(S,v)+1}; xp(S,3); ev(S,'built',S.players[id].x,S.players[id].z,1); }); }
  if (k==='bed'&&int(v,1,5)) { const z=[0,1,2,3].filter(z=>S.beds[z*5]<v).sort((a,b)=>S.beds[a*5]-S.beds[b*5]||a-b)[0]; if (z===undefined) return no('All your beds are as nice as this one'); pay(BEDS[v],()=>{ S.beds=S.beds.map((b,i)=>(i/5|0)===z?v:b); ev(S,'built',SLOT[z*5+2][0],SLOT[z*5+2][1],0); }); }
  else if (k==='up'&&Object.hasOwn(UPS,v)&&!S.up[v]) pay(UPS[v],()=>{ S.up[v]=1; const q=ZONES[v]||(HABP[v]?{x:HABP[v][0],z:HABP[v][1]}:v==='cakes'||v==='machine'||v==='shake'?CAFE:v==='tabs'||v==='tabs2'?{x:v==='tabs'?-3:3,z:3.3}:{x:DOORX,z:-1}); ev(S,'built',q.x,q.z,1); });
  else if (k==='hup'&&Object.hasOwn(HUPS,v)) { const q=myHouse(S,S.players[id]), h=S.hs[q]; if (h&&!h.up[v]) pay(HUPS[v],()=>{ h.up[v]=1; ev(S,'built',HX[q],HZ-2,1); }); }
  else if (k==='paint'&&int(v,0,PAINT.length-1)) { const h=S.hs[myHouse(S,S.players[id])]; if (h) { if (h.oc.includes(v)) h.c=v; else pay(PAINT[v],()=>{ h.oc.push(v); h.c=v; }); } }
  else if (k==='fit'&&int(v,0,FITS.length-1)) { const f=()=>{ S.players[id].fit=v; ev(S,'fit',S.players[id].x,S.players[id].z,[id,FITS[v].n]); }; if (v<6||S.fits.includes(v)) f(); else pay(FITS[v],()=>{ S.fits.push(v); f(); }); }
  else if (k==='deco'&&Object.hasOwn(DECO,v)&&!S.deco.includes(v)) pay(DECO[v],()=>S.deco.push(v));
  else if (k==='item'&&Object.hasOwn(ITEMS,v)) { const p=S.players[id], o={...ITEMS[v],p:shopP(S,v)}, q=STORES.find(q=>dist(p.x,p.z,q.x,q.z)<2.6); if (!q||!q.items.includes(v)) return; if (o.up) return S.up[v]?undefined:buy(S,id,'up',v); if (o.svc) { const a=p.carry&&p.carry.t==='pet'&&byId(S,p.carry.i); if (!a) return no('Bring a pet with you!'); if (v==='class'&&a.tr>=3) return no(a.n+' knows every trick!'); if (S.money<o.p) return no('You need $'+Math.ceil(o.p-S.money)+' more'); S.money-=o.p; if (v==='class') { a.tr++; ev(S,'trick',p.x,p.z,[a.n,a.tr]); } else { a.w=100; cared(S,a,'l'); ev(S,'clean',p.x,p.z,0); } return; }
    const free=FOODS.includes(v)&&!has(S,p,v)&&S.money<o.p; if (v==='cone'&&(!S.pets.length||!freeSeats(S).length)) return no(S.pets.length?'All the tables are busy right now':'Bring a pet to the shelter first'); if (!free&&S.money<o.p) return no('You need $'+Math.ceil(o.p-S.money)+' more'); if (!free) S.money-=o.p; if (v==='cocoa') p.fast=75; else if (v==='guest') S.buf={...S.buf,wait:today(S)+1}; else if (v==='bouq') S.buf={...S.buf,pay:today(S)+1}; else if (v==='vita') S.buf={...S.buf,vita:today(S)+1}; else if (v==='cake') { for (const a of S.pets) if (!['leave','bye'].includes(a.m)) cared(S,a,'l'); } else if (v==='cone') { for (let i=0;i<2;i++) if (freeSeats(S).length) S.vis.push(newVisitor(S)); ev(S,'visitor',DOORX,-5,0); } else { const t=o.as||v; p.bag[t]=(p.bag[t]||0)+o.q; } ev(S,'bought',0,0,[id,free?'A gift from the shop. '+o.n:o.n]); }
  else if (Object.hasOwn(STYLE,k)&&int(v,0,STYLE[k].length-1)) { if (S.own[k].includes(v)) S.look[k]=v; else pay(STYLE[k][v],()=>{ S.own[k].push(v); S.look[k]=v; }); }
}
const canGo=a=>ready(a)&&!a.by&&!a.rv&&!['meet','stn','pose','shake','rec','torec'].includes(a.m);
/* tu decisión: sin animal es "hoy no" */
function decide(S,id,vid,pid) {
  const v=S.vis.find(v=>v.i===vid); if (!v||v.by!==id||v.m!=='talk') return; const R=S.pets.filter(canGo);
  if (!pid) {
    const bad=isBad(v), fit=R.some(a=>badness(a.nd,v)===0); leave(S,v); v.sad=bad||fit?1:0;
    if (bad) { rep(S,3); xp(S,3); ev(S,'said',v.x,v.z,[id,'Good call! That was not a safe home.',1]); } else if (fit) { rep(S,-3); ev(S,'said',v.x,v.z,[id,v.n+' was a good family. Look at the pictures!',0]); } else { xp(S,2); ev(S,'said',v.x,v.z,[id,'Good idea. That was not the right home.',1]); }
    return;
  }
  const a=R.find(a=>a.i===pid); if (!a) return; a.rv=v.i; v.gp=a.i; v.by=0; v.m='pick'; v.q=0; v.at=0; v._q=-2; v.pat=100; xp(S,2); a._v=0; if (a.m==='sleep') hop(a,...front(a.bed)); goHome(S,a); ev(S,'said',v.x,v.z,[id,'Yes! Go and give '+a.n+' to '+v.n,1]);
}
/* se lo entregas: lo acarician, le ponen la correa y se van juntos hasta salir del pueblo */
const RUNTO=[[DOORX,-1.5],[1.5,.6],[-6.2,1.6],[9,1.6],[DOORX,-9],[7,-12.8],[11,-13],[DOORX,-14.8],[DOORX,-18],[3.6,-21.6],[14.6,-21.6]];
function escape(S,a,dt) {
  const v=S.vis.find(v=>v.i===a.rv&&v.m==='pick'); a._ft+=dt; if (!v||a._ft>85) { ev(S,'done',a.x,a.z,a.n+' came back alone'); return goHome(S,a); }
  /* corre sin parar hasta que lo atrapas; con el rato se cansa y va más lento */
  if (a._p&&a._p.length) { trail(a,Math.min(6.4,SPD[a.s]*.85)*(1-.5*clamp((a._ft-4)/18,0,1)),dt); if (a._p&&a._p.length) return; }
  let p=null, m=99; for (const i in S.players) { const q=S.players[i], d=dist(q.x,q.z,a.x,a.z); if (d<m) { m=d; p=q; } } if (!p) { a.mv=0; return; }
  const n=a._fn++, L=RUNTO.filter(q=>dist(...q,a.x,a.z)>3).sort((x,y)=>dist(...y,p.x,p.z)-dist(...x,p.x,p.z)), q=n===0?RUNTO[0]:n===1?RUNTO[4]:pick(L.filter(q=>dist(...q,a.x,a.z)<15).slice(0,3))||L[0]; a._p=route(S,a.x,a.z,...q); if (n%3===0) ev(S,'voice',a.x,a.z,a.s);
}
function release(S,v,a) { a.m='bye'; a.by=0; a.zn=''; a._p=[]; v.m='greet'; v._w=3.6; v._h=0; ev(S,'gate',a.x,a.z,a.n); }
/* dónde se para cada uno frente al telón */
const duo=()=>[[PHOTO.x-.4,PHOTO.z+.42],[PHOTO.x+.34,PHOTO.z+.5]];
function deal(S,v,a) { v.bk=0; a._set=0;
  const b=badness(a.nd,v), $=feeOf(S,a); tally(S,'ad'); S.money+=$; { const d=dexOf(S,a.s); S.dex={...S.dex,[a.s]:{...d,n:d.n+1}}; } xp(S,4+(SPEC[a.s].wild?3:0)); leave(S,v); v.pet=a.i; Object.assign(a,{m:'leave',zn:'',vi:v.i,rv:0,bed:-1,by:0,po:0}); ev(S,'adopt',v.x,v.z,[a.n,v.n,$]);
  let fate=''; if (b>1) fate=isBad(v)?SPEC[a.s].wild&&Math.random()<.4?'circus':pick(FOR[PASTBAD.includes(v.past)&&(!PLAN[v.plan].bad||Math.random()<.5)?v.past:v.plan]):a.nd.includes('ranch')&&v.home!=='ranch'?pick(['police','police','ran']):pick(['box','hurt','ran','thin']);
  const why=(NEED[a.nd.find(k=>!NEED[k].ok(v))]||{}).miss||'';
  const tell=b>1?PLAN[v.plan].bad?PLAN[v.plan].n:PASTBAD.includes(v.past)?FACT.past[v.past]:v.say?SEE[v.see]:'':'';
  S.post.push({tell,t:rnd(45,65),v:v.n,k:v.k,res:b===0?2:b===1?1:0,fate,why,$:Math.round($*GIFT),a:{...JSON.parse(JSON.stringify(a)),m:'free',by:0,vi:0}});
}
const EDGE=43.4, LANE=.36; /* los que salen van por un lado de la puerta y los que entran por el otro */ function leave(S,v) { v.by=0; v.m='out'; v._p=[...route(S,v.x,v.z,DOORX+LANE,-4),[DOORX+LANE,-5.7],[DOORX+LANE,-17.4],[EDGE,-17.6]]; }
/* si el animal que quería está sucio, enfermo o descuidado, no lo quiere así */
const yucky=a=>a.ill?'ill':a.w<30?'mud':a.po?'poop':Math.min(a.f,a.q)<8?'thin':'', YUCK={ill:'is sick',mud:'is so dirty',poop:'made a mess on the floor',thin:'looks hungry and sad'};
/* conocerse antes: el animal muestra si se siente bien con esa familia */
function meet(S,id,vid,pid) { const v=S.vis.find(v=>v.i===vid), a=S.pets.find(a=>a.i===pid&&canGo(a)); if (!v||v.by!==id||v.m!=='talk'||!a||v.met[pid]) return; if (a.m==='perch') hop(a,...gymF(a.gy)); v.by=0; v.at=0; v.m='meet'; v.mp=pid; v._w=5; v._p=route(S,v.x,v.z,MEET.x+.7,MEET.z); a._p=path(S,a,MEET.x-.6,MEET.z); a.m='meet'; a.by=0; a.zn=''; a._v=0; a._t=0; }
/* cariños entre jugadores: se acercan solos y hacen el gesto juntos. Tomarse de la mano dura hasta que alguien se suelte */
const SOC={hug:{n:'Hug',t:2.8,d:.25},kiss:{n:'Kiss',t:2.4,d:.29},high:{n:'High five',t:1.5,d:.4},dance:{n:'Dance',t:5.5,d:.55},hold:{n:'Hold hands'}};
const freeH=q=>q&&!q.off&&!q.act&&!q.soc&&!q.carry, unhand=(S,id)=>{ const p=S.players[id]; if (p) p.hl=0; for (const i in S.players) if (S.players[i].hl===+id) S.players[i].hl=0; };
function social(S,id,k,to) {
  id=+id; const p=S.players[id], q=S.players[to], no=t=>ev(S,'no',0,0,[id,t]); if (!p||!q||to===id||!Object.hasOwn(SOC,k)) return; if (k==='hold'&&(p.hl===to||q.hl===id)) return unhand(S,id); if (dist(p.x,p.z,q.x,q.z)>3) return no('Get closer to '+q.n); if (!freeH(p)) return no('Your hands are busy'); if (!freeH(q)) return no(q.n+' is busy right now');
  if (k==='hold') { unhand(S,id); unhand(S,to); q.hl=id; return ev(S,'soc',(p.x+q.x)/2,(p.z+q.z)/2,[k,p.n,q.n]); } unhand(S,id); unhand(S,to);
  const d=SOC[k].d, l=p.x<=q.x?1:-1, mx=(p.x+q.x)/2, mz=(p.z+q.z)/2, [cx,cz]=collide(S,mx,mz,.32+d), e=Math.round((S.T+SOC[k].t)*100)/100; p.soc={k,w:to,e,x:cx-l*d,z:cz,r:l*1.5708,a:1}; q.soc={k,w:id,e,x:cx+l*d,z:cz,r:-l*1.5708,a:0}; for (const o of [p,q]) { o.x=o.soc.x; o.z=o.soc.z; o.r=o.soc.r; o.mv=0; } ev(S,'soc',cx,cz,[k,p.n,q.n]);
}
function handle(S,id,m) {
  const p=S.players[id]; if (!p||!m) return;
  if (m.t==='soc') return social(S,id,m.k,m.to); if (m.t==='unh') return unhand(S,id); if (m.t==='dif') { if (+id===1&&int(m.v,0,2)) S.dif=m.v; return; } if (p.soc) return;
  if (m.t==='p') { if (num(m.x)&&num(m.z)&&!p.act) { [p.x,p.z]=collide(S,m.x,m.z,.3); p.r=num(m.r)?m.r:0; p.mv=m.mv?1:0; } else p.mv=0; }
  else if (m.t==='a') doAct(S,id,typeof m.k==='string'?{k:m.k,id:m.i}:null);
  else if (m.t==='g') grab(S,id);
  else if (m.t==='do') doPet(S,id,m.k,byId(S,m.i));
  else if (m.t==='buy') buy(S,id,m.k,m.v);
  else if (m.t==='dec') decide(S,id,m.v,m.p);
  else if (m.t==='invite'&&int(m.k,0,NPCS.length-1)) { if (S.asked[m.k]===S.day) return; S.asked[m.k]=S.day; if (S.vis.some(v=>v.k===NPCS[m.k].look)||!S.pets.length||!freeSeats(S).length) return; const v=newVisitor(S); v.k=NPCS[m.k].look; v.n=NPCS[m.k].n; S.vis.push(v); ev(S,'visitor',DOORX,-5,0); }
  else if (m.t==='meet') meet(S,id,m.v,m.p);
  else if (m.t==='ask'&&typeof m.k==='string'&&Object.hasOwn(ANS,m.k)) { const v=S.vis.find(v=>v.i===m.v); if (v&&v.by===id&&v.m==='talk'&&v.qs>0&&!v.ask[m.k]) { v.qs--; v.ask={...v.ask,[m.k]:1}; v.pat=Math.min(100,v.pat+10); ev(S,'pop',v.x,v.z,0); } }
  else if (m.t==='later') { for (const v of S.vis) if (v.by===id) { v.by=0; v.m='wait'; } }
  else if (m.t==='name') { const a=byId(S,m.i), n=typeof m.n==='string'?m.n.replace(/[^\p{L}\p{N} ]/gu,'').trim().slice(0,12):''; if (a&&n) a.n=n; }
  else if (m.t==='send'&&(m.k==='f'||m.k==='q')) { const k=myHouse(S,p), h=S.hs[k]; if (!h||!h.up.bowls) return; const n=fillHome(S,k,m.k); if (!n) return ev(S,'no',0,0,[id,noFood('food')]); ev(S,m.k==='f'?'pour':'splash2',HX[k],HZ-2,0); }
  else if (m.t==='hint'&&num(m.i)) p.hint=m.i;
  else if (m.t==='goh') p.goh=m.v?1:0;
  else if (m.t==='em'&&int(m.k,1,4)) { p.em=m.k; p._em=2.6; }
}
/* oficios: el nombre y con qué horario calzan (h: en casa, e: vuelve de noche, a: fuera todo el día) */
/* los trajes de oficio también se pueden comprar */
const JOBS={ doctor:['Doctor','ea'], vetp:['Vet','e'], nurse:['Nurse','ea'], police:['Police officer','ea'], fire:['Firefighter','ea'], builder:['Builder','ea'], farmer:['Farmer','he'], chef:['Chef','ea'], baker:['Baker','he'], painter:['Painter','he'], mail:['Mail carrier','e'], astro:['Astronaut','a'], pilot:['Pilot','a'], crew:['Flight attendant','a'], teach:['Teacher','e'], science:['Scientist','ea'], mech:['Mechanic','e'], garden:['Gardener','he'], waiter:['Waiter','ea'], music:['Musician','he'], soccer:['Soccer player','ea'], office:['Office worker','ea'], photog:['Photographer','hea'], detect:['Detective','ea'], sailor:['Sailor','a'], magic:['Magician','he'], hair:['Hairdresser','e'], ranger:['Park ranger','ea'], grad:['Student','he'], courier:['Delivery driver','ea'], dentist:['Dentist','e'] }, JK=Object.keys(JOBS); JK.filter(k=>!FITS.some(f=>f.k===k)).forEach((k,i)=>FITS.push({k,n:JOBS[k][0],p:Math.round((400+90*Math.pow(i,1.75))/50)*50,l:7+Math.round(i*1.5)}));
const jhash=(k,q)=>{ const s=Math.sin(k*91.7+q*47.3)*24634.6; return s-Math.floor(s); }, jobOf=k=>jhash(k,1)<.6?JK[Math.floor(jhash(k,2)*JK.length)]:'';
/* un aspecto que calce con su horario de verdad y que no se repita con los que ya están */
function lookFor(S,time) { const u=S.vis.map(q=>jobOf(q.k)); let k=0; for (let n=0;n<60;n++) { k=Math.random()*1e4|0; const j=jobOf(k); if (!j||JOBS[j][1].includes(time[0])&&!u.includes(j)) break; } return k; }
const freeSeats=S=>Array.from({length:tabN(S)*2},(_,i)=>i).filter(i=>!S.vis.some(v=>v.st===i));
function newVisitor(S) {
  const R=S.pets.filter(ready), aim=R.length?pick(R):null; let v;
  for (let n=0;n<40;n++) { v={home:Math.random()<(aim&&SPEC[aim.s].wild?.5:.07)?'ranch':Math.random()<.5?'yard':'flat',time:pick(['home','eve','away']),fam:pick(['kids','alone','granny','dog','cat']),plan:'life',past:'first'}; if (!aim||Math.random()>.62||badness(aim.nd,v)===0) break; }
  const red=Math.random()<.5*Math.min(1.3,dif(S).lie)&&S.homes>0, w=Math.random(); v.plan=pick(Object.keys(PLAN).filter(k=>!!PLAN[k].bad===(red&&w<.65))); v.past=pick(Object.keys(FACT.past).filter(k=>PASTBAD.includes(k)===(red&&w>.4)));
  /* algunos mienten en un dato: lo que notas no calza con lo que dicen */
  let see=pick(SEEN), say=null; if (S.homes>0&&Math.random()<(red?.4:.16)*dif(S).lie) { const L=[]; if (v.home==='flat') L.push(['home',aim&&SPEC[aim.s].wild?'ranch':'yard']); if (v.home==='yard'&&aim&&SPEC[aim.s].wild) L.push(['home','ranch']); if (v.time==='away') L.push(['time',pick(['home','eve'])]); if (['kids','dog','cat'].includes(v.fam)) L.push(['fam','alone']); if (L.length) { const [g,x]=pick(L); say={[g]:x}; see=x==='ranch'?'stamp':pick(TRUTH[g][v[g]]); } }
  else if (Math.random()<.3) { const L=['home','time','fam'].filter(g=>TRUTH[g][v[g]]); if (L.length) { const g=pick(L); see=pick(TRUTH[g][v[g]]); } }
  /* quiénes se le van a acercar mientras toma algo. Si se va a encariñar con uno, ese llega al final */
  const just=!aim||Math.random()<.18, O=S.pets.filter(a=>a!==aim&&calm(a)&&!a.ill&&!a.rv).sort(()=>Math.random()-.5), T=O.slice(0,just?1+(Math.random()*2|0):Math.random()<.45?1:0), F=freeSeats(S), st=F.find(i=>!S.vis.some(q=>q.st===(i^1)))??F[0]; if (!just) T.push(aim); const u=S.vis.map(q=>q.n);
  return Object.assign(v,{i:S.nid++,n:pick(VNAMES.filter(n=>!u.includes(n))),k:lookFor(S,v.time),fav:just?0:aim.i,see,say,ask:{},qs:2,just:just?1:0,st:st??-1,od:'',sv:'',pt:0,_tour:T.map(a=>a.i),x:PATH[0][0],z:PATH[0][1],r:0,m:'in',q:0,pat:100,by:0,mv:1,at:0,met:{},_p:PATH.slice(1)});
}
function walk(o,x,z,sp,dt) { const d=dist(o.x,o.z,x,z); if (d<.06) { o.mv=0; return true; } const k=Math.min(d,sp*dt); o.r=Math.atan2(x-o.x,z-o.z); o.x+=(x-o.x)/d*k; o.z+=(z-o.z)/d*k; o.mv=1; return d-k<.06; }
/* seguir de cerca a alguien. Si hay algo en medio, lo rodea */
const clearTo=(S,x0,z0,x1,z1)=>{ const g=grid(S), n=Math.ceil(dist(x0,z0,x1,z1)/.15); for (let i=1;i<n;i++) if (g[gz(z0+(z1-z0)*i/n)*GW+gx(x0+(x1-x0)*i/n)]) return false; return true; };
function heel(S,a,p,gap,sp,dt) { const d=dist(a.x,a.z,p.x,p.z); if (a._out&&a._out.length) { if (walk(a,...a._out[0],Math.max(sp,2.6),dt)) a._out.shift(); return; } if (d>16) { a.x=p.x; a.z=p.z; a._q=null; return; } if (d<=gap) { a.mv=0; a._q=null; return; } if (d<gap+.5||clearTo(S,a.x,a.z,p.x,p.z)) { a._q=null; walk(a,p.x,p.z,sp,dt); return; }
  a._qt=(a._qt||0)-dt; if (!a._q||!a._q.length||a._qt<=0) { a._q=route(S,a.x,a.z,p.x,p.z); a._qt=.5; } if (a._q.length&&a._q[0].j) [a.x,a.z]=a._q.shift(); else if (a._q.length&&walk(a,...a._q[0],sp,dt)) a._q.shift(); }
const trail=(o,sp,dt)=>{ if (!o._p||!o._p.length) { o.mv=0; return true; } if (o._p[0].j) { [o.x,o.z]=o._p.shift(); return !o._p.length; } if (walk(o,...o._p[0],sp,dt)) o._p.shift(); if (!o._p.length) { o.mv=0; return true; } return false; };

/* sentado en el café: pide algo, lo toma, y los animales se acercan a que los acaricien */
function sitting(S,v,dt,busy) {
  const q=SEAT(v.st); v.mv=0; [v.x,v.z]=q; const tr=v.st&1?Math.PI:0; if (!v.pt) v.r=tr;
  if (!v.sv) { if (!v.od) { v._w-=dt; if (v._w<=0) { v.od=pick(Object.keys(MENU).filter(k=>(k!=='cake'||S.up.cakes)&&(k!=='shake'||S.up.shake))); v.pat=100; ev(S,'order',v.x,v.z,[v.n,v.od]); } return; }
    v.pat-=dt*.72*dif(S).pat*(isEv(S,'lazy')?.5:1)*(busy?1:.3)*(S.up.sofa?.65:1)*(buff(S,'wait')?.5:1); if (v.pat<=0) { v.od=''; leave(S,v); v.sad=1; rep(S,-1); ev(S,'tired',v.x,v.z,v.n); } return; }
  v._w-=dt; if (v._a) { const a=byId(S,v._a); if (!a||a._v!==v.i||a.m!=='visit'&&a.m!=='lap') { v._a=0; v.pt=0; v._w=2; return; } if (a.m==='visit') { if (a._t>25) { goHome(S,a); v._a=0; } return; }
    const y=a.i===v.fav&&yucky(a); if (y) { v.m='yuck'; v.yk=y; v.pt=0; v._w=2.8; rep(S,-2); ev(S,'yuck',v.x,v.z,[v.n,a.n,y]); goHome(S,a); return; }
    if (!v.pt) { v.pt=a.i; v._w=rnd(4.5,6.5); v._h=0; ev(S,'voice',a.x,a.z,a.s); } v.r=Math.atan2(a.x-v.x,a.z-v.z); if ((v._h-=dt)<0) { v._h=1.1; ev(S,'love',a.x,a.z,0); }
    if (v._w<=0) { a.l=Math.min(100,a.l+22); a.e=Math.max(a.e,20); if (!((a.hc||0)>S.T)&&a.h<5) { a.hc=Math.round(S.T+14); a.h++; } v.hp=(v.hp||0)+1; v._tour=v._tour.filter(i=>i!==a.i); goHome(S,a); v._a=0; v.pt=0; v._w=rnd(2,4); if (a.i===v.fav) { v.m='wait'; v.at=0; v._q=-1; v.q=9; v.pat=100; ev(S,'inlove',v.x,v.z,[v.n,a.n]); } } return; }
  if (v._w>0) return; let id=v._tour[0]; if (!id&&v.just&&!v.hp&&!v._n) { v._n=1; const a=pick(S.pets.filter(a=>calm(a)&&!a.ill&&!a.rv)); if (a) { v._tour.push(id=a.i); } }
  if (!id) { const g=Math.round((3+stars(S))*(1+.5*(v.hp||0))*(S.up.donate?2:1)); if (v.hp) { S.money+=g; rep(S,.4); ev(S,'tip',v.x,v.z,g); } leave(S,v); return; }
  const a=byId(S,id); if (!a||a.rv||a.ill||!(calm(a)||a.m==='yard'&&!a.by&&!a.zn)) { if (a&&!a.rv&&id===v.fav&&(v._try=(v._try||0)+1)<9) { v._w=4; return; } v._tour.shift(); if (id===v.fav) { v.fav=0; v.just=1; } v._w=1; return; }
  if (a.m==='perch') hop(a,...gymF(a.gy)); a.m='visit'; a._v=v.i; a._p=path(S,a,...SEATF(v.st)); a._t=0; a._g=''; v._a=a.i;
}
/* pasear por el refugio: dar vueltas, dormir en su camita, mirar su rincón o acercarse a quien trae su comida */
function wander(S,a,dt) {
  if (out(a)||up(a)) { a.mv=0; a._w=(a._w||0)-dt; if (a._w<=0||Math.min(a.f,a.q)<=0) goHome(S,a); return; }
  a._s=(a._s??Math.random())-dt; if (a._s<=0) { a._s=.45; const k=a._g==='bowl'?'':a.q<55&&S.bowl.q>0&&(a.q<=a.f||!(S.bowl[fd(a)]>0))?'q':a.f<55&&S.bowl[fd(a)]>0?'f':''; if (k) { const F=[0,1,2,3,4,5].filter(i=>(k==='q'||(fd(a)==='food')===(i%3<2))&&!S.pets.some(q=>q!==a&&q._bs===k+i&&(q._g==='bowl'||q.m==='eat'))); if (F.length) { const i=F.sort((x,y)=>dist(...ESLOT(k,x),a.x,a.z)-dist(...ESLOT(k,y),a.x,a.z))[0]; a._g='bowl'; a._bs=k+i; a._bi=i; a._bk=k; a._run=0; a._p=route(S,a.x,a.z,...ESLOT(k,i)); a._t=0; } } }
  if (a._p&&a._p.length) { a._t=(a._t||0)+dt; const done=trail(a,a._g==='bowl'?1.5:a._run?2.1:a._g==='nap'?1:.8,dt); if (done||a._t>28) { a._p=null; if (a._g==='nap'&&done&&a.bed>=0) { a.m='sleep'; [a.x,a.z]=SLOT[a.bed]; a.r=0; a._w=isNight(S)?rnd(26,48):rnd(12,24); } else if (a._g==='bowl'&&done) { const f=a._bk==='q'?'q':fd(a); if (S.bowl[f]>0) { if (f!=='q'||!S.up.water) S.bowl={...S.bowl,[f]:S.bowl[f]-1}; a.m='eat'; a._e=a._bk; a._w=rnd(3,4.4); a.r=a._bi<3?0:Math.PI; ev(S,a._bk==='q'?'sip':'munch',a.x,a.z,0); } else a._w=1; } else if (a._g==='gym'&&done&&!S.pets.some(q=>q!==a&&q.m==='perch'&&q.gy===a._gi)) { const g=GYM[a.gy=a._gi]; a.m='perch'; a.x=g[0]; a.z=g[1]; a.r=g[3]==='run'?1.57:g[3]==='scratch'?Math.PI:rnd(-.5,.5); a._w=g[3]==='run'?rnd(6,10):g[3]==='scratch'?rnd(4,7):rnd(14,28); ev(S,'pop',a.x,a.z,0); } else a._w=rnd(3,9); a._g=''; } return; }
  a.mv=0; a._w=(a._w??2)-dt; if (a._w>0) return; const u=Math.random(), h=SPEC[a.s].hab, V=S.vis.filter(v=>v.m==='sit'); a._t=0; a._run=u>.86; a._g='';
  if (a.bed>=0&&u<(isNight(S)?.72:.13)) { a._g='nap'; a._p=[...route(S,a.x,a.z,...front(a.bed)),[...SLOT[a.bed]]]; return; }
  if (u>.42&&u<.74&&!(isNight(S)&&u<.6)) { const F=GYM.map((_,i)=>i).filter(i=>!S.pets.some(q=>q.gy===i&&q.m==='perch'||q._gi===i&&q._g==='gym')&&!(GYM[i][2]>1.2&&['turtle','hedgehog','duck','penguin','frog'].includes(a.s))); if (F.length) { a._gi=pick(F); a._g='gym'; a._p=route(S,a.x,a.z,...gymF(a._gi)); return; } }
  let q; if (h&&S.up[h]&&u<.36) q=[HABP[h][0]+.85,HABP[h][1]+rnd(-.5,.5)]; else if (V.length&&u<.5) { const t=TBL[pick(V).st>>1]; q=[t[0]+rnd(-1.3,1.3),t[1]+rnd(-1.4,1.4)]; } else { const L=ROAM.filter(q=>dist(...q,a.x,a.z)<11), t=pick(L.length?L:ROAM); q=[t[0]+rnd(-.9,.9),t[1]+rnd(-.7,.7)]; } a._p=route(S,a.x,a.z,...q);
}
function step(S,dt) {
  const NP=Object.keys(S.players).length, busy=Object.values(S.players).some(p=>!inTown(p)); S.T+=dt; S._sup=(S._sup??rnd(110,170))-dt; if (S._sup<=0) S._sup=surprise(S,pick(SUPS))?rnd(130,240):6; for (const o of S.drop||[]) for (const i in S.players) { const p=S.players[i]; if (!p.off&&dist(p.x,p.z,o.x,o.z)<1.15) { const g=Math.round((30+S.lvl*9)*rnd(.8,1.3)); S.drop=S.drop.filter(q=>q!==o); S.money+=g; xp(S,4); ev(S,'open',o.x,o.z,[p.n,g]); break; } } S._wild-=dt; if (S._wild<=0) { S._wild=(S.wild.length<4?9:rnd(16,30))*(isEv(S,'rain')?.35:1); if (S.wild.length<(NP>2?10:7)+(isEv(S,'rain')?8:0)) stray(S); } for (const w of S.wild) roam(S,w,dt);
  S.t+=dt/DAY; if (S.t>=1) { S.t-=1; S.day++; S.stock.food=(S.stock.food||0)+3; const hh=S.hp.filter(a=>!need(a)).length*3, g=10+Math.round(stars(S)*6)+(S.up.donate?20:0)+hh+pl(S,'home')*4; S.money+=g; rollDay(S); ev(S,'day',0,0,[S.day,g,S.evt]); if (S.day%100===0) ev(S,'fin',0,0,S.day); } if ((S._gl=(S._gl||0)-dt)<=0) { S._gl=1; goals(S); }
  S._vis-=dt; if (S._vis<=0) { S._vis=(rnd(46,62)-S.rep*.12-(S.up.garden?7:0))*dif(S).vis*(isEv(S,'fest')?.6:1)/(1+.05*pl(S,'fame')); if (S.vis.filter(v=>v.m!=='out').length<Math.min(6,1+tabN(S)/2+(S.pets.length>5?1:0)+(NP>1?1:0))&&!isNight(S)&&freeSeats(S).length&&S.pets.some(a=>a.vt>=3&&a.m!=='leave')) { S.vis.push(newVisitor(S)); ev(S,'visitor',DOORX,-5,0); } }
  let q=0; for (const v of S.vis) if (['wait','talk'].includes(v.m)) v.q=q++;
  for (const v of [...S.vis]) {
    if (v.st>=0&&!['in','seat','sit'].includes(v.m)) v.st=-1;
    if (v.m==='in') { if (v.st<0) { leave(S,v); continue; } if (trail(v,1.7,dt)) { v.m='seat'; v._ls=v.st; v._p=[...route(S,v.x,v.z,...SEATF(v.st)),SEAT(v.st)]; } }
    else if (v.m==='seat') { if (trail(v,1.7,dt)) { v.m='sit'; v._w=rnd(6,11); } }
    else if (v.m==='sit') sitting(S,v,dt,busy);
    else if (v.m==='yuck') { v.mv=0; v._w-=dt; if (v._w<2.2) v.r=.3; if (v._w<=0) { leave(S,v); v.sad=2; } }
    else if (v.m==='wait') { if (v._q!==v.q) { v._q=v.q; v._p=route(S,v.x,v.z,...QUEUE[Math.min(2,v.q)]); } v.at=trail(v,1.9,dt)?1:0; if (v.at) { v.r=v.q?1:1.57; if (v.q===0) v.pat-=dt*.5*dif(S).pat*(S.up.sofa?.6:1)*(buff(S,'wait')?.5:1); if (v.pat<=0) { leave(S,v); v.sad=1; rep(S,-2); ev(S,'tired',v.x,v.z,v.n); } } }
    else if (v.m==='talk') { v.mv=0; const p=S.players[v.by]; if (p) v.r=Math.atan2(p.x-v.x,p.z-v.z); else { v.by=0; v.m='wait'; } }
    else if (v.m==='pick') { const a=byId(S,v.gp); if (!a||a.rv!==v.i) { leave(S,v); continue; } if (a.m==='stay') { const key=a.x+','+a.z; if (v._q!==key) { v._q=key; const L=[[-.8,.2],[.8,.2],[0,.85],[0,-.8]].map(([x,z])=>collide(S,a.x+x,a.z+z,.32)).sort((p,q)=>Math.abs(dist(...p,a.x,a.z)-.85)-Math.abs(dist(...q,a.x,a.z)-.85)); v._p=route(S,v.x,v.z,...L[0]); } } { const near=a.m==='stay'&&dist(v.x,v.z,a.x,a.z)<1.7, end=trail(v,1.9,dt); v._nt=near?(v._nt||0)+dt:0; v.at=near&&(end||v._nt>3)?1:0; if (v.at) v.mv=0; } if (v.at) v.r=Math.atan2(a.x-v.x,a.z-v.z); if (a.by) continue; v.pat-=dt*(a.m==='flee'?.3:v.at?.5:.15); if (v.pat<=0) { a.rv=0; goHome(S,a); leave(S,v); v.sad=1; rep(S,-2); ev(S,'tired',v.x,v.z,v.n); } }
    else if (v.m==='greet') { const a=byId(S,v.gp); v.mv=0; if (!a||a.m!=='bye') { leave(S,v); continue; } v.r=Math.atan2(a.x-v.x,a.z-v.z); if (!a._p||!a._p.length) { a.r=Math.atan2(v.x-a.x,v.z-a.z); v._w-=dt; if ((v._h-=dt)<0) { v._h=1; ev(S,'love',a.x,a.z,0); } if (v._w<=0) { v.m='tophoto'; v.bk=0; v._bt=0; a._gd=0; a._gt=0; v._q=-3; v.pat=100; a.m='pair'; a._q=null; } } }
    else if (v.m==='tophoto'||v.m==='pose') { const a=byId(S,v.gp); if (!a||a.rv!==v.i) { leave(S,v); continue; } if (a.m!=='pair') { a.m='pair'; a._p=null; }
      if (v.m==='pose') { v.mv=0; v.r=.12; if (!a.by) { v.pat-=dt*.7; if (v.pat<=0) deal(S,v,a); } continue; }
      if (v.bk&&(v._bt=(v._bt||0)+dt)>30) { deal(S,v,a); continue; } /* si algo les cierra el paso, no se quedan ahí para siempre */
      if (!v.bk&&!S.vis.some(o=>o!==v&&(o.bk||o.m==='pose'))) { v.bk=1; v._q=-3; } const w=S.vis.filter(o=>o.m==='tophoto'&&!o.bk).indexOf(v), k=v.bk?9:w; if (v._q!==k) { v._q=k; v._p=route(S,v.x,v.z,...(v.bk?duo()[0]:[[5.5,-1.1],[7.7,-1.7],[7.7,.4]][Math.min(2,w)])); }
      if (trail(v,1.9,dt)) { v.r=v.bk?.12:Math.atan2(PHOTO.x-v.x,PHOTO.z-v.z); if (v.bk&&a._set) { v.m='pose'; v.at=1; ev(S,'cheese',v.x,v.z,[a.n,v.n]); } } }
    else if (v.m==='meet') { const a=byId(S,v.mp); if (!a||a.m!=='meet') { v.m='wait'; v._q=-1; continue; } const u=trail(v,1.9,dt); if (u&&!a._p.length) { v.r=-1.57; a.r=1.57; const b=misfit(a.nd,v); if (v._w===5) ev(S,'voice',a.x,a.z,a.s); v._w-=dt; v.mood=b===0?2:b===1?1:0; if (v._w<=0) { v.met[a.i]=v.mood+1; v.mood=undefined; ev(S,'met',a.x,a.z,[a.n,v.n,b===0?2:b===1?1:0]); goHome(S,a); v.m='wait'; v._q=-1; v.pat=Math.max(v.pat,50); } } }
    else if (v.m==='out') { const a=v.pet&&byId(S,v.pet); if (a&&dist(a.x,a.z,v.x,v.z)>1.7) { v.mv=0; v.r=Math.atan2(a.x-v.x,a.z-v.z); } else if (trail(v,1.8,dt)) { S.vis.splice(S.vis.indexOf(v),1); if (a) S.pets.splice(S.pets.indexOf(a),1); } }
  }
  for (const o of [...S.post]) { o.t-=dt; if (o.t>0) continue; S.post.splice(S.post.indexOf(o),1); const a=o.a, F=FATE[o.fate], put=x=>{ S.album.push({n:a.n,s:a.s,c:a.c,b:a.b,v:o.v,k:o.k,ok:x}); if (S.album.length>90) S.album.shift(); };
    if (o.res===2) { S.homes++; tally(S,'gi'); put(2); { const g=isEv(S,'gift')?2:1; o.$*=g; } S.money+=o.$; rep(S,5); xp(S,6); } else if (o.res===1) { S.homes++; put(1); rep(S,-1); } else if (F&&F.gone) { put(0); rep(S,-10); } else { rep(S,-6); a.h=1; a.f=a.q=a.l=22; if (o.fate==='box'||o.fate==='thin'||o.fate==='police') a.w=10; a.ill=0; if (F&&F.ill) makeIll(a,HURT.includes(o.fate)?'hurt':pick(['fever','cold','spots'])); a.i=S.nid++; a.bed=-1; a.x=DOORX; a.z=-3.4; a.rv=0; a.po=0; S.pets.push(a); goHome(S,a); a._p=route(S,a.x,a.z,rnd(6,8),rnd(0,2)); }
    ev(S,'post',0,0,{res:o.res,fate:o.fate,n:a.n,s:a.s,c:a.c,b:a.b,v:o.v,k:o.k,why:o.why,$:o.$,tell:o.tell||''}); }
  /* animales */
  const ease=clamp(4.5/Math.max(1,S.pets.length)*(1+.5*(Object.keys(S.players).length-1)),.2,1);      /* con más animales, cada uno pide menos seguido */
  for (const a of [...S.pets]) {
    if (a._hp>0) { a._hp-=dt; a.mv=0; continue; }
    if (a.m==='flee') { if (!a.by) escape(S,a,dt); continue; }
    if (a.m==='pair') { if (a.by) { a.mv=0; continue; } const v=S.vis.find(v=>v.i===a.rv); if (!v) { a.rv=0; goHome(S,a); continue; } a._set=0; if (a._hp>0) { a.mv=0; continue; } if (v.bk&&!v.mv&&dist(v.x,v.z,...duo()[0])<.35) { const e=duo()[1]; if (!a._gd) { a._gd=1; a._p=route(S,a.x,a.z,...e); a._p[a._p.length-1]=e; } if ((a._gt=(a._gt||0)+dt)>7) { a._gt=0; hop(a,...e); } else if (dist(a.x,a.z,...e)<.15||trail(a,1.7,dt)&&dist(a.x,a.z,...e)<.4) { a.mv=0; a.r=-.1; a._set=1; } else if (!a._p.length) a._gd=0; } else heel(S,a,v,1.05,dist(a.x,a.z,v.x,v.z)>2.1?3.2:1.9,dt); continue; }
    if (a.m==='bye') { a.mv=0; continue; }
    if (a.m==='leave') { const v=S.vis.find(v=>v.i===a.vi); if (!v) { S.pets.splice(S.pets.indexOf(a),1); continue; } const d=dist(a.x,a.z,v.x,v.z); const g=1.05; heel(S,a,v,g,d>g+.5?3.2:1.85,dt); continue; }
    const cm=a.bed>=0?S.beds[a.bed]:0, k=dt*(a.m==='sleep'?.5:1)*(1-cm*.05)*ease*dif(S).need*(isEv(S,'lazy')?.4:1)/(1+.04*pl(S,'care')); if (a._im>0) a._im-=dt; if (a._tr>0) a._tr-=dt; a.f=Math.max(0,a.f-k*.42*rate(a,'f')*(S.up.kitchen?.7:1)); a.q=Math.max(0,a.q-k*.48*rate(a,'q')*(S.up.kitchen?.8:1)*(S.up.water?.35:1)); a.w=Math.max(0,a.w-k*.16*rate(a,'w')*(a.so>today(S)?.15:1)); a.l=Math.max(0,a.l-k*.3*rate(a,'l')*(a.bl?.65:1)*(a.ty?.75:1)); if (a.m!=='yard') a.e=Math.max(0,a.e-k*.22*rate(a,'e')*(1-zonesOf(S).length*.05)*(a.ty?.7:1)); if (SPEC[a.s].hab) a.hb=S.up[SPEC[a.s].hab]?1:0;
    if (inside(a)&&!up(a)&&(a.m==='free'||a.m==='sleep'||a.m==='perch')) { a.k=Math.max(0,a.k-k*.34*(S.up.robot?.35:1)); if (a.k<35&&!a.po&&a.m==='free'&&!a.mv&&a.vt>=3) { a.po=1; [a.px,a.pz]=collide(S,a.x-Math.sin(a.r)*.35,a.z-Math.cos(a.r)*.35,.25); a.px=Math.round(a.px*100)/100; a.pz=Math.round(a.pz*100)/100; a.bl=0; } }
    if (!a.ill&&a.vt>=3&&(a.k<=0||a.f<=0||a.q<=0)&&!(a._im>0)&&!buff(S,'vita')&&S.pets.filter(q=>q.ill).length<2&&Math.random()<dt/90*dif(S).ill) { makeIll(a,pick(['fever','cold','spots'])); ev(S,'ill',a.x,a.z,a.n+' '+ILLN[a.ik]); }
    if (a.m==='held') { const p=S.players[a.by]; if (p&&p.mv&&!inside(p)) { if (a.e<35) a._wk=1; a.e=Math.min(100,a.e+dt*7); if (a._wk&&a.e>=99) { a._wk=0; a.e=30; cared(S,a,'e'); } } if (!p) { a.x=7.5; a.z=.4; goHome(S,a); } else if (!p.carry||p.carry.i!==a.i) goHome(S,a); else if (LEASH.includes(a.s)) heel(S,a,p,1.05,Math.min(11,2.4+dist(a.x,a.z,p.x,p.z)*2.6),dt); else { a.x=p.x; a.z=p.z; a.r=p.r; } continue; }
    if (a.m==='home'||a.m==='meet') { a._t=(a._t||0)+dt; const done=trail(a,2.6,dt); if (a.m==='home'&&(done||a._t>75)) { if (out(a)) { a.x=7.5; a.z=.6; } rest(a); } continue; }
    if (a.m==='stay') { a.mv=0; if (!S.vis.some(v=>v.i===a.rv)) { a.rv=0; rest(a); } continue; }
    if (a.m==='visit'||a.m==='lap') { const v=S.vis.find(v=>v.i===a._v&&v.m==='sit'&&v._a===a.i); if (!v) { goHome(S,a); continue; } a._t+=dt; if (a.m==='visit') { if (trail(a,1.5,dt)) a.m='lap'; } else { a.mv=0; a.r=Math.atan2(v.x-a.x,v.z-a.z); } continue; }
    if (a.m==='sleep') { a.mv=0; a._w-=dt; if (a._w<=0) { if (a.bed>=0) { rest(a); a._p=[front(a.bed)]; a._t=0; } else rest(a); } continue; }
    if (a.m==='torec') { a._t+=dt; if (trail(a,1.9,dt)||a._t>40) { a.m='rec'; [a.x,a.z]=RECO[a._b]; a._w=12; a.r=Math.PI; a.mv=0; ev(S,'pop',a.x,a.z,0); } continue; }
    if (a.m==='rec') { a.mv=0; a._w-=dt; if (a._w<=0) { ev(S,'done',a.x,a.z,a.n+' feels great again!'); goHome(S,a); } continue; }
    if (a.m==='shake') { a.mv=0; a._w-=dt; if (a._w<=0) goHome(S,a); continue; }
    if (a.m==='toyard') { a._t=(a._t||0)+dt; if (trail(a,2.4,dt)||a._t>70) { a.m='yard'; a.zn=''; a._w=0; a.x=clamp(a.x,YARD.a+.5,YARD.b-.5); a.z=clamp(a.z,YARD.c+.5,YARD.d-.4); } continue; }
    if (a.m==='yard') { if (a.by) { a.mv=0; continue; } a.e=Math.min(100,a.e+dt*(a.zn?3.6:1.3)); if (a.zn) a.l=Math.min(100,a.l+dt*2.5); a._w-=dt;
      if (a.zn) { a.mv=0; if (a._w<=0) { const q=ZONES[a.zn]; a.zn=''; a.z=q.z+(q.z<GATEZ?1.55:-1.55); a._w=0; } continue; }
      if (a.e>=100) { if (a._nd) { a.e=30; cared(S,a,'e'); a._nd=0; } goHome(S,a); continue; }
      if (a._zg&&Math.abs(a.x-a.tx)>.25&&Math.abs(a.z-GATEZ)>.6&&!a._al) a._al=1; if (a._al) { if (walk(a,a.x,GATEZ,2.6,dt)||Math.abs(a.z-GATEZ)<.4) a._al=0; } else if (a._zg&&Math.abs(a.x-a.tx)>.25&&Math.abs(a.z-a.tz)>.3&&Math.abs(a.z-GATEZ)<=.7) walk(a,a.tx,GATEZ,2.6,dt); else if (a._w<=0||walk(a,a.tx,a.tz,2.4,dt)) { if (a._zg&&dist(a.x,a.z,a.tx,a.tz)<.3) { a.zn=a._zg; a._zg=''; a._w=rnd(9,14); const q=ZONES[a.zn], o=S.pets.find(b=>b!==a&&b.zn===a.zn); a.zs=o?-(o.zs||1):Math.random()<.5?1:-1; a.x=q.x+a.zs*.55; a.z=q.z; a.r=0; ev(S,'zone',a.x,a.z,[a.zn,a.n]); continue; } a._w=5; a._zg=''; const Z=zonesOf(S).filter(k=>k!==a._lz&&S.pets.filter(b=>b!==a&&(b.zn===k||b._zg===k)).length<2); if (Z.length&&Math.random()<.85) { a._zg=a._lz=pick(Z); const q=ZONES[a._zg]; a.tx=q.x+rnd(-.3,.3); a.tz=q.z+(q.z<GATEZ?1.45:-1.45); a._w=16; } else { a.tx=rnd(YARD.a+.8,YARD.b-.8); a.tz=GATEZ+rnd(-.5,.5); } } [a.x,a.z]=collide(S,a.x,a.z,.26,1); a.x=clamp(a.x,YARD.a+.4,YARD.b-.4); a.z=clamp(a.z,YARD.c+.4,YARD.d-.3); continue; }
    if (a.m==='free'&&!a.by) { wander(S,a,dt); continue; }
    if (a.by||a.m==='pose') { a.mv=0; continue; } if (a.m==='perch') { a.mv=0; a._w-=dt; if (a._w<=0) { const f=gymF(a.gy); hop(a,...f); rest(a); } else if (isNaN(a.gy)) rest(a); continue; }
    if (a.m==='eat') { a.mv=0; a._w-=dt; if (a._w<=0) { rest(a); a[a._e||'f']=100; } continue; }
    a.mv=0; if (!a.by) goHome(S,a);
  }
  /* si dos se cierran el paso (en una puerta), a los 1.5 s se dejan pasar; y si un empujón sacó a alguien de su camino, lo vuelve a buscar */
  for (const o of [...S.vis,...S.pets]) { if (o._gh>0) o._gh-=dt; if (o.mv&&!o.by) { o._st=(o._st||0)+dt; if (o._sx===undefined||dist(o.x,o.z,o._sx,o._sz)>.5) { o._sx=o.x; o._sz=o.z; o._st=0; } else if (o._st>1.5) { o._gh=2.2; o._st=0; if (o._p&&o._p.length&&!o._p[0].j&&(!o.s||o.m==='meet'||o.m==='pair')) { const [w,...q]=o._p; o._p=[...route(S,o.x,o.z,...w),...q]; } } } else o._st=0; }
  { const B=[]; for (const v of S.vis) if (!['greet'].includes(v.m)) B.push([v,.3,['wait','talk','pick','pose','yuck','sit'].includes(v.m)?0:1]); for (const a of S.pets) if (!a.zn&&!a.by&&['yard','free','home','toyard','torec','meet','flee','leave','bye','pair','rec','visit','lap','stay'].includes(a.m)&&!(a._hp>0)) B.push([a,BODY[a.s],['rec','bye','lap','stay'].includes(a.m)||['meet','pair'].includes(a.m)&&!a.mv?0:1]); for (const a of S.pets) if (a.m==='held'&&LEASH.includes(a.s)&&!(a._out&&a._out.length)) B.push([a,BODY[a.s],1]); for (const i in S.players) B.push([S.players[i],.3,0]);
    for (let i=0;i<B.length;i++) for (let j=i+1;j<B.length;j++) { const [a,ra,ma]=B[i], [b,rb,mb]=B[j]; if (!ma&&!mb) continue; let dx=b.x-a.x, dz=b.z-a.z, d=Math.hypot(dx,dz), o=ra+rb-d; if (o<=0||a._gh>0||b._gh>0||a.pet===b.i||b.pet===a.i||a.gp===b.i||b.gp===a.i||a.by&&S.players[a.by]===b||b.by&&S.players[b.by]===a) continue; if (d<.01) { dx=.01*(i%2?1:-1); dz=.007; d=.0122; } const f=Math.min(o,dt*4.6)/(ma+mb)/d; if (ma) { a.x-=dx*f; a.z-=dz*f; } if (mb) { b.x+=dx*f; b.z+=dz*f; } }
    for (const [o,r,m] of B) if (m&&!(o.s?o.m==='torec'&&o.z>F2+1.2||o.m==='home'&&dist(o.x,o.z,2.95,F2+2.6)<2.6||onStair(o.x,o.z):o._ls!==undefined&&dist(o.x,o.z,...SEAT(o._ls))<1.05)) [o.x,o.z]=collide(S,o.x,o.z,o.s?Math.min(.3,r):.28,o.s?1:0); }
  /* recreo: de día salen solos al patio y vuelven; con zonas de juego salen más */
  S._rc=(S._rc??8)-dt; if (S._rc<=0) { S._rc=rnd(9,16); const Z=zonesOf(S), n=S.pets.filter(a=>a.m==='yard'||a.m==='toyard').length; if (n<Math.min(7,Z.length+1,Math.ceil(S.pets.length/2))&&!isNight(S)) { const L=S.pets.filter(a=>a.m==='free'&&inside(a)&&!up(a)&&!a.by&&!a.rv&&a._g!=='bowl'&&a.vt>=3&&!a.ill&&a.f>35&&a.q>35&&a.e<92&&!S.vis.some(v=>v.fav===a.i)); if (L.length) { const a=pick(L); a._nd=0; a._p=path(S,a,YARD.b-1,GATEZ); a.m='toyard'; a._t=0; ev(S,'recess',a.x,a.z,a.n); } } }
  /* animales que viven con cada jugador: piden cuidados más despacio, y solo cuando su dueño está jugando */
  for (const a of [...S.hp]) {
    const h=S.hs[a.hm], P=Object.values(S.players); if (a.by&&!S.players[a.by]) { a.by=0; a.m='idle'; } if (!P.some(p=>p.u===h.u)) { a.mv=0; continue; } if (a._tr>0) a._tr-=dt;
    const t=dt*(a.m==='sleep'?.6:1)*dif(S).need*1.4/(1+.05*pl(S,'home')); a.f=Math.max(0,a.f-t*.11*(h.up.bowls?.8:1)); a.q=Math.max(0,a.q-t*.12*(h.up.bowls?.8:1)); a.k=Math.max(0,a.k-t*.09); a.w=Math.max(0,a.w-t*.05); a.l=Math.max(0,a.l-t*.085*(h.up.toys?.6:1)*(h.up.arch?.7:1)*(a.ty?.75:1)); a.e=Math.max(0,a.e-t*.08*(h.up.garden?.4:1));
    const lo=Math.min(...NK.map(k=>a[k])); if (lo<15&&!a.al) { a.al=1; ev(S,'alarm',0,0,[h.u,a.n,need(a)]); } else if (lo>=35&&a.al) a.al=0; if (lo<=0&&!a.ill&&Math.random()<dt/150) { makeIll(a,pick(['fever','cold','spots'])); a.al=1; ev(S,'alarm',0,0,[h.u,a.n,'v']); }
    if (a.by) { a.mv=0; continue; } if (a.m==='eat') { a.mv=0; a._w-=dt; if (a._w<=0) { const e=a._e||'f', b=e==='q'?'bq':'bf'; if ((h[b]??6)>0) { h[b]=(h[b]??6)-1; a[e]=100; } a.m='idle'; a._w=1; } continue; }
    if (a.m==='walk') { a._t=(a._t||0)+dt; if (trail(a,a._run?2.4:1,dt)||a._t>14) { a.mv=0; a.m=a._goal||'idle'; if (a._goal==='eat') a.r=Math.PI; a._w=a._goal==='sleep'?rnd(12,25):a._goal==='eat'?3.2:a._goal?rnd(5,9):rnd(2,6); a._goal=''; } continue; }
    a.mv=0; a._w=(a._w??rnd(1,4))-dt; if (a._w>0) continue; const b=hbox(h,a.hm), u=Math.random(); a._goal=u<(isNight(S)?.8:.25)?'sleep':u>.8?'play':''; a._run=Math.random()<.25; { const e=a.q<50&&(h.bq??6)>0?'q':a.f<50&&(h.bf??6)>0?'f':''; if (e) { a._e=e; a._goal='eat'; a._p=route(S,a.x,a.z,HX[a.hm]+(e==='q'?.45:-.2),HB0+2.15); a._t=0; a.m='walk'; continue; } } let x=rnd(b.L+.7,b.R-.7), z=rnd(HB0+2.6,HZ-.8); if (h.up.garden&&a._goal!=='sleep'&&Math.random()<.4) { x=rnd(HX[a.hm]-4,HX[a.hm]+4); z=rnd(-5.4,-2.4); } a._p=route(S,a.x,a.z,x,z); a._t=0; a.m='walk';
  }
  /* voluntaria: reparte comida y agua */
  if (S.up.vol) { const o=S.vol=S.vol||{x:3.5,z:6.8,r:0,mv:0,c:''}; if (o._k) { if (o._s===0) { if (trail(o,1.8,dt)) { o._s=1; o._w=2; o.r=Math.PI; } } else if ((o._w-=dt)<=0) { fillUp(S,o._k); ev(S,o._k==='q'?'splash2':'pour',o.x,o.z,0); o._k=''; o.c=''; o._w=8; } } else { o.mv=0; o._w=(o._w||0)-dt; if (o._w<=0) { o._w=3; const k=S.bowl.q<FCAP(S)*.35?'q':FOODS.some(f=>(S.bowl[f]||0)<FCAP(S)*.35&&S.stock[f]>0)?'f':''; if (k) { o._k=k; o._s=0; o.c=k==='q'?'water':'food'; const g=k==='q'?WATR:FEED; o._p=route(S,o.x,o.z,g.x,g.z+.75); } } } }
  for (const i in S.players) { const p=S.players[i]; if (p.fast>0) p.fast=Math.max(0,p.fast-dt); if (inside(p)) for (const k in p.bag) { ev(S,'unload',p.x,p.z,+i); unload(S,p); break; } if (p._em>0&&(p._em-=dt)<=0) p.em=0; if (p.soc&&(S.T>=p.soc.e||!S.players[p.soc.w])) p.soc=null; if (p.hl) { const q=S.players[p.hl]; if (!q||q.off||p.off||p.soc||q.soc||dist(p.x,p.z,q.x,q.z)>5&&(p._hd=(p._hd||0)+dt)>2.5) p.hl=0; else if (dist(p.x,p.z,q.x,q.z)<=5) p._hd=0; } if (p.act) { p.mv=0; p.act.t+=dt*(1+.7*pl(S,'hand')/(pl(S,'hand')+12)); if (p.act.t>=p.act.d) finish(S,i); } }
}

/* lo que pasa en tu casa */
const NW={h:'needs its own corner',v:'is sick',f:'is hungry',q:'is thirsty',k:'made a mess',w:'needs a bath',e:'wants to play',l:'feels lonely'}, NICN={h:'tree',v:'sick',f:'food',q:'water',k:'poop',w:'tub',e:'ball',l:'heart'};
function homeTip(S,p,all) { const k=myHouse(S,p); if (k<0) return null; const at=houseAt(p)===k||Math.abs(p.x-HX[k])<7&&out(p)&&p.z>HB0, a=hpets(S,k).filter(a=>!a.by&&a.m!=='eat'&&need(a)&&(at||all||a.al)).sort((a,b)=>Math.min(...NK.map(q=>a[q]))-Math.min(...NK.map(q=>b[q])))[0]; if (!a) return null; const q=need(a); if (q==='f'&&!has(S,p,'food')) return [a.n+' is hungry. '+noFood('food'),'food',foodAt('food').x,foodAt('food').z+.9]; if ((q==='f'||q==='q')&&at) return ['Fill the bowls for '+a.n,q==='f'?'food':'water',HX[k]+.12,HB0+2.5]; return [a.n+(at?' ':' at home ')+NW[q]+(at?'':'! Go home'),NICN[q],at?a.x:HX[k],at?a.z+.7:HZ+1]; }
/* lo que le falta a la meta y se hace con un animal */
const gNeed=(S,k)=>S.goal.n<GOALS&&goalOf(S.goal.n).some(q=>q.k===k&&gDone(S,q)<q.v), goalPet=(S,H)=>{ for (const [k,ok,t,ic] of [['tr',a=>a.tr<3&&!(a._tr>0),'to teach a trick','train'],['ba',a=>a.w<85,'to give it a bath','tub'],['ph',a=>!a.ph,'to take its photo','photo']]) if (gNeed(S,k)) { const a=H.find(a=>a.vt>=3&&!a.ill&&!a.rv&&ok(a)); if (a) return [a,t,ic]; } return null; };
/* qué conviene hacer ahora: texto, icono y a dónde ir */
function advice(S,p) {
  const P=S.pets.filter(a=>a.m!=='leave'), H=P.filter(a=>calm(a)&&inside(a)&&!up(a)), at=a=>[a.x,a.z+.6], t=p.carry&&p.carry.t, near1=L=>L.sort((a,b)=>dist(p.x,p.z,a.x,a.z)-dist(p.x,p.z,b.x,b.z))[0], fleeing=()=>{ const f=S.pets.find(a=>a.m==='flee'&&!a.by); return f?['Catch '+f.n+'! It is running away','hand',f.x,f.z]:null; };
  if (t==='cup') { const v=S.vis.find(v=>v.i===p.carry.v&&v.od===p.carry.k)||S.vis.find(v=>v.od===p.carry.k); return v?['Take the '+MENU[p.carry.k].n+' to '+v.n,p.carry.k==='tea'?'cup':p.carry.k,...SEATF(v.st)]:['Put it back','cup',BAR[p.carry.k].x,CAFE.z+1]; }
  if (t&&t!=='pet') { const a=H.filter(a=>!a.bl)[0], g=WASH; return a?['Give the blanket to '+a.n,'pet:'+a.i,...at(a)]:['Put it back',t,g.x,g.z+.9]; }
  const town=inTown(p), W=S.wild.filter(a=>!a.by), nw=near1(W), cap=room(S)>0;
  if (t) { const a=byId(S,p.carry.i); if (!a) return null; { const v=a.rv&&S.vis.find(v=>v.i===a.rv&&v.m==='pick'); if (v) return ['Take '+a.n+' back to '+v.n,'heart',v.x+.9,v.z+(v.z>0?-.5:.5)]; } { const k=myHouse(S,p); if (k>=0&&a.vt>=3&&!a.ill&&(houseAt(p)===k||p.goh)) return [hpets(S,k).length<hcap(S.hs[k])?a.n+' can live here!':'Your house is full. Make it bigger','home2',HX[k],HZ-2.2]; }
    if (town) return ['Take '+a.n+' to the shelter','leash',DOORX,-3.6]; const e=a.e<35, K=a.vt<3?STEP[a.vt].k:a.w<35?'bath':a.ill?'cure':''; if (K) { const q=STN[K]; return S.pets.some(o=>o.m==='stn'&&o.sk===K)?['Wait a moment. '+q.n+' is busy','heart',q.x,q.z+1.2]:[(up(p)?q.n+' for ':'Go upstairs: '+q.n.toLowerCase()+' for ')+a.n,K==='bath'?'tub':K,q.x,q.z+(q.z>F2?-1.1:1.1)]; } if (!a.rv&&gNeed(S,'tr')&&a.tr<3&&!(a._tr>0)) return ['Goal: teach '+a.n+' a trick','train',STN.train.x,STN.train.z+1.15]; if (!a.rv&&gNeed(S,'ba')&&a.w<85) return ['Goal: give '+a.n+' a bath','tub',STN.bath.x,STN.bath.z+1.1]; if (!a.rv&&gNeed(S,'ph')&&!a.ph) return ['Goal: take a photo of '+a.n,'photo',PHOTO.x+.1,PHOTO.z+1.2]; return e?['Take '+a.n+' to the play yard','ball',YARD.b-1,GATEZ]:['Put '+a.n+' down. It can walk around','leash',p.x,p.z]; }
  { const h=homeTip(S,p); if (h) return h; if (p.goh) { const k=myHouse(S,p); if (k>=0&&houseAt(p)!==k) return ['This way to your house','home2',HX[k],HZ+1]; } }
  const corner=()=>{ const a=H.find(a=>a.vt>=3&&!a.ill&&noHab(a)&&S.money>=UPS[SPEC[a.s].hab].p&&S.lvl>=UPS[SPEC[a.s].hab].l); return a?SPEC[a.s].hab:''; };
  if (town||out(p)) { const f=fleeing(); if (f) return f;  const d=[...(S.drop||[])].sort((a,b)=>dist(a.x,a.z,p.x,p.z)-dist(b.x,b.z,p.x,p.z))[0]; if (d&&dist(d.x,d.z,p.x,p.z)<26) return ['A present! Go and open it','gift',d.x,d.z]; }
  if (town) { const f=fleeing(); if (f) return f;  const c=corner(), nf=P.find(a=>fd(a)!=='food'&&!has(S,p,fd(a))&&(S.bowl[fd(a)]||0)<2); if (nf) return [nf.n+' eats '+ITEMS[fd(nf)].n.toLowerCase()+'. Buy it at Wild Food in the mall',fd(nf),MK.x,MK.z+.9]; if (c&&p.z<-22) return ['Buy the '+UPS[c].n.toLowerCase()+' at Habitats in the mall',c,HOS.x,HOS.z+.9]; if (!has(S,p,'food')&&S.bowl.food<8) { const t=STORES[0]; return ['Buy food at the Pet Shop','food',t.x,t.z+.9]; }
    const h=W.find(a=>a.i===p.hint)||nw; if (h&&cap) return [h.ok?'Pick up the '+SPEC[h.s].n:'A '+ST[h.st].n+' '+SPEC[h.s].n+' needs you '+SPOTS[h.sp][2],h.ok?'leash':ST[h.st].ic,h.x+.9,h.z+.3]; return cap?null:['The shelter is full. Go back and find families','leash',DOORX,-4]; }
  { const f=fleeing(); if (f) return f; }
  const g=S.vis.find(v=>v.m==='pick'&&byId(S,v.gp)); if (g) { const a=byId(S,g.gp); if (a.m==='stay') return ['Give '+a.n+' to '+g.n,'heart',a.x,a.z+.7]; }
  const po=S.vis.find(v=>v.m==='pose'&&!v.snap); if (po) return ['Take a photo of '+byId(S,po.gp)?.n+' and '+po.n+'!','photo',PHOTO.x+.1,PHOTO.z+2];
  const v=S.vis.find(v=>v.m==='wait'&&v.q===0&&v.at); if (v) return [v.n+' wants to adopt! Go to the desk','letter',DESK.x+1,DESK.z];
  const od=nextOrder(S), ord=()=>[od.n+' would like '+(od.od==='cake'?'a ':'a ')+MENU[od.od].n,od.od==='tea'?'cup':od.od,BAR[od.od].x,CAFE.z+1]; if (od&&od.pat<60) return ord();
  const ill=H.find(a=>a.ill||a.vt<3), Q=P.filter(a=>a.po)[0], L=()=>{ const n=H.filter(a=>need(a)&&!['v','h','k','f','q'].includes(need(a))).sort((a,b)=>Math.min(...NK.map(k=>a[k]))-Math.min(...NK.map(k=>b[k])))[0]; if (!n) return null; const q=need(n), f=at(n); return q==='w'?[n.n+' needs a bath','tub',...f]:q==='e'?[n.n+' wants to play','ball',...f]:[n.n+' wants a cuddle','heart',...f]; };
  if (ill&&ill.vt<3||ill) return [ill.ill&&ill.vt>=3?ill.n+' '+(ILLN[ill.ik]||'is sick')+'! Take it upstairs':ill.n+' needs a check-up upstairs','vet',...at(ill)];
  { const k=lowBowl(S); if (k) { if (k==='q') return ['Fill the water for the pets','water',WATR.x,WATR.z-.75]; if (S.stock[k]>0) return ['Fill the food for the pets','food',FEED.x,FEED.z-.75]; if (k!=='food'||!od) return [noFood(k),k,foodAt(k).x,foodAt(k).z+.9]; } }
  if (od) return ord(); if (Q) return ['Clean up after '+Q.n,'poop',Q.px,Q.pz+.5];
  { const o=L(); if (o) return o; } { const a=H.filter(a=>a.vt>=3&&!a.ill&&a.h<3&&!((a.hc||0)>S.T)).sort((a,b)=>dist(p.x,p.z,a.x,a.z)-dist(p.x,p.z,b.x,b.z))[0]; if (a&&!up(p)) return ['Cuddle '+a.n+' to win its heart','heart',...at(a)]; } { const g=goalPet(S,H); if (g) return ['Pick up '+g[0].n+' '+g[1],g[2],...at(g[0])]; } const c=corner(); if (c) return ['Get the '+UPS[c].n.toLowerCase()+' at the shelter computer',c,COMP.x+.9,COMP.z];
  return ((S.stock.food||0)+S.bowl.food<6?['Almost no food. Go to the Pet Shop in town','food',STORES[0].x,STORES[0].z+.9]:null)||(cap&&nw?['Animals need help in town. Go out!',ST[nw.st].ic,nw.x+.9,nw.z+.3]:null);
}
if (typeof module!=='undefined') module.exports={goalOf,GOALS,gDone,EVD,evOf,PLUS,pl,plusP,plusL,rollDay,surprise,DROPS,rankOf,FCAP,lowBowl,FEED,WATR,ESLOT,xpFor,F2,H2,up,onStair,stairY,crossed,STN,SK,GYM,gymF,BAR,CAMP,DIF,SOC,upNeeds,stnWhy,trail,moveTo,newGame,addPlayer,step,handle,findTarget,decide,badness,need,ready,saveOf,okSave,BEDS,UPS,STYLE,DECO,advice,SLOT,front,WB,out,inside,BEDF,DECOS:DECO,yucky,PLAN,NEED,FATE,collide,dist,dropPlayer,feeOf,SPEC,route,canGo,npcPos,NPCS,SPOTS,TREES,STORES,upgrade,TOWN,obst,inTown,ITEMS,has,HX,HUPS,hcap,hpets,myHouse,houseAt,COMP,ZONES,FITS,noHab,grabbable,PHOTO,duo,jobOf,JOBS,JK,misfit,said,asks,ANS,SEE,LAMPS,ZK,dexN,BOOKP,LEASH,BODY,RECO,FOODS,HOS,MK,fd,KINDS,newPet,CAFE,TBL,SEAT,SEATF,tabN,MENU,HABP,stand,calm,nextOrder,PMAX,room,bedFor,stray,ROAM,atBar,DESK,TUB,WASH,YARD,GATEZ,inYard,GONE,KENP,freeSeats,newVisitor};
