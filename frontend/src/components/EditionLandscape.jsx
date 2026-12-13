import { Celebrations, Landmark } from './SceneLayers'
import { landscapeFor, skyFor, useIndiaDay } from '../site/india'
import { memo, useEffect, useId, useRef } from 'react'

// All plates share a waterline at y=350. Symbols are scoped to each print so
// a transition can show two editions at once, including in a glass snapshot.
function Palace({ href }) {
  return (
    <>
      <g fill="var(--stone)">
        <path d="M427 350v-41h25v-31h36v-52h40v-31h79v42h45v-29h42v41h51v-16h44v117Z" />
        <path fill="var(--shade)" d="M528 195h79v80h-19v-68h-60zm124 13h42v60h-12v-53h-30zm-163 19h39v68h-11v-62h-28z" />
        <path d="M536 194v-21h61v21zm-43 33v-19h27v19zm164-19v-15h32v15zm99 26v-15h25v15z" />
      </g>
      <g fill="var(--roof)">
        <use href={href('dome')} transform="translate(566 173) scale(1.17)" />
        <use href={href('dome')} transform="translate(506 209) scale(.6)" />
        <use href={href('dome')} transform="translate(673 194) scale(.74)" />
        <use href={href('dome')} transform="translate(768 220) scale(.55)" />
        <use href={href('dome')} transform="translate(612 226) scale(.49)" />
        <path d="M521 194h91l-5 5h-80zm-38 30h48l-3 5h-40zm164-18h52l-4 5h-44zm-28 43h119l-5 5H623z" />
      </g>
      <g fill="var(--window)">
        <use href={href('row')} transform="translate(540 174) scale(.59)" />
        <use href={href('row')} transform="translate(534 207) scale(.69 1.35)" />
        <use href={href('row')} transform="translate(493 238) scale(.32 .8)" />
        <use href={href('row')} transform="translate(495 210) scale(.25 .6)" />
        <use href={href('row')} transform="translate(656 217) scale(.35 .95)" />
        <use href={href('row')} transform="translate(659 195) scale(.3 .48)" />
        <use href={href('row')} transform="translate(697 261) scale(.88)" />
        <use href={href('row')} transform="translate(536 246) scale(.66 .68)" />
        <use href={href('row')} transform="translate(616 260) scale(.8)" />
      </g>
      <path fill="var(--shade)" d="M461 350v-66h66v-13h94v17h98v-8h110v70Z" />
      <path fill="var(--stone)" d="M458 289h70v-13h87v18h170v7H615v46h-93v-51h-64z" />
      <use href={href('row')} transform="translate(530 286) scale(.88 1.42)" fill="var(--shade)" />
      <path d="M420 341h102v-5h-91v-5h86v-5h-74m143-5h157v5H595v5h156v5H604v5h164M495 271h90m-60-70h85" fill="none" stroke="var(--trim)" strokeWidth="2" />
      <path d="M564 110v-25" stroke="var(--roof)" strokeWidth="2"/>
      <path fill="#db602d" d="M563 84q-14-8-38 1l11 3-13 7q24-6 40 0z"/>
    </>
  )
}

function Skyline() {
  return (
    <>
      <g fill="var(--ridge)" stroke="var(--trim)" strokeWidth="1">
        {Array.from({ length: 17 }, (_, i) => {
          const height = 44 + (i * 53) % 134
          return <path key={i} transform={'translate(' + (403 + 27 * i) + ' 350)'} d={'M0 0v-' + height + 'h7v-9h13v9h6V0'} />
        })}
      </g>
      <path fill="var(--pine)" d="M483 350v-86h38v-46h17v-68h13v-13h8v-18h3v18h10v13h14v166h35V206h26v-16h18v121h27V180h42v170z" />
      <path fill="none" strokeDasharray="1 6" stroke="var(--trim)" strokeWidth="9" d="M545 157v164m15-164v164m16-164v164m54-91v82m14-98v98m57-115v115m22-114v113" />
      <g fill="none" stroke="var(--stone)">
        {[360, 484].map(x => <g key={x} transform={'translate(' + x + ' 342)'}>
          <path d="M-32 0 0-134 32 0M0-134V0" strokeWidth="4"/>
          {Array.from({length: 6}, (_,i) => <path key={i} d={'M-' + (40+i*10) + ' -5 0 -131 ' + (40+i*10) + ' -5'} />)}
        </g>)}
        <path d="M0 338h900" strokeWidth="6" />
      </g>
    </>
  )
}

function Gate() {
  return (
    <g transform="translate(570 349)">
      <path d="M-80 0v-25h11v-115h-9v-14h18v-18h12v-15h96v15h12v18h18v14h-9v115h11V0H31v-75a31 31 0 0 0-62 0V0z" fill="var(--stone)" />
      <path d="M-80 0v-26h48V0zm111 0v-26h49V0zM-76-142H77v6H-76zm12-30H64v6H-64zM-48-188h96v5h-96zM29-85Q5-129-30-83q10-41 47-28l14 9v27z" fill="var(--shade)" />
      <path d="M-46-35v-81h92v81M-75-154H75M-60-159H60" fill="none" stroke="var(--trim)" strokeWidth="2"/>
      <text y="-121" textAnchor="middle" fontFamily="serif" letterSpacing="2" fontSize="11" fill="var(--shade)">INDIA</text>
    </g>
  )
}

function EditionLandscape({ scene = '/', format = 'wide', inset = false, region, weather, preview = '' }) {
  const day = useIndiaDay()
  const solar = ['morning', 'afternoon', 'evening', 'night'].includes(preview)
  const occasion = solar ? '' : preview || day.occasion
  const phase = solar ? preview : preview ? 'afternoon' : day.phase
  const seasonal = occasion === 'onam' ? '/coast' : occasion === 'pongal' ? '/fields' : scene
  const setting = region ? landscapeFor(region) : scene === '/festivals' ? seasonal : scene
  const sky = scene === '/monsoon' ? 'rain' : skyFor(weather, day.monsoon)
  const festival = occasion === 'diwali' || (scene === '/festivals' && !occasion && !solar)
  const night = phase === 'night' || festival
  const id = useId()
  const href = name => '#' + id + name
  const paint = name => 'url(' + href(name) + ')'
  const ref = useRef(null)
  useEffect(() => {
    const svg = ref.current
    const watcher = new IntersectionObserver(([entry]) => {
      svg.classList.toggle('plate-paused', !entry.isIntersecting)
    })
    watcher.observe(svg)
    // Keep the sun, rooflines and shore in frame even on very wide displays.
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (!height || !width) return
      const ratio = width / height
      if (format === 'portrait' && ratio < 1.4) {
        svg.setAttribute('viewBox', '174 -80 552 786')
        return
      }
      const depth = Math.min(500, Math.max(390, 698 / ratio))
      const span = Math.min(1630, depth * ratio)
      const center = 450 + (inset && ratio > 2.6 ? span * .14 : 0)
      svg.setAttribute('viewBox', [center - span / 2, 247 - depth / 2, span, depth].join(' '))
    })
    if (format !== 'wide') resize.observe(svg)
    return () => {
      watcher.disconnect()
      resize.disconnect()
    }
  }, [format, inset])
  const rain = sky === 'rain' || sky === 'monsoon'
  const city = setting === '/economy'
  const views = { wide: '0 0 900 560', portrait: '174 -80 552 786', strip: '0 76 900 336' }
  return (
    <svg ref={ref} aria-hidden="true" className="edition-plate" data-scene={setting} data-sky={sky} data-phase={night ? 'night' : phase} data-occasion={occasion} viewBox={views[format]} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={id+'sky'} x2="0" y2="1">
          <stop stopColor="var(--zenith)" />
          <stop offset=".63" stopColor="var(--sky)" />
          <stop offset="1" stopColor="var(--horizon)" />
        </linearGradient>
        <linearGradient id={id+'lake'} x2="0" y2="1">
          <stop stopColor="var(--horizon)" />
          <stop offset=".16" stopColor="var(--water)" />
          <stop offset=".5" stopColor="var(--pine)" />
          <stop offset="1" stopColor="#071f29" />
        </linearGradient>
        <radialGradient id={id+'halo'}>
          <stop stopColor="#fff2bb" stopOpacity=".8"/>
          <stop offset="1" stopColor="#ffd384" stopOpacity="0" />
        </radialGradient>
        <g id={id+'dome'}>
          <path d="M-31 0h62l4-5h-7Q28-25 5-34l-5-9-5 9Q-28-25-28-5h-7Z" />
          <path d="M0-52v14M-28-6h56M-18-7Q-17-22 0-35Q16-23 18-7M0-34v27" fill="none" stroke="var(--trim)" strokeWidth="1.4" />
          <circle cy="-44" r="3" fill="var(--trim)" />
        </g>
        <g id={id+'row'}>
          {[0, 18, 36, 54, 72].map(x => <path key={x} transform={'translate('+x+' 0)'} d="M0 23V10q-1-5 4-6l3-4 3 4q5 1 4 6v13z" />)}
        </g>
        <g id={id+'tree'}>
          <path d="M-2 0q5-41-9-68l10 10 3-15 2 25 14-15L5-41 3 0" />
          <path d="M-30-51Q-54-58-36-76Q-41-95-20-96Q-6-127 16-102Q37-105 34-85Q58-66 31-55Q19-38-3-48Q-19-39-30-51Z" />
          <path d="M-38-74q1-22 20-19 11-23 28-11m-34 30q10-15 24-7m6 16q4-11 18-11" fill="none" stroke="var(--trim)" strokeWidth="2" opacity=".45"/>
        </g>
        <path id={id+'bird'} d="M-15-4Q-3-5 0 0Q6-9 16-8Q6-5 1 4Q-5-2-15-4" />
        <pattern id={id+'rain'} width="57" height="72" patternUnits="userSpaceOnUse">
          <path d="M15 0 8 14m31 13-9 18m26 8-4 8" stroke="#e4fbff" strokeWidth="1.2" />
        </pattern>
      </defs>
      <path d="M-500-350H1600V350H-500Z" fill={paint('sky')} />
      <g className="plate-stars" fill="#fff1ca">
        {Array.from({length:38}, (_,i) => <circle key={i} cx={i*269%899} cy={i*131%369-110} r={i%5===0?2:1} />)}
      </g>
      <g transform="translate(349 187)">
        <circle r="224" fill={paint('halo')} opacity=".72" />
        <g className="plate-sun" fill="none" stroke="var(--sun)" strokeWidth=".9">
          <circle r="106" opacity=".75" />
          <circle r="119" strokeDasharray="1 6" strokeWidth="7" />
          <circle r="151" strokeDasharray="1 15.7" strokeWidth="48" opacity=".55" />
          <circle r="184" opacity=".45" />
        </g>
        <circle r={night ? 72 : 90} fill="var(--sun)" />
        {night && <g fill="#cfaa7e" opacity=".27"><circle cx="-32" cy="12" r="16" /><circle cx="-17" cy="38" r="8"/><circle cx="26" cy="-29" r="11"/></g>}
      </g>
      <g className="plate-clouds" fill="var(--sun)" opacity={rain || sky === 'cloud' ? .8 : .46}>
        <path d="M-100 132H47q6-9 25-7 26-26 59-5 28-3 38 9h83q14 1 14 4H-100m216 8h170l-17 4H137zM416 46h137q14-14 43-9 38-20 65 1 21-3 29 5h167l20 4H416m212 9h304v3H610Z"/>
        <path d="M115 214h124q10-8 31-6 26-16 55 2h65l17 4zM577 161h110q23-10 39-9 25-23 61-5 26-5 36 7h150v8z" />
      </g>
      {['cloud','rain','snow','monsoon'].includes(sky) && (
        <g className="living-cloudbank" fill="var(--sky)" opacity=".84">
          <path d="M-64 103q38-38 92-23 21-42 66-29 82-92 159 12 81-16 113 40ZM285 171q31-34 86-25 26-53 92-37 35-57 119-9 50-14 75 31 70-9 92 40Z" />
        </g>
      )}
      <g className="plate-flight" fill="var(--pine)">
        <use href={href('bird')} x="229" y="82" />
        <use href={href('bird')} transform="translate(191 60) scale(.7)" />
        <use href={href('bird')} transform="translate(262 54) scale(.6)" />
        <use href={href('bird')} transform="translate(298 80) scale(.45)" />
      </g>
      <path d="M-600 155Q-50 84 54 195Q94 212 146 204Q186 195 252 242C318 287 337 215 421 227S490 189 568 191Q612 208 656 170C764 76 860 186 1600 87V350H-600Z" fill="var(--far)" />
      <path d="M-600 230Q45 161 132 249T354 277Q416 238 501 261T691 233Q801 144 1600 195V350H-600Z" fill="var(--ridge)" />
      <path d="M-600 182Q6 166 152 282Q246 320 331 304C486 275 536 325 703 261Q797 205 1600 183V350H-600Z" fill="var(--pine)" opacity=".75" />
      <g id={id+'shore'}>
        {city ? <Skyline /> : setting === '/news' ? <Gate /> : ['/weather','/monsoon'].includes(setting) ? (
          <g fill="var(--pine)">
            <path d="M300 350Q544 338 680 255T940 190V350Z" />
            {[512,548,618,645,724].map((x,i)=><use href={href('tree')} key={x} transform={'translate('+x+' '+(344-i*18)+') scale('+(0.55+i*.22)+')'}/>)}
          </g>
        ) : ['/', '/festivals', '/profile'].includes(setting) ? <Palace href={href} /> : <Landmark scene={setting} href={href} />}
        <g fill="var(--pine)">
          <path d="M-600 250Q185 258 269 348H-600ZM665 349Q728 301 852 268L1600 220V350Z" />
          {[85,124,182,208,765,721,814,879].map((x,i)=><use href={href('tree')} key={x} transform={'translate('+x+' '+(321+i%3*12)+') scale('+(0.52+(i*5%9)*.11)+')'}/>)}
        </g>
      </g>
      <path d="M-500 350H1600V910H-500Z" fill={paint('lake')} />
      <use href={href('shore')} transform="translate(0 581) scale(1 -.66)" opacity=".32" />
      <g className="plate-ripples" fill="none" stroke="var(--sun)" strokeLinecap="round">
        {Array.from({length:29}, (_,i) => {
          const w = (110-i*3)*(.35+(i*47%19)/22)
          return <path key={i} d={'M'+(328+i*11%39-w/2)+' '+(354+i*4.1)+'h'+w} strokeWidth={i%3+1} opacity={.95-i/35}/>
        })}
      </g>
      <path d="M102 359h127m-90 7h133m117-6h182m24 12h148m-239 12h110m-272 13h-94m332-8h108M30 418h238m111 17h93m-225 36h61m81-7h204M165 491h97m218 20h63" stroke="var(--sun)" opacity=".6" strokeWidth="1.6"/>
      <g className="plate-boat">
        <g transform="translate(416 421)" fill="var(--ink)">
          <path d="M-80-19Q-27-4 75-19L60-3Q8 8-52-2Z"/>
          <path d="M-71-14Q-10 1 69-15" fill="none" stroke="#f6af68" strokeWidth="3" />
          <path d="M-36-13v-20q26-41 68-3v23z" fill="#c16032"/>
          <path d="M-24-12v-23q0-18 24-14 24 7 28 17v20z"/>
          <path d="M-38-30Q-20-69 32-34M-33-36v24m40-33v33m21-24v24" stroke="#ffc379" strokeWidth="3" fill="none" />
          <circle cx="49" cy="-43" r="5"/>
          <path d="M43-37q9-4 10 3l6 21H37zM38-31l46 46-4 1z" />
          <path d="M-62 6h111l-7 5h-88zm32 9h58v2h-58Z" opacity=".35"/>
        </g>
      </g>
      <g fill="var(--ink)">
        <path d="M-400 302Q105 362 142 448Q266 510 340 595L-400 810ZM1600 288C813 309 784 463 664 468Q551 485 495 586L1600 732Z"/>
        {[15,74,119,734,800,880].map((x,i)=><use key={x} href={href('tree')} transform={'translate('+x+' '+(421+i%4*21)+') scale('+(i%3===0?1.25:1.8)+')'}/>)}
      </g>
      {city && <path className="living-chart" d="M180 276 236 238 275 248 330 201 395 211 444 161 485 177 537 109 592 133 624 117 680 156 755 87 791 98 843 40" fill="none" stroke="var(--sun)" strokeWidth="3" pathLength="1" />}
      {phase === 'morning' && <path className="living-mist" d="M30 326Q165 269 328 309T820 292" fill="none" stroke="#fff4d1" opacity=".32" strokeWidth="30" />}
      {sky === 'snow' && <g className="living-snow" fill="white">{Array.from({length:100},(_,i)=><circle key={i} cx={i*113%900} cy={i*173%512-50} r={i%3+1} />)}</g>}
      <Celebrations occasion={occasion} />
      {occasion === 'diwali' && (
        <g className="living-embers" fill="#ffdd78">
          {Array.from({length:36}, (_,i)=><circle key={i} cx={i*179%900} cy={i*97%396} r={i%3+1}/>)}
        </g>
      )}
      {festival && <g className="plate-lights" fill="#ffcf6c">
        {[165,280,380,469,654,734,790].map((x,i)=><g key={x} transform={'translate('+x+' '+(40+i*73%168)+')'}>
          <circle r="39" fill={paint('halo')} />
          <path d="M-9-9q9-6 18 0L6 10H-6Z" stroke="#e16429" strokeWidth="2"/>
          <circle cy="5" r="4" fill="#fff7c7"/>
        </g>)}
      </g>}
      {rain && <path className="plate-rain" d="M-600-300H1600V650H-600Z" fill={paint('rain')} opacity={sky === 'monsoon' ? .2 : .45}/>}
    </svg>
  )
}

export default memo(EditionLandscape)
