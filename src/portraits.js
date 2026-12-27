const sprite=`<svg class="pipeBot" viewBox="0 0 220 238" aria-hidden="true">
 <defs>
  <linearGradient id="shell" x1=".33" y1=".1" x2=".6" y2="1"><stop stop-color="#fffef8"/><stop offset=".48" stop-color="#e2f7fa"/><stop offset=".8" stop-color="#8ec3d6"/><stop offset="1" stop-color="#6192b9"/></linearGradient>
  <linearGradient id="visor" x1="0" y1="0" x2=".4" y2="1"><stop stop-color="#285261"/><stop offset=".54" stop-color="#0c2131"/><stop offset="1" stop-color="#152844"/></linearGradient>
  <linearGradient id="sprout" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#efff6a"/><stop offset=".57" stop-color="#b8f548"/><stop offset="1" stop-color="#45b782"/></linearGradient>
 </defs>
 <ellipse class="botAura" cx="110" cy="223" rx="51" ry="7" fill="#091931" opacity=".34"/>
 <g class="floatBot" stroke="#102839" stroke-linejoin="round" stroke-width="3">
  <g class="propulsion" stroke="#81fff0" fill="none" stroke-linecap="round"><path d="M93 194q17 6 34 0m-26 10q9 3 18 0"/></g>
  <path d="M72 132q-10 21 9 45c13 19 45 22 59 0q18-24 7-45" fill="url(#shell)"/>
  <path d="M86 170q21 10 47 0l-6 12q-17 8-35 0z" fill="#142e4d" stroke="none"/>
  <path d="M100 178q10 3 20 0" stroke="#6cfff0" fill="none" stroke-linecap="round"/>
  <g class="robotHead">
   <path d="M111 60l-2-26" stroke-width="8"/><path d="M111 57l-2-25" stroke="#7cc49a" stroke-width="4"/>
   <g class="leaves" fill="url(#sprout)">
    <path d="M110 43C85 46 68 34 67 13Q98 10 110 43Z"/>
    <path d="M110 43Q106 4 157 5Q157 41 110 43Z"/>
    <path d="M90 23l18 19 29-24" fill="none" stroke="#3b905f" stroke-width="2"/>
   </g>
   <g fill="url(#sprout)"><rect x="19" y="87" width="28" height="44" rx="13"/><rect x="175" y="87" width="27" height="44" rx="13"/></g>
   <path d="M30 103Q30 47 91 47h39q61 1 61 58 0 54-77 55-85 1-84-57Z" fill="url(#shell)"/>
   <path d="M43 109Q42 74 82 72l60-1q41 1 39 38-1 39-66 39-72 0-72-39Z" fill="url(#visor)"/>
   <path d="M57 94Q66 76 104 80" stroke="#8dcfd3" stroke-width="4" opacity=".44" fill="none" stroke-linecap="round"/>
   <g class="botEyes" stroke="none" fill="#80fff1"><rect x="76" y="94" width="15" height="29" rx="8"/><rect x="135" y="94" width="15" height="29" rx="8"/></g>
   <g fill="#f7a589" stroke="none"><ellipse cx="68" cy="123" rx="8" ry="3"/><ellipse cx="158" cy="123" rx="8" ry="3"/></g>
   <path class="botMouth" d="M104 119q9 10 18 0" stroke="#93fff6" stroke-width="4" stroke-linecap="round" fill="none"/>
  </g>
  <g fill="url(#shell)"><path class="botHand" d="M44 142c15-5 21 12 12 25-8 13-29 19-30 5q0-23 18-30Z"/><path class="waveBot" d="M165 151c-2-12 10-21 21-14 17 11 21 26 15 33-10 8-33-5-36-19Z"/></g>
 </g></svg>`

// Each drawing uses the same expression and gesture hooks as the tutorial.
function robot(color,accent,defs,below,head){
 return `<svg class="pipeBot" viewBox="0 0 220 238" aria-hidden="true">
 <defs>
 <radialGradient id="paint" cx=".36" cy=".19" r=".87"><stop stop-color="#fff"/><stop offset=".35" stop-color="${color}"/><stop offset="1" stop-color="${accent}"/></radialGradient>
 <linearGradient id="glass" x2=".2" y2="1"><stop stop-color="#325570"/><stop offset=".55" stop-color="#101d39"/><stop offset="1" stop-color="#16274a"/></linearGradient>
 ${defs}</defs>
 <ellipse class="botAura" cx="110" cy="223" rx="50" ry="7" fill="#081428" opacity=".36"/>
 <g class="floatBot" stroke="#14283e" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
 ${below}<g class="robotHead">${head}</g></g></svg>`
}
const flor=robot('#ffde68','#ec7029','',`
 <g class="propulsion" fill="none" stroke="#ffdf61"><path d="M96 199q14 5 28 0m-21 7q7 3 14 0"/></g>
 <g fill="#edffce" fill-opacity=".86">
 <path class="botHand" d="M72 154C-8 198-3 95 38 123q15 8 34 31Z"/>
 <path class="waveBot" d="M148 154c80 44 75-59 34-31q-15 8-34 31Z"/></g>
 <path d="M69 140q6 45 41 55 35-10 41-55" fill="url(#paint)"/>
 <path d="M75 160q35 16 70 0l-7 14q-28 11-56 0Z" fill="#25344e"/>
 <path d="M49 151q-27 14-14 27t31-14m105-13q27 14 14 27t-31-14" fill="url(#paint)"/>`,`
 <g class="leaves" fill="url(#paint)">
 <path d="M103 63Q80 8 46 28Q23 46 67 76L33 80Q4 86 21 120L49 137H168L201 116Q218 75 157 71Q204 38 169 24Q143 10 117 60Z"/>
 <path d="M101 60C47-1 174-10 119 60Z"/>
 <path d="M110 60q14-36 46-46 6 32-46 46Z" fill="#a3e84e"/></g>
 <path d="M64 54Q109 38 157 55L177 89 165 137Q110 181 55 137L42 91Z" fill="url(#paint)"/>
 <path d="M71 69q40-12 79 0l15 28-11 31q-44 32-88 0L54 98Z" fill="url(#glass)"/>
 <path d="M68 92l8-15 23-4" fill="none" stroke="#6393bc" stroke-width="5"/>
 <g class="botEyes" fill="#ffe571" stroke="none"><path d="M75 108q9-30 21 0l-6 2q-4-9-9 0Z"/><path d="M124 108q9-30 21 0l-6 2q-4-9-9 0Z"/></g>
 <path class="botMouth" d="M100 117q10 15 20 0" stroke="#ffef81" stroke-width="5" fill="none"/>
 <path d="M74 119h10m52 0h10" stroke="#ff9366" stroke-width="6"/>`)
const drop=robot('#6cfff3','#1577dd','',`
 <g class="propulsion" fill="#6cfaff" stroke="#c6ffff" stroke-width="2">
 <circle cx="90" cy="199" r="4"/><circle cx="116" cy="204" r="6"/><circle cx="137" cy="193" r="3"/></g>
 <path d="M68 143C59 199 103 196 122 180Q152 204 161 174Q138 179 145 134Z" fill="url(#paint)"/>
 <path d="M94 172q10 5 27 0" stroke="#fff" fill="none"/>
 <path class="botHand" d="M53 137Q2 133 16 185Q54 176 53 137Z" fill="url(#paint)"/>
 <path class="waveBot" d="M164 136Q170 89 205 113Q208 154 164 136Z" fill="url(#paint)"/>`,`
 <path d="M145 8C142 47 180 64 181 108C181 182 36 184 36 108C36 60 92 47 145 8Z" fill="url(#paint)"/>
 <g class="leaves"><path d="M75 51Q24 62 29 16Q67 16 75 51Z" fill="#42e7ca"/>
 <path d="M70 49Q73 11 101 11Q107 39 70 49Z" fill="#99ff87"/></g>
 <path d="M63 69q14-13 45-23" stroke="white" stroke-width="6"/>
 <path fill="url(#glass)" d="M52 112C51 66 168 51 165 108Q165 148 108 148Q53 148 52 112Z"/>
 <path d="M67 98q10-11 31-14" stroke="#70b9ea" stroke-width="4" fill="none"/>
 <g class="botEyes" stroke="none" fill="#6effed"><ellipse cx="87" cy="113" rx="9" ry="14"/><ellipse cx="135" cy="109" rx="9" ry="14"/>
 <circle cx="85" cy="106" r="4" fill="white"/><circle cx="133" cy="102" r="4" fill="white"/></g>
 <path class="botMouth" d="M103 124q8 9 16-2" stroke="#a3fff6" fill="none" stroke-width="4"/>
 <g fill="#d6ffff" stroke="#34bcdf" stroke-width="2"><circle cx="185" cy="68" r="9"/><circle cx="198" cy="49" r="4"/></g>`)
const orbit=robot('#d3bfff','#7746ca','',`
 <path d="M106 195Q29 164 59 98L139 95Q178 154 106 195Z" fill="url(#paint)"/>
 <path d="M96 174l11 13 13-13-12-12Z" fill="#fff590"/>
 <g class="propulsion" stroke="#d7abff" fill="none"><path d="M94 195l12 10 14-10m-19 12 5 4 6-4"/></g>
 <path class="botHand" d="M50 134l-23 7-6 37 31-17Z" fill="url(#paint)"/>
 <path class="waveBot" d="M162 126l28-2 10 36-32-10Z" fill="url(#paint)"/>`,`
 <g class="leaves"><path d="M113 58L94 19" stroke="#daccff" stroke-width="6"/><path d="M94 2l6 12 13 5-13 6-6 12-5-12-14-6 14-5Z" fill="#fff58c"/></g>
 <ellipse cx="110" cy="96" rx="102" ry="27" transform="rotate(-19 110 96)" stroke="#192b4d" stroke-width="11" fill="none"/>
 <ellipse cx="110" cy="96" rx="102" ry="27" transform="rotate(-19 110 96)" stroke="#ffda72" stroke-width="5" fill="none"/>
 <path d="M44 104Q35 40 102 35Q165 26 177 96Q183 165 108 165Q52 165 44 104Z" fill="url(#paint)"/>
 <path d="M53 94C54 51 168 49 168 94Q172 144 110 141Q53 145 53 94Z" fill="url(#glass)"/>
 <path d="M67 84q9-13 36-13" fill="none" stroke="#898bce" stroke-width="4"/>
 <g class="botEyes" fill="#f2cfff" stroke="none"><path d="M85 79l5 13 9 5-9 4-5 15-5-15-9-4 9-5Z"/><path d="M135 79l5 13 9 5-9 4-5 15-5-15-9-4 9-5Z"/></g>
 <path class="botMouth" d="M101 116q9 11 19 0" fill="none" stroke="#f4deff" stroke-width="4"/>
 <path d="M16 135Q39 168 157 108" fill="none" stroke-width="8" stroke="#46376e"/>
 <path d="M16 135Q39 168 157 108" fill="none" stroke-width="4" stroke="#ffdf82"/>
 <circle cx="174" cy="96" r="11" fill="#ffb357"/><circle cx="171" cy="93" r="3" stroke="none" fill="#fff"/>`)
export const portraits=[
 ['Broto',sprite,'M15 11Q5 11 5 2q10 0 10 9m2 0Q17 1 28 1q0 10-11 10M5 13Q16 10 27 13C33 15 32 28 25 29Q16 31 7 29C0 28-1 15 5 13'],
 ['Florada',flor,'M5 14Q-3 1 11 6Q16-5 21 6Q35 1 27 14Q38 27 25 26Q16 36 7 26Q-6 27 5 14'],
 ['Gota',drop,'M21 1C21 10 29 12 29 20C29 34 3 34 3 21Q3 13 21 1M10 11Q3 11 1 4Q9 4 10 11'],
 ['Órbita',orbit,'M12 7L8 3L12 2L16 7Q29 7 29 19Q29 31 16 31Q4 31 4 20Q3 11 12 7M2 16Q-3 24 3 26L5 24ZM29 9Q35 7 30 16Z']
]
export function portrait(index,prefix){
 return portraits[index][1].replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix)
}
