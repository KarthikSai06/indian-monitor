const series = n => Array.from({ length: n }, (_,i) => i)

function Palm({ x, y, scale }) {
  return (
    <g transform={'translate('+x+' '+y+') scale('+scale+')'} fill="var(--pine)">
      <path d="M-5 0Q21-60-15-133Q29-72 5 0Z" />
      <g className="living-palm">
        {[-120,-78,-35,4,46,92,129].map(angle =>
          <path key={angle} transform={'rotate('+angle+' -12 -125)'} d="M-12-125Q-69-153-71-83L-53-110l-2 9 11-15-2 7 16-12-2 5Z" />
        )}
      </g>
    </g>
  )
}

export function Landmark({ scene, href }) {
  if (scene === '/education') return (
    <g fill="var(--stone)">
      <path d="M382 350v-65h67v-32h35v-50h37v-52h14v-22h50v22h15v52h38v50h38v32h92v65Z" />
      <path fill="var(--shade)" d="M560 129h25v22h15v52h38v50h38v32h92v65H560Z" />
      {[156,180,210,232,260,287,311].map((y,i) =>
        <path key={y} d={'M'+ (511-Math.floor(i/2)*39)+' '+y+'h'+ (98+Math.floor(i/2)*78)}
          stroke="var(--trim)" strokeWidth={i%2?3:6} />
      )}
      <path d="M542 350v-62h36v62m-32-143v-30q14-30 28 0v30" fill="var(--roof)" />
      <path d="M538 350h44l-9-53h-26Z" fill="var(--stone)" stroke="var(--shade)" />
      <use href={href('row')} transform="translate(403 316) scale(1.5)" fill="var(--shade)" />
      <use href={href('row')} transform="translate(590 316) scale(1.5)" fill="var(--window)" />
      <g transform="translate(468 244)">
        <path d="M-53-30q27-5 53 10 26-15 53-10L49 4Q25 1 0 15Q-24 0-49 4Z" fill="var(--roof)" />
        <path d="M-49-36q31 0 49 12Q19-36 49-36L45-2Q20-2 0 9Q-18-2-45-2Z" fill="#fff1c1" />
        <path d="M0-24q21-19 42-19L40-8Q20-6 0 9Z" fill="white" className="living-page"/>
      </g>
    </g>
  )
  if (scene === '/temple') return (
    <g>
      {[.55,1,.72].map((scale,i) => <g key={i} transform={'translate('+(435+134*i)+' 350) scale('+scale+')'}>
        <path d="M-69 0v-45l33-160h72L69-45V0" fill="var(--stone)" />
        {series(8).map(j => <g transform={'translate(0 '+(-32-j*23)+') scale('+(1-j*.064)+' 1)'} key={j}>
          <path d="M-76-5h152l-10 7H-66Z" fill="var(--roof)" />
          <use href={href('row')} transform="translate(-51 -23) scale(1.2 .74)" fill="var(--shade)" />
          <path d="M-12-5q0-36 24 0" fill="var(--trim)" />
        </g>)}
        <path d="M-40-210Q-44-236-25-236H25Q44-236 40-210Z" fill="var(--roof)" />
        {series(5).map(j=><circle key={j} cx={j*13-26} cy="-236" r="5" fill="var(--trim)" />)}
        <path d="M-14 0v-31h28V0" fill="var(--pine)" />
      </g>)}
    </g>
  )
  if (scene === '/peaks') return (
    <g>
      <path d="M244 338 451 102l37 44 89-103 85 112 37-22 184 217Z" fill="var(--pine)"/>
      <path d="m399 161 52-59 37 44 89-103 85 112-59-44 15 40-43-43-48 88 9-63-34 55-49-47Z" fill="#fffaed" />
      <path d="M427 346Q542 260 613 267T874 181V350Z" fill="var(--ink)" />
      <g fill="var(--stone)">
        <path d="M502 299v-36h18v-29h25v-23h41v40h36v28z" />
        <path d="M537 212h57l-29-21zm-26 23h48l-24-15z" fill="var(--roof)" />
        <use href={href('row')} transform="translate(512 265) scale(.76 .5)" fill="var(--shade)" />
      </g>
    </g>
  )
  if (scene === '/fields') return (
    <g>
      <path d="M210 348q148-128 374-57t298-20v79H210Z" fill="#dd9a36" />
      <path d="M270 349Q497 286 760 320M301 334q140-67 261-48m-123 62q141-99 364-69" stroke="var(--trim)" fill="none" strokeWidth="4" />
      {[422,497,564,624].map((x,i)=><use key={x} href={href('tree')} transform={'translate('+x+' '+(285+i*13)+') scale(.72)'} fill="var(--pine)"/>)}
    </g>
  )
  return (
    <g>
      <path d="M292 350Q427 314 680 301l176-12v61Z" fill="var(--pine)" />
      <path d="M510 332v-56h124v56" fill="var(--stone)" />
      <path d="M489 276q52-23 80-66 35 42 83 66l-7 5H497Z" fill="var(--roof)" />
      <path d="M498 274q34-19 71-64 34 36 77 64" stroke="var(--trim)" strokeWidth="4" fill="none" />
      <use href={href('row')} transform="translate(518 287) scale(1.26 1.7)" fill="var(--shade)" />
      {scene==='/coast' ? <>
        <Palm x={451} y={331} scale={1.1} /><Palm x={691} y={320} scale={1.35} /><Palm x={721} y={325} scale={.73} />
      </> : [416,462,666,720].map((x,i)=><use href={href('tree')} key={x} transform={'translate('+x+' 323) scale('+(1.4-i*.12)+')'} fill="var(--pine)"/>)}
    </g>
  )
}

export function Celebrations({ occasion }) {
  if (!occasion) return null
  if (occasion === 'independence') return (
    <g className="living-ribbons" opacity=".85">
      {['#f58b39','#fffaf0','#23935c'].map((color,i)=>
        <path key={color} transform={'translate(0 '+(i*11)+')'} d="M-220 21Q63 199 268 81T717 60T1210 40" fill="none" stroke={color} strokeWidth="10" />)}
    </g>
  )
  if (occasion === 'holi') return (
    <g opacity=".58" className="living-powder">
      {['#fa4986','#ffa737','#6a37db','#27b4b0'].map((color,i)=>
        <g fill={color} key={color} transform={'translate('+(125+i*221)+' '+(116-i%2*47)+')'}>
          {series(18).map(j=><circle key={j} cx={j*59%147-73} cy={j*23%88-44} r={j%7===0?29:j%8+1} opacity={j%7===0?.32:.9} />)}
        </g>)}
    </g>
  )
  if (occasion === 'pongal') return (
    <g transform="translate(349 187)" fill="none" stroke="#fff6c6" strokeWidth="3">
      {series(8).map(i=><g key={i} transform={'rotate('+45*i+')'}>
        <path d="M0-64C-77-96 36-155 0-161S-22-80 61-73" />
        <circle cy="-130" r="4" fill="#fff6c6"/>
      </g>)}
    </g>
  )
  if (occasion === 'diwali') return (
    <g>
      {series(8).map(i=><g key={i} transform={'translate('+(96+106*i)+' '+(363+i%3*17)+')'}>
        <path d="M-15 0h30Q0 25-15 0" fill="#be4921" stroke="#ffb650" />
        <path d="M0 1q-11-4 0-21Q12-2 0 1" className="living-flame" fill="#ffec88" />
      </g>)}
    </g>
  )
  return (
    <g transform="translate(347 187)" className="living-flower">
      {series(16).map(i=><g transform={'rotate('+i*22.5+')'} key={i}>
        <path d="M0-73Q-26-101 0-133Q26-101 0-73Z" fill={occasion==='onam' ? i%2?'#ffbd25':'#ea5c24' : 'none'} stroke="#fff7ca" strokeWidth="2"/>
        <circle cy="-114" r="4" fill="#fff7ca"/>
      </g>)}
    </g>
  )
}
