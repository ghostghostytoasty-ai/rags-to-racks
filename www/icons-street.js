// icons-street: tattoo flash style. Light comes from the top left, ink lines taper.
const stN=v=>+v.toFixed(1);
// palette from one colour: highlight, light, main, shadow, deep, ink
// shadows lean warm on strong colours so gold goes bronze, not green
const stD=(c,t)=>{const v=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),q=(Math.max(...v)-Math.min(...v))/255*.2;return '#'+v.map((n,i)=>Math.max(0,Math.round(n*(1-t*[1-q,1+q,1][i]))).toString(16).padStart(2,'0')).join('')};
const stP=c=>{const n=parseInt(c.slice(1),16),l=(.3*(n>>16)+.59*(n>>8&255)+.11*(n&255))/255,k=l<.3;return {l,w:shade(c,k?.72:.86),h:shade(c,k?.42:.48),m:k?shade(c,.1):c,s:stD(c,k?.35:.36),d:stD(c,.62),k:shade(c,k?-.75:-.86)}};
const stL=(id,x,y,...s)=>`<linearGradient id="${id}" x2="${x}" y2="${y}">${s.map((q,i)=>`<stop offset="${Array.isArray(q)?q[0]:stN(i/(s.length-1)*10)/10}" stop-color="${Array.isArray(q)?q[1]:q}"/>`).join('')}</linearGradient>`;
const stR=(id,x,y,r,...s)=>`<radialGradient id="${id}" cx="${x}" cy="${y}" r="${r}">${s.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`;
const stF=(d,f,x='')=>`<path d="${d}" fill="${f}"${x}/>`;
const stS=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${x}/>`;
const stJ=' stroke-linejoin="round" stroke-linecap="round"';
const stO=(k,w=3)=>` stroke="${k}" stroke-width="${w}" stroke-linejoin="round"`;
// tapered brush strokes: [x1,y1, bend x,bend y, x2,y2, width]
const stT=(...a)=>a.map(([x,y,p,q,X,Y,w])=>{const l=Math.hypot(X-x,Y-y)||1,n=-(Y-y)/l*w,m=(X-x)/l*w;return `M${x} ${y}Q${stN(p+n)} ${stN(q+m)} ${X} ${Y}Q${stN(p-n)} ${stN(q-m)} ${x} ${y}Z`}).join('');
const stFlip=(u,s)=>`<g id="${u}m">${s}</g><use href="#${u}m" transform="matrix(-1 0 0 1 100 0)"/>`;
// turns a path of absolute M L C Q Z points around 50 50
const stTurn=(d,a,s=1,x=0,y=0)=>{a*=Math.PI/180;const c=Math.cos(a)*s,q=Math.sin(a)*s;return d.replace(/(-?[\d.]+)[ ,](-?[\d.]+)/g,(_,p,r)=>`${stN(50+x+(p-50)*c-(r-50)*q)} ${stN(50+y+(p-50)*q+(r-50)*c)}`)};
const ST_BONE='#f1e7cf',ST_STEEL='#c3cad3';

// skull
const ST_SK='M50 4C25 4 9 20 9 43C9 51 11 56 14 61C16 65 14 69 17 73C20 76 27 75 29 79C31 83 29 90 32 93C36 97 44 97 50 97C56 97 64 97 68 93C71 90 69 83 71 79C73 75 80 76 83 73C86 69 84 65 86 61C89 56 91 51 91 43C91 20 75 4 50 4Z';
const ST_EYE='M17 45C21 37 31 39 38 44C44 48 47 51 45.5 57C43 64 36 67 29 65.5C21 64 15 54 17 45Z',ST_EYE2='M83 45C79 37 69 39 62 44C56 48 53 51 54.5 57C57 64 64 67 71 65.5C79 64 85 54 83 45Z',ST_NOSE='M50 58C46 62 43 67 43 72C45 75 48 74 50 71C52 74 55 75 57 72C57 67 54 62 50 58Z';
const ST_TOOTH=[32.5,38.3,44.2,50.3,56.2,62.1].map(a=>[a,a+5.3]);
const stSkull=(p,g,x)=>stF(ST_SK,g,stO(p.k))
 +stF('M62 7C79 12 89 25 89.5 43C89.5 51 87 56 84.5 60C83 65 85 68 82 71.5C79 74 72 74 69.5 78C67.5 83 69 89 66.5 92C64 95 58 95.5 54 95.5C60 90 61 82 63 76C76 72 80 58 81 46C81 30 76 16 62 7Z',p.s)
 +stF(x?'M31 77.5Q50 81 69 77.5L67 89Q50 93 33 89Z':'M31 77.5Q50 81 69 77.5L67.5 91Q50 95 32.5 91Z',p.k)
 +stF(ST_TOOTH.map(([a,b],i)=>`M${a} ${[78.8,79.5,80][i<3?i:5-i]}H${b}V84Q${stN((a+b)/2)} 87.5 ${a} 84Z`).join('')+ST_TOOTH.slice(x?6:0).map(([a,b],i)=>`M${a} ${[90.3,91.3,91.8][i<3?i:5-i]}V88.8Q${stN((a+b)/2)} 86 ${b} 88.8V${[90.3,91.3,91.8][i<3?i:5-i]}Z`).join(''),p.h)
 +stF(ST_EYE+ST_EYE2+ST_NOSE,p.k)
 +(x?'':stF('M20 57C25 65 36 66 42 58C39 67 25 68 20 57ZM58 58C63 66 74 65 79 57C75 68 62 67 58 58Z',p.d))
 +stF(stT([11,40,25,28,45,45,2],[55,45,75,28,89,40,2],[16,64,24,66,31,75,1.6],[84,64,76,66,69,75,1.6],...(x?[]:[[66,8,61,14,66,20,1.2],[66,20,71,23,68,30,1],[50,42,47.5,48,49,54,.9],[78,20,80,25,80,31,1],[73,15,75,20,75,26,1],[88,50,86,56,82,61,1]])),p.k)
 +stF(stT([17,33,20,15,38,9,3.2],...(x?[]:[[42,8.5,45,7.5,48,7.5,1.1],[20,68,24,70,28,73,1.2]])),p.w);
addIcon('skull','Skull','street','#f1e7cf',ST_SK+ST_EYE+ST_EYE2+ST_NOSE+'M34 85H66V87.5H34Z',(c,u)=>{const p=stP(c);return stR(u+'a',.34,.24,.8,[0,p.h],[.45,p.m],[1,p.s])+stSkull(p,`url(#${u}a)`)});

// flames
const ST_FL='M50 97C27 97 11 82 11 61C11 47 20 40 21 25C28 30 32 37 32 45C39 34 36 18 48 3C49 16 60 22 65 32C68 38 68 43 66 49C72 45 75 38 74 29C84 38 90 50 90 63C90 83 73 97 50 97Z';
addIcon('flame','Flame','street','#ff6a1a',ST_FL,(c,u)=>{const p=stP(c);return stL(u+'a',.2,1,[0,p.s],[.45,p.m],[1,p.h])+stL(u+'b',0,1,[0,p.h],[1,p.w])
 +stF(ST_FL,`url(#${u}a)`,stO(p.k))
 +stF('M84 47C94 72 76 95 50 95.5C68 90 79 76 77 58C80 55 83 52 84 47ZM60 26C68 36 64 50 57 56C61 46 58 36 50 26C53 25 54 22 53 18Z',p.s)
 +stF('M49 94C32 94 20 82 21 66C21 57 26 52 27 45C32 50 34 56 32 62C42 54 40 40 47 27C50 40 58 44 59 54C59 58 58 62 56 65C63 62 67 57 68 51C75 58 78 66 76 74C73 86 63 94 49 94Z',`url(#${u}b)`)
 +stF('M49 92C38 92 30 85 31 75C31 70 34 67 35 62C39 66 40 70 39 73C46 68 45 59 49 52C51 60 56 64 55 72C58 71 61 68 62 65C67 74 64 92 49 92Z',p.l>.85?p.h:'#fff',p.l>.85?'':' opacity=".85"')
 +stF(stT([21,38,14,52,15,64,1.5],[45,14,40,24,41,34,1.5],[26,50,23,56,24,64,.9],[47,36,46,44,43,50,.9]),p.w)
 +stF(stT([79,42,78,50,72,55,1.2],[59,56,58,62,53,66,1.1],[86,66,84,82,70,90,1.3],[32,45,34,52,32,60,1.3]),p.k)});

const ST_FS='M36 88C18 89 4 76 5 57C6 45 13 38 10 24C18 27 23 32 23 39C29 30 24 18 33 7C34 14 39 17 40 23C46 17 45 10 54 3C52 12 60 16 62 23C67 18 68 13 67 7C77 16 79 28 77 39C82 34 86 28 86 20C93 31 96 44 95 57C94 76 82 89 64 88C64 95 62 98 50 98C38 98 36 95 36 88Z';
const stPut=(d,s,x,y)=>stTurn(d,0,s,x,y);
addIcon('fireskull','Flaming skull','street','#ff6a1a',ST_FS+stPut(ST_EYE+ST_EYE2+ST_NOSE,.66,0,16.5),(c,u)=>{const p=stP(c),b=stP(p.l>.8?'#cfd2d8':ST_BONE);return stL(u+'a',0,1,p.s,p.m,p.h)+stR(u+'b',.34,.24,.8,[0,'#fffaf0'],[.45,b.m],[1,b.s])
 +stF(ST_FS,`url(#${u}a)`,stO(p.k,2.6))
 +stF('M22 82C8 74 9 58 17 49C24 42 28 38 30 28C34 32 38 32 41 36C47 30 47 22 51 17C52 26 59 28 62 36C67 32 70 28 71 21C74 32 72 40 76 48C82 44 85 40 87 35C94 54 90 74 78 82Z',p.h)
 +stF(stT([89,36,95,58,84,78,1.4],[71,13,76,24,73,33,1.3]),p.d)+stF(stT([13,30,18,40,9,55,1.2],[33,12,33,22,27,32,1.1]),p.w)
 +`<g transform="translate(17 33.5) scale(.66)">${stSkull(b,`url(#${u}b)`,1)}</g>`});

// hearts
const ST_HT='M50 94C20 70 5 53 5 33C5 17 16 7 30 7C40 7 47 13 50 21C53 13 60 7 70 7C84 7 95 17 95 33C95 53 80 70 50 94Z';
addIcon('heart','Heart','street','#e0243a',ST_HT,(c,u)=>{const p=stP(c);return stR(u+'a',.3,.26,.85,[0,p.h],[.35,p.m],[1,p.s])
 +stF(ST_HT,`url(#${u}a)`,stO(p.k,3.4))
 +stF('M79 10C89 14 93.5 23 93.5 33C93.5 52 79 69 50 92C47 90 44 87 41 85C66 73 84 54 86 34C87 24 84 16 79 10Z',p.s)
 +stF('M50 21C52 15 56 11 61 9C55 16 53 25 54 34C51 31 50 26 50 21Z',p.s)
 +stF(stT([50,20,49,28,53,38,1.5],[82,44,74,56,62,66,1.2],[78,42,71,52,61,60,1],[73,41,67,49,59,54,.8],[58,74,52,79,45,82,1],[56,68,50,73,43,76,.8]),p.d)
 +stF('M12 35C11 22 19 13 30 13C35 13 38 15 40 17C29 17 20 22 17 37C16 41 12.5 40 12 35Z',p.w)
 +stF('M16 46C18 44 20 45 21 48C22 51 24 54 25 56C25 58 23 59 21 57C18 54 16 50 16 46Z',p.w)
 +stF(stT([89,38,86,54,64,74,1]),p.h)});

const ST_B1='M44 24C41 13 34 7 25 8C11 10 2 21 4 37C6 55 20 71 43 92L49 78L38 66L50 54L36 42L48 31Z',ST_B2='M54 21C58 12 66 6 76 8C90 11 98 23 96 38C94 56 78 72 53 93L58 77L47 65L59 53L45 41L57 30Z';
addIcon('brokenheart','Broken heart','street','#e0243a',ST_B1+ST_B2,(c,u)=>{const p=stP(c);return stR(u+'a',.3,.24,.95,[0,p.h],[.4,p.m],[1,p.s])
 +stF(ST_B1+ST_B2,p.k,stO(p.k,3.4))+stF(ST_B1+ST_B2,`url(#${u}a)`)
 +stF('M81 10C91 14 96 24 94.5 38C92 55 78 70 54 91L58 79C76 66 86 52 88 38C89 26 87 17 81 10ZM44 24L48 31L36 42L50 54L38 66L49 78L43 92L39 88L43 78L31 66L43 54L29 42L41 31L38 16Z',p.s)
 +stF('M54 21L57 30L45 41L59 53L47 65L58 77L56 84L62 77L52 65L64 53L51 41L62 30L59 15Z',p.h)
 +stF(stT([84,46,77,57,67,66,1.1],[80,43,74,53,66,60,.9],[34,52,30,49,26,49,.9],[66,44,70,41,75,42,.9],[33,74,29,68,24,64,.9]),p.d)
 +stF('M9 36C8 23 16 14 26 14C30 14 32 15 33 17C24 17 17 23 14 37C13 41 9.5 40 9 36Z',p.w)
 +stF(stT([13,47,17,56,24,63,1.8],[67,15,72,12,78,14,1.6]),p.w)});

const ST_WG='M37 41C31 26 20 17 2 15C3 22 6 26 10 29C7 30 5 30 3 30C5 37 10 41 15 43C12 45 10 45 8 45C11 51 17 54 22 55C20 57 18 58 16 58C21 64 29 66 37 63Z';
const ST_WH='M50 90C36 78 28 68 28 56C28 46 35 40 42 41C46 42 49 45 50 49C51 45 54 42 58 41C65 40 72 46 72 56C72 68 64 78 50 90Z';
addIcon('wingheart','Winged heart','street','#e0243a','M50 48C47 41 42 39 37 41C31 26 20 17 2 15C3 22 6 26 10 29C7 30 5 30 3 30C5 37 10 41 15 43C12 45 10 45 8 45C11 51 17 54 22 55C20 57 18 58 16 58C20 63 25 65 30 65C34 74 41 82 50 90C59 82 66 74 70 65C75 65 80 63 84 58C82 58 80 57 78 55C83 54 89 51 92 45C90 45 88 45 85 43C90 41 95 37 97 30C95 30 93 30 90 29C94 26 97 22 98 15C80 17 69 26 63 41C58 39 53 41 50 48Z',(c,u)=>{const p=stP(c),b=stP(p.l>.8?'#cfd2d8':ST_BONE);return stR(u+'a',.3,.26,.85,[0,p.h],[.4,p.m],[1,p.s])+stL(u+'b',.4,1,[0,'#fffdf6'],[.5,b.m],[1,b.s])
 +stFlip(u,stF(ST_WG,`url(#${u}b)`,stO(b.k,2.6))
  +stF('M10 29C18 33 26 38 32 46C25 43 19 43 15 43C22 45 28 49 32 54C29 53 26 54 22 55C27 56 31 58 34 62C38 56 38 46 34 42C27 34 19 30 10 29Z',b.s)
  +stF(stT([10,29,24,30,34,45,1.3],[15,43,26,43,34,53,1.2],[22,55,29,55,35,61,1.1],[7,20,20,23,29,34,.8],[9,35,17,37,24,41,.7],[14,49,20,50,26,53,.7]),b.k)+stF(stT([7,17.5,22,20,32,34,1.2]),'#fff'))
 +stF(ST_WH,`url(#${u}a)`,stO(p.k))
 +stF('M64 43C73 48 72 60 66 69C61 77 55 83 50 88L46 85C58 78 66 66 67 56C67 50 66 46 64 43Z',p.s)
 +stF(stT([50,48,49,53,52,58,1.2],[62,60,58,67,52,72,1]),p.d)
 +stF('M32 56C31 49 36 45 42 46C38 47 36 50 35 57C35 59 32 59 32 56Z',p.w)+stF(stT([34,63,36,68,40,72,1.4]),p.w)});

// crown
const ST_CR='M15 87L7.5 39A5 5 0 1 1 13 38L23 52L25.5 29A5 5 0 1 1 31.5 30L39.5 50L47 17A5.5 5.5 0 1 1 53 17L60.5 50L68.5 30A5 5 0 1 1 74.5 29L77 52L87 38A5 5 0 1 1 92.5 39L85 87Q50 101 15 87Z';
addIcon('crown','Crown','street','#f2b63c',ST_CR,(c,u)=>{const p=stP(c),r=p.l>.85||p.l<.3?'#3f7fd6':'#d8203a',q=[[9,34],[28,25],[50,12],[72,25],[91,34]];return stL(u+'a',1,.15,p.h,p.m,p.h,p.m,p.s)+stL(u+'b',1,0,p.s,p.h,p.w,p.m,p.d)+stR(u+'c',.35,.3,.7,[0,p.w],[.4,p.m],[1,p.d])
 +stF(ST_CR,`url(#${u}a)`,stO(p.k))
 +stF('M10 38L23 52L23 84L17 84ZM28.5 29L39.5 50L39.5 84L31 84ZM50 16L60.5 50L60.5 84L50 84ZM71.5 29L77 52L77 84L69 84ZM90 38L86 84L81 84Z',p.s)
 +stF(stT([11,43,17,53,19,71,.9],[28,36,25,56,27,73,1],[50,28,42,58,41,76,1.1],[72,38,65,54,64,75,1],[88,44,82,56,82,72,.8]),p.w)
 +stF('M13 73Q50 88 87 73L85 87Q50 101 15 87Z',`url(#${u}b)`,stO(p.k,2.2))
 +stS('M15.5 77Q50 91 84.5 77M16.5 84Q50 97 83.5 84',p.d,1)
 +q.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i==2?5.5:5}" fill="url(#${u}c)" stroke="${p.k}" stroke-width="2"/>`).join('')
 +stF('M50 80.5L57 87L50 93.5L43 87ZM27 78.5L32 84.5L26.5 89L22 82.5ZM73 78.5L78 82.5L73.5 89L68 84.5Z',r,stO(p.k,1.6))
 +stF('M50 82L46 86.5L50 86ZM27 80L24 82.5L27 83.5ZM73 80L70 84L73 83.5Z','#fff',' opacity=".75"')});

// dagger with a ribbon
const ST_RB='M12 57C26 66 38 61 50 55C62 49 74 46 88 53L88 68C74 61 62 64 50 70C38 76 26 81 12 72Z';
addIcon('dagger','Dagger','street','#c8262c','M50 2C54 2 57 5 57 9C57 11 56 13 55 14L55.5 29C62 31 68 30 71 27C75 23 81 27 79 32C77 38 70 40 62 40L62 50C72 47 80 49 88 53L97 60L91 66L95 74L88 68C78 63 70 62 61 65L60 76L50 98L41 79L40 74C30 78 20 77 12 72L3 65L9 59L5 50L12 57C21 62 30 62 38 60L38 40C30 40 23 38 21 32C19 27 25 23 29 27C32 30 38 31 44.5 29L45 14C44 13 43 11 43 9C43 5 46 2 50 2Z',(c,u)=>{const p=stP(c),b=stP(ST_STEEL),g=stP('#d9a441');return stL(u+'a',.25,1,p.h,p.m,p.s)+stL(u+'b',1,.3,g.w,g.m,g.d)
 +stF('M12 72L3 65L9 59L5 50L20 60ZM88 53L97 60L91 66L95 74L80 64Z',p.d,stO(p.k,2.4))
 +stF('M38 38H62L60 76L50 98L40 76Z',b.w,stO(b.k,2.8))+stF('M50 38H61L59 76L50 96Z',b.s)
 +stF('M48.5 40H51.5L50.5 82Z',b.d)+stF(stT([42,42,42,60,46,82,.9]),'#fff')
 +stF('M44.5 13H55.5L56 30H44Z',p.m,stO(p.k,2.4))+stF('M51 14H54.5L55 29H51Z',p.d)+stS('M44.5 19L55.5 16M44.5 23.5L55.5 20.5M44.5 28L55.5 25',p.k,1.6)
 +stF('M44 29C38 31 32 30 29 27C25 23 19 27 21 32C23 38 30 40 38 40H62C70 40 77 38 79 32C81 27 75 23 71 27C68 30 62 31 56 29Z',`url(#${u}b)`,stO(g.k,2.4))+stF(stT([24,30,29,36,42,34,1.3]),g.w)
 +`<circle cx="50" cy="8.5" r="6" fill="url(#${u}b)" stroke="${g.k}" stroke-width="2.2"/>`
 +stF(ST_RB,`url(#${u}a)`,stO(p.k,2.8))
 +stF('M12 72C26 81 38 76 50 70C62 64 74 61 88 68V63C74 56 62 59 50 65C38 71 26 76 12 67Z',p.s)
 +stF(stT([16,62,28,67,42,62,1.3],[58,54,70,49,84,54,1.3]),p.w)
 +stF(stT([38,63,36,68,37,74,1.1],[43,61,41,66,42,72,.9],[62,51,60,57,61,64,1.1],[57,53,55,59,56,66,.9]),p.d)});

// dice: a real turned cube, three visible faces
const stCube=(x,y,s,a,b,t)=>{const c=Math.cos,q=Math.sin,R=([X,Y,Z])=>{let i=X*c(b)+Z*q(b),k=Z*c(b)-X*q(b),j=Y*c(a)-k*q(a);k=Y*q(a)+k*c(a);return [i*c(t)-j*q(t),i*q(t)+j*c(t),k]};
 const e=[R([s,0,0]),R([0,s,0]),R([0,0,s])].map(v=>v[2]<0?v.map(n=>-n):v),[A,B,C]=e,P=(i,j,k)=>[stN(x+A[0]*i+B[0]*j+C[0]*k),stN(y+A[1]*i+B[1]*j+C[1]*k)];
 const h=[[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,1,1],[-1,-1,1],[1,-1,1]].map(v=>P(...v));
 return {hull:'M'+h.map(v=>v.join(' ')).join('L')+'Z',faces:[[A,B,C],[B,C,A],[C,A,B]].map(([n,p,r])=>({z:-n[1]-n[0]*.6,m:[p[0],p[1],r[0],r[1],x+n[0],y+n[1]].map(stN)}))}};
const ST_PIP=[[],[[0,0]],[[-.45,-.45],[.45,.45]],[[-.5,-.5],[0,0],[.5,.5]],[[-.45,-.45],[.45,.45],[-.45,.45],[.45,-.45]],[[-.5,-.5],[.5,.5],[-.5,.5],[.5,-.5],[0,0]],[[-.45,-.55],[.45,.55],[-.45,.55],[.45,-.55],[-.45,0],[.45,0]]];
const ST_DICE=[[stCube(29.5,32,16.5,-.55,.7,-.2),[5,6,3]],[stCube(71,69.5,16,-.62,.5,.35),[2,4,1]]];
const stPips=(f,n)=>ST_PIP[n].map(([i,j])=>{const [a,b,c,d,e,g]=f.m,X=e+a*i+c*j,Y=g+b*i+d*j,r=.2,K=.11;const q=(p,o)=>`${stN(X+a*p+c*o)} ${stN(Y+b*p+d*o)}`;return `M${q(r,0)}C${q(r,K)} ${q(K,r)} ${q(0,r)}C${q(-K,r)} ${q(-r,K)} ${q(-r,0)}C${q(-r,-K)} ${q(-K,-r)} ${q(0,-r)}C${q(K,-r)} ${q(r,-K)} ${q(r,0)}Z`}).join('');
addIcon('dice','Dice','street','#d8202f',ST_DICE.map(([q,n])=>q.hull+q.faces.map((f,i)=>stPips(f,n[i])).join('')).join(''),c=>{const p=stP(c),i=p.l>.62?p.k:'#fff';return ST_DICE.map(([q,n])=>stF(q.hull,p.h,stO(p.k,7))+stF(q.hull,p.h,stO(p.h,2))
 +q.faces.map((f,j)=>{const o=[...q.faces].sort((a,b)=>b.z-a.z).indexOf(f);return `<g transform="matrix(${f.m.join(' ')})"><rect x="-.98" y="-.98" width="1.96" height="1.96" rx=".26" fill="${[p.l<.7?shade(p.m,.2):p.h,p.m,p.s][o]}"/>${ST_PIP[n[j]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".2" fill="${i}"/>`).join('')}</g>`}).join('')).join('')});

// eight ball
const stC=(x,y,r)=>`M${stN(x-r)} ${y}A${r} ${r} 0 1 0 ${stN(x+r)} ${y}A${r} ${r} 0 1 0 ${stN(x-r)} ${y}Z`;
addIcon('eightball','Eight ball','street','#1b1c21',stC(50,50,46)+stC(45,43,20)+'M39.5 42.5A8 8 0 1 1 50.5 42.5A9.5 9.5 0 1 1 39.5 42.5Z'+stC(45,36.5,3.6)+stC(45,49.5,4.6),(c,u)=>{const p=stP(c),v=p.l>.7,a=v?'#17181c':'#fbf8ef',b=v?'#fff':'#17181c';return stR(u+'a',.34,.28,.78,[0,p.h],[.35,p.m],[.8,p.s],[1,p.k])
 +`<circle cx="50" cy="50" r="45.5" fill="url(#${u}a)" stroke="${p.k}" stroke-width="3"/>`
 +stF('M91 58C86 80 68 93 48 92C66 88 80 76 85 58C86 52 92 53 91 58Z',p.h,' opacity=".75"')
 +`<g transform="rotate(-12 45 43)"><ellipse cx="45" cy="43" rx="20" ry="21" fill="${a}" stroke="${p.k}" stroke-width="1.6"/><path d="M29 52A20 21 0 0 0 63 52A24 24 0 0 1 29 52Z" fill="${v?'#4a4c55':'#c9c3b4'}"/><ellipse cx="45" cy="36" rx="5.6" ry="5.3" fill="none" stroke="${b}" stroke-width="4.6"/><ellipse cx="45" cy="49.5" rx="7" ry="6.6" fill="none" stroke="${b}" stroke-width="5"/></g>`
 +stF('M12 42C13 26 25 12 41 9C46 8 47 12 43 13.5C29 18 20 28 17.5 42C16.5 47 11.5 47 12 42Z',p.w)+stF(stT([15,54,17,62,22,68,2]),p.w)
 +stF(stT([72,78,79,71,82,62,.9],[67,78,74,71,77,62,.8]),p.k)});

// chain: flat links and edge-on links in turn, along the diagonal
const ST_CH='M6 30L28 30C38.2 30 46.5 37 47.8 43L52.2 43C53.5 37 61.8 30 72 30L94 30C105 30 114 39 114 50C114 61 105 70 94 70L72 70C61.8 70 53.5 63 52.2 57L47.8 57C46.5 63 38.2 70 28 70L6 70C-5 70 -14 61 -14 50C-14 39 -5 30 6 30ZM6 44L29 44C27 46 26 48 26 50C26 52 27 54 29 56L6 56C2.7 56 0 53.3 0 50C0 46.7 2.7 44 6 44ZM94 44L71 44C73 46 74 48 74 50C74 52 73 54 71 56L94 56C97.3 56 100 53.3 100 50C100 46.7 97.3 44 94 44Z';
addIcon('chain','Chain','street','#e3b04a',stTurn(ST_CH,-45,.94),(c,u)=>{const p=stP(c),d='M6 37H28A13 13 0 0 1 28 63H6A13 13 0 0 1 6 37Z',e='M33 50H67';
 return stL(u+'a',0,1,p.h,p.m,p.s)+`<g transform="rotate(-45 50 50) translate(3 3) scale(.94)"><g id="${u}l">`
 +stS(d,p.k,14.5)+stS(d,p.d,9.5)+stS(d,`url(#${u}a)`,7.5)+stS('M6 35.5H27M-4.5 45Q-7 50 -4.5 55M8 61.5H26',p.w,1.8,stJ)+stF(stT([30,66,38,63,39,54,1],[27,65,34,62,36,55,.8]),p.d)
 +`</g><use href="#${u}l" x="66"/>`+stS(e,p.k,15,stJ)+stS(e,p.d,10,stJ)+stS('M33 49.3H67',p.m,8,stJ)+stS('M33 47H66',p.w,2,stJ)+stF(stT([56,53,64,54,70,50,.9]),p.d)+'</g>'});

// barbed wire ring
const stPol=(r,a)=>[stN(50+r*Math.cos(a)),stN(50+r*Math.sin(a))].join(' ');
const ST_BW=(()=>{const n=6,s=Math.PI*2/n;let o='',i='';for(let k=0;k<n;k++){const a=(k+.5)*s;
  o+=`${k?'L':'M'}${stPol(38.5,a-.13)}L${stPol(48.5,a-.24)}L${stPol(39.5,a)}L${stPol(48.5,a+.24)}L${stPol(38.5,a+.13)}A38.5 38.5 0 0 1 ${stPol(38.5,a+s-.13)}`;
  i+=`${k?'L':'M'}${stPol(30.5,a-.14)}L${stPol(20,a-.42)}L${stPol(30,a)}L${stPol(20,a+.42)}L${stPol(30.5,a+.14)}A30.5 30.5 0 0 1 ${stPol(30.5,a+s-.14)}`}return o+'Z'+i+'Z'})();
const ST_TW=Array.from({length:32},(_,k)=>{const a=(k+.5)*Math.PI/16;return `M${stPol(32.6,a-.07)}L${stPol(36.4,a+.07)}`}).join('');
addIcon('barbwire','Barbed wire','street','#c3cad3',ST_BW,(c,u)=>{const p=stP(c);return `<path id="${u}t" d="${ST_TW}" fill="none"${stJ}/>`
 +`<use href="#${u}t" stroke="${p.k}" stroke-width="8"/><use href="#${u}t" stroke="${p.s}" stroke-width="5.2"/><use href="#${u}t" stroke="${p.h}" stroke-width="2.6" transform="translate(-.6 -.7)"/>`
 +`<g id="${u}b" transform="rotate(30 50 50)">`+stF('M79 44L97.5 38L87 50L97.5 62L79 56L68 61.5L78 50L68 38.5Z',p.m,stO(p.k,2))+stF('M79 50H87L97.5 62L79 56L68 61.5Z',p.s)+stF(stT([80,45,87,43,93,40.5,1]),p.w)+stS('M79.5 43.5L82 56.5M86 43.5L88.5 56.5',p.k,7.6,stJ)+stS('M79.5 43.5L82 56.5M86 43.5L88.5 56.5',p.m,4.8,stJ)+stS('M78.8 44L80.8 54M85.3 44L87.3 54',p.w,1.5,stJ)+'</g>'
 +[1,2,3,4,5].map(k=>`<use href="#${u}b" transform="rotate(${k*60} 50 50)"/>`).join('')});

// padlock
const ST_PL='M25 46V32A25 25 0 0 1 75 32V46H78Q86 46 86 54V84Q86 95 75 95H25Q14 95 14 84V54Q14 46 22 46ZM36 46H64V32A14 14 0 0 0 36 32Z',ST_KH='M50 58A7 7 0 0 1 54 70.5L57 83H43L46 70.5A7 7 0 0 1 50 58Z';
addIcon('padlock','Padlock','street','#e3a83a',ST_PL+ST_KH,(c,u)=>{const p=stP(c),b=stP(p.l>.7?'#8d959f':ST_STEEL),d='M30.5 50V32A19.5 19.5 0 0 1 69.5 32V50';return stL(u+'a',1,.25,p.h,p.m,[.55,p.m],p.s)
 +stL(u+'b',1,.2,b.w,b.m,b.s,b.d)+stS(d,b.k,14)+stS(d,`url(#${u}b)`,9)+stS('M28.8 45V32A21 21 0 0 1 52 11.2',b.w,2,stJ)+stF(stT([66,48,66,38,65,28,1]),b.d)
 +stF('M22 46H78Q86 46 86 54V84Q86 95 75 95H25Q14 95 14 84V54Q14 46 22 46Z',`url(#${u}a)`,stO(p.k))
 +stF('M78 47.5Q84.5 47.5 84.5 54V84Q84.5 93.5 75 93.5H25Q18 93.5 16 88Q20 88 26 88H70Q79 88 79 79V54Q79 50 78 47.5Z',p.s)
 +stS('M20 56Q20 51.5 25 51.5H75',p.w,2,stJ)
 +stF(stT([22,62,30,61,38,62,.7],[22,67,30,66,37,67,.7],[22,72,30,71,37,72,.7],[62,72,69,71,76,72,.8],[62,77,69,76,76,77,.8],[60,82,68,81,75,82,.8]),p.d)
 +`<circle cx="50" cy="69" r="15.5" fill="${p.m}" stroke="${p.d}" stroke-width="1.8"/>`+stS('M37 66A13.5 13.5 0 0 1 50 55.5',p.w,1.8,stJ)+stF(ST_KH,p.k)+stS('M42 84.8H58',p.h,1.2,stJ)
 +[[22,58],[74,58],[22,85],[74,85]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.2" fill="${p.h}" stroke="${p.k}" stroke-width="1"/>`).join('')});

// spray can
const ST_CAN='M30 38C30 30 40 29 41 24L43 23L43 9L57 9L57 23L59 24C60 29 70 30 70 38L70 92C60 98 40 98 30 92Z',ST_MIST=[[35,13,2.6],[27,8,2.2],[27,18,3],[18,12,3.4],[17,23,2.6],[8,8,2.6],[8,18,3],[9,28,2],[35,20,1.6],[22,29,1.5],[1,13,1.7],[2,24,1.5]];
addIcon('spraycan','Spray can','street','#19b5c9',stTurn(ST_CAN+ST_MIST.map(([x,y,r])=>`M${x-r} ${y}L${x} ${y-r}L${x+r} ${y}L${x} ${y+r}Z`).join(''),12,.88,8,4),(c,u)=>{const p=stP(c),b=stP(ST_STEEL);return stL(u+'a',1,0,p.s,p.h,[.32,p.w],[.42,p.m],[.7,p.m],p.d)+stL(u+'b',1,0,b.d,b.w,[.4,b.m],b.d)
 +`<g transform="translate(58 54) rotate(12) scale(.88) translate(-50 -50)">`+ST_MIST.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${p.m}"/>`).join('')
 +stF('M43 23V10Q43 8 45 8H55Q57 8 57 10V23Z',`url(#${u}a)`,stO(p.k,2.6))+`<circle cx="46.5" cy="13.5" r="1.9" fill="${p.k}"/>`
 +stF('M30 38C30 30 40 29 41 23H59C60 29 70 30 70 38V92Q50 101 30 92Z',`url(#${u}b)`,stO(p.k))
 +stF('M30 40Q50 48 70 40V88Q50 97 30 88Z',`url(#${u}a)`,stO(p.k,1.8))
 +stS('M41 25.5Q50 29 59 25.5M34 33.5Q50 41 66 33.5',b.k,1.3)
 +stF('M31 58Q50 66 69 58V70C69 77 65 77 65 71C65 68 61 68 61 73V81C61 87 55.5 87 55.5 81V76C55.5 72 51 72 51 75C51 80 45.5 80 45.5 75C45.5 71 41 71 41 74V78C41 83 36 83 36 78V72C36 69 31 70 31 66Z',p.l>.7?p.d:'#fbf8ef',stO(p.k,1.5))
 +stS('M37 48V54',p.w,2.2,stJ)+'</g>'});

// boombox
const ST_BB='M14 32V22Q14 14 22 14H70Q78 14 78 22V32L90 6L93 7L82 32H92Q97 32 97 37V83Q97 91 89 91H11Q3 91 3 83V37Q3 32 8 32ZM22 32H70V24Q70 22 68 22H24Q22 22 22 24Z';
addIcon('boombox','Boombox','street','#e8432e',ST_BB+stC(24,69,15)+stC(24,69,7)+stC(76,69,15)+stC(76,69,7)+'M42 58H58V74H42Z',(c,u)=>{const p=stP(c),b=stP(ST_STEEL),S=`<circle cx="24" cy="69" r="17" fill="url(#${u}b)" stroke="${p.k}" stroke-width="2"/><circle cx="24" cy="69" r="12.5" fill="#1a1b20"/><circle cx="24" cy="69" r="9.5" fill="none" stroke="#4b4e58" stroke-width="1.6"/><circle cx="24" cy="69" r="5" fill="url(#${u}b)"/>`+stS('M13.5 66A11 11 0 0 1 22 58.5','#9ba0ab',1.6,stJ);
 return stL(u+'a',.2,1,p.h,[.3,p.m],[.7,p.m],p.s)+stL(u+'b',1,1,b.w,b.m,b.d)
 +stS('M80 32L91.5 7',b.k,4.5,stJ)+stS('M80 32L91.5 7',b.h,1.9,stJ)
 +stS('M18 36V22Q18 18 22 18H70Q74 18 74 22V36',p.k,9.5)+stS('M18 36V22Q18 18 22 18H70Q74 18 74 22V36',p.m,5)+stS('M22 17H69',p.w,1.5)
 +`<rect x="3.5" y="32" width="93" height="58" rx="6" fill="url(#${u}a)" stroke="${p.k}" stroke-width="3"/>`
 +stS('M8 35.5H92',p.w,1.8,stJ)+stF('M95 37V84Q95 88.5 90 88.5H10Q6 88.5 5 85.5H86Q92 85.5 92.5 79Z',p.s)
 +`<rect x="9" y="39" width="50" height="8.5" rx="1.5" fill="#fbf3d6" stroke="${p.k}" stroke-width="1.6"/>`+stS('M14 43H56','#40372a',3.5,' stroke-dasharray="1 4.2"')+stS('M44 39V47.5','#d8202f',1.8)
 +`<circle id="${u}n" cx="69" cy="43.5" r="4.3" fill="url(#${u}b)" stroke="${p.k}" stroke-width="1.5"/><use href="#${u}n" x="14"/>`
 +`<g id="${u}s">${S}</g><use href="#${u}s" x="52"/>`
 +`<rect x="42.5" y="55" width="15" height="19" rx="2" fill="#23242a" stroke="${p.k}" stroke-width="1.6"/><path d="M45 59H55V65H45Z" fill="#59606e"/>`+stF('M45 59H52L48 65H45Z','#a9b2c0')+stS('M43 80.5H57',p.k,6.5)+stS('M43 80H57',b.m,4,' stroke-dasharray="2.9 .8"')});
