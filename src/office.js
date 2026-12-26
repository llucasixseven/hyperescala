// Layered illustration of the mayor's office, with a separate plane for notes.
export function office(active,rain){
 const notes=rain?Array.from({length:42},(_,i)=>`<i style="left:${(i*47)%98}%;--drift:${45*Math.sin(i*8)}px;animation-duration:${900+i%7*90}ms;animation-delay:${i*31}ms"><b>$</b></i>`).join(''):''
 return `<div class="office"><svg viewBox="0 0 420 206" role="img" aria-label="Prefeito sentado à mesa do gabinete">
 <rect width="420" height="206" fill="#4a7974"/>
 <path fill="#345b5c" d="M0 0h39v145H0zM292 0h128v145H292z"/>
 <path fill="#a3613b" d="M0 122h420v60H0z"/><path fill="#e1a054" d="M0 122h420v5H0z"/>
 <path fill="#e7b367" d="M106 0h182v114H106z"/>
 <path fill="#9dddeb" d="M112 0h170v107H112z"/>
 <circle cx="142" cy="27" r="16" fill="#fff1bd"/>
 <path fill="#64988c" d="M112 70l38-28 34 26 30-38 33 29 35-20v68H112z"/>
 <path fill="#93b755" d="M112 81l40-23 37 24 66-27 27 11v41H112z"/>
 <path fill="#ffebbb" d="M112 45h170v5H112zM254 0h5v105h-5zM156 0h5v105h-5z"/>
 <path fill="#e6a95b" d="M303 9h79v63h-79z"/><path fill="#253e48" d="M307 13h71v55h-71z"/>
 <path fill="#f5e4ba" d="M311 16h63v49h-63z"/><path stroke="#97644f" stroke-width="3" d="M325 26h35m-40 6h44m-40 5h36"/>
 <circle cx="343" cy="51" r="8" fill="#ba4831"/><circle cx="343" cy="51" r="4" fill="#ffbb51"/>
 <path fill="#f2bc62" d="M52 21h5v150h-5z"/><circle cx="55" cy="17" r="7" fill="#ffc95c"/>
 <path fill="#0c694d" d="M57 32q19-14 41 4v105q-24-17-41-5z"/><path fill="#ffcb38" d="M60 76l18-27 17 30-17 26z"/><circle cx="78" cy="78" r="10" fill="#27547b"/>
 <rect x="146" y="62" width="130" height="113" rx="18" fill="#492e2b"/><rect x="151" y="67" width="120" height="108" rx="15" fill="#864931"/>
 <path fill="#182e43" d="M134 159q-1-45 24-52l49-13 55 13q24 9 27 52z"/>
 <path fill="#fff2d1" d="M181 105h56l-23 56z"/><path fill="#d74631" d="M199 108h22l-6 12 5 33h-15l1-34z"/>
 <path fill="#30495b" d="M199 157l-41-32 13-3-8-13 19-8zM224 157l36-33-13-4 8-11-17-7z"/><circle cx="242" cy="122" r="4" fill="#ffc43d"/>
 <g class="mayor"><path fill="#f2a660" d="M176 49q0-24 32-24t34 25l5 31q-2 29-37 29t-37-28z"/>
 <path fill="#ffd29a" d="M178 48q1-19 25-19t30 18v39q0 14-27 14t-28-17z"/>
 <path fill="#e6e2ce" d="M171 73q-11-23 1-31-4-17 17-21 17-12 36-3 18-2 19 17 14 7 2 38l-8-4-4-28q-34 14-51 0l-4 26z"/>
 <path fill="#5e453a" d="M179 56l20-5v5l-20 5zm57 1-18-6v5l19 5z"/>
 <g fill="#273043"><circle cx="191" cy="67" r="3.5"/><circle cx="225" cy="67" r="3.5"/></g>
 <path stroke="#704631" fill="none" stroke-width="2" d="M176 62h26v11q-15 12-26-1zm39 0h25v11q-15 12-25-1zm-13 4h13"/>
 <path d="M194 86q14 ${active?24:11} 29 0" fill="#fff" stroke="#79392f" stroke-width="2"/>
 <path fill="#7b5847" d="M208 78q-10-4-23 12l23-5 24 4q-10-14-24-11"/><ellipse cx="207" cy="75" rx="8" ry="6" fill="#e89153"/></g>
 <path fill="#d9944f" d="M18 145h384l18 41H0z"/><path fill="#743b29" d="M0 185h420v21H0z"/><path fill="#ac5f32" d="M0 185h420v6H0z"/>
 <path fill="#fff1c8" d="M113 155l68-3-4 27-73 2z"/><path stroke="#9e8b6d" d="M124 162h39m-42 5h36m-36 6h20"/>
 <path stroke="#172e41" stroke-width="6" d="M143 137l28 26"/>
 <ellipse cx="146" cy="146" rx="17" ry="10" fill="#f4ad6b"/><ellipse cx="272" cy="147" rx="18" ry="10" fill="#f4ad6b"/>
 <path d="M255 152h62l6 24h-62z" fill="${active?'#87c884':'#fff3d4'}"/><path d="M255 152l35 17 27-17" stroke="#b88852" fill="none"/>
 <path fill="#57372b" d="M178 158h78l3 27h-84z"/><path fill="#ffd272" d="M180 161h74v20h-74z"/>
 <text x="217" y="175" fill="#563924" font-family="Inter" font-weight="800" font-size="12" text-anchor="middle">PREFEITO</text>
 <path fill="#ffca69" d="M335 166h46v6h-46zm21-53h5v56h-5z"/><path fill="#21665b" d="M316 120q3-30 39-30t42 30z"/><path fill="#ffda81" d="M315 119h83v5h-83z"/>
 <path fill="#fbe7bc" d="M49 134h32v31H49z"/><circle cx="82" cy="148" r="9" fill="none" stroke="#fbe7bc" stroke-width="5"/><ellipse cx="65" cy="135" rx="15" ry="3" fill="#583629"/>
 </svg>${notes}</div>`
}
