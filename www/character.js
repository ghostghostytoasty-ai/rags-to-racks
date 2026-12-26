// The same rig drives the title, room, profile, fitting preview and Fitly photos.
// All coordinates are in character space. The soles sit at y=712.
const wearing = slot => S.av[slot] && designById(S.av[slot]);
const wearsOwn = () => ['top','pants','hat'].some(wearing);
const INK = '#23172c';
const hairstyles = {
  messy: 'M85 218 Q60 191 65 156 L39 168 Q42 133 64 113 Q38 111 27 85 Q65 92 84 60 L57 59 Q97 18 148 30 Q137 7 107 6 Q149 -12 179 18 Q210 -15 255 -13 L237 15 Q296 2 329 27 L302 38 Q330 39 363 79 L335 76 Q354 106 333 142 L316 116 L311 161 L291 120 Q266 137 216 126 Q226 119 233 99 Q192 132 137 125 L152 107 Q129 106 119 161 L106 152 L102 214Z',
  curls:'M89 210 Q47 202 57 165 Q11 139 52 100 Q26 57 82 50 Q84 10 132 19 Q151 -19 199 6 Q243 -18 262 13 Q310 -5 319 42 Q366 51 345 94 Q372 135 319 161 L306 132 Q280 139 264 110 Q240 136 199 111 Q168 146 141 116 L119 178 L100 169 L103 205Z',
  fade:'M83 208 Q31 23 164 47 Q256 12 307 20 L290 41 Q357 24 327 90 Q318 110 279 115 Q146 94 123 144 L108 204Z',
  long:'M87 217 C7 72 138 -23 246 29 Q341 40 335 159 Q277 143 241 86 Q218 120 147 138 Q103 154 109 224Z',
  bun:'M80 220 C12 90 118 11 210 32 Q348 41 327 159 L304 122 Q180 146 141 105 Q142 144 106 158 L103 209Z',
  buzz:'M83 207 Q34 56 175 44 Q303 30 325 130 Q279 106 147 119 L114 146 L107 198Z'
};

// The same face is used for the launcher portrait and on the full-body rig.
function cartoonHead(a,lv,mood,hat) {
  const {skin:s,hc:h,hair}=a, shadow=shade(s,-.22), busy=mood==='busy', sad=mood==='sad', glad=mood==='glad';
  const tired=!lv, cap=hat&&hat.garment==='cap';
  const haircut=hat?'M82 197 Q56 124 104 66 L293 60 L328 152 L311 119 Q256 135 226 112 Q192 143 143 124 L147 111 L108 151 L105 200Z':hairstyles[hair];
  const eye=(x,r)=>`<g transform="translate(${x} 178) scale(${r} 1)">
    ${tired?`<path d="M-39 0Q-31 55 8 42Q39 34 39 1Z" fill="#592841" stroke="none" opacity=".42"/>
      <path d="M-29 31Q-11 48 15 41" fill="none" stroke-width="4" opacity=".8"/>`:''}
    <g class="eye">
    <path d="${tired?'M-40 -7L39 -2Q35 32 2 32Q-32 32 -40 -7Z':'M-40 -14Q-3 -25 37 -14Q45 24 6 31Q-33 37 -40 -14Z'}" fill="#fff8e8" stroke-width="6"/>
    <ellipse cx="${busy?0:8}" cy="${busy?17:tired?8:4}" rx="11" ry="13" fill="${INK}" stroke="none"/>
    <circle cx="${busy?3:11}" cy="${busy?13:tired?4:0}" r="3" fill="white" stroke="none"/>
    </g></g>`;
  const brows=busy?'M137 136L206 155 M244 155L304 136':glad?'M135 138Q164 118 199 134 M244 139Q276 116 304 133':sad||tired?'M134 152L201 139 M247 140L305 151':'M135 142Q164 126 199 141 M244 146L302 134';
  return `<g class="avhead" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round" stroke-width="8">
    ${hair==='bun'&&!hat?`<path d="M101 73 C17 28 82 -14 124 3 Q177 -14 173 54" fill="${h}"/>`:''}
    ${hair==='long'?`<path d="M60 133 Q54 277 21 307 Q82 339 173 300 L360 312 Q331 251 335 138" fill="${shade(h,-.22)}"/>`:''}
    <path d="M83 184 C60 34 282 10 315 143 L308 212 L302 258 Q298 284 254 316 Q230 336 192 318 L128 281 Q109 269 101 236 C48 252 35 170 83 184Z" fill="${s}"/>
    <path d="M103 225L152 267L203 302Q238 321 289 277Q251 330 218 320L166 298L117 266Z M306 150L301 223L282 135Z" fill="${shadow}" stroke="none"/>
    <path d="M66 206Q76 194 90 219L79 218" stroke="${shadow}" stroke-width="7" fill="none"/>
    <path d="M104 168Q196 118 310 146L291 90L107 74Z" fill="${shadow}" stroke="none"/>
    <path d="${haircut}" fill="${h}"/>
    ${!hat&&hair==='messy'?`<path d="M44 93 Q86 94 105 49 L84 55 Q106 34 161 41 L153 25 L180 30 Q207 0 240 -5 L203 26 L212 34 Q174 34 131 78 L134 60 L80 118 L87 94 Q67 105 44 93" fill="#ffa24e" opacity=".6" stroke="none"/>
    <path d="M147 86 Q187 84 217 55 M261 83 L292 69 M72 148 L84 136" stroke="${shade(h,.18)}" fill="none" stroke-width="9"/>
    <path d="M91 192L96 238L72 221L76 250L47 231L62 211 M63 98L18 118 M119 52L76 14M238 40L295 8" fill="${h}"/>`:
    !hat?`<path d="M85 119 Q93 74 159 62" fill="none" stroke="${shade(h,.27)}" stroke-width="11"/>`:''}
    ${hat?`<g stroke="none" transform="translate(200 129) scale(1.39 ${cap?.66:.56}) translate(-200 -${cap?346:376})">${garmentSVG(hat,{x:0,y:0,w:400,h:440,lite:true,worn:true})}</g>`:''}
    ${eye(269,.88)}${eye(174,1)}
    <path d="${brows}" stroke-width="13" fill="none"/>
    <path d="M220 183L248 219Q245 225 218 224" fill="${s}" stroke-width="6"/>
    <path d="M127 224 l19 10 M280 224 l-9 6" stroke="${shadow}" stroke-width="6"/>
    ${tired?`<path d="M119 238L160 263L194 237L253 236L284 253L303 230L298 265Q251 341 199 318L127 273Z" fill="#422039" opacity=".22" stroke="none"/>
    <path d="M136 253l-4 10 M149 265l-4 10 M164 279l-3 9 M182 281l-2 10 M193 295v9 M210 300v10 M225 295v12 M242 298l2 8 M259 281l4 10 M276 272l5 7 M285 256l5 7 M192 243l7 -6 M207 241l4 -5 M252 241l-4 -5" stroke-width="4" stroke="${INK}" opacity=".83" fill="none"/>`:''}
    <path d="${busy?'M191 254Q217 264 251 252':glad?'M174 243Q223 262 272 236Q226 306 174 243Z':sad||tired?'M181 265Q202 248 252 257':lv<2?'M185 250Q220 269 261 243':'M177 245Q223 261 270 239Q224 297 177 245Z'}" fill="${(lv>=2||glad)&&!busy&&!sad?'#fff9e9':'none'}" stroke-width="7"/>
    <path d="M211 277l17 1" stroke-width="5" stroke="${shadow}"/>
    ${lv>=2?'<circle cx="86" cy="228" r="10" fill="#ffd54c" stroke-width="5"/>':''}
  </g>`;
}
const mirror=(m,art)=>`<g transform="scale(${m} 1)">${art}</g>`;
const both=f=>mirror(-1,f(-1))+mirror(1,f(1));
function streetShoes(lv,stance) {
  const upper=['#8b655a','#c54f3e','#e77046','#ed5239','#fff0cf'][lv],sole=lv?'#fff4dc':'#d1bc9b';
  return both(m=>`<g transform="translate(${stance} 655)">
    <path d="M-25 -8L21 -10L37 16L63 26Q74 31 71 47H-26Z" fill="${upper}"/>
    <path d="M41 42Q47 24 61 26Q74 30 72 44 M-27 41Q35 46 72 39L74 52Q64 61 -27 56Z" fill="${sole}" stroke-width="5"/>
    <path d="M11 9l18 -4M20 19l16 -5" stroke="${sole}" stroke-width="5"/>
    ${!lv?`<path d="M-17 13L-5 28M5 31L9 35M1 49h13" fill="none" stroke-width="3"/>
    ${m===1?'<path d="M30 23L43 17L58 54L44 55Z" fill="#a6a09c" stroke-width="3"/>':'<path d="M22 17Q-3 26 14 47Q33 65 35 51" fill="none" stroke="#a38e77" stroke-width="5"/>'}`:
    lv>=3?`<path d="M-19 1L16 6L40 31L-8 37Z" fill="${lv===4?'#b67f2b':'#eae4da'}" stroke-width="4"/><path d="M-9 14L-2 28L22 24" fill="none" stroke-width="5"/>`:''}
   </g>`);
}
function streetPants(lv) {
  const denim=['#46485b','#374c65','#37425d','#2f3046','#383444'][lv];
  return `<path d="M-65 380H64L64 480L69 536L63 555L72 577L64 587L74 657L23 662L9 577L0 476L-12 560L-20 659L-71 661L-62 565L-69 541Z" fill="${denim}"/>
    ${both(m=>`<path d="M0 413L64 416L58 461L32 449L42 469L15 471L33 612L17 606L0 473Z" fill="${shade(denim,-.33)}" stroke="none"/>
    <path d="M62 529L38 550L62 545M30 629L57 616" stroke-width="4" fill="none"/>
    <path d="M20 635L72 630L75 663L23 666Z" fill="${shade(denim,.21)}"/>
    ${lv===3?'<path d="M24 468H68V525L25 521Z" fill="#484960" stroke-width="4"/><path d="M24 478L44 489L67 478" fill="none" stroke-width="4"/>':''}
    ${!lv?m<0?`<g transform="rotate(-10 45 548)"><rect x="18" y="526" width="46" height="49" rx="4" fill="#9d6556" stroke-width="5"/><rect x="24" y="531" width="35" height="39" fill="none" stroke="#f9d599" stroke-dasharray="5 6" stroke-width="3"/></g>`:`<path d="M20 516L58 507L53 525L25 532Z" fill="${S.av.skin}" stroke-width="4"/><path d="M17 518L60 513M19 524L58 521M49 525L51 541" stroke="#e9ddca" stroke-width="3"/>`:''}`)}
   <path d="M3 447V474" fill="none" stroke-width="5"/>`;
}
function streetArms(lv,sk,busy){
  const tone=shade(sk,-.23);
  if(busy)return both(()=>`<path d="M78 270L78 354L75 449L108 449Q120 383 109 341L116 264Z" fill="${sk}"/>`);
  return both(m=>`<path d="M78 270L78 354L80 434Q70 455 80 475Q84 491 98 484Q116 488 112 451L107 429Q120 383 109 341L116 264Z" fill="${sk}"/>
    <path d="M78 451Q97 428 96 460L89 466 M96 483L98 469M107 482L107 468" stroke-width="4" fill="none"/>
    <path d="M82 290L110 278L106 326L82 335Z" fill="${tone}" stroke="none"/>
    ${m===1&&lv>=2?`<path d="M78 413L110 407L112 426L79 431Z" fill="${lv===4?'#ffce52':INK}" stroke-width="4"/><circle cx="94" cy="417" r="13" fill="#ffdd76" stroke-width="5"/><path d="M95 409V417L100 419" stroke-width="3"/>`:''}`);
}
function streetTop(lv){
  const tee=['#568281','#fff5de','#ffedcd','#faf5df','#242033'][lv];
  const jacket=['','','#df6334','#345db2','#393449'][lv];
  const tight=lv>1;
  const print=lv?'#ffbb29':'#e1b963';
  return `<path d="M-26 210Q0 246 26 210L83 231L121 301L76 322L62 293L73 415${lv?'Q0 429 -73 415':'L46 420L35 409L33 423L-10 417L-29 428L-40 414L-48 422L-72 414'}L-60 291L-73 320L-121 304L-88 234Z" fill="${tee}"/>
    <path d="M60 262L69 413Q25 420 -61 411L-62 396L44 385L26 377L52 367L40 335L49 347Z" fill="${shade(tee,-.2)}" stroke="none"/>
    <path d="M-45 220Q0 290 45 220 M-115 291L-69 308M73 310L113 290 M-60 349L-39 369" fill="none" stroke-width="5"/>
    ${lv<4?`<g transform="translate(0 316) rotate(-8) scale(${tight?.69:.89})">
      <circle r="51" fill="${lv?INK:'#3a424d'}" stroke-width="4"/>
      <path d="M-6 -58L43 -63L5 -9H37L-41 67L-15 9H-40Z" fill="${print}" stroke-width="5"/>
      ${lv?'':'<path d="M-46 13L-6 -3L-9 6L45 -17M-32 -31L-2 -43M-17 39L3 30" fill="none" stroke="#568281" stroke-width="6"/>'}
    </g>`:''}
    ${!lv?`<path d="M-100 277l19 -5 -3 15 -18 2Z M-46 387l16 5 -8 9 -11 -6Z" stroke-width="4" fill="#392d37"/>
    <path d="M-69 247L-52 253M-65 254L-54 259M47 369L58 362" stroke-width="4"/><path d="M37 249q21 -14 21 10q-8 31 -26 16zM-51 336q-25 16 -7 26l21 -3z" fill="#423832" opacity=".32" stroke="none"/>
    <path d="M-108 308L-107 323M-100 313L-98 333M-39 420L-42 439M61 417L60 428" fill="none" stroke-width="3"/>`:''}
    ${tight?both(m=>`<path d="M57 222Q94 219 104 251L123 346L112 366L118 407L74 413L54 304Z" fill="${lv===3?'#fff0d6':jacket}"/>
    <path d="M69 402L117 394L119 414L72 420Z" fill="${jacket}" stroke-width="5"/>
    <path d="M24 209L75 221L68 332L80 421L30 424L14 292Z" fill="${jacket}"/>
    <path d="M26 199L62 223L44 250L${lv===4?'64 261L22 337':'18 237'}Z" fill="${shade(jacket,.22)}" stroke-width="5"/>
    <path d="M59 348L41 381 M92 287L101 330" stroke-width="5" fill="none"/>
    ${lv===3?'<path d="M33 406L74 403M78 411L112 404" stroke="#ffca50" stroke-width="6"/>':''}
    ${m>0&&lv===3?'<path d="M33 279H45Q64 280 52 296L62 313H50L42 299V313H33ZM42 287V293Q53 290 42 287Z" fill="#ffcd56" stroke-width="3" fill-rule="evenodd"/>':''}`):''}
    ${lv===4?'<path d="M-24 210H24L20 268H-19Z" fill="#242033" stroke-width="4"/><path d="M37 297L51 282L60 297H34Z" fill="#ffe29a" stroke-width="4"/>':''}`;
}
function avatarSVG(o={}){
  const lv=o.lv??S.me,a=o.avatar||S.av,sk=a.skin,busy=o.mood==='busy';
  const top=o.top||(!o.avatar&&wearing('top')),pants=!o.avatar&&wearing('pants'),hat=o.noHat?null:wearing('hat');
  const build=[.87,.91,.97,1.06,1.08][lv], tilt=busy?8:[5,2,0,-2,-3][lv];
  const clothes=(d,sx,sy,y)=>`<g stroke="none" transform="translate(0 ${y}) scale(${sx} ${sy}) translate(-200 -40)">${garmentSVG(d,{x:0,y:0,w:400,h:440,lite:true,worn:true})}</g>`;
  const body=`<g stroke="${INK}" stroke-width="6.7" stroke-linejoin="round" stroke-linecap="round">
   <g transform="translate(200 0)">
     ${streetShoes(lv,pants?.fit==='Skinny'?34:46)}
     ${pants?((pants.garment==='shorts'?`<path d="M-46 495V661M46 495V661" stroke="${sk}" stroke-width="44"/>`:'')+clothes(pants,.85,.73,382)):streetPants(lv)}
     <g transform="translate(0 ${lv?0:7}) scale(${build} 1)">
       ${streetArms(lv,sk,busy)}
       <path d="M-20 149H20L24 216Q0 259 -26 216Z" fill="${sk}"/>
       <path d="M-18 168L19 169L20 212L-2 205L-18 193Z" fill="${shade(sk,-.26)}" stroke="none"/>
       ${top?clothes(top,.8,top.fit==='Cropped'?.78:.625,204):streetTop(lv)}
       ${lv>=3?`<path d="M-31 214Q0 331 31 214" fill="none" stroke="${INK}" stroke-width="12"/>
       <path d="M-31 214Q0 331 31 214" fill="none" stroke="#ffdb5c" stroke-width="${lv===4?8:5}" stroke-dasharray="5 5"/>${lv===4?'<circle cx="0" cy="282" r="14" stroke-width="4" fill="#ffc74d"/><path d="M3 272L-6 282H2L-3 292" stroke-width="3" fill="none"/>':''}`:''}
     </g>
   </g>
   <g transform="translate(${lv?200:208} ${lv?187:199}) rotate(${tilt}) scale(.54 .595) translate(-200 -316)">${cartoonHead(a,lv,o.mood,hat)}</g>
  </g>`;
  return o.raw?body:`<svg viewBox="${o.vb||'0 -30 400 764'}" class="avsvg" aria-hidden="true">${body}</svg>`;
}
