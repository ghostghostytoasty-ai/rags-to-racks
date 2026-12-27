// THE LIVE DROP: a 30 second street sale. Hold a piece to raise its price, read the face,
// let go before they walk. Everything runs on one game clock (D.now), so a pause, a phone call
// or a slow frame can never cheat the player, and tests can fast-forward it.
(()=>{
let D=null;
const R=(a,b)=>a+Math.random()*(b-a), chance=p=>Math.random()<p;
const q=s=>D?.el.querySelector(s);
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- tuning ---------- */
const TOP=1.5;                                    // price at the limit, in RR.dropUnit()
const PAY={wrong:.6,hot:1.15,fever:.06};             // wrong piece, trend piece, one fever tap
const Q={perfect:1,great:.72,good:.45,safe:.2};    // how much each sale counts for the grade
const CROWD={perfect:.2,great:.14,good:.09,safe:.04};
const GRADE=s=>s>=.8?'S':s>=.6?'A':s>=.38?'B':'C';
const FEVER=5;
// Seconds before the limit: g = the sweat starts, p = perfect zone, late = mercy after the limit. Slowly gets tighter.
const windows=()=>{const k=Math.min(1,S.drops/40);return{g:.6-.08*k,p:.21-.05*k,late:.1}};
const MULT=()=>1+.03*Math.min(10,D.combo);
const TUG={perfect:.205,great:.15,good:.095,safe:.045,walk:-.13,tap:.006,pull:.0635};

// Each twist arrives alone, with one line of explanation, then stays in the mix.
const TWIST=[
 {id:'rush',  at:1, f:'coach', n:'The Rusher',   tag:'IN A HURRY', ic:'bolt', d:'Leaves fast. Be quick!'},
 {id:'gold',  at:2, f:'zed', n:'Gold Ticket',  tag:'PAYS x4',    ic:'star', d:'Pays 4 times more. Stay calm!'},
 {id:'crew',  at:3, f:'mika', n:'VIP Guest',    tag:'VIP',        ic:'pack', d:'Perfect price? You win their card.'},
 {id:'pair',  at:5, f:'twin', n:'The Pair',     tag:'BUYS 2',     ic:'crew', d:'Two people, two pieces, double pay.'},
 {id:'thief', at:7, n:'Sock Thief',   tag:'',           ic:'tap',  d:'Tap him before he runs away!'},
 {id:'bluff', at:9, f:'rex', n:'The Bluffer',  tag:'BLUFFER',    ic:'trend',d:'Fake sweat! Trust the price tag.'},
 {id:'haggle',at:11,f:'nana',n:'The Haggler',  tag:'HAGGLER',    ic:'cash', d:'Pushes the price down. Keep holding!'}
];
const KIND={ // T = seconds until they walk, wait = patience before you start
 any:{T:[1.1,1.85],wait:4.6},rush:{T:[.9,1.1],wait:2.3,pay:1.1},pair:{T:[1.3,1.8],wait:4.6,qty:2},gold:{T:[1.9,2.5],wait:5,pay:4},
 bluff:{T:[1.8,2.3],wait:4.6,pay:1.15},haggle:{T:[2.2,2.6],wait:4.6,pay:1.2},crew:{T:[1.4,2],wait:5,pay:1.1}};
const CASTS={rush:['turbo','coach','dj'],bluff:['rex','mime','baron'],haggle:['nana','prof','baron','goth'],gold:['zed','star','critic','baby']};
// When every twist is known, each drop gets a theme so no two feel the same.
const THEME=[
 {id:'gold',n:'Golden Hour',  ic:'star', d:'2 gold tickets in line!',      use:'gold',c:2},
 {id:'rush',n:'Lunch Rush',   ic:'bolt', d:'Everybody is in a hurry!',     use:'rush',c:6},
 {id:'pair',n:'Bring a Friend',ic:'crew',d:'Pairs everywhere. Double pay!',use:'pair',c:4},
 {id:'rich',n:'Payday',       ic:'cash', d:'Every price is 20% higher.'},
 {id:'hype',n:'Loud Crowd',   ic:'fan',  d:'Fever comes twice as fast.'},
 {id:'hot', n:'Trend Night',  ic:'trend',d:'HOT pieces pay x1.5.'}
];
const BOSS={
 grub:{paper:'RENT DUE',c:'#fff2a8',t:['The rent is due! Now!','My keys sell better!','Tick tock, tenant.','I own that sidewalk!'],lose:'My mustache... it is broke!',win:'Ha! Rent goes up again.'},
 dex:{paper:'VANTA',c:'#cfd3dc',t:['Mine is blacker.','Cute table, ex-friend.','I taught you that.','Yawn. In black.'],lose:'Fine. You were always better.',win:'Still my shadow.'},
 kloud:{paper:'HYPE!!',c:'#a8f0ea',t:['WE ARE TRENDING!','Say it louder! KLOUD!','Smash that buy button!','Zero chill! Zero!'],lose:'We got unfollowed... by US.',win:'Clip it! Clip it!'},
 moreau:{paper:'DULL.',c:'#f3d9ff',t:['How... affordable.','My dog has better taste.','I yawned in silk.','Peasant stitching!'],lose:'My pearls! My poor pearls!',win:'Quality never sweats, darling.'},
 mega:{paper:'COPY',c:'#ffd0d8',t:['Copied it already!','Two for one! Of yours!','Mine is $1 less!','Ctrl C! Ctrl V!'],lose:'I cannot copy THAT.',win:'New: your idea. By me!'}
};
const CITYVENUE={brick:0,neon:2,palm:1,royal:3,mega:4};

/* ---------- what they say. {w} = the piece they came for ---------- */
const SAY={
 any:{want:['The {w}, please.','I need the {w}. Need.','That {w} looked at me.','The {w}! Before I think.','Me plus the {w}. Discuss.','I dreamed about the {w}.','The {w}, no onions.','Psst. The {w}.','I promised not to shop today.','I was going to buy lunch.'],
  sweat:['Easy now. Easy.','That is my bus money.','My wallet just coughed.','Is it hot out here?','Gulp.','Do I need both my shoes?','I can hear my rent crying.','My eye is twitching.','You can stop there. Really.'],
  deal:['Deal!','Sold. To me!','Mine, mine, mine.','I feel taller already.','Take my money!','Best day since pizza day.','Goodbye, old clothes.','Do not tell my savings.'],
  cheap:['Wait, that is all?','Did you forget a number?','I feel like I am stealing.','Cheaper than my lunch!','My wallet is smiling.'],
  perfect:['How did you know my limit?!','To the cent. Spooky.','Are you reading my mind?','One more and I was gone!','My exact budget. Witchcraft!','Did my wallet talk to you?','You should play chess.'],
  mad:['I will wear a curtain. Goodbye!','I could buy a goat for that!','Nope. Nope. Nope.','I am telling my mom!','Is that a phone number?','My cat pays less for boxes!','Keep it! Marry it!'],
  bored:['Hello? Anybody? Bye.','I have a bus to catch.','Fine. I will grow my own.'],
  wrong:['Not what I asked, but okay.','That is not it. Cheap then?','Wrong one. I will take it. Sadly.']},
 nana:{want:['Show me the {w}, dear.','The {w}. No nonsense.'],sweat:['I have a stick, dear.','In my day that bought a cow.'],deal:['Good. Now eat something.'],cheap:['Too cheap! You will starve, dear.'],perfect:['Ooh, you clever little fox.'],mad:['No soup for you. Ever!','I will knit one out of spite!']},
 toby:{want:['Pro skaters wear the {w}.','Can the {w} survive gravel?'],sweat:['My piggy bank has a family!','That is like nine allowances.'],deal:['I will never take it off. Ever.'],cheap:['I can still buy gum!'],perfect:['Every coin! Even the sticky one!'],mad:['Rolling away! Ow! Still leaving!']},
 mika:{want:['My fans picked the {w}.','The {w}. Tilt it. More.'],sweat:['That is a whole ring light!','The chat is typing "yikes".'],deal:['Unboxing in three, two...'],cheap:['Cheap AND cute? Content!'],perfect:['Clip that! Clip it right now!'],mad:['Unfollowing you in real life!']},
 zed:{want:['The {w}. Slowly.','The {w}. The rare one.'],sweat:['My eyebrow moved. Notice it.','Hmmmm.'],deal:['Room 4. Shelf 2. Forever.'],cheap:['You do not know what you have.'],perfect:['...respect.','I blinked. That is rare.'],mad:['...no.','My vault rejects you.']},
 rex:{want:['The {w}. For a cousin.','I am broke. Look at my watch.'],sweat:['I have eleven kids. Since today.','My poor watch is crying.'],deal:['Sold! I mean, sadly, yes.'],cheap:['Terrible price! I accept! Fast!'],perfect:['You out-Rexed Rex.'],mad:['No margin? No Rex!']},
 coach:{want:['The {w}! For CHAMPIONS!','GIVE ME THE {w}! AND TEN!'],sweat:['I feel the burn! In my wallet!','My coins need a water break!'],deal:['HIGH FIVE! Sorry, too strong.'],cheap:['THAT IS A WARM-UP PRICE!'],perfect:['PERSONAL BEST! For BOTH of us!'],mad:['Even my abs said no!']},
 prof:{want:['The {w}, for science.','The {w}! Did I lose this?'],sweat:['Is that the price or the year?'],deal:['Eureka! Where do my arms go?'],cheap:['Statistically, a miracle!'],perfect:['I must write a paper about you.'],mad:['I object! With footnotes!']},
 dj:{want:['Yo. Drop the {w}.','Can the {w} glow?'],sweat:['Turn that number down a bit.'],deal:['And the crowd goes wild.'],cheap:['Oh, that price SLAPS.'],perfect:['THE DROP! You nailed the drop!'],mad:['Track skipped. Bye.']},
 chef:{want:['The {w}. Soup-proof, yes?'],sweat:['Too spicy! Too spicy!'],deal:["Chef's kiss! Mwah!"],cheap:['Delicious price!'],perfect:['Seasoned to perfection!'],mad:['No egg for you! No egg!']},
 goth:{want:['Got the {w} in sorrow?','The {w}. Black as my toast.'],sweat:['The abyss has a price tag.'],deal:['Beautiful. Like a closed door.'],cheap:['I almost smiled. Tell no one.'],perfect:['Exquisite suffering. Thank you.'],mad:['I vanish! Where is my cape?']},
 biker:{want:['The {w}. Do you gift wrap?'],sweat:['Engine is overheating, pal.'],deal:['Gonna wear it to book club.'],cheap:['I am not crying. It is bugs.'],perfect:['You drive a hard, lovely bargain.'],mad:['I am going home to my kittens!']},
 twin:{want:['The {w}, please. For two.','Jo wants the {w}. Me too!'],sweat:['Jo just fainted. I sensed it.'],deal:['Now we fight over who wears it.'],cheap:['Jo is squealing. I feel it.'],perfect:['You read BOTH our minds?'],mad:['We are leaving! In two directions!']},
 critic:{want:['The {w}. Impress me.','I came to doubt the {w}.'],sweat:['My pen is getting sharper.'],deal:['I will deny I bought this.'],cheap:['I nearly clapped. Nearly.'],perfect:['No notes. I ALWAYS have notes.'],mad:['Zero stars. I invented zero.']},
 star:{want:['The {w}. I am so normal.','Shh. The {w}. I am nobody.'],sweat:['High note. Very high note.'],deal:['You never saw me. Kiss kiss.'],cheap:['I could sing! I must not sing.'],perfect:['Standing ovation! Quietly!'],mad:['The show is over! Exit left!']},
 tina:{want:['The {w}. I measured you already.','Is the {w} 71.2 cm? Say yes.'],sweat:['That is 14 cm too much money!'],deal:['It fits. I checked twice.'],cheap:['Short price! I love short!'],perfect:['Exact. To the millimeter. Wow.'],mad:['Your ruler is a LIAR!']},
 chonk:{want:['Meow. (The {w}.)','*stares at the {w}*'],sweat:['*tail gets very big*','Mrrrow?!'],deal:['*sleeps on it at once*'],cheap:['Purrrrr.'],perfect:['*slow blink of respect*'],mad:['*knocks your cup off the table*']},
 aida:{want:['Mew. The {w}. Now, please.','*sits on the {w}* Mine.'],sweat:['*ears fold even flatter*','That is 900 tuna cans!'],deal:['*tiny, royal nod*','Good human. You may go.'],cheap:['Purr. She will take nine.'],perfect:['*slow blink* You may pet me. Once.'],mad:['*turns her back on you forever*','Hiss! She pays in fur only!']},
 gerald:{want:['Coo. The {w}. For business.','Coo. My tailor retired.'],sweat:['Coo?! That is 400 breadcrumbs.'],deal:['Coo. Send the invoice to the roof.'],cheap:['Coo coo COO!'],perfect:['Coo. You would do well on a statue.'],mad:['You will hear from my flock!']},
 ninja:{want:['I AM INVISIBLE. THE {w}!','*crash* You heard nothing.'],sweat:['MY STEALTH BUDGET!'],deal:['I VANISH! *hits the lamp*'],cheap:['A SILENT BARGAIN! WOOO!'],perfect:['SILENT. DEADLY. FAIR PRICE.'],mad:['SMOKE BOMB! *cough* *cough*']},
 turbo:{want:['The {w}! Engine is running!','Quick, sonny! The {w}!'],sweat:['Brakes! Where are the brakes?!'],deal:['Vroom vroom, fashion!'],cheap:['Faster than my first wife!'],perfect:['Photo finish! What a race!'],mad:['Eat my dust! And my price!']},
 mime:{want:['...','*points at the {w}*'],sweat:['*pulls an invisible rope*','*trapped in a price box*'],deal:['*silent clapping*'],cheap:['*faints happily*'],perfect:['*wipes one invisible tear*'],mad:['*slams an invisible door*']},
 wifi:{want:['The {w}! My robe is buffering.','Have you tried the {w} off and on?'],sweat:['Connection... unstable...'],deal:['Payment sent. 5 bars!'],cheap:['Free shipping AND free magic?'],perfect:['100% signal! Incredible!'],mad:['ERROR 404: my money.']},
 sock:{want:['The {w}, for my left foot!','I quest for the {w}!'],sweat:['My armor is rusting. From sweat!'],deal:['For honor! And ankles!'],cheap:['A king would weep!'],perfect:['You fought fairly, merchant!'],mad:['I shall return! With one sock!']},
 baron:{want:['The {w}. How many buttons?','I bring 9,000 buttons. The {w}!'],sweat:['A button popped! A BUTTON!'],deal:['Buttoned up. Good day.'],cheap:['I would pay that in zippers!'],perfect:['You pushed my exact button.'],mad:['Good day! I SAID good day!']},
 yeti:{want:['Kevin want {w}. Please.','Is cold. The {w}?'],sweat:['Kevin melt a little.'],deal:['Kevin fancy now.'],cheap:['Kevin hug you? Too hard. Sorry.'],perfect:['Kevin feel seen.'],mad:['KEVIN GO HOME TO MOUNTAIN!']},
 baby:{want:['Goo. The {w}. By Monday.','My people want the {w}.'],sweat:['I need my juice. NOW.'],deal:['Approved. Nap time.'],cheap:['You are hired. Goo.'],perfect:['Excellent numbers. *burp*'],mad:['WAAAH! You are FIRED!']},
 human:{want:['I need {w} for my skin.','Hello. I wear {w} with my arms.'],sweat:['My human water is coming out.'],deal:['Yes! I will put it on my knees.'],cheap:['My two hearts... ONE heart is glad.'],perfect:['You read minds? WE read minds.'],mad:['I return to my... car. In the sky.']},
 milo:{want:['Um. The {w}? If that is okay?','He said to buy the {w}. Quickly.'],sweat:['Oh no. Oh no no no.'],deal:['Phew. Okay. Phew.'],cheap:['Is this a trick? Is it?'],perfect:['Wow. That went well?!'],mad:['I knew I should have stayed home!']},
 jason:{want:['Need the {w}. Boat day.','The {w}. Something I can sweat in.'],sweat:['That is a lot of bait money.'],deal:['Deal. See you at the dock.'],cheap:['You sure? I will not ask twice.'],perfect:['Fair price. Rare around here.'],mad:['I will just wear the tarp.']},
 monty:{want:['The {w}. In coral, if you love me.','I want the {w}. And the world.'],sweat:['My hair is falling. FALLING!'],deal:['Hang it up. I will take it.'],cheap:['For that? I take the whole rack!'],perfect:['You have style, my friend.'],mad:['Nobody overcharges Monty!']},
 tyke:{want:['The {w}, pleathe!','One {w}. Extra wide arms.'],sweat:['Ooh. Body shot.'],deal:['Ding ding! Sold!'],cheap:['Knockout price!'],perfect:['You win on points, friend.'],mad:['Round two! Lower price!']},
 labdex:{want:['The {w}. Spotless, please.','I examined the {w}. I want it.'],sweat:['Something here does not add up.'],deal:['Case closed.'],cheap:['Suspiciously cheap.'],perfect:['Clean. Very clean.'],mad:['I found a stain. On this deal.']},
 trevor:{want:['The {w}! NOW! Please.','Give me the {w}. I ruined mine.'],sweat:['DO I LOOK RICH TO YOU?!'],deal:['HA! Beautiful! Goodbye!'],cheap:['I like you. That is rare.'],perfect:['Huh. I am not even angry.'],mad:['I AM LEAVING LOUDLY!']},
 walter:{want:['The {w}. Pure cotton only.','I am the one who shops. The {w}.'],sweat:['Let me redo the formula.'],deal:['We have good chemistry.'],cheap:['An unstable price. I accept.'],perfect:['99 percent perfect.'],mad:['You clearly failed my class.']},
 weeknight:{want:['The {w}. For the encore.','Ooh, the {w}. *sings a high note*'],sweat:['I cannot feel my wallet.'],deal:['*mic drop* Oops. That was new.'],cheap:['That price is music.'],perfect:['*holds the note for a minute*'],mad:['Show is over!']},
 profzip:{want:['The {w}. It is for science.','In 9 worlds I buy the {w}. Here too.'],sweat:['I know a planet where this is free!'],deal:['Fine. Milo, carry it.'],cheap:['Did I break the economy again?'],perfect:['Mathematically annoying. Perfect.'],mad:['I am zipping out of here!']},
 blake:{want:['The {w}. It speaks to me.','I wrote a song about the {w}.'],sweat:['This price hurts. I will write that down.'],deal:['*happy tear* Thank you.'],cheap:['You are too good to me.'],perfect:['That was beautiful. Hug?'],mad:['This is going on the album.']}
};
const talk=(who,k)=>{const own=SAY[who]?.[k];return rnd(own&&(who!=='any')&&chance(.85)?own:SAY.any[k]||[''])};

/* ---------- pictures ---------- */
const face=(svg,m)=>svg.replace(/^(<svg[^>]*>)/,`$1<style>.face{display:none}.f-${m}{display:block}</style>`);
let looks=0;const lookId=new WeakMap(),lookKey=l=>typeof l==='string'?l:(lookId.get(l)||(lookId.set(l,'r'+(++looks)),lookId.get(l)));
// A person as a small cached bitmap. Only the customer at the counter is live SVG, everybody else is one of these.
function bust(look,mood,w,cls=''){const h=w*1.3,c=document.createElement('canvas');c.className='bust '+cls;c.width=w*2;c.height=h*2;const key=`dp-${lookKey(look)}-${mood}-${w}`;
 const put=()=>{const s=sprite(key,()=>face(personSVG(look),mood),w,h);if(!s)return false;c.getContext('2d').drawImage(s,0,0,c.width,c.height);return true};
 if(!put()){const f=RR.on('sprite',k=>{if(k===key){put();RR.off('sprite',f)}})}return c}
const raccoon=`<svg viewBox="0 0 400 520"><g stroke="${INK}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"><path d="M118 380Q20 400 22 290Q26 226 74 232Q60 300 132 330Z" fill="#8d8794"/><path d="M24 300l52 -10M40 356l44 -36M36 250l34 14" stroke="#3b3245" stroke-width="17"/><path d="M146 436L112 500H168L190 448ZM238 444L270 500H322L280 420Z" fill="#3b3245"/><path d="M118 288Q204 248 288 290L300 440Q206 476 108 438Z" fill="#fff2d8"/><path d="M114 330Q204 304 292 330M110 372Q204 348 298 372M108 412Q204 392 300 412" stroke-width="17" fill="none"/><path d="M112 84L84 14L166 50ZM290 84L322 14L238 50Z" fill="#8d8794"/><path d="M200 38Q306 40 330 150Q344 214 292 254Q204 312 110 254Q56 214 72 150Q96 40 200 38Z" fill="#a59fae"/><path d="M76 152Q132 112 190 156Q202 204 156 214Q92 226 76 152ZM326 152Q270 112 212 156Q200 204 246 214Q310 226 326 152Z" fill="#3b3245"/><path d="M200 158Q250 196 246 236Q202 280 156 236Q152 196 200 158Z" fill="#fff2d8" stroke-width="7"/><ellipse cx="200" cy="206" rx="19" ry="13" fill="${INK}"/><path d="M172 236Q200 262 232 232" fill="none" stroke-width="8"/><circle cx="144" cy="170" r="19" fill="#fff" stroke-width="6"/><circle cx="262" cy="170" r="19" fill="#fff" stroke-width="6"/><circle cx="151" cy="171" r="8" fill="${INK}" stroke="none"/><circle cx="269" cy="171" r="8" fill="${INK}" stroke="none"/><path d="M280 306Q350 270 336 176" fill="none" stroke-width="44"/><path d="M280 306Q350 270 336 176" fill="none" stroke="#8d8794" stroke-width="24"/><path d="M300 60h62v96q0 26 34 30v44h-52q-44 0 -44 -44Z" fill="#f95348"/><path d="M300 60h62v26h-62Z" fill="#fff2d8"/><path d="M302 116h58M302 142h60" stroke="#ffd23c" stroke-width="12"/></g></svg>`;

/* ---------- particles: one canvas, everything pre-drawn once ---------- */
const FXP=(()=>{const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const x=c.getContext('2d');x.scale(2,2);x.lineJoin=x.lineCap='round';x.strokeStyle=INK;f(x,w,h);return c};
 let art=null;const make=()=>({
  bill:mk(38,24,(x)=>{x.fillStyle='#5fce86';x.lineWidth=2.6;x.beginPath();x.rect(2,3,34,18);x.fill();x.stroke();x.fillStyle='#d6ffdf';x.beginPath();x.arc(19,12,5,0,7);x.fill();x.fillStyle='#3aa765';x.fillRect(6,6,4,3);x.fillRect(28,15,4,3)}),
  coin:mk(24,24,x=>{x.fillStyle='#ffc531';x.lineWidth=2.6;x.beginPath();x.arc(12,12,9.5,0,7);x.fill();x.stroke();x.fillStyle='#ffe88f';x.beginPath();x.arc(12,12,5.4,0,7);x.fill()}),
  star:mk(26,26,x=>{x.fillStyle='#ffe35c';x.lineWidth=2.2;x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?5:11.5;x.lineTo(13+Math.cos(a)*r,13+Math.sin(a)*r)}x.closePath();x.fill();x.stroke()}),
  drop:mk(14,18,x=>{x.fillStyle='#8fdcff';x.lineWidth=2;x.beginPath();x.moveTo(7,1.5);x.quadraticCurveTo(13,10,7,16);x.quadraticCurveTo(1,10,7,1.5);x.fill();x.stroke()}),
  flash:mk(60,60,x=>{const g=x.createRadialGradient(30,30,0,30,30,30);g.addColorStop(0,'#fff');g.addColorStop(.25,'#fffbe0');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,60,60)}),
  bit0:mk(10,14,(x,w,h)=>{x.fillStyle='#f95348';x.fillRect(0,0,w,h)}),bit1:mk(10,14,(x,w,h)=>{x.fillStyle='#ffc531';x.fillRect(0,0,w,h)}),bit2:mk(10,14,(x,w,h)=>{x.fillStyle='#46c5bd';x.fillRect(0,0,w,h)}),bit3:mk(10,14,(x,w,h)=>{x.fillStyle='#a06bff';x.fillRect(0,0,w,h)})});
 let P=[],cv=null,cx=null,k=1,W=0,H=0,dirty=false;
 return{
  open(c){art=art||make();cv=c;P=[];k=Math.min(2,window.devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*k;c.height=H*k;cx=c.getContext('2d')},
  get w(){return W},get h(){return H},
  add(t,x,y,vx,vy,o={}){if(P.length>240||D?.fast)return;P.push({t,x,y,vx,vy,g:o.g??1500,r:o.r??R(0,6),vr:o.vr??R(-9,9),s:o.s||1,l:o.l||1.3,a:0,flip:o.flip,d:o.d||0})},
  burst(t,x,y,n,v=520,o={}){if(calmMode())n=Math.ceil(n/5);for(let i=0;i<n;i++){const a=-Math.PI/2+R(-1.15,1.15),p=v*R(.45,1.15);FXP.add(t==='bit'?'bit'+(i&3):t,x+R(-14,14),y,Math.cos(a)*p,Math.sin(a)*p,{flip:t==='bill'||t==='bit',s:R(.8,1.25),...o})}},
  frame(dt){if(!cx||D?.fast)return;if(!P.length){if(dirty){cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);dirty=false}return}
   dirty=true;cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);
   P=P.filter(p=>{if(p.d>0){p.d-=dt;return true}p.a+=dt;if(p.a>p.l||p.y>H+60)return false;p.vy+=p.g*dt;p.vx*=1-.9*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;
    const im=art[p.t],f=Math.min(1,(p.l-p.a)*4),c=Math.cos(p.r)*p.s*k,s=Math.sin(p.r)*p.s*k,fy=p.flip?Math.cos(p.a*11+p.d+p.x*.01):1;cx.globalAlpha=f;cx.setTransform(c,s,-s*fy,c*fy,p.x*k,p.y*k);cx.drawImage(im,-im.width/4,-im.height/4,im.width/2,im.height/2);return true});cx.globalAlpha=1}}})();

/* ---------- opening ---------- */
const VN=()=>CITYVENUE[city().id]??Math.min(4,S.city);
const seen=()=>S.flags.dropTw||(S.flags.dropTw={});
function planLine(o){ // who comes, in which order
 if(o.first)return{N:3,line:['any','any','any'],news:null,theme:null,thief:[]};
 const known=TWIST.filter(t=>seen()[t.id]),news=o.boss?null:TWIST.find(t=>!seen()[t.id]&&S.drops>=t.at)||null;
 const theme=!o.boss&&!news&&S.drops>3?rnd(THEME.filter(t=>(!t.use||seen()[t.use])&&t.id!==S.flags.dropTheme&&(t.id!=='hot'||S.floors.some(f=>trendParts(f.design)>0)))):null;
 const N=o.boss?12:Math.min(12,9+Math.floor(S.drops/3))+(theme?.id==='rush'?1:0),line=Array(N).fill('any'),thief=[];
 const free=()=>line.map((k,i)=>k==='any'&&i>0?i:-1).filter(i=>i>=0),put=(k,i)=>{const f=free();if(f.length)line[i!=null&&line[i]==='any'?i:rnd(f)]=k};
 if(news){if(news.id==='thief')thief.push(3,7);else{put(news.id,2);put(news.id,6)}}
 if(theme?.use)for(let i=0;i<theme.c;i++)put(theme.use,i===0?1:null);
 for(const t of known){if(t.id===theme?.use)continue;if(t.id==='thief'){if(chance(.45))thief.push(2+Math.floor(Math.random()*(N-4)));continue}if(chance(t.id==='crew'?.75:.38))put(t.id,t.id==='gold'&&chance(.5)?N-1:null)}
 return{N,line,news,theme,thief}}
function castGuest(kind,used){
 const ok=id=>LOOKS[id]&&!used.has(id)&&(crewById(id)?.r!=='s'||crewLv(id)>0);let who='any',look=null,look2=null;
 if(kind==='crew'){const pool=CREW.filter(c=>!c.boss&&c.r!=='l'&&ok(c.id));if(pool.length){const w=pool.flatMap(c=>Array({c:5,r:3}[c.r]||1).fill(c.id));who=rnd(w)}else kind='any'}
 else if(CASTS[kind]){const p=CASTS[kind].filter(ok);if(p.length&&chance(.8))who=rnd(p)}
 else if(kind==='pair'){if(ok('twin')&&chance(.35))who='twin';else look2=randomLook(Math.random()*1e6|0)}
 else if(chance(.3)){const p=CREW.filter(c=>!c.boss&&ok(c.id)&&SAY[c.id]&&c.id!=='twin');if(p.length)who=rnd(p).id}
 if(who!=='any'){used.add(who);look=who}else look=randomLook(Math.random()*1e6|0);
 return{kind,who,look,look2,name:who!=='any'?crewById(who)?.n||'':''}}
function pickRack(){ // up to four of your own designs: the newest, the trendy ones, and a random rest
 const all=S.floors.map((f,i)=>({i,g:FLOORS[i].g,d:f.design||S.designs[FLOORS[i].g]||newDraft(FLOORS[i].g)})),hot=x=>trendParts(x.d)>0;
 const a=[all[all.length-1],...mix(all.slice(0,-1)).sort((x,y)=>hot(y)-hot(x))].slice(0,4).sort((x,y)=>x.i-y.i);
 return a.map(x=>({...x,hot:S.drops>0&&hot(x),svg:garmentSVG(x.d,{lite:true})}))}

RR.openDrop=(o={})=>{
 if(D||!S.floors.length)return;
 o={boss:!!o.boss,first:!!o.first||(!o.boss&&S.drops===0)};
 UI.closeSheet();document.body.dataset.full='drop';
 const p=planLine(o),v=VN(),b=o.boss?city().boss:null,el=document.createElement('div');
 el.className=`drop v${v}${b?' boss':''}${o.first?' tut':''}`;
 const used=new Set(b?[b]:[]),rack=pickRack();
 D={o,el,v,boss:b,first:o.first,N:p.N,news:p.news,theme:p.theme,thiefs:p.thief,rack,guests:p.line.map(k=>castGuest(k,used)),
  now:0,q:[],run:false,phase:'intro',n:0,cust:null,hold:null,want:null,U:RR.dropUnit()*(p.theme?.id==='rich'?1.2:1),W:windows(),
  cash:0,shown:0,log:[],sold:0,perfects:0,walks:0,combo:0,best:0,crowd:0,fever:0,fevers:0,tug:0,tries:S.flags['bt'+S.city]||0,cards:[],top:null,idle:0,taunt:0,papers:0,cam:1,camTo:1,freeze:0,record:S.dropBest};
 el.innerHTML=`<div class="dCam" id="dCam"><div class="dBg">${venueSVG(v)}</div><div class="dRays"></div><div class="dCrowd"></div><div class="dHaze"></div><div class="dQueue"></div><div class="dGuests"></div></div>
  <div class="dDim"></div><div class="dStall">${stallSVG(v,S.brand,rack[0].d.color)}<div class="dPile">${Array.from({length:9},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</div></div>
  <div class="dSay"><span class="wish"></span><p></p><i class="pat"></i></div><div class="dKind"></div>
  <div class="dTag"><small></small><b></b></div>
  <div class="dDock"><div class="dHype"><i></i><span>FEVER</span></div><div class="dRack" data-n="${rack.length}">${rack.map((r,i)=>`<button data-i="${i}" aria-label="${esc(G[r.g].n)}">${r.hot?'<em>HOT</em>':''}${r.svg}<b>${esc(G[r.g].n)}</b></button>`).join('')}</div></div>
  <div class="dHud"><button class="dPause" aria-label="Pause">${'<i></i><i></i>'}</button><div class="dCash">${icon('cash')}<b>$0</b></div><div class="dLeft">${icon('crew')}<b>${p.N}</b></div></div>
  ${b?`<div class="dTug"><span class="me">${(()=>{try{return typeof heroHead==='function'?heroHead(S.hero):''}catch(e){return''}})()||icon('shirt')}</span><div class="rope"><i></i><u></u></div><span class="him" data-m="happy">${['happy','sweat','mad'].map(m=>personHead(b,{mood:m,cls:'m-'+m})).join('')}</span><p></p></div>`:''}
  <div class="dStreak"></div><div class="dPapers"></div><div class="dTip"></div><canvas class="dFx"></canvas><div class="dShout"></div><div class="dFlash"></div>
  <div class="dShut"><div class="slats"></div><div class="poster"></div></div>`;
 $('full').replaceChildren(el);FXP.open(q('.dFx'));
 el.addEventListener('pointerdown',down);addEventListener('pointerup',up);addEventListener('pointercancel',up);document.addEventListener('visibilitychange',hid);
 el.addEventListener('click',e=>{if(e.detail===0&&e.target.closest('.dRack button')&&D.phase!=='fever'){D.hold?release():grab(+e.target.closest('button').dataset.i,-1,true)}});   // screen readers and switches
 el.addEventListener('contextmenu',e=>e.preventDefault());
 for(let i=0;i<8;i++){const c=bust(D.guests[i%p.N].kind==='any'?randomLook(900+i*37+S.drops):randomLook(i*71+S.drops),'love',84);c.style.cssText=`left:${[8,84,24,70,-6,98,40,56][i]}%;--k:${(i*137)%7};--z:${.86+(i%3)*.12}`;q('.dCrowd').appendChild(c)}
 D.guests.slice(0,4).forEach(g=>{g.mini=bust(g.look,'happy',150)});
 SFX.beat.start(b?'boss':'drop');SFX.beat.level(1);
 const d=D;d.last=performance.now();
 // The versus screen plays over the closed shutter, then the shutter goes up. Every caller comes through here, so it plays exactly once.
 const go=()=>{if(D!==d)return;intro();d.last=performance.now();d.raf=requestAnimationFrame(loop)};
 if(b&&RR.bossIntro){d.vs=true;let p;try{p=RR.bossIntro()}catch(e){console.error('bossIntro',e)}Promise.resolve(p).catch(e=>console.error('bossIntro',e)).then(go)}else go()};

function intro(){const n=D.news||D.theme,p=q('.poster'),b=D.boss;
 if(D.vs){after(.12,opened);return}
 p.className='poster intro';
 p.innerHTML=b?`<div class="vs"><div>${personSVG(b,{mood:'mad'})}</div><h2>VS</h2><h1>${esc(crewById(b)?.n||'Boss')}</h1><p>Outsell ${b==='moreau'?'her':b==='kloud'?'them':'him'}! Win the rope.</p></div>`
  :`<h2>${esc(S.brand)}</h2><h1>LIVE DROP</h1>${n?`<div class="news">${n.f?`<span class="nf">${personHead(n.f,{mood:n.id==='bluff'?'sweat':'happy'})}${icon(n.ic)}</span>`:n.id==='thief'?`<span class="nf">${raccoon}</span>`:icon(n.ic)}<div>${D.news?'<em>NEW</em>':''}<b>${n.n}</b><span>${n.d}</span></div></div>`:`<p>${VENUES[D.v]}</p>`}`;
 SFX.play(b?'slam':'whoosh');
 after(b?1.9:n?1.75:.9,opened)}
function opened(){D.el.classList.add('open');SFX.play('whoosh');SFX.play('crowd');buzz(30);D.run=true;after(.25,next)}

/* ---------- clock ---------- */
const after=(s,fn)=>D.q.push({at:D.now+s,fn});
const buzz=p=>{if(!D?.fast)SFX.buzz(p)};
function loop(t){if(!D)return;const dt=Math.min(.05,(t-D.last)/1000||0);D.last=t;if(!D.pause&&!document.hidden)step(dt);if(D)D.raf=requestAnimationFrame(loop)}
function step(dt){
 FXP.frame(dt);
 if(D.freeze>0){D.freeze-=dt;return}                // hit-stop: a tiny pause makes a perfect sale feel heavy
 D.now+=dt;
 for(let i=0;i<D.q.length;i++)if(D.q[i].at<=D.now){const f=D.q.splice(i--,1)[0].fn;f();if(!D)return}
 if(D.phase==='hold')holding();
 else if(D.phase==='ready')waiting(dt);
 if(D.phase==='fever')feverFrame(dt);
 if(D.boss&&D.run&&!D.over)tugFrame(dt);
 if(D)draw(dt)}
function draw(dt){
 D.shown+=(D.cash-D.shown)*Math.min(1,dt*11);if(Math.abs(D.cash-D.shown)<D.cash*.002)D.shown=D.cash;
 const t=money(D.shown);if(t!==D.tCash){D.tCash=t;q('.dCash b').textContent=t}
 D.cam+=(D.camTo-D.cam)*Math.min(1,dt*(D.camTo>D.cam?5:14));if(!calmMode())$('dCam').style.transform=`scale(${D.cam.toFixed(4)})`;
 const h=D.phase==='fever'?D.fever/FEVER:Math.min(1,D.crowd);if(Math.abs(h-(D.hShown??-1))>.004){D.hShown=h;q('.dHype i').style.transform=`scaleX(${h.toFixed(3)})`}}

/* ---------- customers ---------- */
function next(){
 if(!D||D.over)return;
 if(D.n>=D.N)return finish();
 if(D.thiefs[0]===D.n){D.thiefs.shift();return thief()}
 const g=D.guests[D.n],k=KIND[g.kind],r=rnd(D.rack.length>1&&D.lastWish!=null?D.rack.filter(x=>x!==D.lastWish||chance(.25)):D.rack);D.lastWish=r;D.n++;
 const T=D.first?[2.3,2,1.8][D.n-1]:R(...k.T),greed=D.first?1:R(.88,1.14);
 D.cust={...g,k,wish:r,T,greed,t:0,mood:'',W:D.first?{g:.95,p:.55,late:1.7}:{g:D.W.g*(g.kind==='rush'?.82:1),p:D.W.p*(g.kind==='rush'?.85:1),late:D.W.late}};
 const el=document.createElement('div');el.className=`guest in k-${g.kind}${D.n%2?'':' left'}${g.look2?' duo':''}`;el.innerHTML=(g.look2?personSVG(g.look2):'')+personSVG(g.look);q('.dGuests').appendChild(el);D.gEl=el;mood('happy');
 say(talk(g.who,'want'),g.name,r.svg);D.phase='enter';
 const t=TWIST.find(x=>x.id===g.kind),kd=q('.dKind');kd.className='dKind'+(t?' on k-'+g.kind:'');kd.innerHTML=t?icon(t.ic)+esc(t.tag):'';
 q('.dLeft b').textContent=D.N-D.n+1;queue();SFX.play(g.kind==='gold'?'rare':g.kind==='rush'?'thief':'pop');
 // The next faces are drawn while nobody is looking.
 const soon=D.guests[D.n+3];if(soon&&!soon.mini)soon.mini=bust(soon.look,'happy',150);
 after(.16,()=>{D.phase='ready';D.wait=k.wait;if(D.first)hint(D.n===1?'hold':'');const w=D.want;if(w&&D.rack[w.i]===r)grab(w.i,w.pid);if(D.boss&&[3,6,10].includes(D.n))papers()})}
function queue(){const el=q('.dQueue');el.replaceChildren(...D.guests.slice(D.n,D.n+3).filter(g=>g.mini).map((g,i)=>{const d=document.createElement('div');d.className=`q${i} k-${g.kind}`;d.appendChild(g.mini);const t=TWIST.find(x=>x.id===g.kind);if(t)d.insertAdjacentHTML('beforeend',icon(t.ic));return d}))}
function mood(m){const c=D.cust;if(!c||c.mood===m)return;c.mood=m;D.gEl.dataset.mood=m;D.gEl.querySelectorAll('.person').forEach(e=>e.dataset.mood=m)}
function say(t,name,svg){const s=q('.dSay');if(svg){s.querySelector('.wish').innerHTML=svg;s.dataset.who=name||''}
 const w=G[D.cust?.wish?.g||'tee'].n;s.querySelector('p').innerHTML=(name?`<small>${esc(name)}</small>`:'')+esc(t.replace(/\{w\}/g,t===t.toUpperCase().replace('{W}','{w}')?w.toUpperCase():w.toLowerCase()));
 s.classList.toggle('talk',!svg);s.classList.remove('on');void s.offsetWidth;s.classList.add('on')}
function waiting(dt){const c=D.cust;c.t+=dt;
 if(D.first){if(c.t>1.1)hint('hold');return}
 const left=1-c.t/D.wait;if(D.idle<2)q('.pat').style.transform=`scaleX(${Math.max(0,left).toFixed(3)})`;
 if(c.t>1.5&&!c.glow){c.glow=1;q(`.dRack [data-i="${D.rack.indexOf(c.wish)}"]`)?.classList.add('want')}
 if(left<=0&&D.idle>=2){hint('hold');return}         // nobody is playing: stop the line instead of losing it
 if(left<=0){D.idle++;D.combo=0;streak();D.log.push(0);D.walks++;mood('meh');say(talk('any','bored'));SFX.play('whoosh');exit('bye',.3)}}

/* ---------- hold to raise, let go to sell ---------- */
function down(e){
 if(!D)return;const t=e.target;
 if(t.closest('.dShut')||t.closest('.dMenu'))return;
 if(t.closest('.dPause')){pause(true);return}
 e.preventDefault();SFX.unlock();
 if(D.phase==='fever'){feverTap(e.clientX,e.clientY);return}
 if(t.closest('.dThief'))return caught(e.clientX,e.clientY);
 const pa=t.closest('.paper');if(pa){pa.classList.add('rip');SFX.play('card');const p=pa;after(.25,()=>p.remove());if(!D.hold)return}
 if(D.hold?.toggle){if(D.now-D.hold.t0>.25)release();return}
 const b=t.closest('.dRack button');if(!b)return;const i=+b.dataset.i;
 if(D.phase==='ready')grab(i,e.pointerId);else if(D.phase==='enter'||D.phase==='out')D.want={i,pid:e.pointerId}}
function up(e){if(!D)return;if(D.want?.pid===e.pointerId)D.want=null;
 const h=D.hold;if(!h||h.pid!==e.pointerId||h.toggle)return;
 if(D.now-h.t0<.17||e.type==='pointercancel'||calmMode()&&D.now-h.t0<.4){h.toggle=true;if(D.first)hint('auto');return}   // a quick tap: the price climbs alone, tap again to sell
 release()}
function grab(i,pid,toggle){
 const c=D.cust,r=D.rack[i];if(D.phase!=='ready'||!r)return;D.want=null;D.idle=0;D.phase='hold';
 c.r=r;c.match=r===c.wish;c.limit=D.U*TOP*c.greed*(c.k.pay||1)*(c.k.qty||1)*(c.match?1:PAY.wrong)*(r.hot&&c.match?(D.theme?.id==='hot'?1.5:PAY.hot):1)*MULT();
 D.hold={i,pid,t0:D.now,toggle:!!toggle};const b=q(`.dRack [data-i="${i}"]`);q('.dRack .want')?.classList.remove('want');b.classList.add('held');
 D.el.classList.add('holding');q('.dKind').classList.remove('on');const tag=q('.dTag');tag.className='dTag on';tag.dataset.m='love';tag.firstChild.textContent=c.match?(c.k.qty?'FOR TWO':c.k.pay===4?'GOLD x4':''):'WRONG PIECE';
 mood(c.match?'love':'meh');if(!c.match)say(talk('any','wrong'));SFX.play('tap');SFX.rise.start();buzz(8);if(D.first)hint('')}
// Share of the limit after s seconds. The haggler drags it back down once.
const ratio=(c,s)=>{const x=Math.min(1,s/c.T);if(c.kind==='haggle'){const u=x<.38?.25+.5*x/.38:x<.54?.75-.4*(x-.38)/.16:.35+.65*Math.pow((x-.54)/.46,1.1);return u}return .25+.75*Math.pow(x,1.2)};
function holding(){
 const c=D.cust,s=D.now-D.hold.t0,left=c.T-s,x=s/c.T,r=ratio(c,s);D.price=c.limit*r;
 const push=c.kind==='haggle'&&x>.38&&x<.54,m=left<=c.W.p?'edge':left<=c.W.g?'sweat':r<.45?'love':r<.62?'happy':'meh';
 const fake=c.kind==='bluff'&&x>.26&&x<.5&&m!=='sweat'&&m!=='edge';
 mood(fake?'sweat':m==='edge'?'sweat':c.match?m:m==='sweat'?m:'meh');
 const tag=q('.dTag');if(tag.dataset.m!==(push?'push':m)){tag.dataset.m=push?'push':m;if(m==='edge'){buzz(24);SFX.play('heartbeat')}}
 tag.lastChild.textContent=money(D.price);tag.style.setProperty('--r',r.toFixed(3));
 D.camTo=1+.13*r;D.el.style.setProperty('--dim',(r*r*.75).toFixed(3));SFX.rise.set(Math.min(1,r));
 if(fake&&!c.fake){c.fake=1;say(talk(c.who,'sweat'))}
 if(push&&!c.push){c.push=1;say(rnd(['Lower! LOWER!','Nope. Down it goes!','I push it back. Hop!']));SFX.play('whoosh');buzz(20)}
 if((m==='sweat'||m==='edge')&&!c.warn){c.warn=1;D.el.classList.add('hot');say(talk(c.who,'sweat'));SFX.play('heartbeat');buzz(14);if(D.first)hint('go')}
 if(c.warn&&!D.fast&&chance(.35)){const p=headPos();FXP.add('drop',p.x+R(-46,46),p.y-20,R(-160,160),R(-220,-60),{g:900,s:R(.7,1.1),l:.6,r:0,vr:0})}
 if(s>=c.T+c.W.late)D.first?release():walk()}
function letGo(){SFX.rise.stop();q('.dRack .held')?.classList.remove('held');D.el.classList.remove('holding','hot');q('.dTag').classList.remove('on');D.hold=null;D.camTo=1;D.el.style.setProperty('--dim',0);if(D.first)hint('')}
const headPos=()=>({x:FXP.w*.5,y:FXP.h*.36});
function release(){
 const c=D.cust,s=D.now-D.hold.t0,left=c.T-s,r=ratio(c,s),got=Math.round(c.limit*r),k=left<=c.W.p?'perfect':left<=c.W.g?'great':r>=.5?'good':'safe';
 letGo();D.phase='out';D.cash+=got;D.log.push(Q[k]*(c.match?1:.7));D.sold+=c.k.qty||1;
 if(k==='perfect')D.perfects++;if(k==='perfect'||k==='great')D.combo++;else if(k==='safe')D.combo=Math.max(0,D.combo-1);D.best=Math.max(D.best,D.combo);
 D.crowd+=D.first?.34:CROWD[k]*(D.theme?.id==='hype'?2:1);
 const line=talk(c.who,k==='perfect'?'perfect':k==='safe'?'cheap':'deal');
 if(!D.top||got>D.top.got)D.top={got,look:c.look,name:c.name,line,k};
 if(c.kind==='crew'&&k==='perfect'){D.cards.push(c.who);after(.35,()=>shout('CARD WON!','v'))}
 mood(k==='perfect'?'love':'happy');say(line);D.gEl.classList.add(k==='perfect'?'wow':'yes');
 shout({perfect:c.kind==='gold'?'GOLDEN!':'PERFECT!',great:'GREAT!',good:'SOLD',safe:'CHEAP'}[k],{perfect:'p',great:'g',good:'',safe:'s'}[k],'+'+money(got));
 const p=headPos();{const y=FXP.h*.6,n={perfect:28,great:14,good:8,safe:3}[k]*(c.kind==='gold'?1.6:1)|0,v=k==='perfect'?980:680;FXP.burst('bill',FXP.w*.22,y,n>>1,v);FXP.burst('bill',FXP.w*.78,y,n>>1,v)}
 if(k==='perfect'){D.freeze=D.fast?0:.075;flash(c.kind==='gold'?'#ffe35c':'#fff');shake(c.kind==='gold'?2:1);FXP.burst('star',p.x-80,p.y+20,7,640);FXP.burst('star',p.x+80,p.y+20,7,640);cheer(1);SFX.play('perfect');buzz([18,24,40])}else{SFX.play('deal');buzz(14);if(k==='great')cheer(0)}
 SFX.play('cash',clamp(got/(D.U*3),.15,1));pile();streak();if(D.boss)pull(TUG[k]);
 if(D.over)return;
 if(D.crowd>=1&&(D.first?D.n===D.N:D.fevers<2)){after(.42,()=>{leave('go');startFever()});return}
 exit('go',k==='perfect'?.32:.2)}
function walk(){letGo();D.phase='out';D.walks++;D.combo=0;D.log.push(0);D.crowd=Math.max(0,D.crowd-.2);mood('mad');say(talk(D.cust.who,'mad'));shout('TOO GREEDY!','bad');
 SFX.play('angry');SFX.play('slam');shake(1);flash('#f9534888');buzz([50,40,60]);streak();const p=headPos();if(!D.funny)D.funny={look:D.cust.look,name:D.cust.name,line:q('.dSay p').lastChild.textContent};
 FXP.burst('bit',p.x,p.y,6,300);if(D.boss)pull(TUG.walk);if(!D.over)exit('storm',.42)}
// The old customer leaves while the next one is already walking in, so there is no dead time.
function leave(cls){const g=D.gEl;if(!g)return;g.classList.remove('in');g.classList.add(cls);D.gEl=null;q('.dSay').classList.remove('on');q('.dKind').classList.remove('on');after(.5,()=>g.remove())}
function exit(cls,wait){D.phase='out';after(wait,()=>{leave(cls);next()})}

/* ---------- fever ---------- */
function startFever(){D.phase='fever';D.fever=FEVER;D.fevers++;D.tapAt=0;D.taps=0;D.crowd=0;D.camTo=1.05;D.el.classList.add('fever');q('.dHype span').textContent='TAP! TAP! TAP!';
 const g=q('.dGuests');const m=document.createElement('div');m.className='mob';D.mob=m;const pool=[...D.guests].filter(x=>x.mini);[0,1,2,3,4].forEach(i=>{const x=pool[(i+D.n)%Math.max(5,pool.length)],c=bust(x?x.look:randomLook(4000+i*91),'love',150);c.style.setProperty('--i',i);m.appendChild(c)});g.appendChild(m);
 shout('FEVER!','f');hint('tap');flash('#ffe35c');shake(2);SFX.play('fever');SFX.play('crowd');SFX.beat.fever(true);SFX.beat.level(3);buzz([40,30,40,30,80])}
function feverTap(x,y){if(D.now-D.tapAt<.075)return;D.tapAt=D.now;D.taps++;if(D.taps===3)hint('');
 const v=D.U*PAY.fever*MULT()*(D.taps%10===0?3:1);D.cash+=v;D.sold+=D.taps%5===0?1:0;if(D.boss)pull(TUG.tap);
 const r=D.el.getBoundingClientRect();FXP.burst('bill',x-r.left,y-r.top-20,3,900);FXP.burst('coin',x-r.left,y-r.top-20,2,760);
 if(D.taps%10===0){shout('+'+money(v),'g');FXP.burst('coin',x-r.left,y-r.top,14,900);SFX.play('cash',.6)}
 const b=q('.dDock');if(!D.fast&&!calmMode())b.animate([{transform:'scale(.985)'},{transform:'none'}],90);SFX.play('coin');buzz(7);pile()}
function feverFrame(dt){D.fever-=dt;if(!calmMode()&&chance(.5))FXP.add(chance(.75)?'bill':'coin',R(0,FXP.w),-20,R(-40,40),R(80,240),{g:420,l:2.4,flip:true,s:R(.8,1.3)});
 if(D.fever<=0){D.phase='out';D.el.classList.remove('fever');q('.dHype span').textContent='FEVER';hint('');const m=D.mob;m?.classList.add('bye2');after(.35,()=>m?.remove());SFX.beat.fever(false);SFX.beat.level(2);D.camTo=1;after(.3,next)}}

/* ---------- the sock thief ---------- */
function thief(){D.phase='thief';const b=document.createElement('button');b.className='dThief'+(chance(.5)?' r':'');b.setAttribute('aria-label','Catch the sock thief');b.innerHTML=raccoon;q('.dPapers').appendChild(b);D.th=b;shout('TAP HIM!','bad hi');SFX.play('thief');buzz(30);
 after(1.9,()=>{if(D.th!==b)return;D.th=null;b.remove();const lost=Math.min(D.cash,D.U*.5);D.cash-=lost;shout('GOT AWAY','bad',lost?'-'+money(lost):'');SFX.play('lose');next()})}
function caught(x,y){const b=D.th;if(!b)return;D.th=null;b.classList.add('got');const v=D.U*1.5;D.cash+=v;D.crowd+=.2;const r=D.el.getBoundingClientRect();FXP.burst('coin',x-r.left,y-r.top,18,760);FXP.burst('bill',x-r.left,y-r.top,8,700);shout('CAUGHT!','g','+'+money(v));SFX.play('slam');SFX.play('cash',.7);shake(1);cheer(1);buzz([20,20,50]);pile();after(.4,()=>b.remove());after(.45,next)}

/* ---------- the rival ---------- */
// The rope drifts to the rival all the time and every sale pulls it back. Losing makes the next try a little easier, and a third try clearly easier, so nobody gets stuck.
function tugFrame(dt){if(D.phase==='intro')return;const ease=Math.pow(.9,D.tries*(D.tries+1)/2);
 D.tug-=TUG.pull*ease*dt*(1+.45*Math.sin(D.now*.9));tugDraw();
 if(D.now>D.taunt+6.5&&D.phase!=='hold'){D.taunt=D.now;const p=q('.dTug p');p.textContent=rnd(BOSS[D.boss].t);p.classList.add('on');SFX.play('phone');after(2,()=>p.classList.remove('on'))}
 if(D.tug<=-1)finish()}
function tugDraw(){const v=clamp(D.tug,-1,1),t=q('.dTug');t.style.setProperty('--p',(50+v*46).toFixed(1)+'%');const m=v>.35?'mad':v>.08?'sweat':'happy',h=t.querySelector('.him');if(h.dataset.m!==m)h.dataset.m=m;t.classList.toggle('bad',v<-.45)}
function pull(x){D.tug+=x*(x>0?1+Math.min(.3,skill('drop')*.15):1);tugDraw();const u=q('.dTug .rope');if(!D.fast&&!calmMode())u.animate([{transform:`translateX(${x>0?-7:7}px)`},{transform:'none'}],{duration:200,easing:'cubic-bezier(.2,2,.5,1)'});if(D.tug>=1&&D.n>=6)finish()}
// He throws paper over your price tag. The face still tells the truth. Tap a sheet to rip it off.
function papers(){const b=BOSS[D.boss],w=q('.dPapers');SFX.play('thief');q('.dTug p').textContent='Special delivery!';q('.dTug p').classList.add('on');after(1.4,()=>q('.dTug p')?.classList.remove('on'));
 [[50,0,-6],[25,44,9],[76,34,-11]].forEach(([x,y,r],i)=>{const p=document.createElement('button');p.className='paper';p.style.cssText=`left:${x}%;bottom:calc(var(--dock) + var(--st)*.14 + ${y}px);--r:${r}deg;--d:${i*70}ms;background:${b.c}`;p.innerHTML=`<b>${b.paper}</b>`;w.appendChild(p);after(4.2,()=>{p.classList.add('rip');after(.25,()=>p.remove())})})}

/* ---------- juice ---------- */
function shout(t,c='',sub=''){const s=q('.dShout');s.innerHTML=`<div class="${c}"><b>${t}</b>${sub?`<span>${sub}</span>`:''}</div>`;const e=s.firstChild;after(.8,()=>e.remove())}
function shake(n){if(D.fast||calmMode())return;const a=5*n+3;D.el.animate([0,1,2,3,4,5].map(i=>({transform:i===5?'none':`translate(${R(-a,a)*(1-i/6)}px,${R(-a,a)*(1-i/6)}px) rotate(${R(-.5,.5)*n}deg)`})),{duration:230+n*60})}
function flash(c){if(D.fast||calmMode())return;const f=q('.dFlash');f.style.background=c;f.animate([{opacity:.75},{opacity:0}],{duration:240,easing:'ease-out'})}
function cheer(big){const c=q('.dCrowd');c.classList.remove('cheer');void c.offsetWidth;c.classList.add('cheer');if(big){if(!calmMode())for(let i=0;i<5;i++)FXP.add('flash',R(.05,.95)*FXP.w,FXP.h*R(.26,.5),0,0,{g:0,vr:0,r:0,l:.22,s:R(.8,1.7),d:i*.07});if(D.combo>=3)SFX.play('crowd')}}
function streak(){const s=q('.dStreak'),n=D.combo;D.el.dataset.heat=n>=7?3:n>=4?2:n>=2?1:0;s.className='dStreak'+(n>=2?' on':'');if(n>=2){s.innerHTML=`<b>x${n}</b><small>+${Math.round((MULT()-1)*100)}%</small>`;void s.offsetWidth;s.classList.add('hit')}
 const l=n>=6?3:n>=3?2:1;if(l!==D.lv&&D.phase!=='fever'){D.lv=l;SFX.beat.level(l)}}
function pile(){const n=Math.min(9,Math.round(D.cash/D.U/2.2));if(n!==D.pile){D.pile=n;q('.dPile').dataset.n=n;D.el.querySelectorAll('.dPile i').forEach((e,i)=>e.classList.toggle('on',i<n))}}
function hint(k){if(D.hintK===k)return;D.hintK=k;const t=q('.dTip');t.className='dTip '+(k||'');const c=calmMode();
 t.innerHTML=k?`<b>${{hold:c?'TAP':'HOLD',go:D.hold?.toggle||c?'TAP TO SELL!':'LET GO!',auto:'TAP TO SELL',tap:'TAP FAST!'}[k]}</b>${icon('tap')}`:'';
 if(k==='hold'&&D.cust){const b=q(`.dRack [data-i="${D.rack.indexOf(D.cust.wish)}"]`);if(b){const r=b.getBoundingClientRect(),e=D.el.getBoundingClientRect();t.style.setProperty('--x',r.left-e.left+r.width/2+'px');b.classList.add('want')}}else t.style.removeProperty('--x')}

/* ---------- pause ---------- */
function hid(){if(document.hidden&&D&&!D.over)pause(true)}
function pause(on){if(!D||D.over||D.phase==='intro'&&on)return;D.el.querySelector('.dMenu')?.remove();D.pause=on;
 if(!on){D.last=performance.now();return}
 if(D.hold){letGo();D.phase='ready';D.cust.t=0;D.cust.warn=D.cust.push=D.cust.fake=0}SFX.rise.stop();
 const m=document.createElement('div');m.className='dMenu';m.innerHTML=`<div class="card"><h2>Paused</h2><button class="btn big wide" data-act="dropGo">Keep selling</button><button class="btn grey wide" data-act="dropQuit">${D.sold?'Close early':'Leave'}</button></div>`;D.el.appendChild(m)}
RR.act.dropGo=()=>pause(false);
RR.act.dropQuit=()=>{if(!D)return;const none=!D.sold;pause(false);if(none){D.over=true;return close()}finish(true)};

/* ---------- the end ---------- */
function finish(early){
 if(D.over)return;D.over=true;D.early=early;D.phase='end';if(D.hold)letGo();q('.dStreak').classList.remove('on');q('.dTug p')?.classList.remove('on');D.q=[];D.el.classList.remove('fever');D.el.querySelectorAll('.dThief,.paper').forEach(e=>e.remove());hint('');q('.dSay').classList.remove('on');q('.dKind').classList.remove('on');SFX.beat.fever(false);
 const N=D.boss?Math.max(7,D.log.length):D.N,score=D.log.reduce((a,b)=>a+b,0)/N;D.win=!!D.boss&&!early&&D.tug>0;D.grade=GRADE(score);
 if(D.first&&'BC'.includes(D.grade)||D.win&&'BC'.includes(D.grade))D.grade='A';
 if(D.boss&&!D.win&&!early)D.cash=Math.max(D.cash,D.U*2);              // showing up against a rival always pays something
 D.cash=Math.round(D.cash);D.score=score;
 const r={cash:D.cash,sold:D.sold,perfects:D.perfects,boss:!!D.boss,win:D.win,grade:D.grade};
 // Bank everything now. Whatever happens on the next screens, nothing can be lost.
 if(D.news)seen()[D.news.id]=1;if(D.theme)S.flags.dropTheme=D.theme.id;if(D.boss){if(D.win)delete S.flags['bt'+S.city];else S.flags['bt'+S.city]=(S.flags['bt'+S.city]||0)+1}
 D.deck=RR.dropCards(D.grade);S.flags.dropDeck=D.deck;D.fans0=S.fans;RR.dropDone(r);D.fansGot=S.fans-D.fans0;
 D.cards=D.cards.map(id=>({id,isNew:RR.addCrew(id)}));RR.save(true);D.result=r;
 SFX.play('crowd');cheer(1);
 if(D.boss)return D.win?knockout():lost();
 const out=!D.walks&&!early;shout(early?'CLOSED':out?'SOLD OUT!':'THE END!',early?'':'f');if(!early){FXP.burst('bit',FXP.w/2,FXP.h*.5,50,900);FXP.burst('bill',FXP.w/2,FXP.h*.55,24,900);flash('#fff');shake(2);SFX.play('soldout');buzz([60,40,100])}
 after(early?.5:1.05,results)}
function knockout(){leave('go');const b=document.createElement('div');b.className='dKo';b.innerHTML=personSVG(D.boss,{mood:'mad'});q('.dPapers').appendChild(b);SFX.play('slam');flash('#fff');shake(3);buzz([80,40,120]);
 after(.45,()=>{b.classList.add('fly');shout('K.O.!','ko');flash('#ffe35c');shake(3);SFX.play('win');FXP.burst('bit',FXP.w/2,FXP.h*.5,70,1000);FXP.burst('bill',FXP.w/2,FXP.h*.5,40,950);FXP.burst('star',FXP.w/2,FXP.h*.4,20,760)});
 after(1.25,()=>{SFX.play('rare');FXP.add('flash',FXP.w*.8,FXP.h*.16,0,0,{g:0,vr:2,l:.5,s:3})});after(2,results)}
function lost(){shout('SO CLOSE!','bad');SFX.play('lose');after(1.3,results)}

function results(){
 const g=D.grade,b=D.boss,m=D.top||D.funny,nx=TWIST.find(t=>!seen()[t.id]),rec=!D.first&&D.cash>D.record&&D.record>0;
 D.el.classList.remove('open');D.el.classList.add('done');SFX.play('slam');buzz(40);
 const head=b?(D.win?`You beat ${esc(crewById(b).n)}!`:'So close!'):D.early?'Closed early':g==='S'?'Legendary!':!D.walks&&D.sold?'Sold out!':{A:'Great drop!',B:'Nice drop!',C:'Drop done!'}[g],who=b?{look:b,line:D.win?BOSS[b].lose:BOSS[b].win,name:crewById(b).n,k:D.win?'mad':'love'}:m;
 const chips=[[D.perfects,'perfect'],['x'+D.best,'best streak'],[D.walks,'walked out']];
 q('.poster').className='poster res'+(b?' b'+(D.win?'Win':'Lose'):'');
 q('.poster').innerHTML=`<h1>${head}</h1><div class="grade g${g}"><b>${g}</b></div>
  <div class="sum"><small>${rec?'NEW RECORD':'You made'}</small><b id="dSum">$0</b><span>${icon('fan')}+${short(D.fansGot)} fans</span></div>
  <div class="chips">${chips.map(c=>`<div><b>${c[0]}</b><small>${c[1]}</small></div>`).join('')}</div>
  ${who?`<div class="mom"><div>${personSVG(who.look,{mood:who.k==='mad'?'mad':'love'})}</div><p><small>${b?esc(who.name):who.got?'Best customer'+(who.name?': '+esc(who.name):''):'Funniest exit'}</small>${who.line[0]==='*'?esc(who.line):`"${esc(who.line)}"`}${who.got?`<b>paid ${money(who.got)}</b>`:''}</p></div>`:''}
  ${b&&D.win?`<p class="note">${icon('crew')}${esc(crewById(b).n)} joins your crew!</p>`:b?'<p class="note">He is getting tired. Next time is easier.</p>'.replace('He is',b==='moreau'?'She is':b==='kloud'?'They are':'He is'):D.cards.length?`<p class="note">${icon('pack')}Card won: ${esc(crewById(D.cards[0].id).n)}</p>`:nx&&!D.first?`<p class="note soft">${icon(nx.ic)}Coming soon: ${nx.n}</p>`:''}
  <div class="go">${RR.video&&!D.first&&D.cash>0&&(RR.videoLeft?.()??1)>0?`<button class="btn violet" data-act="dropX2">${icon(RR.videoIcon?.()||'ad')}Double it</button>`:''}<button class="btn big" data-act="dropCards">Pick a card</button></div>`;
 count(0,D.cash,1.1);after(.55,()=>{q('.grade')?.classList.add('on');SFX.play('stamp');shake(1);buzz(40);if(g==='S'||D.win){SFX.play('legendary');UI.confetti(50)}else if(g==='A')SFX.play('win')})}
function count(a,z,s){const e=q('#dSum'),t0=D.now;const f=()=>{if(!D||!e.isConnected)return;const x=Math.min(1,(D.now-t0)/s),v=a+(z-a)*(1-Math.pow(1-x,3));e.textContent=money(v);if(x<1){if(!D.fast)SFX.play('print');after(.045,f)}else{e.classList.add('pulse1');SFX.play('cash',.8)}};after(.15,f)}
RR.act.dropX2=async(v,b)=>{const d=D;if(!d||d.x2||d.leaving)return;d.x2=1;b.disabled=true;let ok=false;try{ok=await RR.video('drop')}catch(e){}
 if(!ok){d.x2=0;b.disabled=false;return}
 d.x2=2;RR.earn(d.cash,'drop');RR.save(true);if(D!==d)return;b.remove();q('.sum small').textContent='Doubled!';count(D.cash,D.cash*2,.8);FXP.burst('bill',FXP.w/2,FXP.h*.4,40,900);SFX.play('win')};
RR.act.dropCards=async(v,b)=>{if(!D||D.leaving||D.x2===1)return;D.leaving=1;b.disabled=true;await deal(D.deck);close()};
// Works whether or not the card screen hands the card over by itself.
async function deal(deck){let took=false;const take=RR.takeCard;RR.takeCard=c=>{took=true;delete S.flags.dropDeck;return take(c)};let c=null;
 try{if(RR.pickCards)c=await RR.pickCards(deck)}catch(e){console.error(e)}
 RR.takeCard=take;if(!took){c=c||deck[0];delete S.flags.dropDeck;RR.takeCard(c);if(!RR.pickCards)UI.toast(c.k==='crew'?crewById(c.id).n+' card':c.k==='gems'?c.n+' gems':c.k==='cash'?'Bonus cash':'Double money for '+c.min+' min','pack')}RR.save(true)}
function close(){if(!D)return;const d=D,el=d.el,done=!!d.result,first=d.first;cancelAnimationFrame(d.raf);SFX.rise.stop();SFX.beat.fever(false);SFX.beat.level(0);SFX.beat.start('home');
 removeEventListener('pointerup',up);removeEventListener('pointercancel',up);document.removeEventListener('visibilitychange',hid);
 if(done&&!d.win){S.boost.rush=now()+20000;RR.emit('boost',{})}   // the after-drop rush starts when the player can see it
 D=null;el.classList.add('bye3');delete document.body.dataset.full;SFX.play('whoosh');setTimeout(()=>{el.remove();if(done&&!first)RR.interstitial?.('drop')},calmMode()?0:380);setTimeout(FLOW.next,600)}
// Closed the app before picking a card? The same three cards wait for you.
const late=setInterval(()=>{if(typeof S==='undefined'||!S.started||D)return;clearInterval(late);const k=S.flags.dropDeck;if(k)FLOW.add(()=>{if(S.flags.dropDeck)deal(k)})},1500);
RR.dropLab={get d(){return D},step,release,grab,tap:()=>feverTap(200,600),caught:()=>caught(200,300)};   // for tests
})();
