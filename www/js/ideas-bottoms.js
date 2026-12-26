// Surprise Me outfits for pants, shorts, caps and beanies.
{
const K='#1d1d1f',W='#f3f1ec',H='#a3a5a8',CH='#3b3c3f',NV='#1f2a44',RB='#2747a8',SK='#8fb4d9',BG='#6d1f2b',RD='#c8262c',OR='#e2631f',PK='#e8a7b8',LV='#a99bd0',CR='#ece2c6',SD='#cdb995',BR='#5b4031',OL='#5d6133',FO='#24402f',
 RAW='#1f2d4d',MID='#45648f',LT='#8fa9c9',BD='#2b2c31',GD='#e8b83a',YL='#ffd23f',ICE='#45c8f0';
// Baggy legs centre on x 147 and 253. Cargo: thigh x 150 and 250 (y 75-200), pocket x 128 and 272 (y 268), below the pocket x 144 and 256 (y 310-420).
// sc colors the leg on the right (x over 200). The same color for col and sc keeps the pattern on the left leg only.
// row(icon, colour, [x,y,size,turn], ...) and thr(thread colour, [x,y,size,turn,threads], ...)
const row=(i,c,...p)=>p.map(([x,y,s,r=0])=>({i,c,x,y,s,r}));
const rip=(t,c,p)=>p.map(([x,y,s,r=0,n=6])=>({t,c,x,y,s,r,n}));
const thr=(c,...p)=>rip('threads',c,p),scf=(c,...p)=>rip('scuff',c,p);
// lg(font, text colour, icon, icon colour, text or undefined for the brand name)
const lg=(font,tc,icon='none',ic,text)=>({font,tc,icon,ic,text});
const at=(x,y,s,r=0,w)=>({x,y,s,r,w});

addIdeas('jeans',[
 {n:'Star Strings',v:'thug',fit:'Baggy',col:BD,logo:lg('UnifrakturMaguntia',W,'chromestar',W),place:'free',la:at(251,142,1,-10),lt:at(145,335,1.7,-90,150),stk:row('star',W,[262,212,.55,14],[246,262,.42,-12],[262,306,.34,10],[250,344,.27,-8]),rips:thr('#ffffff',[148,170,1.15,-6,5],[146,228,1.35,4,6],[256,388,1.1,-5,5])},
 {n:'Loud Leg',v:'street',fit:'Baggy',col:RAW,sc:CR,logo:lg('Anton',RD),place:'free',lt:at(253,258,2.5,90,290),rips:[...thr(W,[148,236,1.4,-4,6],[145,330,1,6,4]),...scf(W,[150,165,1,-8])]},
 {n:'Red Thread',v:'dark',fit:'Straight',col:BD,logo:lg('UnifrakturMaguntia',W,'skull',W),place:'free',la:at(246,142,.85),lt:at(247,296,1.7,90,220),rips:thr(RD,[151,150,.95,-8,5],[153,205,1.1,5,6],[153,262,1.15,-4,6],[153,330,.9,6,4])},
 {n:'Storm Wash',v:'street',fit:'Baggy',col:LT,logo:lg('Permanent Marker',NV,'rainbolt',NV),place:'free',la:at(251,165,1.1,-6),lt:at(147,265,1.9,-90,280),rips:thr(W,[254,270,1.35,3,6],[256,360,1.1,-6,5])},
 {n:'Groovy Flare',v:'retro',fit:'Flared',col:RAW,sc:RAW,pat:'waves',pc:OR,logo:lg('Pacifico',CR,'sun',YL),place:'free',la:at(244,140,.9),lt:at(246,295,1.7,90,220)},
 {n:'Flutter Fade',v:'cute',fit:'Flared',col:LT,logo:lg('Pacifico',NV,'butterfly',PK),place:'free',la:at(243,150,.8,14),lt:at(156,250,1.6,-90,260),stk:[...row('butterfly',W,[242,225,.5,-18],[234,340,.38,-14]),...row('butterfly',PK,[244,288,.6,16],[254,388,.75,12])]},
 {n:'Skinny Riot',v:'dark',fit:'Skinny',col:K,logo:lg('Rock Salt',W,'barbstar',RD),place:'free',la:at(242,142,.85,-10),lt:at(239,295,1.2,90,220),rips:thr(W,[156,140,.9,-8,5],[158,186,1,6,6],[160,236,.9,-5,5],[161,286,.8,4,4],[163,340,.7,-6,4])},
 {n:'Split Decision',v:'clean',fit:'Straight',col:RAW,sc:LT,logo:lg('Playfair Display',CR,'nautical',RD),place:'free',la:at(247,150,.6),lt:at(153,262,1.8,-90,280)},
 {n:'Fire Hem',v:'thug',fit:'Baggy',col:BD,logo:lg('Permanent Marker',YL,'flame',OR),place:'free',la:at(142,396,.8),lt:at(253,225,1.7,90,250),stk:row('flame',OR,[114,404,.6],[172,404,.6],[228,404,.6],[258,396,.8],[286,404,.6]),rips:thr(OR,[149,180,1.1,-6,5],[146,262,1.3,5,6])},
 {n:'Candy Strings',v:'cute',fit:'Baggy',col:LT,logo:lg('Pacifico',NV,'heart',RD),place:'free',la:at(251,142,.85,10),lt:at(254,295,1.7,90,225),rips:[...thr(PK,[150,150,1.1,-5,6]),...thr(YL,[147,206,1.2,4,6]),...thr(LV,[146,262,1.3,-3,6]),...thr(W,[144,322,1.1,5,5]),...thr(RD,[143,378,1,-5,5])]},
 {n:'Rose Walk',v:'luxe',fit:'Straight',col:W,sc:K,logo:lg('Playfair Display',K,'rose',RD),place:'free',la:at(247,150,1),lt:at(153,262,1.7,-90,290),stk:row('rose',RD,[248,240,.8,-12],[247,322,.65,10],[247,390,.5,-8])},
 {n:'Lucky Seven',v:'retro',fit:'Baggy',col:MID,logo:lg('Rubik Mono One',CR,'dice',RD,'77'),place:'free',la:at(255,275,1,-12),lt:at(150,150,1.5),stk:[...row('eightball',K,[256,372,.9,10]),...row('star',YL,[144,385,.8,-10],[124,330,.3,8],[166,322,.38,14])],rips:thr(W,[147,242,1.35,4,6],[251,170,1,-6,5])},
 {n:'Checkmate',v:'street',fit:'Baggy',col:K,sc:K,pat:'checker',pc:W,logo:lg('Permanent Marker',W,'crown',YL),place:'free',la:at(251,132,.85,8),lt:at(254,298,1.9,90,215)},
]);

addIdeas('cargo',[
 {n:'Jungle Boss',v:'thug',fit:'Baggy',col:OL,pat:'camo',pc:'#3f4a2a',logo:lg('Anton',CR,'skull',W),place:'free',la:at(256,362,1.1),lt:at(150,138,2,-90,125)},
 {n:'Night Patrol',v:'dark',fit:'Baggy',col:K,logo:lg('UnifrakturMaguntia',W,'fireskull',OR),place:'free',la:at(144,362,1.05),lt:at(252,255,2.2,90,280),stk:row('chain',H,[138,92,.45,-45],[138,132,.45,-45],[138,172,.45,-45])},
 {n:'Sandstorm',v:'clean',fit:'Baggy',col:SD,sc:BR,logo:lg('Archivo Black',W,'nautical',BR),place:'free',la:at(128,268,.52),lt:at(256,360,1.8,90,102)},
 {n:'Wolf Pack',v:'thug',fit:'Baggy',col:CH,logo:lg('Anton',W,'wolf',H),place:'free',la:at(145,360,1.12),lt:at(256,360,2.2,90,102),stk:row('claw',RD,[250,140,1,8])},
 {n:'Hazard',v:'sport',fit:'Straight',col:OR,sc:OR,pat:'stripes',pc:K,logo:lg('Bebas Neue',K,'boltring',K),place:'free',la:at(247,145,.9),lt:at(247,360,2.2,90,102)},
 {n:'Ice Cargo',v:'sport',fit:'Baggy',col:W,pat:'dip',pc:'#3aa8e8',logo:lg('Archivo Black',RB,'mountain',RB),place:'free',la:at(256,362,1.1),lt:at(150,138,1.7,-90,125)},
 {n:'Pink Utility',v:'cute',fit:'Baggy',col:PK,logo:lg('Pacifico',BG,'heart',RD),place:'free',la:at(128,268,.5,-8),lt:at(250,138,1.5,90,125),stk:[...row('butterfly',W,[145,362,1,-14]),...row('heart',RD,[272,268,.5,8])]},
 {n:'Gold Reserve',v:'luxe',fit:'Baggy',col:FO,logo:lg('Playfair Display',GD,'padlock',GD),place:'free',la:at(128,268,.48),lt:at(256,360,1.6,90,102),stk:[...row('padlock',GD,[272,268,.48]),...row('crown',GD,[150,140,.85,-8])]},
 {n:'High Roller',v:'retro',fit:'Baggy',col:BG,logo:lg('Monoton',CR,'dice',CR,'21'),place:'free',la:at(144,360,1,-12),lt:at(256,362,1.8)},
 {n:'Tiger Alley',v:'street',fit:'Baggy',col:NV,logo:lg('Permanent Marker',OR,'tiger',OR),place:'free',la:at(256,362,1.12),lt:at(150,138,1.6,-90,125),stk:row('claw',OR,[145,362,1,6])},
]);

addIdeas('sweats',[
 {n:'Track Star',v:'sport',fit:'Joggers',col:H,acc:K,logo:lg('Archivo Black',K,'star',RD),place:'free',la:at(153,165,.92,-10),lt:at(245,255,1.9,90,260)},
 {n:'Off Duty',v:'clean',fit:'Baggy',col:CR,sc:BR,acc:BR,logo:lg('Playfair Display',BR),place:'free',lt:at(147,265,1.9,-90,280)},
 {n:'Midnight Run',v:'sport',fit:'Joggers',col:NV,acc:YL,logo:lg('Bebas Neue',W,'shooting',YL),place:'free',la:at(246,175,1),lt:at(156,255,2.2,-90,250),stk:row('spark',W,[238,240,.3],[250,275,.22],[240,305,.16])},
 {n:'Red Zone',v:'street',fit:'Baggy',col:RD,sc:K,acc:W,logo:lg('Anton',W,'nautical',W),place:'free',la:at(255,375,.95,-8),lt:at(147,265,2.7,-90,290)},
 {n:'Smile Later',v:'cute',fit:'Baggy',col:SK,sc:SK,pat:'tiedye',pc:PK,acc:W,logo:lg('Pacifico',NV,'smile',YL),place:'free',la:at(252,155,1),lt:at(254,310,1.7,90,200)},
 {n:'Snake Eyes',v:'dark',fit:'Joggers',col:FO,acc:W,logo:lg('UnifrakturMaguntia',W,'snakedagger','#7fd069'),place:'free',la:at(243,185,.92),lt:at(155,255,1.7,-90,250)},
 {n:'Heart Attack',v:'cute',fit:'Baggy',col:K,sc:K,pat:'hearts',pc:RD,acc:RD,logo:lg('Rock Salt',W,'brokenheart',RD),place:'free',la:at(251,155,1,-8),lt:at(253,305,1.4,90,210)},
 {n:'Velvet Crown',v:'luxe',fit:'Joggers',col:BG,acc:GD,logo:lg('Playfair Display',GD,'crown',GD),place:'free',la:at(246,150,.7),lt:at(155,260,1.5,-90,240),stk:row('spark',GD,[246,205,.3],[245,245,.25],[243,282,.2])},
 {n:'Ghost Gang',v:'thug',fit:'Baggy',col:K,acc:W,logo:lg('UnifrakturMaguntia',W,'spider',RD),place:'free',la:at(146,345,.95,12),lt:at(253,262,2.2,90,290),rips:thr(W,[147,250,1.2,-4,5],[149,175,.9,6,4])},
 {n:'Boombox 84',v:'retro',fit:'Joggers',col:RB,sc:OR,acc:OR,logo:lg('Monoton',CR,'boombox',OR,'84'),place:'free',la:at(155,215,.82,-6),lt:at(247,165,1.5),stk:row('star',CR,[157,285,.4,10],[158,325,.32,-10],[245,235,.4,-8])},
]);

addIdeas('shorts',[
 {n:'Court Boss',v:'sport',fit:'Regular',col:RB,sc:W,acc:RD,logo:lg('Archivo Black',RD,'crown',YL,'08'),place:'free',la:at(150,170,1),lt:at(252,172,1.9)},
 {n:'Jort Star',v:'thug',fit:'Jorts',col:MID,logo:lg('UnifrakturMaguntia',W,'star',W),place:'free',la:at(149,140,.95,-10),lt:at(251,178,1.8,90,150),stk:row('star',W,[128,192,.35,12],[166,196,.45,-8]),rips:thr(W,[149,234,1.2,-3,6])},
 {n:'Heat Check',v:'street',fit:'Regular',col:K,acc:OR,logo:lg('Permanent Marker',W,'flame',OR),place:'free',la:at(251,170,1.15),lt:at(148,180,1.4,-46,104)},
 {n:'Koi Pond',v:'cute',fit:'Regular',col:SK,pat:'dip',pc:RB,acc:W,logo:lg('Bebas Neue',NV,'koi',OR),place:'free',la:at(153,172,1.02,-8),lt:at(252,162,2,90,130)},
 {n:'Cherry Soda',v:'clean',fit:'Regular',col:CR,acc:RD,logo:lg('Playfair Display',BR,'cherry','#d9152e'),place:'free',la:at(251,168,.8),lt:at(149,165,1.8,-90,130)},
 {n:'Ripped Raw',v:'dark',fit:'Jorts',col:BD,logo:lg('Permanent Marker',W,'fireskull',OR),place:'free',la:at(251,152,1.1),lt:at(251,226,1,-4,84),rips:thr(W,[151,140,1.1,-6,5],[150,190,1.2,4,6],[149,238,1.2,-3,6])},
 {n:'Pink Slam',v:'sport',fit:'Regular',col:PK,acc:BG,logo:lg('Bebas Neue',BG,'wingstar',BG),place:'free',la:at(149,170,1.05),lt:at(252,165,2.2,90,130)},
 {n:'Vacation Money',v:'luxe',fit:'Regular',col:FO,sc:FO,pat:'daisy',pc:PK,acc:GD,logo:lg('Playfair Display',GD,'palm','#3fae5a'),place:'free',la:at(250,136,1),lt:at(251,204,1.1,0,84)},
 {n:'Paint Fight',v:'retro',fit:'Jorts',col:BD,sc:BD,pat:'splat',pc:'#46c5bd',logo:lg('Permanent Marker',W,'spraycan',ICE),place:'free',la:at(228,165,.95,-8),lt:at(273,175,1.4,90,150)},
 {n:'Desert Sting',v:'street',fit:'Regular',col:SD,pat:'camo',pc:'#a98d5c',acc:BR,logo:lg('Anton',K,'scorpion',RD),place:'free',la:at(149,170,1.05,-8),lt:at(252,165,2.2,90,130)},
]);

addIdeas('cap',[
 {n:'Gold Crown',v:'luxe',col:K,sc:GD,logo:lg('Playfair Display',GD,'crown',GD),place:'free',la:at(200,170,.95),lt:at(200,226,1.2,0,135)},
 {n:'Gothic Snap',v:'thug',col:K,sc:RD,logo:lg('UnifrakturMaguntia',W),place:'free',lt:at(200,192,2,0,140),stk:row('chromestar',W,[140,302,.32,-14],[170,311,.32,-7],[200,314,.32],[230,311,.32,7],[260,302,.32,14])},
 {n:'Dad Smile',v:'cute',col:SK,logo:lg('Pacifico',NV,'smile',YL),place:'free',la:at(200,188,1.1,-6),lt:at(200,306,1.2,0,140)},
 {n:'Home Team',v:'sport',col:NV,sc:RD,logo:lg('Archivo Black',W,'star',W),place:'free',la:at(200,166,.75),lt:at(200,222,.95,0,145),stk:row('star',W,[156,180,.42,-10],[244,180,.42,10])},
 {n:'Sunday Cap',v:'clean',col:CR,sc:FO,logo:lg('Playfair Display',FO),place:'free',lt:at(200,205,1.6,0,145)},
 {n:'Hot Brim',v:'street',col:RD,sc:K,logo:lg('Permanent Marker',W,'flame',YL),place:'free',la:at(200,306,.62),lt:at(200,200,1.7,0,145),stk:row('flame',YL,[136,298,.45],[168,304,.52],[232,304,.52],[264,298,.45])},
 {n:'Skull Club',v:'dark',col:CH,logo:lg('Rock Salt',W,'fireskull',OR),place:'free',la:at(200,186,1.2),lt:at(200,300,.8,0,150)},
 {n:'Pit Crew',v:'sport',col:K,sc:RD,pat:'checker',pc:W,logo:lg('Bebas Neue',W,'firestar',OR),place:'free',la:at(200,192,1.25),lt:at(200,304,1.7,0,140)},
 {n:'Rodeo Rose',v:'retro',col:SD,logo:lg('Pacifico',BR,'rose',RD),place:'free',la:at(252,296,.75,12),lt:at(200,190,1.5,-5,140)},
 {n:'Jungle Cap',v:'street',col:OL,sc:K,pat:'camo',pc:'#3f4a2a',logo:lg('Anton',CR,'tiger',OR),place:'free',la:at(200,302,.8),lt:at(200,190,1.9,0,135)},
]);

// A beanie always has a patch when it has a logo, so the name or a picture sits on it. place:'patch' fits any name; big pictures are extras.
addIdeas('beanie',[
 {n:'Frost Bolt',v:'sport',col:NV,sc:ICE,acc:W,logo:lg('Anton',RB,'boltring',ICE),place:'free',la:at(200,195,1.3),lt:at(200,322,1.1,0,88)},
 {n:'Widow Knit',v:'dark',col:K,acc:W,logo:lg('UnifrakturMaguntia','#8f1420'),place:'patch',size:1.3,stk:row('spider',RD,[200,192,1.25])},
 {n:'Snow Angel',v:'cute',col:PK,acc:W,logo:lg('Pacifico',RD),place:'patch',size:1.3,stk:row('wingheart',RD,[200,200,1.5])},
 {n:'Dock Worker',v:'clean',col:OL,acc:BR,logo:lg('Archivo Black',CR,'nautical',GD),place:'free',la:at(200,322,.7),lt:at(200,215,1.7,0,142)},
 {n:'Hide And Seek',v:'retro',col:W,sc:RD,acc:W,pat:'stripes',pc:RD,logo:lg('Archivo Black',K,'smile',YL),place:'patch',size:1.2},
 {n:'Star Shower',v:'thug',col:K,acc:W,logo:lg('UnifrakturMaguntia',RD),place:'patch',size:1.3,stk:[...row('chromestar',W,[196,196,.8,-10]),...row('star',W,[152,170,.4,12],[242,160,.5,14],[144,236,.55,-8],[204,134,.35,8],[250,226,.42,-12],[196,246,.32,10])]},
 {n:'Gold Top',v:'luxe',col:FO,acc:BG,logo:lg('Playfair Display',GD),place:'patch',size:1.3,stk:row('crown',GD,[200,202,1.25])},
 {n:'Ski Trip',v:'retro',col:CR,sc:OR,acc:RB,logo:lg('Bebas Neue',YL,'mountain',RB),place:'free',la:at(200,195,1.5),lt:at(200,322,1.2,0,88)},
 {n:'Lilac Moon',v:'cute',col:LV,sc:NV,acc:W,logo:lg('Pacifico',NV),place:'patch',size:1.3,stk:[...row('moon',W,[192,200,1.2,-10]),...row('star',YL,[236,164,.32,10],[250,204,.24,-10])]},
 {n:'Flame Fold',v:'street',col:CH,sc:OR,acc:K,logo:lg('Permanent Marker',YL),place:'patch',size:1.3,stk:row('flame',OR,[138,241,.55],[166,236,.7],[200,226,.95],[234,236,.7],[262,241,.55])},
]);
}
