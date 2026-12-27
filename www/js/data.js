// GAME DATA. Pure data and pure formulas, no DOM. Everything a designer would tune lives here.

// One floor per garment, bottom to top. unlock = price of the floor, up = first upgrade price,
// inc = dollars per second at level 1, cyc = seconds to sew one piece, hire = price of the first helper.
// Rule of thumb for a new floor: price x10 to x20 of the one before, up = 35% and hire = 50% of the price, inc = last inc * (price ratio ^ 0.45) * 1.4.
// Check any change with: node tools/sim.cjs
const FLOORS=[
 {g:'tee',   n:'Tee Room',      unlock:0, up:6, inc:1.2, cyc:2.0, hire:70},
 {g:'beanie',n:'Beanie Nook',   unlock:180, up:70, inc:4, cyc:2.4, hire:90},
 {g:'cap',   n:'Cap Club',      unlock:3600, up:1300, inc:22, cyc:2.8, hire:1800},
 {g:'crew',  n:'Crewneck Den',  unlock:7.2e4, up:2.5e4, inc:95, cyc:3.2, hire:3.6e4},
 {g:'hoodie',n:'Hoodie Haus',   unlock:1.5e6, up:5.2e5, inc:370, cyc:3.6, hire:7.5e5},
 {g:'sweats',n:'Sweats Lab',    unlock:3e7, up:1e7, inc:1800, cyc:4.0, hire:2e7},
 {g:'shorts',n:'Shorts Shore',  unlock:3.6e8, up:1.3e8, inc:1.3e4, cyc:4.2, hire:1.8e8},
 {g:'zip',   n:'Zip Zone',      unlock:4.5e9, up:1.6e9, inc:7e4, cyc:4.6, hire:2.2e9},
 {g:'jeans', n:'Denim Deck',    unlock:5e10, up:1.8e10, inc:3.2e5, cyc:5.0, hire:2.5e10},
 {g:'cargo', n:'Cargo Bay',     unlock:5.5e11, up:1.9e11, inc:1.4e6, cyc:5.2, hire:2.8e11},
 {g:'denimj',n:'Jacket Jungle', unlock:6e12, up:2.1e12, inc:5.5e6, cyc:5.6, hire:3e12},
 {g:'bomber',n:'Bomber Hangar', unlock:6.5e13, up:2.3e13, inc:2.2e7, cyc:6.0, hire:3.2e13},
 {g:'vest',  n:'Vest Vault',    unlock:7e14, up:2.5e14, inc:9e7, cyc:6.4, hire:3.5e14},
 {g:'puffer',n:'Puffer Peak',   unlock:7.5e15, up:2.6e15, inc:3.7e8, cyc:7.0, hire:3.8e15}
];
const UPG=1.23;                                   // each level costs 23% more than the one before...
const UPGAT=40;
const UPGB=1.12;                                  // ...and after level 40 only 12% more, so old floors always have a small upgrade ready
// Milestones: reaching the level doubles that floor and visibly changes the room.
const LINC=.1;                                    // each level adds 10% of the floor's base income
const STEPS=[5,10,20,30,40,60,80,100,120,140,160,180,200,225,250,275,300,350,400,450,500];
const STEPX=STEPS.map(()=>2);
const TOWERB=.02;                                 // each milestone also adds 2% to the WHOLE tower (added up, never multiplied together)
const FANB=.05;                                   // each fan level adds 5% to the whole tower
const FAMEX=2.5;                                  // moving to a new city multiplies everything by this, forever
const OFFRATE=.06;                                // share of normal income the crew makes while you are away
const DROPSEC=3.2;                                // one live-drop unit = this many seconds of income; an average drop pays 14 units at first, 25 with practice
const CREWB=.25;                                  // each crew level adds 25% to what that crew member does as a boss
const stationsAt=lv=>lv>=40?4:lv>=20?3:lv>=5?2:1;  // sewing stations drawn on the floor
const tierAt=lv=>lv>=40?4:lv>=20?3:lv>=10?2:lv>=5?1:0; // room look: 0 bare, 1 clean, 2 cozy, 3 fancy, 4 gold

// The shop on the ground floor. cap = dollars per second the tills can take.
const SHOP={cap:14,capx:1.055,up:40,upx:1.17,step:10,stepx:1.5};

// Cities. need = floors to build before the rival accepts the battle.
const CITIES=[
 {id:'brick', n:'Brick Street', need:6,  boss:'grub',  rival:'GRUB PROPERTIES',sky:'dusk'},
 {id:'neon',  n:'Neon Bay',     need:8,  boss:'dex',   rival:'VANTA',          sky:'night'},
 {id:'palm',  n:'Palm Heights', need:10, boss:'kloud', rival:'KLOUD',          sky:'beach'},
 {id:'royal', n:'Rue Royale',   need:12, boss:'moreau',rival:'MOREAU',         sky:'royal'},
 {id:'mega',  n:'Mega City',    need:14, boss:'mega',  rival:'MEGAMART',       sky:'future'}
];

const RAR={
 c:{n:'Common',   col:'#7fb7d6',mult:1.5, w:70},
 r:{n:'Rare',     col:'#57c785',mult:2,   w:22},
 e:{n:'Epic',     col:'#b277f0',mult:2.5, w:7},
 l:{n:'Legendary',col:'#ffb52e',mult:3.5, w:1},
 s:{n:'Secret',   col:'#ff6fd8',mult:12,  w:.1}   // stronger than a fully leveled legendary, about 1 card in 1,000. Never on the hiring board, unseen in the game until you have them
};
const CATNIGHTS=5, CATEVERY=4;                    // catch the shadow cat on 5 nights and Aida moves in. She is only out on about 1 night in 4, about 3 weeks in all
// Copies needed to reach the next crew level.
const CREWUP=[0,2,4,8,14,22,34,50,70,100];
// sk = passive skill that works as soon as you own them: [kind, amount per level]
// kinds: hype drop tap off shop trend all fans luck
const CREW=[
 {id:'tina',  n:'Tape Measure Tina',r:'c',sk:['tap',.15],  d:'Measures everything. Even your excuses.'},
 {id:'nana',  n:'Nana Odette',      r:'c',sk:['all',.03],  d:'Neighbor. Knits. Bites.'},
 {id:'toby',  n:'Toby',             r:'c',sk:['tap',.15],  d:'Future skate legend. Current floor sweeper.'},
 {id:'rex',   n:'Rex',              r:'c',sk:['shop',.05], d:'Always "broke". Nice watch though.'},
 {id:'prof',  n:'Professor Plume',  r:'c',sk:['trend',.06],d:'A genius. Lost his glasses. Twice today.'},
 {id:'chef',  n:'Chef Tomo',        r:'c',sk:['off',.06],  d:'Sews noodles. Cooks hoodies. Close enough.'},
 {id:'coach', n:'Coach Bruna',      r:'c',sk:['hype',.05], d:'Only knows how to shout.'},
 {id:'chonk', n:'Chonk',            r:'c',sk:['off',.06],  d:'A cat. Supervises by sleeping.'},
 {id:'gerald',n:'Gerald',           r:'r',sk:['fans',.08], d:'A pigeon in a suit. Nobody asks.'},
 {id:'mika',  n:'Mika',             r:'r',sk:['fans',.08], d:'Famous on Fitly. Filming right now.'},
 {id:'dj',    n:'DJ Lowbat',        r:'r',sk:['hype',.07], d:'Plays nights. Naps days. 3% battery.'},
 {id:'goth',  n:'Raven',            r:'r',sk:['trend',.08],d:'Poet. Allergic to beige.'},
 {id:'biker', n:'Big Lou',          r:'r',sk:['shop',.07], d:'Loud bike. Soft heart. Softer sweaters.'},
 {id:'twin',  n:'Bo and Jo',        r:'r',sk:['tap',.25],  d:'One twin, two opinions.'},
 {id:'ninja', n:'Loud Ninja',       r:'r',sk:['drop',.08], d:'Silent but deadly. Minus the silent.'},
 {id:'turbo', n:'Grandpa Turbo',    r:'r',sk:['tap',.25],  d:'His scooter does 90. So does he.'},
 {id:'mime',  n:'Pascal the Mime',  r:'r',sk:['drop',.08], d:'...'},
 {id:'grub',  n:'Mr. Grub',         r:'r',sk:['shop',.08], d:'Ex-landlord. Now he pays YOU.',boss:1},
 {id:'critic',n:'Ms. Vale',         r:'e',sk:['trend',.12],d:'Feared critic. Secret slippers.'},
 {id:'aida',  n:'Aida',             r:'s',sk:['luck',.3],  d:'Folded ears. Still hears every snack.'},
 {id:'zed',   n:'Zed',              r:'e',sk:['luck',.1],  d:'Collector of few words.'},
 {id:'wifi',  n:'The Wi-Fi Wizard', r:'e',sk:['off',.12],  d:'Turned it off and on again. In 1342.'},
 {id:'sock',  n:'Sir Oddsock',      r:'e',sk:['all',.06],  d:'Knight of every sock you ever lost.'},
 {id:'baron', n:'Baron von Button', r:'e',sk:['shop',.12], d:'Owns 9,000 buttons. No two match.'},
 {id:'dex',   n:'Dex',              r:'e',sk:['drop',.12], d:'Ex-best-friend. Says sorry with overtime.',boss:1},
 {id:'kloud', n:'KLOUD',            r:'e',sk:['hype',.12], d:'Hype duo. Zero chill.',boss:1},
 {id:'star',  n:'The Mask',         r:'l',sk:['fans',.25], d:'Secret pop star. Do NOT say it out loud.'},
 {id:'yeti',  n:'Kevin the Yeti',   r:'l',sk:['all',.12],  d:'Has fur. Still wants a hoodie.'},
 {id:'baby',  n:'Baby CEO',         r:'l',sk:['all',.12],  d:'Naps at 2. Fires people at 3.'},
 {id:'human', n:'Definitely Human', r:'l',sk:['luck',.2],  d:'Hello fellow Earth buyers. I have knees.'},
 {id:'moreau',n:'Madame Moreau',    r:'l',sk:['trend',.25],d:'Old luxury. Older grudges.',boss:1},
 {id:'mega',  n:'Mr. Mega',         r:'l',sk:['drop',.25], d:'Copied his own résumé.',boss:1},
 // The parody crew. 'labdex' (Lab Dex) and 'dex' (the rival) are two different people.
 {id:'milo',  n:'Milo',             r:'c',sk:['tap',.15],  d:'Holds the thread. Also the panic.'},
 {id:'jason', n:'Jason Lorito',     r:'c',sk:['off',.06],  d:'Fixes boats, vans and zippers.'},
 {id:'monty', n:'Monty Fontana',    r:'r',sk:['shop',.08], d:'Say hello to his little hanger.'},
 {id:'tyke',  n:'Tyke Bison',       r:'r',sk:['tap',.25],  d:'Retired champ. Punches buttonholes.'},
 {id:'labdex',n:'Lab Dex',          r:'r',sk:['trend',.08],d:'Blue gloves. Never misses a stain.'},
 {id:'trevor',n:'Trevor',           r:'r',sk:['drop',.08], d:'Those jeans were not sold ripped.'},
 {id:'walter',n:'Walter Black',     r:'e',sk:['all',.06],  d:'Taught chemistry. Now he dyes shirts.'},
 {id:'weeknight',n:'The Weeknight', r:'e',sk:['hype',.12], d:'Only sings Monday to Thursday.'},
 {id:'profzip',n:'Prof. Zip',       r:'e',sk:['luck',.1],  d:'Invented a zipper to next Tuesday.'},
 {id:'blake', n:'Blake',            r:'l',sk:['fans',.25], d:'Cries at every perfect seam.'}
];
const crewById=id=>CREW.find(c=>c.id===id);

// Trends: a color family plus a graphic. Matching each part multiplies that floor.
const TREND_COL=[['Red','#c8262c'],['Orange','#e2631f'],['Yellow','#f2c230'],['Green','#3ca35a'],['Blue','#2747a8'],['Pink','#e8a7b8'],['Black','#1d1d1f'],['White','#f3f1ec'],['Purple','#6d4bb0']];
const TREND_IC=['bolt','skull','flame','heart','star','crown','smile'];
// Which trend a picture counts for. The realistic ones (r_...) count like their cartoon cousins.
const LIKE={hotskull:'skull',fireskull:'skull',chromestar:'star',nautical:'star',shooting:'star',gothstar:'star',starcluster:'star',orbitstar:'star',dripstar:'star',barbstar:'star',firestar:'star',wingstar:'star',crackstar:'star',rainbolt:'bolt',wingbolt:'bolt',firebolt:'bolt',boltskull:'skull',forked:'bolt',boltring:'bolt',starbolt:'bolt',shatter:'bolt',brokenheart:'heart',wingheart:'heart'},looksLike=k=>{const b=String(k||'').replace(/^r_/,'');return LIKE[b]||b};
const TREND_MIN=60, TREND_X=1.5;                  // minutes a trend lasts; bonus for each matching part

// Real-money products. cash packs give minutes of current income so they never go stale.
const GEMPACKS=[
 {id:'gems180', gems:180, usd:1.99},{id:'gems500', gems:500, usd:4.99,tag:'Popular'},{id:'gems1200',gems:1200,usd:9.99,tag:'Best value'}
];
const OFFERS=[
 {id:'noads',  n:'No Ads',      usd:4.99,d:'No pop-up ads ever. Free gifts stay, without the video.'},
 {id:'starter',n:'Starter Pack',usd:2.99,d:'Coach Bruna, 200 gems and an exclusive outfit.',once:1},
 {id:'double', n:'Double Money',usd:6.99,d:'Everything you sell pays x2. Forever.',once:1}
];
const PID=id=>'com.ragstoracks.game.'+id;         // store product identifier
// Crew packs are random, so they are only ever EARNED by playing. They are never sold, not for gems and not for money.
// Gems buy things you can see: a named crew member from the daily board, outfits, longer nights.
const RECRUIT={c:40,r:110,e:320,l:850};
const NIGHTCOST=250;                               // gems: crew works 12 h while you are away instead of 3 h
const DAILY=[{gems:10},{cash:10},{pack:1},{gems:20},{cash:20},{gems:30},{pack:3}]; // cash = minutes of income
if(typeof module!=='undefined')module.exports={FLOORS,UPG,UPGB,UPGAT,STEPS,STEPX,SHOP,CITIES,RAR,CREW,CREWUP,TREND_COL,TREND_IC,looksLike};
