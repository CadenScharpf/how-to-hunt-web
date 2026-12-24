import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUp, ChevronDown, Expand, Menu, X } from 'lucide-react'
import release from '../release.json'

export const Route = createFileRoute('/')({component: Game})

const links = [
  ['game', 'Overview'], ['screenshots', 'Screenshots'], ['guide', 'Field guide'], ['faq', 'FAQ'],
]
const shots = [
  ['filmday', 'Sunwell oasis', 'Looking across the water toward the sandstone arch at Sunwell'],
  ['field4', 'The great migration', 'A herd of antelope surrounding a hunter during the migration'],
  ['region9', 'Rift Hydra', 'Three heads of the Rift Hydra charging at the player'],
  ['bigwheels', 'Monster truck', 'A hunter at the wheel of a red monster truck'],
  ['camp', 'Sunwell market', 'Trading post and jeep bay viewed from the starting courtyard'],
  ['lucky-hare', 'The Lucky Hare', 'The jeep parked on the gold circle outside the casino and arcade'],
  ['field3', 'Close encounter', 'A flying saucer beaming a hunter up over the savanna'],
  ['filmnight', 'After dark', 'A full moon rising over the palms during a meteor shower'],
]
const questions = [
  ['How do I install the game?', <>Download the Windows ZIP and choose <strong>Extract All</strong>. Open the extracted folder and run <strong>HowToHunt.exe</strong>. Keep the data folder and libraries beside the game. You can check the file against the <a href="/downloads/SHA256SUMS">SHA-256 checksum</a>.</>],
  ['Can I play by myself?', <>Yes. Pick <strong>Solo practice</strong> on the title screen. All ten oases are open to solo players, and you keep the entire payout from your hunts.</>],
  ['How do I play with friends?', <>Get everyone on the same build and local network. One player selects <strong>Host a squad</strong> and chooses up to eight seats, including their own. Everyone else picks <strong>Join a hunt</strong> and enters the host’s local IPv4 address. The game uses UDP port 7377. This playtest supports LAN co-op.</>],
  ['Can we save our expedition?', <>The host can press <strong>F5</strong> to save, or use <strong>Esc → Save &amp; leave</strong>. Load that expedition on the same host PC. Each hunter should rejoin with their original profile to keep their gear and companions.</>],
  ['What if the whole squad goes down?', <>Friendly fire is on. Revive fallen teammates while someone is still standing. If everyone goes down, the guardian disappears and the squad respawns. Your camp, companions, equipment and cleared gates stay with you.</>],
  ['Where is the Lucky Hare?', <>Pin Lucky Hare Casino on the map and drive south toward Signal Tower. Take the east fork and drive into the gold circle to open the casino for your squad. Step inside for roulette, then follow the carpet to the arcade. All bets use in-game earnings.</>],
] as const

function Brand() {
  return <a className="brand" href="#game" aria-label="How to Hunt home">
    <img src="/paw.svg" alt="" width="36" height="36"/>
    <span>How to <em>Hunt</em></span>
  </a>
}

function Download({small=false}: {small?:boolean}) {
  return <a className={'button ' + (small ? 'small' : 'main-download')} href={'/downloads/' + release.file + '?v=' + release.sha256.slice(0,12)} download={release.file}>
    {small ? <><ArrowDownToLine size={20} strokeWidth={3}/>Download</> : <>
      <svg viewBox="0 0 24 24" width="25" height="25" fill="currentColor" aria-hidden="true">
        <path d="M1 4l9-1.3v8.6H1zm10.4-1.5L23 1v10.3H11.4zM1 12.7h9v8.6L1 20zm10.4 0H23V23l-11.6-1.5z"/>
      </svg>Download for Windows
    </>}
  </a>
}
function Header() {
  const [open, setOpen] = useState(false)
  const [current,setCurrent] = useState('game')
  useEffect(() => {
    function update(){
      const active=links.filter(([id])=>(document.getElementById(id)?.getBoundingClientRect().top ?? Infinity)<window.innerHeight*.39)
      setCurrent(active.at(-1)?.[0] ?? 'game')
    }
    update()
    window.addEventListener('scroll',update,{passive:true})
    return ()=>window.removeEventListener('scroll',update)
  },[])
  return <header onKeyDown={e=>{if (e.key==='Escape') setOpen(false)}}>
    <div className="bar" onClick={e=>{if ((e.target as Element).closest('a')) setOpen(false)}}>
      <Brand/>
      <nav aria-label="Main" id="navigation" className={open?'open':''}>
        {links.map(([id, label])=><a key={id} href={'#'+id} aria-current={current===id?'location':undefined}>{label}</a>)}
      </nav>
      <Download small/>
      <button className="toggle" aria-controls="navigation" aria-expanded={open} aria-label={open?'Close navigation':'Open navigation'} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
    </div>
  </header>
}

function Gallery(){
  const [first, setFirst] = useState(0)
  const [selected,setSelected] = useState(0)
  const modal = useRef<HTMLDialogElement>(null)
  const touch = useRef(0)
  const wrap = (v:number)=>(v+shots.length)%shots.length
  function shift(by:number){
    if(modal.current?.open) setSelected(i=>wrap(i+by))
    else setFirst(i=>wrap(i+by))
  }
  function arrow(next:boolean){
    return <button className={'arrow '+(next?'next':'prev')} aria-label={next?'Next screenshot':'Previous screenshot'} onClick={()=>shift(next?1:-1)}>{next?<ArrowRight/>:<ArrowLeft/>}</button>
  }
  const [slug, title, alt] = shots[selected]
  return <section id="screenshots" className="shots" aria-labelledby="gallery-heading"
      onKeyDown={e=>{if(e.key==='ArrowRight')shift(1); if(e.key==='ArrowLeft')shift(-1)}}
      onTouchStart={e=>{touch.current=e.touches[0].clientX}}
      onTouchEnd={e=>{const x=e.changedTouches[0].clientX-touch.current;if(Math.abs(x)>60)shift(x>0?-1:1)}}>
    <h2 id="gallery-heading" className="rays">In-game <em>screenshots</em></h2>
    <div className="reel">
      {arrow(false)}
      <div className="frames" aria-live="polite">
        {[0,1,2].map(offset=>{
          const n=wrap(first+offset)
          const [id,caption,description]=shots[n]
          return <button key={id} className="photo" onClick={()=>{setSelected(n);modal.current?.showModal()}} aria-label={'Enlarge '+caption}>
            <img src={'/gallery/'+id+'.png'} alt={description} width="1152" height="648" loading="lazy"/>
            <span>{caption}<Expand size={18}/></span>
          </button>
        })}
      </div>
      {arrow(true)}
    </div>
    <div className="pager">{shots.map(([,name],i)=><button key={name} aria-label={'Show '+name} aria-pressed={i===first} onClick={()=>setFirst(i)}/>)}</div>
    <dialog ref={modal} aria-label="Gameplay screenshot viewer" onClick={e=>{if(e.currentTarget===e.target)e.currentTarget.close()}} onClose={()=>setFirst(selected)}>
      <div className="slide">
        <button className="close" aria-label="Close viewer" onClick={()=>modal.current?.close()}><X/></button>
        <img src={'/gallery/'+slug+'.png'} alt={alt} width="1152" height="648"/>
        <div>{arrow(false)}<span aria-live="polite">{selected+1} / {shots.length} &nbsp; {title}</span>{arrow(true)}</div>
      </div>
    </dialog>
  </section>
}

function Game() {
  return <>
    <Header/>
    <main id="content">
      <section className="hero" id="game">
        <img className="cover" src="/safari.png" fetchPriority="high" width="1817" height="866" alt="Illustration of the hunters and a rabbit escaping a rhino in their jeep"/>
        <div className="pitch">
          <h1 aria-label="How to Hunt">
            <span><img src="/paw.svg" alt=""/>How to<img src="/paw.svg" alt=""/></span>
            <strong>Hunt</strong>
          </h1>
          <p className="tag">Eight hunters. One very small jeep.</p>
          <Download/>
          <p className="spec">Free playtest <b>•</b> Windows x64 <b>•</b> {(release.bytes/1048576).toFixed(1)} MiB</p>
        </div>
      </section>
      <Gallery/>
      <section id="guide" className="guide">
        <div className="bound">
          <div>
            <p className="kicker">Field guide &nbsp; / &nbsp; Solo &amp; LAN co-op</p>
            <h2>Your first hunt</h2>
            <p>Go solo or bring up to seven friends over LAN. You start with your fists, an empty wallet and a jeep. Who gets the keys?</p>
            <ol>
              <li><strong>Pack the jeep.</strong> Hunt near Sunwell, load up your catch and sell it at the trading post for weapons and bait.</li>
              <li><strong>Bring a buddy home.</strong> Catch a wild companion, track down a shiny coat and build a base where your animals can grow.</li>
              <li><strong>Open the next road.</strong> Buy the top bait, lure out the guardian and take it down together. Get everyone in the jeep and head for the next of ten oases.</li>
            </ol>
          </div>
          <figure>
            <img src="/gallery/crew.png" width="1280" height="720" loading="lazy" alt="The squad’s in-game group postcard from Red Rock"/>
            <figcaption>Press <kbd>P</kbd> to take your own group photo.</figcaption>
          </figure>
        </div>
      </section>
      <section id="faq" className="faq">
        <h2 className="rays">Camp <em>FAQ</em></h2>
        <div className="answers">{questions.map(([q,a])=><details key={q}>
          <summary>{q}<ChevronDown/></summary><p>{a}</p>
        </details>)}</div>
        <Download/>
      </section>
    </main>
    <footer><div className="bar"><Brand/><span>Made by <a href="https://cadenscharpf.com/">Caden Scharpf</a></span><a href="#game">Back to top <ArrowUp size={17}/></a></div></footer>
  </>
}
