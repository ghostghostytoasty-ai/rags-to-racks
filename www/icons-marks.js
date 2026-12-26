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
const fill=(d,c,x='')=>`<path d="${d}" fill="${c}"${x}/>`;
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

const FK=pts('50,2 67,2 55,26 68,31 81,47 77,55 92,82 68,58 71,50 61,43 52,57 64,62 72,76 70,82 79,98 61,84 63,78 56,73 37,99 45,71 33,65 47,43 39,39 36,46 39,54 10,79 27,54 24,45 36,27');
addIcon('forked','Forked lightning','thunder','#b48bff',P(FK),(c,u)=>{const t=ramp(c);return grad(u+'a',[[0,t(.8)],[.5,t(.35)],[1,t(-.05)]],4,96)+solid([FK],1.1,1.7,t,u+'a')});

const at=(r,a)=>f(50+r*Math.cos(a*Math.PI/180))+' '+f(50+r*Math.sin(a*Math.PI/180)),arc=(a,b,R,r)=>`M${at(R,a)}A${R} ${R} 0 0 1 ${at(R,b)}L${at(r,b)}A${r} ${r} 0 0 0 ${at(r,a)}Z`;
const RG=(R,r,e=0)=>arc(115+e,260-e,R,r)+arc(-63+e,88-e,R,r),B4=pts('57,1 25,55 44,55 36,99 76,42 56,42 69,1');
addIcon('boltring','Bolt badge','thunder','#ffd23f',RG(46,34)+P(B4),(c,u)=>{const t=ramp(c);return grad(u+'a',FACE(t),4,92)+grad(u+'b',[[0,t(.85)],[.5,t(0)],[1,t(-.55)]],15,85,20,80)+grad(u+'c',[[0,t(-.55)],[.5,t(-.2)],[1,t(.7)]],20,80,25,75)
 +fill(RG(46,34),t(-.8))+fill(RG(44.6,41,2),`url(#${u}b)`)+fill(RG(41.1,38.4,2),`url(#${u}a)`)+fill(RG(38.5,35.4,2),`url(#${u}c)`)+solid([B4],1.5,3.8,t,u+'a',BS)});

const S5=star(50,53,48,21),B5=move(B1,1,0,8,.98);
// The star parts that show beside the bolt: past edge i of the bolt by g, or inside it when s is -1.
const past=(a,i,g=2.5,s=1)=>{const p=B5[i],n=norm(p,B5[(i+1)%7],turn(B5));return cut(a,-n[0]*s,-n[1]*s,-(n[0]*p[0]+n[1]*p[1]+g)*s)};
addIcon('starbolt','Star bolt','thunder','#ff5a36',PP([B5,past(S5,0),past(past(S5,1),2),past(past(S5,3),4,2.5,-1),past(past(S5,4),5)]),(c,u)=>{const t=ramp(c);return grad(u+'a',[[0,t(.95)],[1,t(.4)]],4,92)+ridge([[S5,50,53]],1.5,k=>t(k*.7-.25))+solid([B5],2,3,k=>t(k>-.7?k+.3:k),u+'a')});

// A tapering zigzag that runs along part of a circle.
const zag=a0=>{const m=[[0,47,0],[40,41,4.5],[46,31,5.5],[84,42,6.5],[91,32,4.5],[142,37,0]],o=[],n=[];m.forEach(([a,r,w])=>{const q=(a0+a)*Math.PI/180,A=q+w*.012,B=q-w*.012;o.push([50+(r+w)*Math.cos(A),50+(r+w)*Math.sin(A)]);if(w)n.unshift([50+(r-w)*Math.cos(B),50+(r-w)*Math.sin(B)])});return [...o,...n].map(p=>p.map(Math.round))},ZG=[zag(-100),zag(20),zag(140)];
addIcon('ring','Electric ring','thunder','#3fe0ff',PP(ZG),(c,u)=>{const t=ramp(c);return grad(u+'a',[[0,t(.75)],[1,t(.1)]],10,90)+solid(ZG,1.1,1.8,t,u+'a')});

const SB=[move(pts('60,2 75,2 64,24 51,28 42,24'),2,0,4),pts('39.5,27 50,32 62,28 56,40 48,46 27,43'),pts('24,46 45,49.5 38,55 17,55'),move(pts('60,40 85,39 67,59 52,46'),3,0,3),pts('49,49.5 65,62 32,99 43,55')],CH=[[pts('24,21 34,25 25,34'),27,26],[pts('74,67 84,70 73,80'),76,72]];
addIcon('shatter','Shattered bolt','thunder','#ffae2b',PP(SB)+PP(CH.map(a=>a[0])),(c,u)=>{const t=ramp(c);return grad(u+'a',FACE(t),4,92)+ridge(CH,1.2,t)+solid(SB,1.2,2.6,t,u+'a')});

const AR=pts('4,36 52,36 52,11 97,50 52,89 52,64 4,64 17,50');
addIcon('arrow','Arrow','classic','#ff7a2f',P(AR),(c,u)=>{const t=ramp(c);return grad(u+'a',FACE(t),14,86)+solid([AR],1.7,6,t,u+'a',[.2,1,58])});

const orb=(id,t,x,y,r,a)=>`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="${t(a)}"/><stop offset=".5" stop-color="${t(0)}"/><stop offset="1" stop-color="${t(-.55)}"/></radialGradient>`;
const MN='M62 5A46 46 0 1 0 95 65A35.5 35.5 0 1 1 62 5Z';
addIcon('moon','Moon','classic','#f4d47c',MN,(c,u)=>{const t=ramp(c),cr=(x,y,r)=>`<circle cx="${f(x+r*.16)}" cy="${f(y+r*.2)}" r="${r}" fill="${t(.75)}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${t(-.42)}"/><circle cx="${f(x+r*.18)}" cy="${f(y+r*.22)}" r="${f(r*.74)}" fill="${t(-.16)}"/>`;
 return orb(u+'a',t,20,34,74,.75)+fill(MN,t(-.8))+fill('M56 7.6A43.8 43.8 0 1 0 90 70A37.5 37.5 0 0 1 56 7.6Z',`url(#${u}a)`)+fill('M56 7.6A37.5 37.5 0 0 0 90 70A41 41 0 0 1 56 7.6Z',t(-.5))+cr(20,41,5.5)+cr(23,64,7.5)+cr(47,81,6)+cr(35,25,3.6)+cr(37,69,2.6)+cr(66,86,2.8)+cr(13,54,2.2)});

const DM=pts('29,10 71,10 96,37 50,94 4,37');
addIcon('diamond','Diamond','classic','#7fd8ff',P(DM),(c,u)=>{const t=ramp(c),F=[['30,12 50,12 32,37',.35],['50,12 32,37 68,37',.8],['70,12 50,12 68,37',.1],['30,12 6.5,37 32,37',.6],['70,12 93.5,37 68,37',-.3],['6.5,38 32,38 50,91',.15],['32,38 68,38 50,91',-.1],['68,38 93.5,38 50,91',-.55],['32,38 50,38 41,58',.7],['50,38 68,38 59,58',.3],['50,91 41,58 50,38',-.4],['19,38 32,38 41,64',.55],['81,38 68,38 59,64',-.2]];
 return fill(P(DM),t(-.8))+F.map(([p,k])=>fill(P(pts(p)),t(k))).join('')+glint(33,22,12,t(1))});

const MO='M20 53Q50 64 80 53Q77 83 50 83Q23 83 20 53Z',EY=(x,r,q)=>`M${x} ${36-q}A${r} ${q} 0 1 0 ${x+.01} ${36-q}Z`;
addIcon('smile','Smile','classic','#ffd63a','M50 4A46 46 0 1 0 50.01 4Z'+EY(35,6.5,11)+EY(65,6.5,11)+MO,(c,u)=>{const t=ramp(c),n=lum(c)<.25,k=t(n?.8:-.88),w=t(n?-.85:.95);
 return orb(u+'a',t,36,26,72,.55)+grad(u+'b',[[0,t(.85)],[.5,t(0)],[1,t(-.6)]],15,85,20,80)+`<circle cx="50" cy="50" r="46" fill="${t(-.88)}"/><circle cx="50" cy="50" r="44.2" fill="url(#${u}b)"/><circle cx="50" cy="50" r="40.5" fill="url(#${u}a)"/>`
 +fill('M17 34Q26 13 50 12.5Q74 13 83 34Q68 22 50 22Q32 22 17 34Z',t(.9),' opacity=".5"')+fill(EY(35,6.5,11)+EY(65,6.5,11)+MO,k)+fill('M24 57.5Q50 67 76 57.5L74.5 64Q50 72 25.5 64Z',w)+fill('M34 77Q50 66 66 77Q59 81 50 81Q41 81 34 77Z',t(-.4))+fill(EY(33,2.2,3.6)+EY(63,2.2,3.6),w)});
}
