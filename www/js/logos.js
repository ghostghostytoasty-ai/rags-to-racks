// REALISTIC LOGOS: 63 shaded pictures next to the cartoon ones. Loads right after garment.js.
// addIcon(key,label,group,color,silhouette,draw) puts a picture into PICART as 'r_'+key, in the same 100x100 box.
//   silhouette is one plain path, used for the "One color" look. draw(c,u) returns markup tinted from color c; ids start with u.
// Never put two plain lightning bolts or two eight balls side by side: both pairs are known hate symbols.
const REAL=[];   // keys in shelf order
const REALG=[['stars','Stars'],['thunder','Thunder'],['street','Street'],['wild','Animals'],['nature','Nature'],['classic','Classic']];
function addIcon(k,n,g,c,flat,draw){const id='r_'+k;REAL.push(id);PICART[id]={n:n.replace(/ [a-z]/g,x=>x.toUpperCase()),c,g,b:flat,a:()=>'',draw};ICONS[id]=flat}
// Stars, thunder and classic marks. Shapes are point lists; the helpers bevel and light them from the top left.
{
const f=v=>+v.toFixed(1),P=a=>'M'+a.map(p=>f(p[0])+' '+f(p[1])).join('L')+'Z',PP=l=>l.map(P).join('');
const pts=s=>s.split(' ').map(p=>p.split(',').map(Number));
const star=(x,y,R,r,n=5,o=-90)=>Array.from({length:n*2},(_,i)=>{const a=(o+i*180/n)*Math.PI/180,q=i%2?r:R;return [x+q*Math.cos(a),y+q*Math.sin(a)]});
const move=(a,x,y,r=0,s=1,cx=50,cy=50)=>{const q=r*Math.PI/180,C=Math.cos(q)*s,N=Math.sin(q)*s;return a.map(([X,Y])=>[cx+x+(X-cx)*C-(Y-cy)*N,cy+y+(X-cx)*N+(Y-cy)*C])};
const turn=a=>Math.sign(a.reduce((s,p,i)=>{const q=a[(i+1)%a.length];return s+p[0]*q[1]-q[0]*p[1]},0));
const norm=(p,q,w)=>{const x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y)||1;return [y/l*w,-x/l*w]};   // points outwards
// Moves every edge inwards by d.
const inset=(a,d)=>{const w=turn(a),n=a.length;return a.map((p,i)=>{const m=norm(a[(i+n-1)%n],p,w),k=norm(p,a[(i+1)%n],w),h=1+m[0]*k[0]+m[1]*k[1];return [p[0]-(m[0]+k[0])*d/h,p[1]-(m[1]+k[1])*d/h]})};
// Keeps the part of a shape where x*nx + y*ny < k.
const cut=(a,nx,ny,k)=>{const o=[],D=p=>p[0]*nx+p[1]*ny-k;a.forEach((p,i)=>{const q=a[(i+1)%a.length],u=D(p),v=D(q);if(u<0)o.push(p);if(u<0!==v<0){const t=u/(u-v);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}});return o};
// Tone ramp: very dark colours are lifted and very light ones lowered so the shading always shows.
const ramp=c=>{const l=lum(c),d=l<.25?(.25-l)*1.1:l>.7?(.7-l)*.3:0;return t=>shade(c,Math.max(-.9,Math.min(1,t<-.7?t:t+d)))};
const fill=(d,c,x='')=>d?`<path d="${d}" fill="${c}"${x}/>`:'';
const lit=n=>{const v=n[0]*-.5+n[1]*-.866;return Math.round((v>0?v*.8:v*.62)*10)/10};
const tones=(m,t)=>Object.entries(m).map(([k,d])=>fill(d,t(+k))).join('');
const grad=(id,st,y1=0,y2=100,x1=30,x2=70)=>`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const FACE=t=>[[0,t(.42)],[.5,t(0)],[1,t(-.34)]];
// Solid shapes: dark edge e, bevel d lit by direction, then a face.
const bevel=(l,e,d,t)=>{const m={};for(const a of l){const o=inset(a,e),i=inset(a,e+d),w=turn(a);o.forEach((p,j)=>{const k=(j+1)%o.length,v=lit(norm(p,o[k],w));m[v]=(m[v]||'')+P([p,o[k],i[k],i[j]])})}return fill(PP(l),t(-.8))+tones(m,t)};
const solid=(l,e,d,t,id,shine)=>bevel(l,e,d,t)+fill(PP(l.map(a=>inset(a,e+d-.1))),`url(#${id})`)+(shine?fill(PP(l.map(a=>cut(inset(a,e+d+1),...shine)).filter(a=>a.length>2)),t(.85),' opacity=".55"'):'');
// Ridged shapes: every edge folds up to the middle point.
const ridge=(l,e,t)=>{const m={};for(const [a,x,y] of l){const o=inset(a,e),w=turn(a);o.forEach((p,j)=>{const q=o[(j+1)%o.length],v=lit(norm(p,q,w));m[v]=(m[v]||'')+P([p,q,[x,y]])})}return fill(PP(l.map(s=>s[0])),t(-.8))+tones(m,t)};
const glint=(x,y,r,c)=>fill(P(star(x,y,r,r*.16,4)),c);

const S1=star(50,53,49,21.5);
addIcon('star','Star','stars','#ffb532',P(S1),(c,u)=>{const t=ramp(c);return grad(u+'a',FACE(t),12,88)+solid([S1],1.6,6,t,u+'a',[.5,.866,60])});

const SPK='M50 2Q53 33 61 39Q67 47 98 50Q67 53 61 61Q53 67 50 98Q47 67 39 61Q33 53 2 50Q33 47 39 39Q47 33 50 2Z',SPD=star(50,50,31,9,4,-45);
addIcon('spark','Sparkle','stars','#ffd84a',SPK,(c,u)=>{const t=ramp(c);return ridge([[SPD,50,50]],1,k=>t(k-.25))+fill(SPK,t(-.8))
 +fill('M50 6Q52 34 59 41L50 50ZM94 50Q66 48 59 41L50 50ZM41 59Q48 66 50 94L50 50ZM6 50Q34 52 41 59L50 50Z',t(0))+fill('M50 6Q48 34 41 41L50 50ZM6 50Q34 48 41 41L50 50Z',t(.7))+fill('M94 50Q66 52 59 59L50 50ZM50 94Q52 66 59 59L50 50Z',t(-.42))+glint(50,50,15,t(.95))});

addIcon('chromestar','Chrome star','stars','#c3ccd8',P(S1),(c,u)=>{const t=ramp(c),i=inset(S1,5),A=[],B=[];i.forEach((p,j)=>(j%2?B:A).push([p,i[(j+1)%10],[50,53]]));
 return grad(u+'a',[[0,t(.95)],[.42,t(.25)],[.5,t(-.62)],[.56,t(-.1)],[1,t(.8)]],8,92,50,50)+grad(u+'b',[[0,t(.3)],[.4,t(-.35)],[.47,t(-.8)],[.55,t(.6)],[1,t(-.4)]],8,92,50,50)
 +bevel([S1],1.4,3.8,t)+fill(PP(B),`url(#${u}a)`)+fill(PP(A),`url(#${u}b)`)+glint(38,38,13,t(1))+glint(80,43,9,t(1))});

const S2=star(50,53,38,15.5);
addIcon('nautical','Nautical star','stars','#e23b3b',P(S1)+P(inset(S1,3.6))+S2.map((p,i)=>i%2?'':P([p,S2[(i+9)%10],[50,53]])).join(''),(c,u)=>{const t=ramp(c),A=[],B=[],H=[];S2.forEach((p,j)=>{const q=S2[(j+1)%10];if(j%2){A.push([p,q,[50,53]]);H.push([[50,53],q,[p[0]+(q[0]-p[0])*.45,p[1]+(q[1]-p[1])*.45]])}else B.push([p,q,[50,53]])});
 return grad(u+'a',FACE(t),12,88)+bevel([S1],.8,3.4,t)+fill(P(inset(S1,4)),t(-.86))+fill(PP(B),t(-.6))+fill(PP(A),`url(#${u}a)`)+fill(PP(H),t(.6))});

const S3=move(star(68,33,30,12.5),0,0,14,1,68,33),TR=[pts('47,21 52,32 5,57'),pts('49,36 58,48 4,95'),pts('62,51 73,58 45,95')];
addIcon('shooting','Shooting star','stars','#ffc93c',P(S3)+PP(TR),(c,u)=>{const t=ramp(c);return grad(u+'a',[[0,t(-.6)],[.6,t(0)],[1,t(.7)]],92,30,8,66)+grad(u+'b',FACE(t),6,60,60,76)
 +fill(PP(TR),t(-.8))+fill(PP(TR.map(a=>inset(a,1.1))),`url(#${u}a)`)+fill('M50 31L8 55.5L49 27ZM56 46L10 89.5L53 40ZM71 57L48 91L67 54Z',t(-.45))+solid([S3],1.4,4,t,u+'b',[.5,.866,60])});

const G1=pts('50,1 54.5,29 64,20 58.5,41.5 80,36 71,45.5 99,50 71,54.5 80,64 58.5,58.5 64,80 54.5,71 50,99 45.5,71 36,80 41.5,58.5 20,64 29,54.5 1,50 29,45.5 20,36 41.5,41.5 36,20 45.5,29');
addIcon('gothstar','Gothic star','stars','#d8dde6',P(G1),(c,u)=>{const t=ramp(c);return ridge([[G1,50,50]],1,t)+ridge([[star(50,50,11,7.8,4),50,50]],1.3,k=>t(-k*.9))+glint(48,47,6,t(1))});

const CL=[[star(41,57,40,16.5,5,-98),41,57],[star(78,25,21,8.6,5,-80),78,25],[star(83,76,15,6.2,5,-100),83,76]];
addIcon('starcluster','Star trio','stars','#ff8fb3',PP(CL.map(s=>s[0])),(c,u)=>{const t=ramp(c);return ridge(CL,1.5,t)+glint(41,57,12,t(.95))+glint(78,25,7,t(.95))});

const S4=star(50,51,41,17.5),RB='M4 71A49 15 -24 1 1 96 29A49 15 -24 1 1 4 71Z',RI='M12 68A41 9 -24 1 0 88 32A41 9 -24 1 0 12 68Z',FR='M4 71A49 15 -24 0 0 96 29L88 32A41 9 -24 0 1 12 68Z';
addIcon('orbitstar','Orbit star','stars','#8f7bff',P(S4)+FR,(c,u)=>{const t=ramp(c);return grad(u+'a',FACE(t),12,88)+grad(u+'b',[[0,t(-.3)],[.35,t(.9)],[.6,t(.2)],[1,t(-.5)]],70,30,5,95)
 +fill(RB+RI,t(-.55),' fill-rule="evenodd"')+solid([S4],1.5,5,t,u+'a',[.5,.866,60])+fill(FR,`url(#${u}b)`,` stroke="${t(-.8)}" stroke-width="1.6" stroke-linejoin="round"`)});

const B1=pts('60,2 17,55 43,55 32,98 84,39 56,39 74,2'),BS=[.5,.866,57];
addIcon('bolt','Bolt','thunder','#ffc21f',P(B1),(c,u)=>{const t=ramp(c);return grad(u+'a',FACE(t),4,92)+solid([B1],1.6,4.6,t,u+'a',BS)});


const CD='M22 61A18.5 18.5 0 0 1 18 25A17 17 0 0 1 37 13A22 22 0 0 1 72 17A17 17 0 0 1 85 28A17 17 0 0 1 80 61Z',B3=pts('50,45 31,71 46,71 39,98 70,62 54,62 65,45');
addIcon('storm','Storm cloud','thunder','#8fa6c9','M22 61A18.5 18.5 0 0 1 18 25A17 17 0 0 1 37 13A22 22 0 0 1 72 17A17 17 0 0 1 85 28A17 17 0 0 1 80 61H58L67 45H49L37 61Z'+P(pts('35,65 31,71 46,71 39,98 70,62 57,64')),(c,u)=>{const t=ramp(c);return grad(u+'a',[[0,t(.75)],[.5,t(0)],[1,t(-.55)]],8,62,40,56)+grad(u+'b',[[0,t(.95)],[1,t(.35)]],45,95)
 +fill(CD,t(-.8))+fill('M23 59A16.5 16.5 0 0 1 19.5 27A15 15 0 0 1 38 15A20 20 0 0 1 70.5 19A15 15 0 0 1 83 30A15 15 0 0 1 79 59Z',`url(#${u}a)`)
 +fill('M23 59A16.5 16.5 0 0 1 9 38Q14 52 28 49Q34 56 45 51Q58 57 66 49Q82 53 92 40A15 15 0 0 1 79 59Z',t(-.5))
 +`<path d="M37 34A13 13 0 0 1 60 25M64 36A11 11 0 0 1 82 35M16 41A10 10 0 0 1 30 34" fill="none" stroke="${t(.9)}" stroke-width="2.6" stroke-linecap="round"/>`+solid([B3],1.5,2.2,k=>t(k>-.7?k+.35:k),u+'b')});

const FK=pts('60,1 79,1 64,27 77,27 71,37 85,46 83,54 97,89 73,60 75,51 65,46 59,54 71,54 34,99 45,66 31,66 48,40 39,40 32,44 33,51 9,69 21,49 19,41 41,29');
addIcon('forked','Forked lightning','thunder','#b48bff',P(FK),(c,u)=>{const t=ramp(c);return grad(u+'a',[[0,t(.6)],[.45,t(.15)],[1,t(-.3)]],4,96)+solid([FK],1.4,2.7,t,u+'a')});

const at=(r,a)=>f(50+r*Math.cos(a*Math.PI/180))+' '+f(50+r*Math.sin(a*Math.PI/180)),arc=(a,b,R,r)=>`M${at(R,a)}A${R} ${R} 0 0 1 ${at(R,b)}L${at(r,b)}A${r} ${r} 0 0 0 ${at(r,a)}Z`;
const RG=(R,r,e=0)=>arc(115+e,260-e,R,r)+arc(-63+e,88-e,R,r),B4=pts('57,1 25,55 44,55 36,99 76,42 56,42 69,1');
addIcon('boltring','Bolt badge','thunder','#ffd23f',RG(46,34)+P(B4),(c,u)=>{const t=ramp(c);return grad(u+'a',FACE(t),4,92)+grad(u+'b',[[0,t(.85)],[.5,t(0)],[1,t(-.55)]],15,85,20,80)+grad(u+'c',[[0,t(-.55)],[.5,t(-.2)],[1,t(.7)]],20,80,25,75)
 +fill(RG(46,34),t(-.8))+fill(RG(44.6,41,2),`url(#${u}b)`)+fill(RG(41.1,38.4,2),`url(#${u}a)`)+fill(RG(38.5,35.4,2),`url(#${u}c)`)+solid([B4],1.5,3.8,t,u+'a',BS)});

const S5=star(50,53,48,21),B5=move(B1,1,0,8,.98);
// The star parts that show beside the bolt: past edge i of the bolt by g, or inside it when s is -1.
const past=(a,i,g=2.5,s=1)=>{const p=B5[i],n=norm(p,B5[(i+1)%7],turn(B5));return cut(a,-n[0]*s,-n[1]*s,-(n[0]*p[0]+n[1]*p[1]+g)*s)};
addIcon('starbolt','Star bolt','thunder','#ff5a36',PP([B5,past(S5,0),past(past(S5,1),2),past(past(S5,3),4,2.5,-1),past(past(S5,4),5)]),(c,u)=>{const t=ramp(c);return grad(u+'a',[[0,t(.95)],[1,t(.4)]],4,92)+ridge([[S5,50,53]],1.5,k=>t(k*.7-.25))+solid([B5],2,3,k=>t(k>-.7?k+.3:k),u+'a')});

// One long tapering bolt that curls round in a ring: [angle, radius, half width].
const ZG=(m=>{const o=[],n=[];m.forEach(([a,r,w])=>{const q=(a-75)*Math.PI/180,A=q+w*.014,B=q-w*.014;o.push([50+(r+w)*Math.cos(A),50+(r+w)*Math.sin(A)]);if(w)n.unshift([50+(r-w)*Math.cos(B),50+(r-w)*Math.sin(B)])});return [...o,...n].map(p=>p.map(Math.round))})([[0,46,0],[13,42,4.5],[34,41.5,6],[56,46,7],[65,31.5,7],[100,39.5,7],[137,46,7],[146,31.5,7],[181,39.5,7],[218,46,7],[227,31.5,7],[262,39.5,7],[298,46,6.5],[307,32,6],[328,36,4.5],[353,38,0]]);
addIcon('ring','Electric ring','thunder','#3fe0ff',P(ZG),(c,u)=>{const t=ramp(c);return grad(u+'a',[[0,t(.75)],[1,t(.1)]],10,90)+solid([ZG],1.4,2.6,t,u+'a')});

const SB=[move(pts('60,2 75,2 64,24 51,28 42,24'),2,0,4),pts('39.5,27 50,32 62,28 56,40 48,46 27,43'),pts('24,46 45,49.5 38,55 17,55'),move(pts('60,40 85,39 67,59 52,46'),3,0,3),pts('49,49.5 65,62 32,99 43,55')],CH=[[pts('24,21 34,25 25,34'),27,26],[pts('74,67 84,70 73,80'),76,72]];
addIcon('shatter','Shattered bolt','thunder','#ffae2b',PP(SB)+PP(CH.map(a=>a[0])),(c,u)=>{const t=ramp(c);return grad(u+'a',FACE(t),4,92)+ridge(CH,1.2,t)+solid(SB,1.2,2.6,t,u+'a')});

const AR=pts('4,36 52,36 52,11 97,50 52,89 52,64 4,64 17,50');
// the same helpers for the later stars and bolts at the end of this file
addIcon.kit={B1K:B1,P,PP,pts,star,move,inset,cut,ramp,fill,grad,FACE,bevel,solid,ridge,glint};
addIcon('arrow','Arrow','classic','#ff7a2f',P(AR),(c,u)=>{const t=ramp(c);return grad(u+'a',FACE(t),14,86)+solid([AR],1.7,6,t,u+'a',[.2,1,58])});

const orb=(id,t,x,y,r,a)=>`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="${t(a)}"/><stop offset=".5" stop-color="${t(0)}"/><stop offset="1" stop-color="${t(-.55)}"/></radialGradient>`;
const MN='M62 5A46 46 0 1 0 95 65A35.5 35.5 0 1 1 62 5Z';
addIcon('moon','Moon','classic','#f4d47c',MN,(c,u)=>{const t=ramp(c),cr=(x,y,r)=>`<circle cx="${f(x+r*.16)}" cy="${f(y+r*.2)}" r="${r}" fill="${t(.75)}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${t(-.42)}"/><circle cx="${f(x+r*.18)}" cy="${f(y+r*.22)}" r="${f(r*.74)}" fill="${t(-.16)}"/>`;
 return orb(u+'a',t,20,34,74,.75)+fill(MN,t(-.8))+fill('M56 7.6A43.8 43.8 0 1 0 90 70A37.5 37.5 0 0 1 56 7.6Z',`url(#${u}a)`)+fill('M56 7.6A37.5 37.5 0 0 0 90 70A41 41 0 0 1 56 7.6Z',t(-.5))+cr(20,41,5.5)+cr(23,64,7.5)+cr(47,81,6)+cr(35,25,3.6)+cr(37,69,2.6)+cr(66,86,2.8)+cr(13,54,2.2)});

const DM=pts('29,10 71,10 96,37 50,94 4,37');
addIcon('diamond','Diamond','classic','#7fd8ff',PP([DM,...['10,36 90,36 88,39 12,39','31.5,34 48.8,12 51.2,12 68.5,34 65,34 50,16 35,34','32,41 35.5,41 50,80 64.5,41 68,41 50,88'].map(pts)]),(c,u)=>{const t=ramp(c),F=[['30,12 50,12 32,37',.35],['50,12 32,37 68,37',.8],['70,12 50,12 68,37',.1],['30,12 6.5,37 32,37',.6],['70,12 93.5,37 68,37',-.3],['6.5,38 32,38 50,91',.15],['32,38 68,38 50,91',-.1],['68,38 93.5,38 50,91',-.55],['32,38 50,38 41,58',.7],['50,38 68,38 59,58',.3],['50,91 41,58 50,38',-.4],['19,38 32,38 41,64',.55],['81,38 68,38 59,64',-.2]];
 return fill(P(DM),t(-.8))+F.map(([p,k])=>fill(P(pts(p)),t(k))).join('')+glint(33,22,12,t(1))});

const MO='M20 53Q50 64 80 53Q77 83 50 83Q23 83 20 53Z',EY=(x,r,q)=>`M${x} ${36-q}A${r} ${q} 0 1 0 ${x+.01} ${36-q}Z`;
addIcon('smile','Smile','classic','#ffd63a','M50 4A46 46 0 1 0 50.01 4Z'+EY(35,6.5,11)+EY(65,6.5,11)+MO,(c,u)=>{const t=ramp(c),n=lum(c)<.25,k=t(n?.8:-.88),w=t(n?-.85:.95);
 return orb(u+'a',t,36,26,72,.55)+grad(u+'b',[[0,t(.85)],[.5,t(0)],[1,t(-.6)]],15,85,20,80)+`<circle cx="50" cy="50" r="46" fill="${t(-.88)}"/><circle cx="50" cy="50" r="44.2" fill="url(#${u}b)"/><circle cx="50" cy="50" r="40.5" fill="url(#${u}a)"/>`
 +fill('M17 34Q26 13 50 12.5Q74 13 83 34Q68 22 50 22Q32 22 17 34Z',t(.9),' opacity=".5"')+fill(EY(35,6.5,11)+EY(65,6.5,11)+MO,k)+fill('M24 57.5Q50 67 76 57.5L74.5 64Q50 72 25.5 64Z',w)+fill('M34 77Q50 66 66 77Q59 81 50 81Q41 81 34 77Z',t(-.4))+fill(EY(33,2.2,3.6)+EY(63,2.2,3.6),w)});
}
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

// adds the mirrored half to a path of absolute points
const stMir=d=>d+d.replace(/(-?[\d.]+) (-?[\d.]+)/g,(_,x,y)=>stN(100-x)+' '+y);
const ST_WG='M37 41C31 26 20 17 2 15C3 22 6 26 10 29C7 30 5 30 3 30C5 37 10 41 15 43C12 45 10 45 8 45C11 51 17 54 22 55C20 57 18 58 16 58C21 64 29 66 37 63Z';
// a pair of wings in palette b; gradient u+'b' colours them
const stWings=(u,b,T)=>stL(u+'b',.4,1,[0,'#fffdf6'],[.5,b.m],[1,b.s])+stFlip(u,(T?`<g transform="${T}">`:'<g>')+stF(ST_WG,`url(#${u}b)`,stO(b.k,2.6))
  +stF('M10 29C18 33 26 38 32 46C25 43 19 43 15 43C22 45 28 49 32 54C29 53 26 54 22 55C27 56 31 58 34 62C38 56 38 46 34 42C27 34 19 30 10 29Z',b.s)
  +stF(stT([10,29,24,30,34,45,1.3],[15,43,26,43,34,53,1.2],[22,55,29,55,35,61,1.1],[7,20,20,23,29,34,.8],[9,35,17,37,24,41,.7],[14,49,20,50,26,53,.7]),b.k)+stF(stT([7,17.5,22,20,32,34,1.2]),'#fff')+'</g>');
const ST_WH='M50 90C36 78 28 68 28 56C28 46 35 40 42 41C46 42 49 45 50 49C51 45 54 42 58 41C65 40 72 46 72 56C72 68 64 78 50 90Z';
addIcon('wingheart','Winged heart','street','#e0243a',ST_WH+stMir('M34 39C29 26 20 17 2 15C3 22 6 26 10 29C7 30 5 30 3 30C5 37 10 41 15 43C12 45 10 45 8 45C11 51 17 54 22 55C20 57 18 58 16 58C19 61.5 22 63 26 64C23.5 55 25 44 34 39Z'),(c,u)=>{const p=stP(c),b=stP(p.l>.8?'#cfd2d8':ST_BONE);return stR(u+'a',.3,.26,.85,[0,p.h],[.4,p.m],[1,p.s])
 +stWings(u,b)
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
addIcon('dagger','Dagger','street','#c8262c','M50 2C54 2 57 5 57 9C57 11 56 13 55 14L55.5 29C62 31 68 30 71 27C75 23 81 27 79 32C77 38 70 40 62 40L38 40C30 40 23 38 21 32C19 27 25 23 29 27C32 30 38 31 44.5 29L45 14C44 13 43 11 43 9C43 5 46 2 50 2ZM39 43L61 43L61 46.5L39 56ZM5 50L12 57C26 66 38 61 50 55C62 49 74 46 88 53L97 60L91 66L95 74L88 68C74 61 62 64 50 70C38 76 26 81 12 72L3 65L9 59ZM39.5 78.5L60.5 69L60 76L50 98L41 80Z',(c,u)=>{const p=stP(c),b=stP(ST_STEEL),g=stP('#d9a441');return stL(u+'a',.25,1,p.h,p.m,p.s)+stL(u+'b',1,.3,g.w,g.m,g.d)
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
const ST_MIST=[[35,13,2.6],[27,8,2.2],[27,18,3],[18,12,3.4],[17,23,2.6],[8,8,2.6],[8,18,3],[9,28,2],[35,20,1.6],[22,29,1.5],[1,13,1.7],[2,24,1.5]];
addIcon('spraycan','Spray can','street','#19b5c9',stTurn('M43 8L57 8L57 21L43 21ZM41 24L59 24C60 29 70 30 70 36.5L30 36.5C30 30 40 29 41 24ZM30 40L70 40L70 92C60 98 40 98 30 92ZM33.5 54L66.5 54L66.5 71C66.5 76 61 76 61 71C61 67 57 67 57 71L57 80C57 85 51 85 51 80L51 72C51 68 47 68 47 72L47 74C47 79 41 79 41 74L41 70C41 66 38.5 66 38.5 70C38.5 75 33.5 75 33.5 70Z'+ST_MIST.map(([x,y,r])=>(r*=1.35,`M${x-r} ${y}L${x} ${y-r}L${x+r} ${y}L${x} ${y+r}Z`)).join(''),12,.88,8,4),(c,u)=>{const p=stP(c),b=stP(ST_STEEL);return stL(u+'a',1,0,p.s,p.h,[.32,p.w],[.42,p.m],[.7,p.m],p.d)+stL(u+'b',1,0,b.d,b.w,[.4,b.m],b.d)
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
// Animals and nature. Tattoo-flash drawings: dark line work, one lit side, one shadow side.
{
const f1=v=>+v.toFixed(1);
const p=(d,f,x='')=>`<path d="${d}" fill="${f}"${x}/>`;
const l=(d,s,w,x='')=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}"${x}/>`;
const ol=(d,f,s,w)=>p(d,f,` stroke="${s}"`+(w?` stroke-width="${w}"`:''));
const stops=a=>a.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('');
const lg=(id,x,y,X,Y,a)=>`<linearGradient id="${id}" x1="${x}" y1="${y}" x2="${X}" y2="${Y}">${stops(a)}</linearGradient>`;
const rg=(id,x,y,r,a)=>`<radialGradient id="${id}" cx="${x}" cy="${y}" r="${r}">${stops(a)}</radialGradient>`;
const flip=(id,m)=>`<g id="${id}">${m}</g><use href="#${id}" transform="matrix(-1 0 0 1 100 0)"/>`;
// k line, d deep shadow, m shadow, b base, h light, w highlight. Very dark colours are lifted so the form still shows.
const tones=c=>lum(c)<.2?{k:shade(c,-.85),d:shade(c,-.35),m:shade(c,.06),b:shade(c,.2),h:shade(c,.45),w:shade(c,.8)}:{k:shade(c,-.86),d:shade(c,-.56),m:shade(c,-.28),b:c,h:shade(c,.35),w:shade(c,.8)};
const add=(k,n,g,c,flat,draw)=>addIcon(k,n,g,c,flat,(c,u)=>'<g stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+draw(tones(c),u,c)+'</g>');
// Tubes: a smooth centre line with a radius, for bodies, tails and stems.
const spl=(P,N)=>{const S=[],n=P.length-1,g=i=>P[Math.max(0,Math.min(n,i))];for(let i=0;i<=N;i++){const t=i/N*n,k=Math.min(n-1,Math.floor(t)),u=t-k,a=g(k-1),b=g(k),c=g(k+1),d=g(k+2),q=j=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(3*b[j]-a[j]-3*c[j]+d[j])*u*u*u);S.push([q(0),q(1),b[2]+(c[2]-b[2])*u])}
 return S.map((s,i)=>{const a=S[Math.max(0,i-1)],b=S[Math.min(N,i+1)],x=b[0]-a[0],y=b[1]-a[1],h=Math.hypot(x,y)||1;return [...s,-y/h,x/h]})};
const off=(S,k)=>S.map(s=>[s[0]+s[3]*s[2]*k,s[1]+s[4]*s[2]*k]);
// Smooth and straight lines through points, written as short relative commands.
const J=(...v)=>v.map(f1).join(' ').replace(/ -/g,'-');
const thru=A=>{let [x,y]=A[0].map(f1),d=`M${J(x,y)}`;for(let i=1;i<A.length-1;i++){const q=A[i],n=A[i+1],e=i===A.length-2?n:[(q[0]+n[0])/2,(q[1]+n[1])/2],a=f1(e[0]-x),b=f1(e[1]-y);d+='q'+J(q[0]-x,q[1]-y,a,b);x+=a;y+=b}return d};
const band=(S,a,b)=>thru(off(S,a))+'L'+thru(off(S,b).reverse()).slice(1)+'Z';
const poly=A=>{let [x,y]=A[0].map(f1),d=`M${J(x,y)}`;for(const q of A.slice(1)){const a=f1(q[0]-x),b=f1(q[1]-y);d+='l'+J(a,b);x+=a;y+=b}return d};

// Flat silhouettes, built from the same outlines. mir adds the mirrored half, sym closes a half outline into a whole one,
// ab turns the short relative commands into absolute ones, disc is a circle or ellipse.
const mir=d=>d+d.replace(/(-?[\d.]+) (-?[\d.]+)/g,(m,x,y)=>f1(100-x)+' '+y);
const sym=d=>{const q=d.replace(/49\.7/g,'50').match(/-?[\d.]+ -?[\d.]+/g);return `M${q[0]}C${q.slice(1).join(' ')}C`+q.slice(0,-1).reverse().map(v=>{const [x,y]=v.split(' ');return f1(100-x)+' '+y}).join(' ')+'Z'};
const ab=d=>{let x=0,y=0,o='';for(const [,k,v] of d.matchAll(/([MLZql])([^MLZql]*)/g)){const n=(v.match(/-?[\d.]+/g)||[]).map(Number),a=k==='q'||k==='l'?n.map((e,i)=>f1(e+(i%2?y:x))):n;o+=k.toUpperCase()+a.join(' ');if(a.length)[x,y]=a.slice(-2)}return o};
const disc=(x,y,a,b=a)=>`M${f1(x-a)} ${y}A${a} ${b} 0 1 0 ${f1(x+a)} ${y}A${a} ${b} 0 1 0 ${f1(x-a)} ${y}Z`;

add('snake','Snake','wild','#5fbf4a','M4 84C4 77 8 74 12 73.6C24 86 72 86 84 73.6C88 75 90 78 90 84C90 95 74 97 47 97C20 97 4 95 4 84ZM11 68C11 63 14 60.6 18 60C26 71 74 71 82 60C84 62 85 65 85 68C85 77 72 79.6 48 79.6C24 79.6 11 77 11 68ZM20 57C20 48 30 45 50 45H56C60 42 58 38 52 35C42 31 34 26 34 17C34 7 44 3 53 3C62 3 68 7 76 8C85 9 91 12 91 16C91 20 87 21 82 20L79 29L75.6 20C70 20 64 20 60 22C68 26 80 28 81 33C78 37 72 34 67 33C73 38 75 44 74 49C79 51 80 54 80 57C74 67 26 67 20 57ZM58 13.6C62 15 67 15 71 13C67 9 61 9 58 13.6ZM92 82C95 76 95 70 91 64C99 70 100 82 92 90Z',(t,u,c)=>{const g=`url(#${u}a)`,tg='M66 25C76 23 82 28 89 25L96 21M89 25L96 29';
 const mark=(x,y,A,B,g)=>{const a=[],b=[];for(let i=0;i<9;i++){const q=-1.3+i*.325,X=x+A*Math.sin(q),Y=y+g*Math.cos(q);a.push([X,Y+(i%2?B:.3)]);b.unshift([X,Y-(i%2?B:.3)])}return poly([...a,...b])+'Z'};
 const N=spl([[60,60,7.4],[68,50,7.4],[67,39,7.4],[53,31,7],[43,22,6.8],[46,13,6]],7);
 return lg(u+'a',0,0,0,1,[[0,t.h],[.4,t.b],[1,t.d]])
 +ol(band(spl([[80,86,5],[91,83,4],[95,73,2.6],[91,65,.6]],3),1,-1),t.m,t.k)
 +ol('M4 84C4 73 12 71 47 71C82 71 90 73 90 84C90 95 74 97 47 97C20 97 4 95 4 84Z',g,t.k)+p(mark(47,82,41,4.6,6),t.d)
 +ol('M11 69C11 58 20 57 48 57C76 57 85 58 85 69C85 79 72 82 48 82C24 82 11 79 11 69Z',g,t.k)+p(mark(48,67,35,4.4,6),t.d)
 +ol('M20 60V55C20 47 32 45 50 45C68 45 80 47 80 55V60Z',t.d,t.k)
 +ol(band(N,1,-1),t.b,t.k)+p(band(N,.05,-.95),t.d)+l(N.slice(2,-2).map(q=>poly([-.1,-.85].map(k=>[q[0]+q[3]*q[2]*k,q[1]+q[4]*q[2]*k]))).join(''),t.h,1.2)+l(thru(off(N.slice(0,10),.6)),t.w,1.3)
 +ol('M20 54C26 62 74 62 80 54C81 64 68 68 50 68C32 68 19 64 20 54Z',g,t.k)
 +l('M12 78C20 81 34 82 44 82M19 63C26 66 38 67 46 67',t.w,1.2)
 +l(tg,t.k,3.4)
 +ol('M44 22C50 30 59 31 66 32C72 33 77 37 81 34C82 30 76 28 70 26C64 24 60 22 57 17Z',t.m,t.k)+p('M56 21L82 19C78 24 72 27 68 26C62 25 58 24 56 21Z','#7a1424')
 +l(tg,'#ff4d5e',1.5)
 +ol('M35 20C33 9 42 3 53 3C62 3 68 7 76 8C85 9 91 12 91 16C91 20 87 21 82 20C74 19 66 21 58 22C52 27 43 29 38 26C36 24 35 22 35 20Z',g,t.k)
 +ol('M82 19.6C83 24 81 28 78.5 30C77 27 76 23 76.6 19.4Z','#fff',t.k,1)
 +ol('M57 13C60 8 67 8 71 13C67 15 61 15 57 13Z','#ffe36b',t.k,1.5)+l('M64 10.4V13.6',t.k,1.8)+l('M42 10C46 6 52 5.6 56 6.4',t.w,1.8)+l('M85 13H86M40 18C43 19 45 21 45 24M47 15C50 16 51 18 51 21',t.k,1.2)});

add('butterfly','Butterfly','wild','#ff8a2b',sym('M50 28C52 28 54 31 53 37C60 23 76 7 96 8C99 22 94 42 82 50C86 54 88 60 87 67C87 75 82 82 78 84C79 90 76 97 71 96C67 95 68 88 65 84C58 78 55 69 53 62C53 69 52 74 50 78')+mir('M57 43C60 36 65 29 70 25C70 33 67 40 63 46ZM73 23C77 20 81 17 86 16C87 20 87 23 86 27L71 33ZM71 36L85 30C83 36 80 40 76 43C73 45 70 46 66 46.6ZM57 56C63 55 69 57 74 60L65 61ZM68 64L80 62C82 67 80 72 77 74ZM60 61L65 64L73 76C67 74 62 68 60 61Z'),(t,u,c)=>{const dot=(x,y,r)=>`M${x-r} ${y}A${r} ${r} 0 1 0 ${x+r} ${y}A${r} ${r} 0 1 0 ${x-r} ${y}Z`;
 return rg(u+'a',0,.8,1.1,[[0,t.d],[.3,t.b],[.75,t.h],[1,t.b]])+lg(u+'b',0,0,1,0,[[0,t.k],[.35,t.h],[.6,t.m],[1,t.k]])
 +flip(u+'c',ol('M52 52C66 50 82 56 86 66C89 76 82 82 78 84C79 90 76 97 71 96C67 95 68 88 65 84C58 78 52 68 51 58Z',t.k,t.d,1.1)
  +p('M54 54C66 53 78 58 81 66C82 73 77 77 71 78C62 74 55 65 54 54Z',`url(#${u}a)`)
  +ol('M51 44C58 26 76 7 96 8C99 22 94 42 82 50C72 56 58 56 51 50Z',t.k,t.d,1.1)
  +p('M54 45C61 31 73 18 86 15C89 25 84 38 76 45C68 50 60 51 54 49Z',`url(#${u}a)`)
  +l('M53 47L70 30M70 30C74 26 80 18 85 13M70 30C76 28 84 25 90 24M70 30C74 34 80 38 86 40M66 34C68 40 71 46 76 51M60 40C62 44 64 48 66 52M54 55C62 60 70 66 82 66M55 57C62 64 68 72 72 80M66 61C72 60 78 60 82 58',t.k,1.3)
  +p(dot(91,13,1.7)+dot(92.6,20,1.4)+dot(91.4,27,1.4)+dot(88.6,34,1.4)+dot(84.4,41,1.3)+dot(79,46.6,1.2)+dot(84,65,1.5)+dot(82.6,72,1.4)+dot(77,79,1.3)+dot(71.6,91,1.5),t.w)
  +l('M58 38C64 28 72 21 79 18',t.w,1)
  +l('M51 31C54 22 58 15 66 12',t.k,1.8)+l('M51 31C54 22 58 15 66 12',t.h,.7)+p(dot(66,12,1.8),t.h))
 +ol('M50 29C54 29 55 33 53.6 36C56 40 56 48 53.6 52C54.6 60 53 72 50 78C47 72 45.4 60 46.4 52C44 48 44 40 46.4 36C45 33 46 29 50 29Z',`url(#${u}b)`,t.k,1.6)
 +l('M46.4 36H53.6M46.4 52H53.6M46.4 57H53.6M46.8 62H53.2M47.4 67H52.6',t.k,1.1)});

const WOLF='M49.7 21C54 19 57 19 60 20C64 13 72 6 80 3C86 13 88 24 86 33C90 39 95 46 97 56C94 54 91 53 88 53C91 58 94 64 94 71C91 68 88 66 85 66C87 71 87 77 85 83C82 79 79 77 75 77C76 82 74 88 71 91C69 88 66 87 63 87C61 92 56 96 49.7 97';
add('wolf','Wolf','wild','#9fb2c8',sym(WOLF)+mir('M57.4 51.4C61 47 67 43.6 75 42.6C73 48 67 52.6 57.4 51.4ZM66 24C69 19 73 14 77 12C80 19 80 26 78 32L72 29ZM56 83L60 82L58 90ZM57 58C62 62 69 61 74 57C72 64 66 68 61 68Z')+'M41 70C45 67 55 67 59 70C59 75 54 79 50 80C46 79 41 75 41 70Z',(t,u,c)=>{
 return lg(u+'a',0,0,0,1,[[0,t.h],[.5,t.b],[1,t.m]])
 +flip(u+'b',ol(WOLF,`url(#${u}a)`,t.k)
  +p('M64 23C68 17 73 12 78 9C82 18 82 27 79 35L72 31Z',t.k)+p('M66 25C69 20 72 17 75 15C76 22 75 28 72 31Z',t.m)
  +p('M86 33C90 39 95 46 97 56C94 54 91 53 88 53C91 58 94 64 94 71C91 68 88 66 85 66C87 71 87 77 85 83C82 79 79 77 75 77C78 70 78 65 76 60C80 58 83 50 81 42Z',t.m)
  +p('M49 22L55 30L53 50L58 63L49 68Z',t.h)
  +p('M56 57C62 61 70 59 77 53C78 57 80 60 82 62C79 62 78 62 77 63C78 66 78 69 77 72C75 71 73 71 71 71C70 75 67 78 64 79L58 74L60 66Z',t.w)
  +p('M53 49L60 41C66 37 73 35 81 35C80 40 78 44 75 47C71 52 64 55 58 55Z',t.d)
  +ol('M57.4 51.4C61 47 67 43.6 75 42.6C73 48 67 52.6 57.4 51.4Z','#ffd84a',t.k,1.4)+`<circle cx="67" cy="47.4" r="2.4" fill="${t.k}"/><circle cx="66.2" cy="46.4" r=".8" fill="#fff"/>`
  +p('M49 84C58 84 64 82 70 79C68 83 65 86 63 87C61 92 56 96 49 97Z',t.d)+p('M56 83L60.5 82L58.6 90Z','#fff')
  +l('M55 27C56 30 56 33 55 36M61 26C60 30 62 34 65 35M58 60C59 63 60 67 60 70M64 68L65 68M66 72L67 72',t.k,1.2)+l('M85 40C88 44 90 47 91 50M83 52C86 56 88 60 89 64M80 66C81 69 82 72 82 75M70 80C71 82 71 84 70 86',t.h,1.3))
 +ol('M41 70C45 67 55 67 59 70C59 75 54 79 50 80C46 79 41 75 41 70Z',t.k,t.k,1.4)+l('M44 71C47 69.4 51 69.4 53 70',t.h,1.4)
 +l('M50 80V85C56 85 64 83 70 78M50 85C44 85 36 83 30 78',t.k,1.8)});

const TIGER='M49.7 9C57 8 63 10 67 13C71 3 87 2 91 13C93 21 89 27 86 30C92 40 94 50 91 57C93 61 96 65 97 70C94 68 92 68 89 69C91 73 92 78 91 82C88 79 85 78 82 79C82 84 80 89 77 92C75 88 73 87 70 86C64 95 57 97 49.7 97';
add('tiger','Tiger','wild','#ff9a2e',sym(TIGER)+mir('M72 15C75 8 84 8 86 15C87 20 84 24 81 25C79 21 76 18 72 15ZM54 12C58 15 58 21 53 27C55 21 55 17 54 12ZM60 13C67 17 66 24 57 28C62 23 63 18 60 13ZM56 43C60 37 70 33 79 35C76 42 67 47 56 43ZM88 45C83 45 79 48 77 52C81 50 85 50 89 51ZM90 59C85 57 80 59 76 63C81 61 86 62 91 63ZM88 69C84 68 79 70 76 74C81 72 85 73 88 75ZM58 66L64 67.6L61 78ZM58 88.6L61.6 80L64 85.4Z')+sym('M50 62C56 60.4 62 62 69 66C73 74 70 87 60 91C56 93 53 93 50 93')+'M41 47C46 45 54 45 59 47C58 52 54 55 50 56C46 55 42 52 41 47ZM42 90C42 80 58 80 58 90C54 92 46 92 42 90Z',(t,u,c)=>{
 return lg(u+'a',0,0,0,1,[[0,t.h],[.45,t.b],[1,t.m]])
 +flip(u+'b',ol(TIGER,`url(#${u}a)`,t.k)
  +p('M72 15C75 8 84 8 86 15C87 20 84 24 81 25C79 21 76 18 72 15Z',t.k)
  +p('M56 33C62 26 74 25 79 31C76 34 70 32 66 33Z M70 54C78 54 85 56 91 57C93 61 96 65 97 70C94 68 92 68 89 69C91 73 92 78 91 82C88 79 85 78 82 79C82 84 80 89 77 92C75 88 73 87 70 86C72 76 73 64 70 54Z',t.w)
  +p('M49 11L53 16L49 27ZM54 12C58 15 58 21 53 27C55 21 55 17 54 12ZM60 13C67 17 66 24 57 28C62 23 63 18 60 13ZM86 31C80 33 77 38 76 43C80 39 84 38 88 38ZM91 45C85 44 80 47 77 52C82 50 87 50 92 51ZM91 58C86 56 80 58 76 63C82 61 87 62 93 63ZM89 69C84 67 79 69 76 74C81 72 86 73 90 75ZM79 80C76 79 74 81 72 85C75 83 78 84 80 85Z',t.k)
  +p('M54 42C58 36 70 31 80 34C78 42 68 48 57 46Z',t.k)+p('M59 42.6C63 38.6 70 36.4 76 37C73 42.4 65 45 59 42.6Z','#ffe36b')+`<circle cx="67.4" cy="40.4" r="2.6" fill="${t.k}"/><circle cx="66.4" cy="39.4" r=".9" fill="#fff"/>`
  +p('M49 61C56 60 62 62 69 66C72 74 69 86 60 91C56 93 53 93 49 93Z',t.k)
  +p('M49 78C56 77 61 81 60 87C57 91 53 91 49 91Z','#d8485a')
  +p('M57 62L66 65C65 72 63 77 61 79C58 74 57 68 57 62ZM58 91C58 86 59 82 61 79.6C64 82 65 85 64 88ZM49 62H53L52 66H49Z','#fff')
  +ol('M50 53C56 50 66 50 71 57C72 63 68 67 62 66C57 66 53 65 50 62Z',t.w,t.k,1.6)
  +l('M60 58L61 58M64 57L65 57M62 61.6L63 61.6',t.k,1.5))
 +ol('M41 47C46 45 54 45 59 47C58 52 54 55 50 56C46 55 42 52 41 47Z','#e8788a',t.k,1.6)+l('M44 48.6C47 47.4 51 47.4 53 48','#fff',1.1)+l('M50 56V62M43 45C43 39 42 35 40 31M57 45C57 39 58 35 60 31',t.k,1.5)});

add('wings','Wings','wild','#f2efe6',mir('M52.6 48C50 32 58 12 74 5C82 1 88 4 87 9C91 14 95 20 96 27C93 28 91 28 89 28C92 34 93 40 91 45C88 45 86 44 84 42C86 47 87 51 85 55C82 55 80 53 78 51C80 56 81 60 80 64C77 64 74 61 72 58C73 64 73 70 71 74C68 72 66 69 65 65C66 72 65 79 62 84C59 81 58 77 57 73C57 81 55 89 51.6 95C51 80 53 64 52.6 48ZM58 50C60 56 61 62 61 69C63 62 62 55 60 48ZM62 44C65 49 67 54 68 60C69 54 67 47 64 41ZM66 35C70 40 73 45 76 51C76 45 72 37 68 31ZM70 26C75 30 79 35 83 41C82 34 77 27 72 22ZM75 17C80 20 84 23 88 27C86 21 82 16 77 14Z'),(t,u,c)=>{let a='',v='';
 const fe=(x,y,ang,L,w)=>{const q=ang*Math.PI/180,C=Math.cos(q),Z=Math.sin(q),o=(...a)=>J(...a.flatMap(([i,j])=>[i*C-j*Z,i*Z+j*C]));a+=`<path d="M${J(x,y)}c${o([L*.4,-w*1.2],[L*.85,-w],[L,w*.5])}c${o([-L*.2,w*.5],[-L*.7,w*.6],[-L,-w*.5])}"/>`;v+=`M${J(x+L*.4*C,y+L*.4*Z)}l${o([L*.48,w*.2])}`};
 const row=(n,F)=>{for(let i=0;i<n;i++)fe(...F(i/(n-1)))};
 row(8,q=>[57+21*q**.8,48-34*q**.7,96-66*q,47-25*q,4.6]);
 row(6,q=>[57+18*q**.8,44-31*q**.7,96-64*q,30-14*q,4.3]);
 row(5,q=>[57+15*q**.8,38-26*q**.7,98-62*q,18-7*q,4]);
 return lg(u+'a',0,0,.4,1,[[0,t.m],[.5,t.b],[1,t.h]])+flip(u+'b',`<g fill="url(#${u}a)" stroke="${t.k}" stroke-width="1.4" stroke-linejoin="round">${a}</g>`+l(v,t.d,.8)
 +ol('M53 50C50 34 56 14 73 5C81 1 87 4 86 9C78 9 71 14 67 21C62 29 62 42 58 51C56 53 54 53 53 50Z',t.b,t.k,1.6)+p('M57 50C61 41 60 28 66 20C70 14 76 9 84 8C78 7 70 10 64 18C58 27 59 40 57 50Z',t.m)+l('M55.4 42C54.6 30 60 16 73 8.6',t.w,1.6))});

add('scorpion','Scorpion','wild','#d8443a',mir('M71 27C64 20 66 8 76 2C74 8 75 13 78 16C81 13 85 9 85 3C93 11 92 24 83 29C79 31 74 30 71 27ZM60 33C65 33 69 32 72 30L76 32C72 36 66 38 61 38Z')+'M50 28C57 28 61 33 61 41C55 45 45 45 39 41C39 33 43 28 50 28ZM39 44C46 47.6 54 47.6 61 44V48C54 52 46 52 39 48ZM39.6 51C46 55 54 55 60.4 51L60 55C54 59 46 59 40 55ZM41 58C46 62 54 62 59 58C57 64 54 68 50 70C46 68 43 64 41 58ZM38 45L30 41L22 47L24 49L30.4 44.6L38 48ZM62 45L68 42L70.6 44.4L69.6 47L67.6 45.4L62 48ZM38 50L27 49L17 58L19 60L28 52.4L38 53ZM38 55L30 56L22 67L24 69L32 59L39 58ZM41 63L35 66L30 77L33 78L38 69L43 66ZM62 50L68 50V53L62 53ZM61 55.6L69 57L74 65L72 67L67 60L60 58.6ZM57 65L64 67L69 77L66 78L61 70L56 68ZM94 72C97 64 93 58 87 55C82 53 79 48 80 40C72 46 71 56 77 62C79 65 78 69 80 72C84 77 91 77 94 72Z'+disc(51,77,5.6)+disc(60,86,5.6)+disc(72,88.6,5.6)+disc(83,82,5.4),(t,u,c)=>{const g=`url(#${u}a)`;
 const T=spl([[52,68,7.6],[54,81,7],[65,89,6.4],[78,86,6],[86,75,5.4]],5),leg='M56 41L69 37L79 45M57 47L72 46L82 56M57 53L70 55L78 67M55 58L65 64L69 77',arm='M55 35C62 37 72 35 76 27';
 return rg(u+'a',.35,.3,.8,[[0,t.h],[.45,t.b],[1,t.d]])
 +flip(u+'b',l(leg,t.k,5.4)+l(leg,t.b,2.8)+l(arm,t.k,9)+l(arm,t.m,5.4)
  +ol('M71 27C64 20 66 8 76 2C74 8 75 13 78 16C81 13 85 9 85 3C93 11 92 24 83 29C79 31 74 30 71 27Z',g,t.k)+l('M71 22C69 17 70 12 72 8',t.w,1.5))
 +`<g fill="${g}" stroke="${t.k}" stroke-width="1.9">`+T.map(s=>`<ellipse cx="${f1(s[0])}" cy="${f1(s[1])}" rx="${f1(s[2]+1)}" ry="${f1(s[2]+1.4)}" transform="rotate(${Math.round(Math.atan2(s[4],s[3])*180/Math.PI)} ${f1(s[0])} ${f1(s[1])})"/>`).join('')
 +'<path d="M94 72C97 64 93 58 87 55C82 53 79 48 80 40C72 46 71 56 77 62C79 65 78 69 80 72C84 77 91 77 94 72Z"/><path d="M50 28C58 28 62 35 61 43C64 54 60 67 50 72C40 67 36 54 39 43C38 35 42 28 50 28Z"/></g>'
 +l('M39.6 45C46 48.6 54 48.6 60.4 45M39.6 51C46 55 54 55 60.4 51M40.6 57C46 61 54 61 59.4 57M43 63C48 67 52 67 57 63M50 31V40',t.k,1.5)
 +`<path d="M45 35.6h.1M55 35.6h.1" stroke="${t.k}" stroke-width="3.4"/>`+l('M43 32C44 30.8 46 30.4 47.6 30.4M43 49L46 50.2M43 55L46.4 56.4M45 61.4L48 62.6M82 60C79 57 78 54 78 51',t.w,1.4)});

const LEGS=[[[56,38],[70,27],[73,13],[69,3]],[[58,41],[78,36],[89,24],[95,10]],[[58,45],[77,50],[90,62],[97,78]],[[56,48],[70,64],[80,80],[82,97]]].map(a=>spl(a.map((q,i)=>[...q,[2.6,3,1.9,.5][i]]),5));
add('spider','Spider','wild','#e23b46',mir(LEGS.map(q=>ab(band(q.slice(q[0][1]>47?2:1),1,-1))).join('')+'M52 28C55 26 57 23 53.6 20C52.4 23 51 25 51 27.6Z')+disc(50,40,9.4,10)+disc(50,66.6,14.6,15)+'M50 55L56 60L52 67L57 75L50 79L43 75L48 67L44 60Z',(t,u,c)=>{
 return rg(u+'a',.35,.28,.8,[[0,t.w],[.25,t.h],[.55,t.b],[1,t.d]])
 +flip(u+'b',ol(LEGS.map(s=>band(s,1,-1)).join(''),t.b,t.k,1.8)+p(LEGS.map(s=>band(s,.1,.9)).join(''),t.d)+l(LEGS.map(s=>thru(off(s.slice(1,5),-.4))).join(''),t.h,.9)+ol('M51 32C55 27 57 23 53 20C52 23 50 26 48 30Z',t.b,t.k,1.4))
 +`<ellipse cx="50" cy="65" rx="16" ry="20" fill="url(#${u}a)" stroke="${t.k}" stroke-width="2"/><ellipse cx="50" cy="40" rx="10.6" ry="11" fill="url(#${u}a)" stroke="${t.k}" stroke-width="2"/>`
 +p('M50 52L57 58L52 66L58 76L50 82L42 76L48 66L43 58Z',t.k)
 +l('M50 36V48M50 42L44 38M50 42L56 38M50 45L45 47M50 45L55 47',t.k,1.2)
 +`<g fill="${t.k}"><circle cx="46.5" cy="33" r="1.7"/><circle cx="53.5" cy="33" r="1.7"/></g>`+l('M39 58C41 53 44 50 47 49',t.w,2)});

add('koi','Koi','wild','#f2542d','M37 11C29 4 17 4 11 10C6 16 9 27 19 32C23 34 27 34 30 32C29 24 31 17 37 11ZM40 14C54 18 72 34 75 50C75 60 70 70 62 75L53 72C54 62 50 54 44 49C38 43 33 38 32 33C31 25 34 18 40 14ZM46 15C56 8 72 5 91 11C81 14 81 20 79 26C74 26 70 26 66 28C60 22 54 18 46 15ZM29 38C17 40 8 49 7 64C14 58 22 59 29 61C31 55 34 53 38 50C34 46 31 42 29 38ZM74 63C78 66 80 70 80 74C76 72.6 72 72 69 72C71 70 73 67 74 63ZM51 74.6C40 75 26 77 13 90C24 87 34 88 40 97C44 92 50 88 55 84C62 92 76 98 92 90C80 84 72 78 65 76C60 79 56 78 51 74.6Z'+disc(28,13,2)+'M54 25C62 30 67 37 69 44C64 46 59 42 57 37C53 34 51 29 54 25Z',(t,u,c)=>{const W=lum(c)>.8?t.m:'#fff3e2',fin=`url(#${u}b)`;
 const S=spl([[26,17,10],[36,24,13],[49,34,14.5],[60,48,12],[62,63,7.6],[54,76,4.4]],10);let sc='';
 for(let i=3;i<10;i++)for(const k of i%2?[-.62,0,.62]:[-.32,.32]){const s=S[i],r=s[2]*.33,x=s[0]+s[3]*s[2]*k,y=s[1]+s[4]*s[2]*k,a=s[3]*r,b=s[4]*r;sc+=`M${J(x+a,y+b)}q${J(b*1.7-a,-a*1.7-b,-2*a,-2*b)}`}
 return lg(u+'a',.7,0,.2,1,[[0,t.h],[.4,t.b],[1,t.d]])+lg(u+'b',0,0,1,1,[[0,t.b],[1,t.w]])
 +ol('M55 71C44 74 26 76 13 90C24 87 34 88 40 97C44 92 49 87 54 84C62 92 76 98 92 90C80 84 72 76 61 71Z',fin,t.k)+l('M52 77C42 80 32 83 24 86M52 80C46 85 43 88 41 92M60 78C67 85 75 89 84 90',t.k,1)
 +ol('M44 20C54 9 70 5 90 11C80 14 80 20 78 26C70 26 62 29 57 33Z',fin,t.k)+l('M53 21C62 15 72 12 82 12M56 25C64 20 70 18 77 18',t.k,1)
 +ol('M31 33C18 38 8 48 7 63C14 58 22 59 28 61C31 53 38 48 44 46Z',fin,t.k)+l('M32 38C22 44 15 51 11 58M36 43C28 49 25 53 23 58',t.k,1)
 +ol('M66 58C74 60 80 66 80 74C75 72 70 72 64 72Z',fin,t.k,1.6)
 +ol(band(S,1,-1),`url(#${u}a)`,t.k)+p('M52 23C61 28 68 37 70.6 45C65 48 58 44 55 38C50 36 46 28 52 23ZM55.6 61C59 57 65 60 68.6 62C68 67 65 71 62 72.6C58 71 55.6 66 55.6 61Z',W)+l(sc,t.k,.9)
 +ol('M37 10C29 4 17 4 11 10C6 16 9 27 19 32C24 35 29 35 32 32C30 24 32 16 40 14Z',`url(#${u}a)`,t.k)+`<ellipse cx="23.4" cy="19.4" rx="6.6" ry="5" fill="${W}" transform="rotate(35 23 19)"/>`+l('M15 11C19 8.6 23 8 27 8.6',t.w,1.3)
 +l('M12 12C8 10 5 6 3 7M11 20C8 22 5 21 3 24',t.k,1.4)+`<circle cx="29" cy="12" r="2.5" fill="${t.k}"/><circle cx="15" cy="25" r="2.3" fill="${t.k}"/><circle cx="28.4" cy="11.4" r=".8" fill="#fff"/>`});

add('rose','Rose','nature','#e0263c','M24 26C18 11 32 1 47 6C60 -1 80 7 77 24C86 13 97 26 90 40C92 50 84 56 77 57C72 65 62 68 50 67C38 68 28 65 23 57C16 56 8 50 10 40C3 25 15 13 24 26ZM30 23C28 36 40 46 54 44C64 42 71 34 70 23C76 38 66 48 54 48C38 49 24 38 30 23ZM21 42C24 52 36 58 50 57C64 58 76 52 79 42C80 54 66 62 50 61C34 62 20 54 21 42ZM40 21C43 14 57 15 58 22C58 29 46 32 38 26C46 28 54 26 54 22C53 19 45 18 45 22C46 24 50 23 50 21C52 24 47 27 43 25C41 24 40 23 40 21ZM47.6 70H52.6C52.6 74 52 77 51.6 81L57 73L54 84C52.6 88 52.6 93 53.6 97H49.6C48 92 48 87 49 82C49.6 77 48.6 74 47.6 70ZM46 86C42 87 39 85 37 87C34 84 29 85 27 82C23 82 20 78 18 77C16 73 12 71 9 67C16 65 24 64 30 68C38 71 45 76 46 86ZM56 89C59 82 62 77 68 75C74 71 84 70 93 73C90 76 88 80 84 81C82 85 77 86 75 88C71 88 68 92 64 91C61 92 58 91 56 89Z',(t,u,c)=>{const g=['#1c4a26','#3f8f45','#8fd07a','#0c2413'];
 return lg(u+'a',.3,0,.6,1,[[0,t.b],[.4,t.m],[1,t.d]])+lg(u+'b',0,0,.5,1,[[0,g[2]],[.4,g[1]],[1,g[0]]])
 +l('M50 60C52 72 48 84 52 97',g[3],5.8)+l('M50 60C52 72 48 84 52 97',g[1],3)+ol('M53 73L58 70L53 78Z',g[1],g[3],1.2)
 +ol('M50 82C44 84 40 82 37 84C34 81 29 82 27 79C23 79 20 75 18 74C16 70 12 68 9 64C18 62 28 61 35 66C43 69 47 75 50 82Z',`url(#${u}b)`,g[3])+ol('M50 91C54 82 60 77 67 75C74 71 84 70 93 73C90 76 88 80 84 81C82 85 77 86 75 88C71 88 68 92 64 91C60 94 54 93 50 91Z',`url(#${u}b)`,g[3])
 +l('M47 79C38 72 28 68 16 66M35 71L32 65M35 71L28 75M54 89C64 82 74 78 86 75M68 81L70 75M68 81L75 84',g[3],1.1)
 +`<g fill="url(#${u}a)" stroke="${t.k}" stroke-width="1.7">`
 +['M24 28C18 12 32 1 47 6C60 -1 80 7 78 26C70 38 34 40 24 28Z','M33 22C16 13 3 25 10 40C12 54 28 63 44 60C46 44 42 30 33 22Z','M67 22C84 13 97 26 90 40C88 54 72 63 56 60C54 44 58 30 67 22Z','M22 42C20 58 36 69 50 67C66 69 80 58 78 42C66 52 34 52 22 42Z','M29 25C23 43 34 56 50 56C67 56 77 43 71 25C64 10 36 10 29 25Z'].map(d=>`<path d="${d}"/>`).join('')
 +`<g fill="${t.b}"><path d="M33 22C16 13 3 25 10 40C15 38 14 28 33 22Z"/><path d="M67 22C84 13 97 26 90 40C86 38 86 28 67 22Z"/><path d="M22 42C20 58 36 69 50 67C66 69 80 58 78 42C74 54 64 60 50 59C36 60 27 54 22 42Z"/><path d="M29 25C30 38 44 47 58 44C68 41 73 33 71 25C66 34 58 38 50 37C40 36 34 32 29 25Z"/></g>`
 +`<path d="M35 22C34 32 42 38 51 37C61 37 67 30 64 21C57 12 41 12 35 22Z"/><path fill="${t.b}" d="M35 22C40 31 54 34 64 21C62 14 54 12 46 14C54 15 58 19 55 23C50 28 40 26 35 22Z"/></g>`
 +l('M42 21C44 17 51 17 51 20.4C51 23 46 23 46 21',t.k,1.5)+l('M32 13C36 8 42 7 47 9M12 34C11 27 16 21 24 21M87 34C88 28 84 22 77 21M28 53C34 61 43 64 52 63.6M34 32C40 40 50 42 58 40.6',t.w,1.4)+l('M30 44C32 50 37 53 42 54M60 53C65 51 68 48 70 43M17 44C19 49 24 53 29 55M83 44C81 49 77 53 72 55',t.k,.9)});

add('cherry','Cherry','nature','#d9152e','M32 53C39 46 56 49 56 68C56 85 44 96 32 96C18 96 6 86 6 70C6 52 25 46 32 53ZM70 49C77 42 94 46 94 64C94 80 83 90 71 90C65 90 60 88 56.6 85C61 77 60 60 53 53C57 46 66 45 70 49ZM30.6 49C35 34 45 20 58 10L61 12C69 22 73 34 72 46H68C69 35 66 24 60 15C48 25 39 36 34.6 49ZM62 8C64 1 78 0 97 14C88 28 71 27 62 8ZM57 8C52 14 42 17 28 12C38 2 50 2 57 8ZM13 70C12 62 17 57 21 60C24 63 17 66 16 73C15 76 13 75 13 70ZM80 53C86 55 89 61 88 68C86 62 84 58 80 53Z',(t,u,c)=>{const g=['#1d5a2a','#4fa049','#a6dc84','#0c2413'];
 const st='M60 9C46 20 35 36 32 53M60 9C68 22 71 36 70 50';
 return rg(u+'a',.36,.3,.75,[[0,t.h],[.3,t.b],[.75,t.m],[1,t.d]])+lg(u+'b',0,0,.6,1,[[0,g[2]],[.45,g[1]],[1,g[0]]])
 +`<g fill="url(#${u}a)" stroke="${t.k}" stroke-width="2"><path d="M70 49C77 42 94 46 94 64C94 80 83 90 71 90C59 90 49 81 49 65C49 48 64 43 70 49Z"/><path d="M32 53C39 46 56 49 56 68C56 85 44 96 32 96C18 96 6 86 6 70C6 52 25 46 32 53Z"/></g>`
 +p('M50 82C44 92 34 94 25 92C36 91 47 84 52 70C53 74 52 78 50 82ZM89 76C84 85 76 88 67 86C77 85 86 78 90 66C91 70 90 73 89 76Z',t.h,' opacity=".6"')
 +p('M22 55C26 57 38 57 42 54C40 60 25 61 22 55ZM60 51C64 53 76 53 80 50C78 56 63 57 60 51Z',t.k)
 +l(st,g[3],4.6)+l(st,'#7a9a3c',2.2)+l('M55 14.6C44 24 37 36 34 48',g[2],.8)
 +ol('M60 9C62 1 78 0 97 14C88 28 70 28 60 9Z',`url(#${u}b)`,g[3])+l('M62 10C72 11 82 13 92 14M71 11L76 5M79 12.6L85 7.6M71 11L73 19M79 12.6L82 20',g[3],1)
 +ol('M60 9C58 15 44 20 28 12C38 2 52 2 60 9Z',`url(#${u}b)`,g[3])+l('M57 9.6C50 9 42 10 34 11.6M49 9.4L46 5.6M48 9.6L46 14',g[3],1)
 +p('M13 70C12 62 17 57 21 60C24 63 17 66 16 73C15 76 13 75 13 70ZM55 65C54 58 58 54 62 56C64 59 59 62 58 67C57 70 55 69 55 65Z','#fff')+p('M15 80a1.8 2.2 0 1 0 3.6 0a1.8 2.2 0 1 0 -3.6 0ZM57 74a1.5 2 0 1 0 3 0a1.5 2 0 1 0 -3 0Z','#fff',' opacity=".8"')});

add('mushroom','Mushroom','nature','#e2402f','M4 46C4 21 26 4 50 4C74 4 96 21 96 46C96 54 88 55 82 53C62 47 38 47 18 53C12 55 4 54 4 46ZM14 57C22 53 31 51 40 50.4V60C36 62 34 64 33 65C25 64 18 61 14 57ZM60 50.4C69 51 78 53 86 57C76 57 69 61 66 65C64 63 62 61 60 60ZM43 50H57V59C63 63 66 71 65 79C62 76 60 80 57 77C54 81 51 77 48 80C45 77 42 81 40 78C38 80 36 79 35 78C35 70 38 63 43 59ZM40 82L60 81C61 85 64 89 67 92C58 98 42 98 33 92C36 89 39 86 40 82ZM67 77C67 67 74 60 82 60C90 60 97 67 97 77C88 80 76 80 67 77ZM79 82H85L87 95H77Z'+disc(46,22,9,7)+disc(24,31,5.6,7)+disc(70,28,6.6,6.4)+disc(51,40,5.6,3.6)+disc(85,41,3.4,5)+disc(82,69,4,3),(t,u,c)=>{const b=['#fff6e2','#e6d2ab','#9c7f55','#2a1b10'],s=`url(#${u}b)`,gr='M18 95C17 89 15 85 11 81M23 95C23 89 24 83 27 79M94 95C94 90 95 87 97 84';
 return rg(u+'a',.35,.2,.85,[[0,t.h],[.35,t.b],[1,t.d]])+lg(u+'b',0,0,1,0,[[0,b[0]],[.5,b[1]],[1,b[2]]])
 +l(gr,'#0c2413',4)+l(gr,'#4fa049',1.8)
 +ol('M11 51C22 42 78 42 89 51C84 61 68 66 50 66C32 66 16 61 11 51Z',b[2],b[3])+l('M42 57L18 53M42 59L24 58M42 61L32 62M58 61L68 62M58 59L76 58M58 57L82 53',b[1],1.3)
 +ol('M42 48C43 66 41 82 33 92C42 98 58 98 67 92C59 82 57 66 58 48Z',s,b[3])+l('M46 80C46 85 44 90 42 93M52 80V94M57 84C58 88 60 91 61 92',b[2],1.1)
 +ol('M41 64C46 61 54 61 59 64C64 69 66 74 65 79C62 76 60 80 57 77C54 81 51 77 48 80C45 77 42 81 40 78C38 80 36 79 35 78C35 73 37 68 41 64Z',s,b[3])+l('M43 66L40 74M48 65L47 75M54 65L55 74M58 67L62 74',b[2],1)
 +ol('M4 46C4 21 26 4 50 4C74 4 96 21 96 46C96 54 88 55 82 53C62 47 38 47 18 53C12 55 4 54 4 46Z',`url(#${u}a)`,t.k)
 +`<g fill="${b[0]}" stroke="${t.k}" stroke-width="1.3">`+[[46,22,9.5,7.5,-6],[24,31,6,7.5,28],[70,28,7,6.6,-20],[51,40,6,4,0],[12,45,2.8,4.4,14],[85,42,3.8,6,-24],[31,14,4.4,3,-34]].map(e=>`<ellipse cx="${e[0]}" cy="${e[1]}" rx="${e[2]}" ry="${e[3]}" transform="rotate(${e[4]} ${e[0]} ${e[1]})"/>`).join('')+'</g>'
 +l('M9 40C11 28 18 19 26 13',t.w,1.8)+ol('M80 76C81 84 79 90 77 95H87C86 90 85 84 86 76Z',s,b[3])+ol('M67 77C67 67 74 60 82 60C90 60 97 67 97 77C88 80 76 80 67 77Z',`url(#${u}a)`,t.k)+p('M76 68a3 2.4 0 1 0 6 0a3 2.4 0 1 0 -6 0ZM86 72a2.4 2.2 0 1 0 4.8 0a2.4 2.2 0 1 0 -4.8 0Z',b[0])});

add('sun','Sun','nature','#ffb21e',[0,1,2,3,4,5,6,7].map(i=>{const q=i*Math.PI/4,P=(r,a)=>f1(50+r*Math.sin(a+q))+' '+f1(50-r*Math.cos(a+q)),a=.393;return `M${P(28,-.17)}L${P(48,0)}L${P(28,.17)}ZM${P(28,a-.17)}C${P(33,a-.18)} ${P(36,a+.02)} ${P(44,a-.1)}C${P(39,a+.15)} ${P(34,a+.1)} ${P(28,a+.17)}Z`}).join('')+disc(50,50,25)+mir('M54 47C57 41.6 64 41.6 67 46.4C63 50 58 50 54 47ZM53 41C57 35 64 35 68 40C63 37.6 58 38 53 41Z')+disc(40.4,46,2.4)+disc(59.6,46,2.4)+'M47.6 44C48.6 49 48 53 47 55.4C49 57.4 52 57.4 55 55.6C53 60 46 60 44.6 56C46.6 52 47.4 48 47.6 44ZM41 64C45 61.4 48.6 61 50 62.4C51.4 61 55 61.4 59 64C56 69.6 44 69.6 41 64Z',(t,u,c)=>{const P=(r,a)=>f1(50+r*Math.sin(a))+' '+f1(50-r*Math.cos(a));let A='',B='';
 {const a=Math.PI/8,w=`${P(44,a-.1)}C${P(39,a+.16)} ${P(33,a+.08)} ${P(24,a+.19)}Z`;
  A=`M${P(24,-.2)}L50 2L${P(24,.2)}ZM${P(24,a-.19)}C${P(31,a-.2)} ${P(35,a+.02)} `+w;B=`M50 26V2L${P(24,.2)}ZM${P(24,a)}C${P(32,a-.04)} ${P(37,a+.06)} `+w}
 return rg(u+'a',.36,.32,.8,[[0,t.w],[.3,t.h],[.65,t.b],[1,t.m]])+`<g id="${u}b">`+ol(A,t.b,t.k)+p(B,t.m)+'</g>'+[1,2,3,4,5,6,7].map(i=>`<use href="#${u}b" transform="rotate(${i*45} 50 50)"/>`).join('')
 +`<circle cx="50" cy="50" r="25" fill="url(#${u}a)" stroke="${t.k}" stroke-width="2"/>`
 +p('M56 26C68 32 72 44 69 56C66 66 58 72 48 74.6C64 77 75 64 74.6 50C74 38 66 28 56 26Z',t.m)
 +p('M33.6 46.4C37 42 43.6 42.4 46 47C42 49.6 37 49.6 33.6 46.4ZM54 47C56.4 42.4 63 42 66.4 46.4C63 49.6 58 49.6 54 47Z',t.w)
 +`<circle cx="40.4" cy="46" r="2.5" fill="${t.k}"/><circle cx="59.6" cy="46" r="2.5" fill="${t.k}"/>`
 +l('M33 46.6C36 41.6 43.6 41.6 46.4 47M53.6 47C56.4 41.6 64 41.6 67 46.6M33 40C36 36 43 36 47 41C48 47 47 52 45 55.6C46 58.6 48.4 57 50 58.6C51.6 57 54 58.6 55 55.6M53 41C57 36 64 36 67 40',t.k,1.5)
 +p('M41 64C45 61.4 48.6 61 50 62.4C51.4 61 55 61.4 59 64C56 69.6 44 69.6 41 64Z',t.d)+l('M39.6 63.4C44 64.6 47 64 50 64.6C53 64 56 64.6 60.4 63.4M46 71.4C48.6 72.4 51.4 72.4 54 71.4',t.k,1.4)
 +l('M34 53C35 56 37 58 40 58.6M37 51.6C38 53 39 54 41 54.4M49.4 44V53M30 38C33 32 38 29 43 28',t.w,1.3)});

add('wave','Wave','nature','#2f7fd0','M3 97C1 60 12 24 31 14A5 5 0 0 1 37 8A5.4 5.4 0 0 1 46 4.6A5.6 5.6 0 0 1 56 3A6 6 0 0 1 66 3.6A6 6 0 0 1 76 6.6A6 6 0 0 1 86 11.6A6 6 0 0 1 93 19A6 6 0 0 1 97 28A5 5 0 0 1 93 36A5 5 0 0 1 85 31A5 5 0 0 1 77 28A5 5 0 0 1 69 27C59 33 54 43 57 54C58 60 61 65 65 68A5 5 0 0 1 74 71A6 6 0 0 1 84 71A6 6 0 0 1 94 70A4 4 0 0 1 97 75V97ZM13 93H19C19 62 28 34 46 16C27 26 15 56 13 93ZM30 93H39C34 68 38 44 53 24C36 38 28 64 30 93ZM51 93H64C55 87 49 78 45 66C44 77 46 86 51 93Z'+disc(90,43,2.4)+disc(78,36,1.8),(t,u,c)=>{const W='#f8fcff',ci=a=>a.map(([x,y,r])=>`M${f1(x-r)} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`).join('');
 const F=ci([[33,13,4],[41,8.6,4.6],[50,7,4.4],[59,6.6,4.8],[68,7.6,5],[77,11,5.4],[85,16.6,5.6],[91,24,5],[93,32,4],[84,27,4.4],[76,21,4],[89,39,2.4],[79,30,2.6],[68,18,3.4]])+ci([[93,72,3.4],[87,75,5],[79,76,4.4],[70,75,4.4],[63,71,3.4],[90,83,6.2],[80,84,6],[69,83,5],[60,78,3.6]]);
 if(lum(c)>.8)t=tones(shade(c,-.22));
 return lg(u+'a',0,0,.7,1,[[0,t.h],[.4,t.b],[1,t.d]])
 +ol('M3 97C1 58 14 14 50 6C74 1 92 12 95 30C88 23 80 22 73 25C61 30 54 42 57 54C60 67 76 76 97 74V97Z',`url(#${u}a)`,t.k)
 +p('M80 23C62 20 47 36 49 56C51 74 70 86 97 84V74C76 76 60 67 57 54C54 42 61 30 80 23Z',t.d)
 +l('M53 60C49 42 58 27 74 22',t.m,1.6)
 +p('M9 97C7 62 18 26 46 14C26 30 17 60 20 97ZM27 97C23 66 32 34 56 18C42 36 36 66 42 97ZM50 97C44 84 43 72 44 62C48 76 56 86 70 97Z',t.h)
 +l('M13 97C12 64 22 32 44 17M32 97C29 70 36 42 50 25M55 97C50 90 48 84 47 78',t.w,1.3)
 +`<g fill="${t.k}" stroke="${t.k}" stroke-width="3.4"><path id="${u}f" d="${F}"/></g><use href="#${u}f" fill="${W}"/>`
 +l('M38 11C41 9 44 10 45 12M54 9C57 7 60 9 61 11M70 10C73 9 77 11 77 14M81 17C84 16 88 19 87 22M67 79C70 77 74 79 74 82M79 81C82 79 87 81 86 85',t.m,1.2)
 +p(ci([[94,46,1.6],[84,40,1.4],[95,12,1.6],[88,6,1.3],[72,33,1.2]]),W,` stroke="${t.k}" stroke-width=".9"`)});

add('planet','Planet','nature','#b07cf0',(d=>d.replace(/(-?[\d.]+) (-?[\d.]+)/g,(m,x,y)=>{x-=50;y-=50;return f1(50+x*.94+y*.342)+' '+f1(50+y*.94-x*.342)}))('M22 53C21 34 34 22 50 22C66 22 79 34 78 53C66 57 34 57 22 53ZM26 66C40 68.4 60 68.4 74 66C68 74 60 78 50 78C40 78 32 74 26 66ZM19 41C6 43 2 47 2 50C2 58 23 64.6 50 64.6C77 64.6 98 58 98 50C98 47 94 43 81 41L81.6 44.6C84 46 85 48 84 50C80 56 67 59 50 59C33 59 20 56 16 50C15 48 16 46 18.4 44.6ZM30 43C32 34 38 29 46 28C39 32 35 37 34 43ZM24 9L26 15L32 17L26 19L24 25L22 19L16 17L22 15ZM76 77L78 83L84 85L78 87L76 93L74 87L68 85L74 83Z'),(t,u,c)=>{const R='M2 50A48 14.5 0 0 0 98 50L84 50A34 8.4 0 0 1 16 50Z',Q=R.replace(/0 0 0 98/,'0 0 1 98').replace('0 0 1 16','0 0 0 16');
 const bd=(a,b,f)=>{const x=Math.sqrt(729-a*a),y=Math.sqrt(729-b*b);return p(`M${f1(50-x)} ${50+a}Q50 ${50+a+8} ${f1(50+x)} ${50+a}A27 27 0 0 1 ${f1(50+y)} ${50+b}Q50 ${50+b+8} ${f1(50-y)} ${50+b}A27 27 0 0 1 ${f1(50-x)} ${50+a}Z`,f)};
 const star=(x,y,r)=>`M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}Z`;
 return rg(u+'a',.32,.28,.8,[[0,t.w],[.25,t.h],[.55,t.b],[1,t.d]])+lg(u+'b',0,0,1,0,[[0,t.m],[.3,t.w],[.65,t.h],[1,t.d]])
 +`<g transform="rotate(-20 50 50)">`+ol(Q,t.d,t.k)+`<circle cx="50" cy="50" r="28" fill="url(#${u}a)" stroke="${t.k}" stroke-width="2"/>`
 +`<g opacity=".55">`+bd(-24,-20,t.m)+bd(-16,-13,t.h)+bd(-11,-4,t.m)+bd(-2,1,t.h)+bd(10,16,t.m)+'</g>'
 +p('M66 28.3A27 27 0 1 1 31 69A34 34 0 0 0 66 28.3Z',t.d,' opacity=".6"')+p('M23.4 57C34 66 66 66 76.6 57L77.6 53C66 61 34 61 22.4 53Z',t.k,' opacity=".6"')
 +ol(R,`url(#${u}b)`,t.k)+l('M7 51.6C16 62.6 84 62.6 93 51.6',t.d,1.6)+l('M12 51.4C20 59.4 80 59.4 88 51.4',t.w,.8)+'</g>'
 +l('M30 38C33 32 38 28 44 26.6',t.w,2)+p(star(16,20,8)+star(86,82,7)+star(82,10,4)+star(20,84,4),t.w,` stroke="${t.k}" stroke-width=".8"`)});

add('mountain','Mountain','nature','#5f86b8','M2 86L22 44L29 58L18 86ZM21 86L46 6L79 86H60L56 74L51 86ZM88 54A19 19 0 1 0 57 27L70 58L79 40ZM83 86L73 61L79 46L98 80V86ZM35 50L39 54L43 44L48 53L50 44L53 53L56 46L59 50L46 18ZM2 97V89H98V97Z',(t,u,c)=>{const S='#f7fbff';
 const tree=(x,y,h)=>`M${x} ${f1(y-h)}L${f1(x+h*.2)} ${f1(y-h*.62)}L${f1(x+h*.11)} ${f1(y-h*.64)}L${f1(x+h*.29)} ${f1(y-h*.3)}L${f1(x+h*.17)} ${f1(y-h*.32)}L${f1(x+h*.36)} ${y}H${f1(x-h*.36)}L${f1(x-h*.17)} ${f1(y-h*.32)}L${f1(x-h*.29)} ${f1(y-h*.3)}L${f1(x-h*.11)} ${f1(y-h*.64)}L${f1(x-h*.2)} ${f1(y-h*.62)}Z`;
 return lg(u+'a',0,0,0,1,[[0,'#ffe9a8'],[1,'#ff8a4a']])+lg(u+'b',0,0,0,1,[[0,t.h],[1,t.b]])+lg(u+'c',0,0,0,1,[[0,t.m],[1,t.d]])
 +`<circle cx="71" cy="29" r="19" fill="url(#${u}a)" stroke="${t.k}" stroke-width="2"/>`
 +ol('M2 90L24 44L48 90Z',`url(#${u}b)`,t.k)+p('M24 44L22 56L28 66L24 78L30 90H48Z',`url(#${u}c)`)+p('M24 44L16 61L20 58L22 62L23 55ZM24 44L23 55L27 60L29 58L32 60Z',S)
 +ol('M54 90L79 38L98 78V90Z',`url(#${u}b)`,t.k)+p('M79 38L76 54L83 64L79 76L86 90H98V78Z',`url(#${u}c)`)+p('M79 38L70 57L74 54L76 60L77 52L82 58L85 54L88 57Z',S)
 +ol('M12 92L46 6L84 92Z',`url(#${u}b)`,t.k)+p('M46 6L43 24L50 38L44 54L54 68L48 80L52 92H84Z',`url(#${u}c)`)
 +p('M46 6L31 44L36 40L39 47L43 36L48 46L49 36L43 24Z',S)+p('M46 6L43 24L49 36L53 46L56 38L60 45L62.5 43Z',shade(c,.6))
 +l('M34 52L28 68M38 54L33 74L36 86M27 74L23 86M43 60L42 70',t.d,1.3)+l('M58 52L66 74M60 64L64 84M70 72L75 86',t.k,1.2)
 +ol('M2 97V89C14 83 26 91 40 88C56 84 72 91 98 86V97Z','#1f4a34','#0b1d15',2)
 +ol(tree(13,95,24)+tree(26,96,17)+tree(88,95,25)+tree(75,96,18)+tree(62,96,12),'#2f6b48','#0b1d15',1.4)});

const TRUNK=spl([[52,33,3],[54,50,3.6],[50,68,4.4],[40,88,6]],7);
const frond=()=>{let a=[],r='';
 for(const [x,y,X,Y,w] of [[74,14,96,28,6],[26,14,5,28,6],[62,2,84,6,5],[40,2,18,5,5],[82,30,90,58,6.4],[24,30,12,60,6.4],[64,36,68,66,5.4],[38,38,34,66,5.4]]){const o=[52,29],n=5,up=[],dn=[];
  for(let i=0;i<=n;i++){const q=i/n,g=1-q,px=g*g*o[0]+2*g*q*x+q*q*X,py=g*g*o[1]+2*g*q*y+q*q*Y,dx=g*(x-o[0])+q*(X-x),dy=g*(y-o[1])+q*(Y-y),h=Math.hypot(dx,dy),s=X>52?1:-1,W=w*Math.sin(Math.PI*(.12+.88*q))**.6;up.push([px+s*dy/h*W*.55,py-s*dx/h*W*.55]);if(i&&i<n)dn.push([px+dx/h*4-s*dy/h*W*1.4,py+dy/h*4+s*dx/h*W*1.4],[px-s*dy/h*W*.3,py+s*dx/h*W*.3])}
  a.push([up,dn.reverse()]);r+=`M52 29Q${f1(52+(x-52)*.85)} ${f1(29+(y-29)*.85)} ${f1(.0225*52+.255*x+.7225*X)} ${f1(.0225*29+.255*y+.7225*Y)}`}
 return [a,r]};
const [FROND,RIBS]=frond();
add('palm','Palm tree','nature','#3fae5a',FROND.map(([u,d])=>ab(thru(u.slice(1))+'L'+poly(d.slice(0,-1)).slice(1)+'Z')).join('')+ab(band(TRUNK.slice(2,-1),1,-1))+disc(52,31,5)+'M8 94C22 85 34 84 46 85C66 84 80 87 92 94C76 98 24 98 8 94Z',(t,u,c)=>{const b=['#e0a566','#a8683a','#5a321c','#26140b'];
 return lg(u+'a',0,0,.3,1,[[0,t.h],[.4,t.b],[1,t.d]])+lg(u+'b',0,0,1,0,[[0,b[0]],[.5,b[1]],[1,b[2]]])
 +ol('M8 94C20 84 34 83 46 84C62 84 78 86 92 94C76 98 24 98 8 94Z','#f3d08c',b[3],2)+p('M44 92C58 84 76 88 92 94C78 97 58 98 44 92Z','#c8935a')
 +ol(band(TRUNK,1,-1),`url(#${u}b)`,b[3])+l(TRUNK.slice(1,-1).map(s=>{const a=s[3]*s[2]*.8,b=s[4]*s[2]*.8;return `M${J(s[0]-a,s[1]-b)}q${J(a+s[4]*2,b-s[3]*2+2,2*a,2*b)}`}).join(''),b[3],1.1)
 +`<g fill="url(#${u}a)" stroke="${t.k}" stroke-width="1.5">${FROND.map(f=>`<path d="${thru(f[0])}L${poly(f[1]).slice(1)}Z"/>`).join('')}</g>`+l(RIBS,t.h,1)
 +`<g fill="${b[1]}" stroke="${b[3]}" stroke-width="1.4"><circle cx="47" cy="34" r="4.4"/><circle cx="57" cy="34" r="4.4"/><circle cx="52" cy="37" r="4.6"/></g>`+l('M45 32.6L46 31.8M50 35.4L51 34.6M55 32.6L56 31.8',b[0],1.3)});

// the snake climbs the blade: all of it goes behind the dagger, then the parts in front are drawn again on top
const SN=spl([[95,62,.5],[92,72,2.2],[78,81,3.7],[60,83,4.8],[42,81,5.2],[25,72,5.4],[31,58,5.5],[49,49,5.6],[67,38,5.6],[79,46,5.6],[64,56,5.8],[42,54,5.9],[25,45,5.9],[20,34,5.9],[27,24,5.8],[34,16,5.6],[28,11,5.4],[19,12,5]],26),SH='M31 6C23 0 12 3 3 11C0 14 2 18 6 18.6C13 20 19 22 25 20C32 19 36 11 31 6Z';
add('snakedagger','Snake and dagger','street','#4fae4a',[[0,10],[13,27]].map(([a,b])=>ab(band(SN.slice(a,b),1,-1))).join('')+SH+'M47 1L58 1L56 6L56 17L78 17L78 26L40 26L42 17L49 17L49 6ZM41 29L63 29L63 44L41 42ZM41 62L63 65L63 73L41 70ZM43 91L61 91L52 99Z',(t,u,c)=>{const S=stP(ST_STEEL),G=stP('#d9a441');
 const top=(s,x)=>p(band(s,1,-1),t.b)+p(band(s,-.15,-1),t.m)+l(thru(off(s,1))+thru(off(s,-1)),t.k,2)+l(thru(off(s.slice(...x),.5)),t.w,1.5);
 return ol(band(SN,1,-1),t.b,t.k)+p(band(SN.slice(9,14),1,-1),t.m)
 +ol('M42 26H62V82L52 99L42 82Z',S.w,S.k,2.4)+p('M52 26H61V81L52 97Z',S.s)+p('M50.6 28H53.4L52 86Z',S.d)
 +ol('M47 6H57V19H47Z','#a3202f',G.k,2.2)+l('M47 11L57 8.6M47 16L57 13.6',G.k,1.6)+ol('M29 17.5H76Q80 22 76 27H29Q25 22 29 17.5Z',G.m,G.k,2.2)+l('M44 20H74',G.w,1.6)+`<circle cx="52" cy="5" r="4" fill="${G.h}" stroke="${G.k}" stroke-width="2"/>`
 +top(SN.slice(1,9),[2,7])+top(SN.slice(14),[1,11])
 +l('M4 14C1 15-1 18-3 17M1 15.6L-1 21',t.k,3)+l('M4 14C1 15-1 18-3 17M1 15.6L-1 21','#ff4d5e',1.4)
 +ol(SH,t.b,t.k)+p('M5 16.6C14 17 24 17 32 11C31 16 28 19 24 19.4C18 20.6 11 19 6 18Z',t.m)+l('M4 14.6C10 15.6 14 15.6 19 14',t.k,1.3)+l('M12 6.6C17 3.6 23 3 27 5.4',t.w,1.5)+ol('M12 10C14 6.4 18.4 6.4 21 9.6C18 11.8 14.6 11.8 12 10Z','#ffe36b',t.k,1.2)+l('M16.8 8.4V10.6',t.k,1.6)});
}
// More stars, thunder and street marks. A bolt picture always shows exactly one bolt.
{
const {B1K,P,PP,pts,star,move,inset,cut,ramp,fill,grad,FACE,bevel,solid,ridge,glint}=addIcon.kit,BONE=p=>stP(p.l>.88?'#cfd2d8':ST_BONE);
// a hotter neighbour of a fire colour: orange turns yellow, blue turns cyan, grey stays grey
const hot=(c,k)=>{const v=rgb(c);return Math.max(...v)-Math.min(...v)<40?shade(c,k):shade(hex([v[0],v[1]+(255-v[1])*.45,v[2]]),k*.6)};

const DS='M50 2L62 30L94 31.5Q97.5 32 97 35.5V48A3.6 3.6 0 0 1 89.8 48V44Q89.5 41 87 43L84 45.5Q82 47 82 50V61A3.5 3.5 0 0 1 75 61V57Q75 53 71 55L78 79Q79.5 83 79.5 86V93A3.7 3.7 0 0 1 72 93V89Q72 85 69 83L67 81.5Q64.5 80 64.5 83V88A3.2 3.2 0 0 1 58 88V79Q58 75 55 72.5L50 69L45 73Q42 75.5 42 79V82A3.4 3.4 0 0 1 35.2 82Q35 79 32.5 81L30 83Q28 84.5 28 88V94A3.6 3.6 0 0 1 20.8 94V86Q20.8 83 22 79L29.5 55Q25 52 25 56V68A3.5 3.5 0 0 1 18 68V50Q18 47 15.5 45L5 37Q2 32 7 31.5L38 30Z';
addIcon('dripstar','Dripping star','stars','#7be03a',DS+'M38.6 88Q43 95 38.6 98Q34.2 95 38.6 88Z',(c,u)=>{const p=stP(c);return stL(u+'a',.3,1,p.h,p.m,p.s)
 +stF(DS+'M38.6 88Q43 95 38.6 98Q34.2 95 38.6 88Z',`url(#${u}a)`,stO(p.k))
 +stF('M50 4L61 31L50 47ZM94 33.5V48Q91.5 50 91.5 47V42Q88 38 83 43L71 52L50 47ZM69 55L76 80Q77.5 84 77.5 92Q73.5 95 73.5 90V87L66 79L50 67.5V47ZM24 80L31 55L50 47V67.5L34 79Z',p.s)
 +stF('M50 4L39 31.5L50 47ZM6 33.5L39 31.5L50 47Z',p.w)+stF('M61 31L92 33.5L50 47Z',p.h)
 +stS('M20.5 52V67M23.4 88V93M37.6 80V82M60.6 82V87M74.6 86V92M77.8 52V60M92.4 42V47',p.w,1.9,stJ)});

// a solid star tied up in two strands of wire: [x1,y1, x2,y2], both run along the same slope
const S7=star(50,52,48,21.5),WR=[[13.5,54.5,80,33],[21.5,74,77.5,56]].map(([x,y,X,Y])=>{const l=Math.hypot(X-x,Y-y),a=(X-x)/l,b=(Y-y)/l;return {l,q:(s,n)=>[x+a*s+b*n,y+b*s-a*n]}}),
 BRB=WR.map(({l,q})=>[.24,.76].map(k=>[1,-1].flatMap(m=>[-1,1].map(e=>[q(l*k+e*4.4,m*2.4),q(l*k+e*8+m,m*11),q(l*k+e*.6,m*2.4)])))).flat(2),
 NW=[.3077,.9515],[K1,K2]=[[13.5,54.5],[21.5,74]].map(([x,y])=>x*NW[0]+y*NW[1]),LN=l=>'M'+l.map(p=>p.map(stN).join(' ')).join('L');
addIcon('barbstar','Barbed star','stars','#3f6fe0',PP([cut(S7,...NW,K1-2.4),cut(cut(S7,...NW,K2-2.4),-NW[0],-NW[1],-K1-2.4),cut(S7,-NW[0],-NW[1],-K2-2.4),...BRB]),(c,u)=>{const t=ramp(c),w=stP(lum(c)>.8?'#8d959f':ST_STEEL),d=WR.map(({l,q})=>LN([q(0,0),q(l,0)])).join('');
 return grad(u+'a',FACE(t),10,90)+solid([S7],1.6,5.4,t,u+'a',[.5,.866,58])+stS(d,w.k,8,stJ)+stS(d,w.h,4.8,stJ)
 +stS(WR.map(({l,q})=>Array.from({length:Math.floor(l/5)},(_,i)=>LN([q(i*5+2,-2.2),q(i*5+5,2.2)])).join('')).join(''),w.d,1.4)
 +stF(PP(BRB),w.w,stO(w.k,1.8))+stS(WR.map(({l,q})=>[.24,.76].map(k=>LN([q(l*k-2,-2.4),q(l*k-1,2.4)])+LN([q(l*k+1.6,-2.4),q(l*k+2.6,2.4)])).join('')).join(''),w.w,2.6,stJ)});

const FF='M50 98C24 99 5 84 5 61C5 47 13 40 13 26C20 31 24 37 24 43C30 33 27 19 38 7C39 17 45 22 48 28C53 20 53 10 63 2C61 14 72 19 74 33C79 29 81 23 80 16C91 27 96 43 95 60C94 84 76 98 50 98Z',F1=star(50,62,33,14);
addIcon('firestar','Flaming star','stars','#ff5a1f',FF+P(inset(F1,-2.6))+P(inset(F1,1)),(c,u)=>{const p=stP(c),t=ramp(p.l>.8?'#aeb6c2':'#ffd04a');return stL(u+'a',0,1,p.s,p.m,p.h)+stL(u+'c',0,1,hot(c,.1),hot(c,.75))+grad(u+'b',FACE(t),30,92)
 +stF(FF,`url(#${u}a)`,stO(p.k))
 +stF('M50 95C28 95 12 82 12 62C12 52 18 46 19 38C24 43 26 49 25 55C35 46 32 32 38 20C41 29 48 33 49 42C56 35 60 26 60 16C63 26 70 32 71 45C77 41 80 36 82 30C87 40 89 51 88 62C86 82 72 95 50 95Z',`url(#${u}c)`)
 +stF(stT([92,40,95,60,84,82,1.5],[68,14,75,24,73,36,1.3]),p.d)+stF(stT([10,42,8,56,12,70,1.5],[36,13,32,24,33,33,1.2]),p.w)
 +solid([F1],1.5,4.4,t,u+'b',[.5,.866,66])});

const F2=star(50,65,32,13.5);
addIcon('wingstar','Winged star','stars','#ffc93c',P(F2)+stMir(stTurn(ST_WG,0,1.04,3,-11.5)),(c,u)=>{const t=ramp(c);return grad(u+'a',FACE(t),34,92)+stWings(u,BONE(stP(c)),'translate(3 -12) scale(1.08)')+solid([F2],1.6,4.6,t,u+'a',[.5,.866,69])});

const S6=star(50,53,49,21.5),CK=pts('54,46 61.5,52 50,59.5 57.5,66'),CS=[[...S6.slice(5),...S6.slice(0,2),...CK].map(p=>[p[0]-1,p[1]]),move([...S6.slice(1,6),...CK.slice().reverse()],3.5,1.5,4),pts('64,20 76,13 73,28'),pts('83,17 92,22 82,28')];
addIcon('crackstar','Cracked chrome star','stars','#b9c4d2',PP(CS)+PP(['36,37 30,45 34,49 27,56 38,48 33.5,45','43,92 41,82 36,76 45,81'].map(pts)),(c,u)=>{const t=ramp(c);return grad(u+'a',[[0,t(.95)],[.38,t(.45)],[.46,t(-.5)],[.53,t(.15)],[1,t(.95)]],8,92,46,54)
 +bevel(CS,1.4,2.8,t)+fill(PP(CS.slice(0,2).map(a=>inset(a,4.1))),`url(#${u}a)`)+fill(PP(['49,14 58,35 51,44 49,52','10,40 47,55 32,58','25,86 32,62 48,56 49,71','91,43 63,57 72,63','78,90 61,64 71,65'].map(pts)),t(-.7),' opacity=".36"')
 +fill(stT([36,34,33,46,24,60,2.4],[33,46,42,50,43,60,1.8],[70,64,74,72,71,80,1.8],[50,16,47,24,51,33,1.6]),t(-.85))+glint(26,41,12,t(1))+glint(78,43,9,t(1))});

const B7=pts('59,1 29,52 47,52 36,99 75,40 55,40 74,1'),RN=[[15,69],[29,68],[23,83],[69,68],[84,69],[63,83],[77,84]].map(([x,y])=>`M${x} ${y}Q${x+1} ${y+6} ${x-1} ${y+9}A2.7 2.7 0 0 1 ${x-6} ${y+7}Q${x-4} ${y+4} ${x} ${y}Z`).join('');
addIcon('rainbolt','Bolt and rain','thunder','#5f7396','M20 62A16 16 0 0 1 14 31A16 16 0 0 1 32 18A20 20 0 0 1 48 8H51L23.5 55.5H42.7L41 62ZM74.6 12.6A18 18 0 0 1 87 29A17 17 0 0 1 82 62H64.7L81.5 36.5H60.6L72 12.6Z'+P(B7)+RN,(c,u)=>{const p=stP(c),t=ramp('#ffcf2e'),r=ramp('#8fd4ff');return stL(u+'a',.35,1,p.h,p.m,p.d)+grad(u+'b',FACE(t),4,92)
 +stF('M20 62A16 16 0 0 1 14 31A16 16 0 0 1 32 18A20 20 0 0 1 64 14A18 18 0 0 1 87 29A17 17 0 0 1 82 62Z',`url(#${u}a)`,stO(p.k))
 +stF('M20 60.5A14.5 14.5 0 0 1 6 42Q12 53 25 50Q33 57 45 52Q60 58 69 50Q84 53 95 41A15.5 15.5 0 0 1 82 60.5Z',p.d)
 +stS('M36 27A12 12 0 0 1 48 16M13 41A11 11 0 0 1 24 34M80 30A9 9 0 0 1 90 37',p.w,2.6,stJ)+stF(RN,r(.1),stO(r(-.8),1.5))
 +solid([B7],1.7,4.2,t,u+'b',[.5,.866,57])});

const B8=pts('56,1 35,54 47.5,54 41,99 67,43 54,43 67,1');
addIcon('wingbolt','Winged bolt','thunder','#ffc21f',P(B8)+stMir(stTurn(ST_WG,0,.93,-6.5,-4)),(c,u)=>{const t=ramp(c);return grad(u+'a',FACE(t),4,92)+stWings(u,BONE(stP(c)),'translate(1 -3) scale(1.05)')+solid([B8],1.7,4.2,t,u+'a',[.5,.866,57])});

const B9=move(B1K,22,-23,26,.68);
addIcon('boltskull','Thunder skull','thunder','#ffd02e',P(B9)+stTurn(ST_SK+ST_EYE+ST_EYE2+ST_NOSE,0,.8,-10,10),(c,u)=>{const p=stP(c),b=BONE(p),t=ramp(c);return stR(u+'a',.34,.24,.8,[0,'#fffaf0'],[.45,b.m],[1,b.s])+grad(u+'b',FACE(t),4,60)
 +`<g transform="translate(0 20) scale(.8)">${stSkull(b,`url(#${u}a)`,1)}`+stF(stT([58,32,46,30,38,18,3],[46,27,40,33,31,31,2],[58,32,56,38,49,44,2.4],[62,30,74,34,80,46,2.4],[74,36,82,34,87,37,1.8]),b.k)
 +[[30,55],[70,55]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="${p.m}"/><circle cx="${x}" cy="${y}" r="2.2" fill="${p.w}"/>`).join('')+'</g>'+solid([B9],1.6,3.2,t,u+'b')});

const F3='M34 99C16 97 4 83 6 65C7 54 15 47 13 33C21 38 25 44 25 51C32 41 27 26 38 13C40 21 45 24 49 28C53 19 50 10 59 1C61 10 73 13 77 25C81 20 82 15 80 8C93 20 98 36 91 50C89 55 85 59 83 65C87 63 90 60 92 56C93 76 79 84 67 88C57 92 48 100 34 99Z',B0=move(B1K,-2,8,2,.7);
addIcon('firebolt','Flaming bolt','thunder','#ff5a1f',F3+P(inset(B0,-3))+P(B0),(c,u)=>{const p=stP(c),t=ramp(p.l>.8?'#aeb6c2':'#ffd84a');return stL(u+'a',.1,1,p.s,p.m,p.h)+stL(u+'c',0,1,hot(c,.1),hot(c,.75))+grad(u+'b',FACE(t),22,88)
 +stF(F3,`url(#${u}a)`,stO(p.k))
 +stF('M34 96C20 93 12 80 15 66C16 58 21 54 21 45C26 52 27 58 25 63C35 54 30 40 37 24C41 32 48 34 50 40C56 32 54 20 59 10C62 20 71 22 72 34C78 32 82 28 85 22C88 34 84 46 77 54C73 60 74 68 68 76C74 76 80 73 84 68C78 82 64 82 54 88C48 92 42 97 34 96Z',`url(#${u}c)`)
 +stF(stT([90,62,86,78,70,85,1.4],[90,26,94,40,84,54,1.4]),p.d)+stF(stT([10,52,6,68,14,82,1.5],[34,22,30,32,32,42,1.2]),p.w)
 +solid([B0],1.6,3.6,t,u+'b',[.5,.866,62])});

const XS=pts('50,1 61,12 57,29 74,25 86,35.5 74,46 57,42 61,86 50,99 39,86 43,42 26,46 14,35.5 26,25 43,29 39,12');
addIcon('cross','Chrome cross','street','#c3ccd8',P(XS)+P(pts('50,25 58,35.5 50,46 42,35.5')),(c,u)=>{const t=ramp(c),r=lum(c)<.3?'#3f7fd6':'#d8203a';return grad(u+'a',[[0,t(.95)],[.3,t(.15)],[.36,t(-.7)],[.42,t(0)],[.7,t(.85)],[1,t(-.4)]],4,96,40,60)
 +solid([XS],1.6,3.8,t,u+'a')+stS('M50 11V23M50 48V84M24 35.5H40M60 35.5H76',t(-.75),2.2,stJ)+stS('M51.6 11V23M51.6 48V84',t(.95),1,stJ)
 +ridge([[pts('50,23 59.5,35.5 50,48 40.5,35.5'),50,35.5]],1.6,k=>shade(r,k<0?Math.max(-.85,k):k))+glint(41,15,8,t(1))+glint(78,31,9,t(1))});

// four rips with the coat of the tiger showing through
const RIP=[[34,3,8,66,5],[56,2,19,88,7],[76,8,37,97,7],[94,27,62,96,5]].map(([x,y,X,Y,w],j)=>{const n=[],o=[],N=9;for(let i=0;i<=N;i++){const q=i/N,b=Math.sin(Math.PI*q)*7,e=Math.sin(Math.PI*q)**.7*w,g=i%N?((i*7+j*5)%4-1.5)*.9:0,cx=x+(X-x)*q+b,cy=y+(Y-y)*q+b*.4;n.push([cx-e-g,cy-e*.45]);if(i%N)o.unshift([cx+e+((i*5+j*3)%4-1.5)*.9,cy+e*.45])}return [...n,...o].map(a=>a.map(Math.round))});
addIcon('claw','Claw marks','street','#ff8a1f',PP(RIP),(c,u)=>{const p=stP(c);return stL(u+'a',.2,1,p.s,p.m,p.h)+stF(PP(RIP),p.k,stO(p.k,4.6))+stF(PP(RIP),p.w,stO(p.w,2))+stF(PP(RIP.map(a=>a.map(q=>[q[0]-.6,q[1]-.6]))),p.k)
 +`<clipPath id="${u}c"><path d="${PP(RIP.map(a=>a.map(q=>[q[0]+1.2,q[1]+1])))}"/></clipPath><g clip-path="url(#${u}c)"><path d="M0 0H100V100H0Z" fill="url(#${u}a)"/>`+stF(stT(...[14,27,40,53,66,79].flatMap((y,i)=>[[i%2?0:14,y+8,24,y-2,46-i*3,y+7,3],[100,y+6,76,y-6,52-i*2,y+10,3.2]])),p.k)+'</g>'});

// praying hands, carved like a statue
const HF='M50.6 12C52 4 57.5 5 57.6 12L58.4 24C59 14 65 14 65.4 22L66 33C67 25 72.4 26 72.6 33L73.4 45C74.6 39 79 40 79.2 46C80 56 79.6 64 75 72L56 74C52 68 50.6 62 50.6 56Z',HT='M50.6 42C54 40 57 43 57.4 48C58 54 62 57 64 62C66 67 65 71 63 74L50.6 74Z',HC='M50.6 75C60 78 70 76 78 70C84 78 89 87 92 96C78 100 64 99 50.6 95Z';
addIcon('praying','Praying hands','street','#e8dcc2',stMir('M52 12C53 5 57 6 57 12L57.6 41C55 38 53.4 38.4 52 39ZM60.4 24C60.6 17 64.6 17 65 23L67 52L64 58L60 48ZM68 35C68.4 28 72 29 72.2 34L73.4 54L69.6 60L67.6 62ZM76 47C76.6 42 79 43 79.2 47C80 56 79 65 74.6 71L67 73C68 68 72 60 76 56Z'+'M52 43C55 44 56 48 56.6 51C58 56 62 58 63 63C64 67 64 70 62.6 73L52 73ZM52 78C61 80 70 78 77 73C83 79 88 87 91 95C78 99 64 98 52 95Z'),(c,u)=>{const p=stP(c),g=stP('#e2a93c');return stL(u+'a',.5,1,p.w,p.m,p.s)+stL(u+'b',.2,1,p.m,p.s,p.d)
 +stS([-62,-38,-14,14,38,62].map(a=>{const q=a*Math.PI/180;return `M${stN(50+50*Math.sin(q))} ${stN(52-50*Math.cos(q))}L${stN(50+41*Math.sin(q))} ${stN(52-41*Math.cos(q))}`}).join(''),g.m,3,stJ)
 +stFlip(u,stF(HF,`url(#${u}a)`,stO(p.k,2.4))+stF('M73.4 45C74.6 39 79 40 79.2 46C80 56 79.6 64 75 72L66 73C73 64 75 56 73.4 45Z',p.s)+stS('M58.4 24L60 46M66 33L67.4 50M73.4 45L73 56',p.k,1.8,stJ)
  +stS('M53.4 14V32M61.4 24L62.4 38M69 35L70 47',p.w,1.6,stJ)+stF(HT,`url(#${u}a)`,stO(p.k,2.2))+stF('M57.4 48C58 54 62 57 64 62C66 67 65 71 63 74H57C60 68 57 58 57.4 48Z',p.s)
  +stF(HC,`url(#${u}b)`,stO(p.k,2.6))+stS('M60 79L63 95M70 77L77 94',p.k,1.5,stJ)+stS('M54 79C62 81 71 79 77 74',p.w,1.6,stJ))
 +''});
}
{const o=REALG.map(x=>x[0]);REAL.sort((a,b)=>o.indexOf(PICART[a].g)-o.indexOf(PICART[b].g))}
