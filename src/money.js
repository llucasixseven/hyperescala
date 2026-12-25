// Simulation accounts use thousands of US dollars. Subscription prices are billed in dollars.
const number=(v,n=2)=>v.toLocaleString('pt-BR',{maximumFractionDigits:n})
export const cash=v=>'$'+(v>=1000?number(v/1000,3)+' mi':number(v)+' mil')
export const dollars=v=>'$'+number(v)
