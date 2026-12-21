import {barrier,beat,bolts,covered,lanes,type Run} from "./rules";
export function Vault({run:s}:{run:Run}){
  const safe=covered(s.elapsed),used=s.last===Math.floor(s.elapsed/beat);
  return <svg className="rd-stage" viewBox="0 0 600 288" aria-hidden="true">
    <defs>
      <radialGradient id="rd-hall"><stop stopColor="#304767"/><stop offset="1" stopColor="#10192d"/></radialGradient>
      <linearGradient id="rd-gold" x2="1" y2="1"><stop stopColor="#fff3ae"/><stop offset=".5" stopColor="#f6a63b"/><stop offset="1" stopColor="#bd5220"/></linearGradient>
    </defs>
    <path fill="url(#rd-hall)" d="M0 0H600V288H0Z"/>
    {[30,138,246,354,462].map(x=><g key={x} transform={`translate(${x} 0)`}>
      <path d="M0 170V83Q46 4 92 83V170Z" fill="#080f1e" stroke="#445675" strokeWidth="4"/>
      <path d="M46 48V168M0 96H92M0 132H92" stroke="#263653" strokeWidth="4"/>
      <path d="M8 162V133H22V116H40V147H54V109H78V162Z" fill="#28354d"/>
      <path d="M10 143h9m8-16h7m27-8h9m-8 11h7" stroke="#ffc383" strokeWidth="3"/>
    </g>)}
    <path d="M0 172H600V288H0Z" fill="#111c2d"/>
    <path d="M0 176H600M0 221H600" stroke="#56708d"/>
    {Array.from({length:8},(_,i)=><ellipse key={i} cx={46+i*68} cy="199" rx="23" ry="6" fill={i<=s.score?"#74ebdf":"#394969"}/>)}
    <g transform="translate(535 133)">
      <path d="M-27 56V14H27V56Z" fill="#526078"/><path d="M-32 12H32" stroke="#ffbb7a" strokeWidth="5"/>
      <path fill="url(#rd-gold)" fillRule="evenodd" d="M-31-33L0-22 31-33Q22 0 6-9L0 0 -6-9Q-22 0-31-33ZM-20-23Q-15-11-6-16ZM20-23Q15-11 6-16Z"/>
    </g>
    <g transform={`translate(${46+68*s.score} 191)`}>
      <path d="M-9 1L-6-13 7-13 11 1M-12-18L0-32 15-19" stroke="#050b18" strokeWidth="8" fill="none"/>
      <rect x="-10" y="-34" width="20" height="24" rx="5" fill="#ee7840"/>
      <circle cy="-43" r="14" fill="#132137" stroke="#ffb675" strokeWidth="3"/>
      <rect x="-5" y="-47" width="19" height="8" rx="4" fill="#95edff"/>
    </g>
    <text x="300" y="27" fill={safe?"#90ffde":"#ffbf8f"} textAnchor="middle" fontSize="17" fontWeight="bold">{used?"WAIT FOR NEXT WAVE":safe?"MOVE NOW":"WAIT · QUIET"}</text>
    {Array.from({length:90},(_,i)=>{
      const t=i*beat/90, h=covered(t)?8+Math.abs(Math.sin(i*1.62))*23:3;
      return <path key={i} d={`M${33+i*6} ${252-h/2}v${h}`} stroke={covered(t)?"#58dccc":"#5b708e"} strokeWidth="3"/>
    })}
    <path d={`M${33+s.elapsed%beat/beat*534} 230v45`} stroke="white" strokeWidth="4"/>
  </svg>
}
export function Road({run:s}:{run:Run}){
  const x=(lane:number,depth:number)=>300+(lane-1)*(34+136*depth);
  return <svg className="rd-stage" viewBox="0 0 600 288" aria-hidden="true">
    <defs>
      <linearGradient id="rd-sky" x2="0" y2="1"><stop stopColor="#11162e"/><stop offset="1" stopColor="#be5c43"/></linearGradient>
      <linearGradient id="rd-sun" x2="0" y2="1"><stop stopColor="#ffdf92"/><stop offset="1" stopColor="#ff6537"/></linearGradient>
    </defs>
    <rect width="600" height="120" fill="url(#rd-sky)"/>
    <circle cx="300" cy="72" r="57" fill="url(#rd-sun)"/>
    <path d="M0 92L88 32 141 75 188 45 288 98 384 71 411 52 455 77 544 22 600 78V288H0Z" fill="#152038"/>
    <path d="M0 125L173 78 300 114 446 82 600 121V288H0Z" fill="#0a1221"/>
    <path d="M245 84H355L600 288H0Z" fill="#202f46" stroke="#75dae5" strokeWidth="3"/>
    <path d="M282 84L200 288M318 84L400 288" stroke="#5d7290" strokeDasharray="12 8" strokeWidth="3"/>
    {Array.from({length:8},(_,i)=>{
      const d=((i+s.elapsed*2)%8/8)**2;
      return <path key={i} d={`M${245-d*245} ${84+d*204}h${110+d*490}`} stroke="#7ebfe22e"/>
    })}
    <path d="M40 245H560" stroke="#ffac68" strokeDasharray="5 6" strokeWidth="3"/>
    {[s.last+2,s.last+1].map(i=>{
      if(i>=lanes.length||s.elapsed<i)return null;
      const d=((s.elapsed-i)/2)**2, y=84+161*d, scale=.35+d*.9;
      return <g key={i}>
        <g transform={`translate(${x(lanes[i],d)} ${y}) scale(${scale})`}>
          <circle r="18" fill="#ffb739" stroke="#ffeaa8" strokeWidth="4"/><path d="M0-10V10" stroke="#bd5a11" strokeWidth="5"/>
        </g>
        <g transform={`translate(${x(barrier(i),d)} ${y}) scale(${scale})`}>
          <rect x="-25" y="-15" width="50" height="30" rx="5" fill="#ce354c" stroke="#ff8993" strokeWidth="3"/>
          <path d="M-9-9L9 9M-9 9L9-9" stroke="white" strokeWidth="4"/>
        </g>
      </g>
    })}
    <g transform={`translate(${x(s.lane,1)} 246)`} stroke="#baffff" strokeWidth="2">
      <path d="M-18 14V-16L0-26 19-16V14L0 24Z" fill="#16aebd"/>
      <path d="M-18-16L0-6 19-16 0-26Z" fill="#9cffff"/><path d="M0-6V24"/>
    </g>
  </svg>
}
export function Wheel({run:s,press}:{run:Run;press:(n:number)=>void}){
  return <div className="rd-pit">
    <div className="rd-wheel" data-new={s.score>=6}>
      {[1,2,3,4,5,0].map(n=>{
        const a=(n-1)*Math.PI*2/5;
        const active=n===bolts[s.score];
        return <button key={n} data-hot={active} disabled={s.phase!=="running"}
          style={{left:(n?50+28*Math.sin(a):50)+"%",top:(n?50-28*Math.cos(a):50)+"%"}}
          aria-label={n?"Bolt "+n:"Swap wheel"} onClick={()=>press(n)}>{n||"SWAP"}</button>
      })}
    </div>
  </div>
}
