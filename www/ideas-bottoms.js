// Surprise Me outfits for pants, shorts, caps and beanies.
{
const K='#1d1d1f',W='#f3f1ec',H='#a3a5a8',CH='#3b3c3f',NV='#1f2a44',RB='#2747a8',SK='#8fb4d9',BG='#6d1f2b',RD='#c8262c',OR='#e2631f',PK='#e8a7b8',LV='#a99bd0',CR='#ece2c6',SD='#cdb995',BR='#5b4031',OL='#5d6133',FO='#24402f',
 RAW='#1f2d4d',MID='#45648f',LT='#8fa9c9',BD='#2b2c31',GD='#e8b83a',YL='#ffd23f';
// Baggy legs centre on x 147 and 253, the free strip beside a cargo pocket on x 173 and 227.
// row(icon, colour, [x,y,size,turn], ...) and thr(thread colour, [x,y,size,turn,threads], ...)
const row=(i,c,...p)=>p.map(([x,y,s,r=0])=>({i,c,x,y,s,r}));
const rip=(t,c,p)=>p.map(([x,y,s,r=0,n=6])=>({t,c,x,y,s,r,n}));
const thr=(c,...p)=>rip('threads',c,p),scf=(c,...p)=>rip('scuff',c,p);
// lg(font, text colour, icon, icon colour, text or undefined for the brand name)
const lg=(font,tc,icon='none',ic,text)=>({font,tc,icon,ic,text});
const at=(x,y,s,r=0,w)=>({x,y,s,r,w});

addIdeas('jeans',[
 {n:'Star Strings',v:'thug',fit:'Baggy',col:BD,logo:lg('UnifrakturMaguntia',W,'chromestar',W),place:'free',la:at(252,142,1,-10),lt:at(145,345,1.7,-90,150),stk:row('star',W,[262,212,.55,14],[246,262,.42,-12],[262,306,.34,10],[250,344,.27,-8]),rips:thr('#ffffff',[148,170,1.15,-6,5],[145,235,1.35,4,6],[258,392,1.1,-5,5])},
 {n:'Loud Leg',v:'street',fit:'Baggy',col:RAW,logo:lg('Anton',CR),place:'free',lt:at(253,262,2.5,90,290),rips:[...thr(W,[148,236,1.4,-4,6],[144,330,1,6,4]),...scf(W,[150,165,1,-8])]},
 {n:'Red Thread',v:'dark',fit:'Straight',col:BD,logo:lg('UnifrakturMaguntia',W,'skull',W),place:'free',la:at(246,142,.85),lt:at(247,300,1.7,90,220),rips:thr(RD,[151,150,.95,-8,5],[153,205,1.1,5,6],[153,262,1.15,-4,6],[153,330,.9,6,4])},
 {n:'Storm Wash',v:'street',fit:'Baggy',col:LT,logo:lg('Permanent Marker',NV,'storm',NV),place:'free',la:at(251,165,1.05,-6),lt:at(147,265,1.9,-90,280),stk:row('bolt',YL,[252,236,.5,-6]),rips:thr(W,[256,305,1.35,3,6],[257,380,1,-6,4])},
 {n:'Stardust Flare',v:'retro',fit:'Flared',col:RAW,logo:lg('Pacifico',CR),place:'free',lt:at(243,172,1.6,90,120),stk:[...row('star',GD,[150,390,.75,-10],[250,390,.75,10],[158,300,.4,-8],[242,300,.4,8]),...row('star',OR,[136,340,.5,12],[264,340,.5,-12]),...row('star',CR,[166,344,.38,18],[234,344,.38,-18],[158,250,.28],[242,250,.28])]},
 {n:'Flutter Fade',v:'cute',fit:'Flared',col:LT,logo:lg('Pacifico',NV,'butterfly',PK),place:'free',la:at(243,150,.8,14),lt:at(156,250,1.6,-90,220),stk:[...row('butterfly',W,[242,225,.5,-18],[234,340,.38,-14]),...row('butterfly',PK,[244,288,.6,16],[254,388,.75,12])]},
 {n:'Skinny Riot',v:'dark',fit:'Skinny',col:K,logo:lg('Rock Salt',W,'barbwire',H),place:'free',la:at(242,140,.85,-12),lt:at(239,290,1.2,90,220),rips:[...thr(W,[156,140,.9,-8,5],[158,186,1,6,6],[160,236,.9,-5,5],[161,286,.8,4,4],[163,340,.7,-6,4]),...rip('hole',W,[[236,398,.55,8]])]},
 {n:'Fine Line',v:'clean',fit:'Straight',col:RAW,logo:lg('Playfair Display',CR,'spark',CR),place:'free',la:at(154,130,.5),lt:at(263,300,1,90,220)},
 {n:'Fire Hem',v:'thug',fit:'Baggy',col:BD,logo:lg('Permanent Marker',YL,'flame',OR),place:'free',la:at(142,398,.8),lt:at(253,225,1.7,90,240),stk:row('flame',OR,[112,406,.6],[172,406,.6],[228,406,.6],[258,398,.8],[288,406,.6]),rips:thr(OR,[149,180,1.1,-6,5],[146,262,1.3,5,6])},
 {n:'Candy Strings',v:'cute',fit:'Baggy',col:LT,logo:lg('Pacifico',NV,'heart',RD),place:'free',la:at(251,142,.85,10),lt:at(254,300,1.7,90,220),rips:[...thr(PK,[150,150,1.1,-5,6]),...thr(YL,[147,206,1.2,4,6]),...thr(LV,[146,262,1.3,-3,6]),...thr(W,[144,322,1.1,5,5]),...thr(RD,[143,378,1,-5,5])]},
 {n:'Rose Walk',v:'luxe',fit:'Straight',col:W,logo:lg('Playfair Display',K,'rose',RD),place:'free',la:at(247,150,1),lt:at(153,262,1.7,-90,290),stk:row('rose',RD,[248,240,.8,-12],[247,322,.65,10],[247,390,.5,-8])},
 {n:'Lucky Seven',v:'retro',fit:'Baggy',col:MID,logo:lg('Rubik Mono One',CR,'dice',RD,'77'),place:'free',la:at(255,275,1,-12),lt:at(150,150,1.5),stk:[...row('eightball',K,[258,372,.9,10]),...row('star',YL,[144,385,.8,-10],[124,330,.3,8],[166,322,.38,14])],rips:thr(W,[147,242,1.35,4,6],[251,170,1,-6,5])},
]);

addIdeas('cargo',[
 {n:'Pocket Star',v:'street',fit:'Baggy',col:OL,logo:lg('Anton',CR,'star',CR),place:'free',la:at(272,268,.52),lt:at(144,364,2.2,-90,110),stk:row('star',CR,[128,268,.52])},
 {n:'Night Patrol',v:'dark',fit:'Baggy',col:K,logo:lg('UnifrakturMaguntia',W,'skull',W),place:'free',la:at(257,362,.95),lt:at(173,300,1.6,-90,230),stk:row('chain',H,[262,92,.45,-45],[262,132,.45,-45],[262,172,.45,-45])},
 {n:'Sandstorm',v:'clean',fit:'Baggy',col:SD,logo:lg('Archivo Black',BR,'nautical',BR),place:'free',la:at(128,268,.52),lt:at(227,300,1.4,90,230)},
 {n:'Wolf Pack',v:'thug',fit:'Baggy',col:CH,logo:lg('Anton',W,'wolf',H),place:'free',la:at(146,360,1.15),lt:at(256,364,2.2,90,112),stk:row('star',RD,[250,150,.6,-8])},
 {n:'Hazard',v:'sport',fit:'Straight',col:OR,logo:lg('Bebas Neue',K,'boltring',K),place:'free',la:at(247,150,.85),lt:at(152,364,2.2,-90,112),stk:row('arrow',K,[247,345,.55,90],[247,392,.55,90])},
 {n:'Ice Cargo',v:'sport',fit:'Baggy',col:W,logo:lg('Archivo Black',RB,'boltring','#22b8e0'),place:'free',la:at(145,362,1.1),lt:at(227,300,1.4,90,230)},
 {n:'Pink Utility',v:'cute',fit:'Baggy',col:PK,logo:lg('Pacifico',BG,'heart',RD),place:'free',la:at(128,268,.5,-8),lt:at(227,300,1.4,90,230),stk:[...row('butterfly',W,[150,152,.75,-14]),...row('heart',RD,[272,268,.5,8])]},
 {n:'Gold Reserve',v:'luxe',fit:'Baggy',col:FO,logo:lg('Playfair Display',GD,'padlock',GD),place:'free',la:at(128,268,.48),lt:at(227,300,1.3,90,220),stk:[...row('padlock',GD,[272,268,.48]),...row('spark',GD,[146,362,.7])]},
 {n:'High Roller',v:'retro',fit:'Baggy',col:BG,logo:lg('Monoton',CR,'dice',CR,'21'),place:'free',la:at(144,360,1,-12),lt:at(256,362,1.8)},
 {n:'Tiger Alley',v:'thug',fit:'Baggy',col:NV,logo:lg('Permanent Marker',OR,'tiger',OR),place:'free',la:at(256,362,1.1),lt:at(173,300,1.3,-90,220)},
]);

addIdeas('sweats',[
 {n:'Track Star',v:'sport',fit:'Joggers',col:H,acc:K,logo:lg('Archivo Black',K,'star',RD),place:'free',la:at(153,165,.95,-10),lt:at(245,255,1.9,90,260)},
 {n:'Off Duty',v:'clean',fit:'Baggy',col:CR,acc:BR,logo:lg('Playfair Display',BR),place:'free',lt:at(280,270,1.3,90,240)},
 {n:'Midnight Run',v:'sport',fit:'Joggers',col:NV,acc:YL,logo:lg('Bebas Neue',W,'shooting',YL),place:'free',la:at(246,175,1),lt:at(156,255,2.2,-90,250),stk:row('spark',W,[238,240,.3],[250,275,.22],[240,305,.16])},
 {n:'Red Zone',v:'street',fit:'Baggy',col:RD,acc:W,logo:lg('Anton',W,'nautical',K),place:'free',la:at(255,380,.9,-8),lt:at(147,265,2.7,-90,290)},
 {n:'Smile Later',v:'cute',fit:'Baggy',col:SK,acc:W,logo:lg('Pacifico',NV,'smile',YL),place:'free',la:at(147,255,1.1,-10),lt:at(254,270,1.8,90,240)},
 {n:'Snake Eyes',v:'dark',fit:'Joggers',col:FO,acc:W,logo:lg('UnifrakturMaguntia',W,'snake','#7fd069'),place:'free',la:at(246,222,.88),lt:at(155,255,1.7,-90,250)},
 {n:'Lilac Haze',v:'cute',fit:'Baggy',col:LV,acc:W,logo:lg('Rock Salt',W,'butterfly',NV),place:'free',la:at(251,170,.95,-14),lt:at(147,265,1.3,-90,270),stk:[...row('butterfly',W,[262,262,.6,16]),...row('butterfly',NV,[250,345,.75,-10])]},
 {n:'Velvet Crown',v:'luxe',fit:'Joggers',col:BG,acc:GD,logo:lg('Playfair Display',GD,'crown',GD),place:'free',la:at(246,150,.7),lt:at(155,270,1.3,-90,210),stk:row('spark',GD,[246,205,.3],[245,245,.25],[243,282,.2])},
 {n:'Ghost Gang',v:'thug',fit:'Baggy',col:K,acc:W,logo:lg('UnifrakturMaguntia',W,'spider',RD),place:'free',la:at(146,345,.85,12),lt:at(253,262,2.2,90,290),rips:thr(W,[147,250,1.2,-4,5],[149,175,.9,6,4])},
 {n:'Boombox 84',v:'retro',fit:'Joggers',col:RB,acc:OR,logo:lg('Monoton',CR,'boombox',OR,'84'),place:'free',la:at(154,215,.85,-6),lt:at(246,165,1.5),stk:row('star',CR,[157,285,.4,10],[156,325,.32,-10],[245,225,.4,-8])},
]);

addIdeas('shorts',[
 {n:'Court Boss',v:'sport',fit:'Regular',col:RB,acc:W,logo:lg('Archivo Black',W,'crown',YL,'08'),place:'free',la:at(150,170,1),lt:at(252,180,1.8)},
 {n:'Jort Star',v:'thug',fit:'Jorts',col:MID,logo:lg('UnifrakturMaguntia',W,'star',W),place:'free',la:at(149,140,.95,-10),lt:at(251,185,1.8,90,155),stk:row('star',W,[128,192,.35,12],[166,196,.45,-8]),rips:thr(W,[149,238,1.2,-3,6])},
 {n:'Heat Check',v:'street',fit:'Regular',col:K,acc:OR,logo:lg('Permanent Marker',W,'flame',OR),place:'free',la:at(251,170,1.2),lt:at(148,175,1.4,-48,116)},
 {n:'Koi Pond',v:'cute',fit:'Regular',col:SK,acc:W,logo:lg('Pacifico',W,'koi',OR),place:'free',la:at(153,172,1.02,-8),lt:at(252,176,1.5,90,120)},
 {n:'Cream Soda',v:'clean',fit:'Regular',col:CR,acc:BR,logo:lg('Playfair Display',BR,'cherry','#d9152e'),place:'free',la:at(251,165,.6),lt:at(149,172,1.8,-90,130)},
 {n:'Ripped Raw',v:'dark',fit:'Jorts',col:BD,logo:lg('Permanent Marker',W,'fireskull',OR),place:'free',la:at(251,160,1.1),lt:at(251,232,1,-4,86),rips:thr(W,[151,140,1.1,-6,5],[150,190,1.2,4,6],[149,242,1.2,-3,6])},
 {n:'Pink Slam',v:'sport',fit:'Regular',col:PK,acc:W,logo:lg('Bebas Neue',BG,'boltring',BG),place:'free',la:at(149,172,1.05),lt:at(252,172,2.2,90,130)},
 {n:'Vacation Money',v:'luxe',fit:'Regular',col:FO,acc:GD,logo:lg('Playfair Display',GD,'none'),place:'free',lt:at(252,172,1.8,90,130),stk:row('palm','#3fae5a',[149,175,1.05])},
 {n:'Arcade Jorts',v:'retro',fit:'Jorts',col:LT,logo:lg('Archivo Black',NV,'eightball',K),place:'free',la:at(251,180,1.05,-8),lt:at(149,172,1.8,-90,130)},
 {n:'Desert Sting',v:'street',fit:'Regular',col:SD,acc:BR,logo:lg('Anton',BR,'scorpion',RD),place:'free',la:at(149,170,1.05,-8),lt:at(252,172,2.2,90,132)},
]);

addIdeas('cap',[
 {n:'Gold Crown',v:'luxe',col:K,logo:lg('Playfair Display',GD,'crown',GD),place:'free',la:at(200,168,.85),lt:at(200,222,1.1,0,110)},
 {n:'Gothic Snap',v:'thug',col:K,logo:lg('UnifrakturMaguntia',W),place:'free',lt:at(200,200,2.2,0,150),stk:row('nautical',RD,[140,306,.3,-14],[170,315,.3,-7],[200,318,.3],[230,315,.3,7],[260,306,.3,14])},
 {n:'Dad Smile',v:'cute',col:SK,logo:lg('Pacifico',W,'smile',YL,''),place:'free',la:at(200,190,1.05,-6)},
 {n:'Home Team',v:'sport',col:NV,logo:lg('Archivo Black',W,'star',RD),place:'free',la:at(200,158,.5),lt:at(200,208,1.6,0,145),stk:row('star',RD,[170,166,.32,-10],[230,166,.32,10])},
 {n:'Sunday Cap',v:'clean',col:CR,logo:lg('Playfair Display',BR),place:'free',lt:at(200,205,1.5,0,130)},
 {n:'Hot Brim',v:'street',col:RD,logo:lg('Permanent Marker',W,'flame',YL),place:'free',la:at(200,310,.62),lt:at(200,200,1.7,0,140),stk:row('flame',YL,[136,302,.45],[168,308,.52],[232,308,.52],[264,302,.45])},
 {n:'Skull Club',v:'dark',col:CH,logo:lg('Rock Salt',W,'fireskull',OR),place:'free',la:at(200,184,1.15),lt:at(200,308,1.1,0,150)},
 {n:'Storm Cap',v:'sport',col:RB,logo:lg('Bebas Neue',W,'storm',W),place:'free',la:at(200,186,1.15),lt:at(200,308,1.7,0,130)},
 {n:'Rodeo Rose',v:'retro',col:SD,logo:lg('Pacifico',BR,'rose',RD),place:'free',la:at(252,296,.75,12),lt:at(200,200,1.6,-5,140)},
 {n:'Jungle Cap',v:'street',col:FO,logo:lg('Anton',CR,'tiger',OR),place:'free',la:at(200,306,.75),lt:at(200,200,2.2,0,150)},
]);

addIdeas('beanie',[
 {n:'Frost Bolt',v:'sport',col:NV,acc:W,logo:lg('Archivo Black',W,'bolt',RB),place:'free',la:at(200,320,.55,8),lt:at(200,220,1.7,0,140),stk:row('boltring','#45c8f0',[200,165,.7])},
 {n:'Widow Knit',v:'dark',col:K,acc:W,logo:lg('UnifrakturMaguntia','#8f1420','spider',RD),place:'free',la:at(200,192,1.25),lt:at(200,320,1.2,0,76)},
 {n:'Snow Angel',v:'cute',col:PK,acc:W,logo:lg('Pacifico',RD,'wingheart',RD),place:'free',la:at(200,200,1.5),lt:at(200,320,1.2,0,76)},
 {n:'Dock Worker',v:'clean',col:OL,acc:SD,logo:lg('Archivo Black',CR),place:'free',lt:at(200,212,1.7,0,145)},
 {n:'Star Circle',v:'street',col:RD,acc:K,logo:lg('Anton',W,'nautical',W),place:'free',la:at(200,320,.62),lt:at(200,212,2,0,145),stk:row('star',W,[118,320,.34,-8],[144,320,.34,8],[256,320,.34,-8],[282,320,.34,8])},
 {n:'Star Shower',v:'thug',col:K,acc:W,logo:lg('UnifrakturMaguntia',RD,'star',W),place:'free',la:at(196,196,.75,-10),lt:at(200,320,1.2,0,76),stk:row('star',W,[152,170,.4,12],[242,160,.5,14],[144,236,.55,-8],[204,134,.35,8],[250,226,.42,-12],[196,246,.32,10])},
 {n:'Gold Top',v:'luxe',col:FO,acc:BG,logo:lg('Playfair Display',GD,'crown',GD),place:'free',la:at(200,205,1.1),lt:at(200,320,1.2,0,76)},
 {n:'Ski Trip',v:'retro',col:CR,acc:RB,logo:lg('Monoton',OR,'spark',OR),place:'free',la:at(200,320,.55),lt:at(200,232,1.5,0,150),stk:row('mountain',RB,[200,162,.95])},
 {n:'Lilac Moon',v:'cute',col:LV,acc:W,logo:lg('Pacifico',NV,'moon',W),place:'free',la:at(195,200,1.1,-10),lt:at(200,320,1.2,0,76),stk:row('star',W,[232,170,.3,10],[246,204,.2,-10],[222,206,.24,6])},
 {n:'Flame Fold',v:'street',col:CH,acc:W,logo:lg('Permanent Marker',OR,'flame',OR),place:'free',la:at(200,226,.95),lt:at(200,320,1.2,0,76),stk:row('flame',OR,[138,241,.55],[166,236,.7],[234,236,.7],[262,241,.55])},
]);
}
