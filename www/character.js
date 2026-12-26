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

function cartoonHead(a,lv,mood,hat) {
  const {skin:s,hc:h,hair}=a, shadeSkin=shade(s,-.22), busy=mood==='busy', sad=mood==='sad';
  const pupilY=busy?207:192, pupilX=busy?0:10;
  const eye=(x,r)=>`<g class="eye">
    <ellipse cx="${x}" cy="193" rx="${r}" ry="${r+2}" fill="#fffdf3" stroke-width="5"/>
    <circle cx="${x+pupilX}" cy="${pupilY}" r="12" fill="${INK}" stroke="none"/>
    <circle cx="${x+pupilX+3}" cy="${pupilY-5}" r="3.5" fill="#fff" stroke="none"/></g>`;
  const cap=hat&&hat.garment==='cap';
  const hairdo=hat?'M82 203 Q50 120 104 66 L293 60 L328 152 L311 119 Q256 135 226 112 Q192 143 143 124 L147 111 L108 151 L105 207Z':hairstyles[hair];
  return `<g class="avhead" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round" stroke-width="7">
    ${hair==='bun'&&!hat?`<path d="M101 73 C17 28 82 -14 124 3 Q177 -14 173 54" fill="${h}"/>`:''}
    ${hair==='long'?`<path d="M60 133 Q54 277 21 307 Q82 339 173 300 L360 312 Q331 251 335 138" fill="${shade(h,-.22)}"/>`:''}
    <path d="M78 189 C62 45 278 8 316 145 Q331 180 319 221 C348 268 291 311 217 311 Q121 311 90 246 C34 259 32 178 78 189Z" fill="${s}"/>
    <path d="M101 242 Q147 310 266 296 Q141 337 101 242 M310 156 Q324 183 314 227 L292 158Z" fill="${shadeSkin}" stroke="none"/>
    <path d="M60 213 Q73 199 87 226 L75 224" stroke="${shadeSkin}" stroke-width="6" fill="none"/>
    <path d="M105 161 Q185 114 318 145 L291 90 L107 74Z" fill="${shadeSkin}" stroke="none"/>
    <path d="${hairdo}" fill="${h}"/>
    ${!hat&&hair==='messy'?`<path d="M44 93 Q86 94 105 49 L84 55 Q106 34 161 41 L153 25 L180 30 Q207 0 240 -5 L203 26 L212 34 Q174 34 131 78 L134 60 L80 118 L87 94 Q67 105 44 93" fill="#ffab59" opacity=".66" stroke="none"/>
    <path d="M147 86 Q187 84 217 55 M261 83 L292 69 M72 148 L84 136" stroke="${shade(h,.18)}" fill="none" stroke-width="9"/>`:
    !hat?`<path d="M80 126 Q80 68 153 62" fill="none" stroke="${shade(h,.27)}" stroke-width="11"/>`:''}
    ${hat?`<g stroke="none" stroke-width="1" transform="translate(200 129) scale(1.39 ${cap?.66:.56}) translate(-200 -${cap?346:376})">${garmentSVG(hat,{x:0,y:0,w:400,h:440,lite:true,worn:true})}</g>`:''}
    <g fill="#ff7051" opacity=".44" stroke="none"><ellipse cx="141" cy="239" rx="29" ry="13"/><ellipse cx="304" cy="234" rx="17" ry="11"/></g>
    ${eye(268,42)}${eye(179,48)}
    <path d="${busy?'M143 136 L203 153 M249 148 L294 128':sad?'M133 149 L189 135 M255 137 L302 151':'M132 143 Q156 123 185 133 M250 137 Q273 133 296 145'}" stroke-width="10" fill="none"/>
    <path d="M222 213 Q252 219 238 230 Q231 235 219 231" fill="${s}" stroke-width="5"/>
    <path d="M119 235 l.5 .5 M134 241 l.5 .5 M149 238 l.5 .5 M303 238 l.5 .5" stroke-width="5" opacity=".74"/>
    ${sad?'<path d="M197 269 Q223 249 255 264" fill="none"/>':busy?'<path d="M191 265 q29 8 53 -6 q30 24 31 -2 q-5 -14 -28 -4" fill="#ef776b" stroke-width="5"/>':
    `<path d="M176 246 Q210 265 265 246 Q236 301 195 273 Z" fill="${INK}" stroke-width="5"/>
    <path d="M187 254 Q226 267 257 252 L244 264 Q221 273 197 265Z" fill="#fffef4" stroke="none"/>
    <path d="M219 257 v9 M167 252 l14 -12" stroke-width="4" fill="none"/>`}
    <g transform="rotate(-27 82 192)" stroke-width="4"><path d="M74 185 V75 L82 51 L90 75 V185Z" fill="#ffb327"/>
    <path d="M74 167 H90 V182 Q82 192 74 182Z" fill="#ff7261"/><path d="M75 77 L82 51 L90 77Z" fill="#ffe0a5"/><path d="M82 51 l-3 10 h6z"/></g>
    ${!lv?'<g transform="rotate(-15 130 265)" stroke-width="3"><rect x="112" y="253" width="42" height="18" rx="6" fill="#ffdfae"/><path d="M124 254v15 M142 254v15" fill="none" stroke="#ca8053"/></g>':'<circle cx="79" cy="238" r="9" fill="#ffd54c" stroke-width="4"/>'}
  </g>`;
}

function avatarSVG(o={}) {
  const lv=o.lv??S.me, a=o.avatar||S.av, sk=a.skin;
  const top=o.top||(!o.avatar&&wearing('top')), pants=!o.avatar&&wearing('pants'), hat=o.noHat?null:wearing('hat');
  const tc=top?.color||['#2eaaa9','#fff3d3','#f77740','#6b58ae','#32283c'][lv];
  const pc=['#414667','#41598b','#334770','#52614c','#343144'][lv];
  const sneaker=lv>=3?'#fff1c8':'#ff673b';
  const foot=m=>`<g transform="translate(${200+m*65} 652) scale(${m} 1)">
    <path d="M-35 -10 H31 L45 9 Q93 13 90 44 H-36Z" fill="${sneaker}"/>
    <path d="M49 11 Q81 9 92 37 H26 Q30 16 49 11" fill="#ffedca" stroke-width="5"/>
    <path d="M-42 37 Q45 43 94 34 L95 53 Q54 65 -40 57Z" fill="#fff3db"/>
    <path d="M3 5 l21 -8 M12 17 l22 -9" stroke="#fff5df" stroke-width="7"/>
    <path d="M-25 19 l9 4" stroke-width="5"/></g>`;
  const leg=m=>`<g transform="translate(200 0) scale(${m} 1)">
    <path d="M-2 467 H99 L92 551 L105 567 L99 581 L106 633 L96 651 L27 654 L12 585 L-3 539" fill="${pc}"/>
    <path d="M0 488 L93 490 L92 549 L40 531 L62 549 L19 554 L15 584 L-2 535" fill="${shade(pc,-.3)}" stroke="none"/>
    <path d="M17 626 L105 616 L110 652 L24 662Z" fill="${shade(pc,.25)}"/>
    <path d="M95 561 L65 580 L96 576 M34 627 l44 -14" stroke-width="4" fill="none"/>
    ${!lv&&m===-1?'<g transform="rotate(-8 54 572)"><rect x="36" y="554" width="51" height="41" rx="5" fill="#af715b" stroke-width="4"/><rect x="41" y="559" width="41" height="31" rx="3" stroke="#ffe3a2" stroke-dasharray="6 7" stroke-width="3" fill="none"/></g>':''}
  </g>`;
  const arm=m=>`<g transform="translate(200 0) scale(${m} 1)">
    <path d="M90 390 Q119 431 106 477 C88 516 123 533 137 507 Q156 504 142 475 Q154 413 132 369Z" fill="${sk}"/>
    <path d="M103 479 Q116 465 128 484 Q130 497 115 493 M133 509 l2 -13" stroke-width="4" fill="none"/>
    <path d="M103 410 L141 401 L143 426 L113 439Z" fill="${shade(sk,-.23)}" stroke="none"/>
  </g>`;
  const clothes=(d,sx,sy,y)=>`<g stroke="none" stroke-width="1" transform="translate(200 ${y}) scale(${sx} ${sy}) translate(-200 -40)">${garmentSVG(d,{x:0,y:0,w:400,h:440,lite:true,worn:true})}</g>`;
  const body=`<g stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
    ${o.seat?'':foot(-1)+foot(1)+(pants?((pants.garment==='shorts'?`<path d="M136 523v133 M264 523v133" stroke="${sk}" stroke-width="55"/>`:'')+clothes(pants,1.18,.62,442)):leg(-1)+leg(1))}
    ${arm(-1)+arm(1)}
    <path d="M166 269 H237 V346 H166Z" fill="${shade(sk,-.24)}"/>
    ${top?clothes(top,1.06,.62,301):`
    <path d="M159 308 Q195 346 240 308 L306 329 Q337 357 352 406 L301 429 L290 404 L309 503 Q232 529 91 504 L105 389 L93 427 L43 404 Q59 347 91 333Z" fill="${tc}"/>
    <path d="M92 340 Q66 360 52 399 L64 402 L103 337 L143 318Z" fill="#ffdb8d" stroke="none"/>
    <path d="M290 362 L287 407 L304 499 Q225 519 97 501 L100 483 Q210 501 262 466 L236 459 L276 447 L264 376 L304 412Z" fill="${shade(tc,-.25)}" stroke="none"/>
    <path d="M143 317 Q185 384 257 315 M50 391 L96 411 M300 411 L345 393 M102 430 L131 455" stroke-width="5" fill="none"/>
    <g transform="rotate(-9 200 415)">
    <circle cx="200" cy="419" r="55" fill="${INK}" stroke-width="5"/>
    <path d="M196 359 L253 355 L207 406 H240 L152 484 L182 427 H151Z" fill="#ffcf45" stroke-width="5"/>
    <path d="M153 425 L197 362 H239" stroke="#fff6b1" fill="none" stroke-width="4"/></g>
    ${lv===0?'<path d="M109 508 l14 -15 6 15 12 -10 4 12" fill="#414667" stroke-width="5"/><path d="M116 370 l16 -5 M118 378 l10 -3" stroke-width="4"/>':''}`}
    ${lv>=3?'<path d="M151 313 Q200 460 251 313" fill="none" stroke="#ffe06c" stroke-width="10" stroke-dasharray="8 6"/><circle cx="200" cy="387" r="14" fill="#ffcb27" stroke-width="4"/>':''}
    ${cartoonHead(a,lv,o.mood,hat)}
  </g>`;
  return o.raw?body:`<svg viewBox="${o.vb||'0 -30 400 764'}" class="avsvg" aria-hidden="true">${body}</svg>`;
}
