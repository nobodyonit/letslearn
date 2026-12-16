import React, { useEffect, useRef, useState } from 'react';
import { Logo } from '../app/Shell.jsx';
import { createDemoSession } from '../data/demo.js';
import { PALETTE, cls, hexA } from '../lib/utils.js';
import { Icon } from '../ui/Icon.jsx';
import { BarsChart } from '../ui/charts.jsx';
import { Btn, Chip, Ring, useApp } from '../ui/primitives.jsx';

/* ================= LANDING PAGE ================= */
function LandingPage(){
  const{nav,session,afterAuth,toast}=useApp();
  const[scrolled,setScrolled]=useState(false);const[activeSec,setActiveSec]=useState('');const[faqOpen,setFaqOpen]=useState(0);const[loopStep,setLoopStep]=useState(0);const[demoBusy,setDemoBusy]=useState(false);
  const rootRef=useRef(null);
  useEffect(()=>{
    const scroller=rootRef.current;const onScroll=()=>setScrolled(scroller.scrollTop>40);
    scroller.addEventListener('scroll',onScroll,{passive:true});
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');if(e.target.dataset.sec)setActiveSec(e.target.dataset.sec);}}),{root:scroller,threshold:0.18});
    scroller.querySelectorAll('.reveal').forEach(el=>io.observe(el));
    const t=setInterval(()=>setLoopStep(s=>(s+1)%3),2200);
    return()=>{scroller.removeEventListener('scroll',onScroll);io.disconnect();clearInterval(t);};
  },[]);
  const jump=(id)=>{const el=rootRef.current.querySelector('#'+id);el&&el.scrollIntoView({behavior:'smooth'});};
  const demo=async()=>{setDemoBusy(true);try{const sess=await createDemoSession();afterAuth(sess);toast('Demo workspace ready — explore freely.','success');}catch(ex){toast('Demo failed: '+ex.message,'error');}setDemoBusy(false);};
  const FEATURES=[
    {icon:'chat',color:'violet',title:'AI Study Assistant',body:'Saved conversations at three levels, follow-ups, "explain simpler", listen-aloud — answers from your own Gemini, OpenAI or Claude key — pick a key and model per chat, with automatic fallback.'},
    {icon:'file',color:'cyan',title:'Grounded Documents',body:'PDF/TXT/MD up to 10 MB, chunked ~900 chars with page numbers. Answers cite pages — and refuse when the document doesn\u2019t support them.'},
    {icon:'cap',color:'magenta',title:'Learn → Quiz → Improve',body:'Explanation, worked example, real-world use → 5-question quiz → every wrong answer explained → a repair plan that actually repairs.'},
    {icon:'bug',color:'coral',title:'Mistake Detective',body:'Paste math steps: the FIRST wrong step is found and verified. Paste Python/JS: real bugs with line numbers, concepts, fixes, practice.'},
    {icon:'network',color:'mint',title:'Living Mind Maps',body:'Generate from any topic, drag nodes, pan & zoom, collapse branches — 17 live controls, PNG/SVG export, layouts saved to your account.'},
    {icon:'headphones',color:'amber',title:'Voice Learning',body:'Sentence-highlighted text-to-speech with rate, pitch & voice pickers — plus a mic that turns your spoken questions into assistant chats.'},
    {icon:'gauge',color:'sky',title:'Honest Mastery',body:'A formula you can read: 0.5/0.3/0.2 over your last three attempts. Strong ≥80, Moderate 55–79, Weak <55. Never AI-guessed.'},
    {icon:'wifiOff',color:'lime',title:'Offline-First Library',body:'17 real topics, 102 real questions, worked examples and common mistakes — everything works before any API key exists.'},
  ];
  const FAQ=[
    {q:'Is my data really synced across devices?',a:'Yes. Create an account and every chat, quiz attempt, deadline and mind map is saved to the cloud (Postgres with Row Level Security). Sign in on another device and it is all there; open devices update in about a second. The one-click demo stays in your browser only.'},
    {q:'Is the AI free? Which AI does it use?',a:'You bring your own keys: a free Gemini key from aistudio.google.com (no card required), and/or OpenAI and Anthropic keys. Save as many as you like, choose a key and model for each chat, and if one runs out of quota the next one answers. Keys are verified with their provider, encrypted on the server with AES-256-GCM, and never sent back to the browser. Without a key, the labeled offline engine keeps everything working.'},
    {q:'What happens when the backend is down?',a:'Nothing breaks. Quizzes, deadlines, mind maps, documents, progress and analytics run on-device; AI features fall back to the 17-topic local library and clearly say "Local engine". Offline writes queue and flush on reconnect.'},
    {q:'Which files can I upload?',a:'PDF, TXT and Markdown up to 10 MB. Text is extracted per page, split into ~900-character chunks with page numbers, and retrieved before answering — with honest refusals when your document doesn\u2019t cover the question.'},
    {q:'Is my data private?',a:'Every table has RLS policies keyed to auth.uid() = user_id — a second account sees none of your rows. The documents bucket is owner-only; avatars are public-read, owner-write. Sign-out clears caches and channels.'},
  ];
  const loop=[{icon:'bookOpen',label:'Learn',color:'violet',body:'Explanation at your level, key points, worked example, real-world use.'},{icon:'cap',label:'Quiz',color:'cyan',body:'5 questions: MCQ, True/False, short answer — with instant feedback.'},{icon:'wand',label:'Improve',color:'magenta',body:'Wrong answers explained, weak concepts logged, a repair plan generated.'}];
  return <div ref={rootRef} className="landing h-full overflow-y-auto overflow-x-hidden">
    <nav className={cls('fixed top-0 left-0 right-0 z-50 transition-all duration-300',scrolled?'border-b border-line':'')} style={{background:scrolled?'rgba(10,13,28,.82)':'transparent',backdropFilter:scrolled?'blur(14px)':'none'}}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
        <button onClick={()=>rootRef.current.scrollTo({top:0,behavior:'smooth'})} className="focus-ring rounded-lg"><Logo light/></button>
        <div className="hidden md:flex items-center gap-6 ml-8 text-sm text-mut">
          {[['features','Features'],['loop','The Loop'],['sync','Sync'],['faq','FAQ']].map(([id,l])=>
            <button key={id} onClick={()=>jump(id)} className={cls('navlink hover:text-ink transition-colors font-medium',activeSec===id&&'active text-ink')}>{l}</button>)}</div>
        <div className="flex-1"/>
        {session?<Btn variant="p" size="sm" icon="dashboard" onClick={()=>nav('/app/dashboard')}>Open app</Btn>
        :<><button className="text-sm font-semibold text-mut hover:text-ink hidden sm:block" onClick={()=>nav('/login')}>Sign in</button>
          <Btn variant="g" size="sm" icon="sparkles" loading={demoBusy} onClick={demo}>Explore demo</Btn></>}
      </div>
    </nav>
    {/* HERO */}
    <header className="mesh grain relative pt-32 pb-20 overflow-hidden">
      <div className="blob w-[500px] h-[500px]" style={{background:hexA(PALETTE.violet,0.35),top:'-15%',left:'-10%'}}/>
      <div className="blob w-[420px] h-[420px]" style={{background:hexA(PALETTE.cyan,0.2),top:'20%',right:'-8%',animationDelay:'-6s'}}/>
      <div className="blob w-[380px] h-[380px]" style={{background:hexA(PALETTE.magenta,0.22),bottom:'-18%',left:'35%',animationDelay:'-12s'}}/>
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-line2 bg-surface/60 text-xs font-semibold text-mut mb-6 reveal" style={{backdropFilter:'blur(8px)'}}>
          <Icon name="zap" size={13} className="text-cyan"/>17-topic offline library · Realtime sync · Gemini, OpenAI & Claude
        </div>
        <h1 className="font-display font-bold text-4xl sm:text-6xl lg:text-7xl leading-[1.05] tracking-tight mb-5 reveal">
          Master every subject.<br/><span className="grad-text">Own every deadline.</span></h1>
        <p className="text-base sm:text-lg text-mut max-w-2xl mx-auto mb-8 reveal">LetsLearn is the intelligent academic workspace for university students — organize deadlines, understand hard topics, quiz yourself, hunt down mistakes, and watch mastery climb. All synced, all honest.</p>
        <div className="flex flex-wrap justify-center gap-3 mb-14 reveal">
          <Btn variant="g" size="lg" icon="sparkles" loading={demoBusy} onClick={demo}>Explore demo — one click</Btn>
          <Btn variant="s" size="lg" icon="userPlus" onClick={()=>nav('/register')}>Create free account</Btn></div>
        {/* product preview */}
        <div className="relative max-w-4xl mx-auto reveal">
          <div className="absolute -top-6 -left-3 sm:-left-10 card px-3.5 py-2.5 floaty z-10 flex items-center gap-2.5" style={{animationDelay:'-2s'}}>
            <Icon name="flame" size={18} className="text-amber flick"/><div className="text-left"><div className="font-display font-bold text-sm leading-none">9-day streak</div><div className="text-[9px] text-mut">keep it alive</div></div></div>
          <div className="absolute -bottom-5 -right-2 sm:-right-8 card px-3.5 py-2.5 floaty z-10 flex items-center gap-2.5">
            <Ring value={88} size={40} stroke={4} color={PALETTE.mint}/><div className="text-left"><div className="font-display font-bold text-sm leading-none">Big-O · Strong</div><div className="text-[9px] text-mut">0.5·100 + 0.3·80 + 0.2·80</div></div></div>
          <div className="card overflow-hidden text-left" style={{boxShadow:'0 40px 90px -30px rgba(124,92,255,.45)'}}>
            <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-line bg-surface2">
              <span className="w-2.5 h-2.5 rounded-full bg-coral"/><span className="w-2.5 h-2.5 rounded-full bg-amber"/><span className="w-2.5 h-2.5 rounded-full bg-mint"/>
              <span className="text-[10px] text-mut ml-2 font-mono">letslearn.app — dashboard · product preview</span></div>
            <div className="p-5 sm:p-6 grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-4">
                <div className="flex items-center justify-between"><div><div className="font-display font-bold text-lg">Good evening, Ayesha</div><div className="text-[11px] text-mut">Tuesday, 15 December 2026</div></div><Chip color="amber"><Icon name="flame" size={11}/>9</Chip></div>
                <div className="grid grid-cols-3 gap-2">
                  {[{l:'Subjects',v:'4',c:'violet'},{l:'Due soon',v:'3',c:'cyan'},{l:'Mastery',v:'71%',c:'magenta'}].map((s,i)=>
                    <div key={i} className="rounded-xl border border-line bg-surface2 p-3"><div className="font-display font-bold text-lg" style={{color:PALETTE[s.c]}}>{s.v}</div><div className="text-[9px] text-mut">{s.l}</div></div>)}</div>
                <div className="rounded-xl border border-line bg-surface2 p-3"><div className="text-[10px] font-semibold text-mut mb-1">WEEKLY STUDY</div>
                  <BarsChart data={[{label:'M',value:35},{label:'T',value:52},{label:'W',value:18},{label:'T',value:64},{label:'F',value:40},{label:'S',value:72},{label:'T',value:25}]} height={120}/></div>
              </div>
              <div className="space-y-2.5">
                <div className="text-[10px] font-semibold text-mut">UPCOMING</div>
                {[{t:'Chain rule drills',d:'Tomorrow 09:00',c:'coral'},{t:'Dictionary project',d:'In 2 days',c:'amber'},{t:'Eigenvalues ch. 6',d:'In 4 days',c:'sky'}].map((d,i)=>
                  <div key={i} className="flex items-center gap-2 rounded-xl border border-line bg-surface2 px-3 py-2.5">
                    <span className="w-1 h-7 rounded-full" style={{background:PALETTE[d.c]}}/><div><div className="text-[11px] font-semibold">{d.t}</div><div className="text-[9px] text-mut">{d.d}</div></div></div>)}
                <div className="rounded-xl border p-3" style={{borderColor:hexA(PALETTE.coral,0.4),background:hexA(PALETTE.coral,0.07)}}>
                  <div className="text-[10px] font-bold mb-1" style={{color:'var(--coral-t)'}}>WEAK TOPIC</div>
                  <div className="text-[11px] font-semibold mb-1.5">Chain Rule · 53</div>
                  <div className="text-[9px] px-2 py-1 rounded-lg bg-violet text-white text-center font-bold">Practice now</div></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
    {/* FEATURES */}
    <section id="features" data-sec="features" className="reveal max-w-6xl mx-auto px-4 sm:px-6 py-20" style={{scrollMarginTop:80}}>
      <div className="text-center mb-12"><h2 className="font-display font-bold text-3xl sm:text-4xl mb-3">Everything a semester throws at you</h2>
        <p className="text-mut max-w-xl mx-auto">Sixteen pages, one coherent workspace. Every feature works end-to-end — no dead buttons, no fake data.</p></div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {FEATURES.map((f,i)=><div key={i} className="card card-h p-5 reveal" style={{transitionDelay:(i%4*80)+'ms'}}>
          <span className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{background:hexA(PALETTE[f.color],0.15),color:PALETTE[f.color]}}><Icon name={f.icon} size={19}/></span>
          <h3 className="font-display font-semibold mb-1.5">{f.title}</h3>
          <p className="text-xs text-mut leading-relaxed">{f.body}</p></div>)}
      </div>
    </section>
    {/* LOOP */}
    <section id="loop" data-sec="loop" className="reveal py-20 relative overflow-hidden" style={{scrollMarginTop:80,background:'linear-gradient(180deg,transparent,'+hexA(PALETTE.violet,0.06)+',transparent)'}}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
        <h2 className="font-display font-bold text-3xl sm:text-4xl mb-3">The loop that builds mastery</h2>
        <p className="text-mut max-w-lg mx-auto mb-12">Learn it, prove it, repair it. Every cycle saves quizzes, answers, mistakes and progress — and the formula updates instantly.</p>
        <div className="relative grid sm:grid-cols-3 gap-6 sm:gap-4">
          <svg className="absolute inset-0 w-full h-full pointer-events-none hidden sm:block" viewBox="0 0 900 260" preserveAspectRatio="none">
            <path d="M 210 130 C 300 60, 360 60, 450 130" fill="none" stroke={hexA(PALETTE.cyan,0.5)} strokeWidth="2.5" className="dash-flow"/>
            <path d="M 540 130 C 620 60, 680 60, 760 130" fill="none" stroke={hexA(PALETTE.magenta,0.5)} strokeWidth="2.5" className="dash-flow"/>
            <path d="M 780 190 C 650 250, 320 250, 150 190" fill="none" stroke={hexA(PALETTE.violet,0.4)} strokeWidth="2.5" className="dash-flow"/>
          </svg>
          {loop.map((s,i)=><div key={i} className={cls('card p-6 relative transition-all duration-500',loopStep===i?'scale-[1.04]':'opacity-70')} style={{borderColor:loopStep===i?PALETTE[s.color]:'var(--line)',boxShadow:loopStep===i?'0 0 40px -8px '+hexA(PALETTE[s.color],0.6):'var(--shadow)'}}>
            <span className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3" style={{background:hexA(PALETTE[s.color],0.18),color:PALETTE[s.color]}}><Icon name={s.icon} size={26}/></span>
            <div className="font-display font-bold text-lg mb-1.5">{i+1}. {s.label}</div>
            <p className="text-xs text-mut leading-relaxed">{s.body}</p>
            {loopStep===i&&<span className="absolute top-3 right-3 w-2 h-2 rounded-full pulse-dot" style={{background:PALETTE[s.color]}}/>}
          </div>)}
        </div>
        <div className="mt-10"><Btn variant="g" size="lg" icon="zap" loading={demoBusy} onClick={demo}>Try the loop in the demo</Btn></div>
      </div>
    </section>
    {/* SYNC */}
    <section id="sync" data-sec="sync" className="reveal max-w-6xl mx-auto px-4 sm:px-6 py-20" style={{scrollMarginTop:80}}>
      <div className="grid lg:grid-cols-2 gap-10 items-center">
        <div>
          <Chip color="cyan" className="mb-4"><Icon name="cloud" size={11}/>Cloud sync from day one</Chip>
          <h2 className="font-display font-bold text-3xl sm:text-4xl mb-4">Phone in the lecture hall.<br/>Laptop in the library.<br/><span className="grad-text">One workspace.</span></h2>
          <p className="text-mut mb-6 leading-relaxed">Every chat message, quiz attempt, deadline and mind-map node is a database row. Your account syncs to the cloud and pushes changes to your other device in about a second. Offline edits queue and flush when you reconnect. Sign out and every cache and channel is cleared.</p>
          <ul className="space-y-3 text-sm">
            {['Optimistic updates with rollback on error','Undo toasts after every destructive action','Offline reading cache + write queue','RLS: another account sees none of your rows'].map((s,i)=>
              <li key={i} className="flex items-center gap-2.5"><Icon name="checkCircle" size={16} className="text-mint shrink-0"/>{s}</li>)}</ul>
        </div>
        <div className="relative flex items-center justify-center gap-4 py-8">
          <div className="card w-56 p-4 relative">
            <div className="flex items-center gap-2 mb-3 text-mut"><Icon name="laptop" size={16}/><span className="text-[10px] font-semibold">LAPTOP</span></div>
            <div className="rounded-xl border border-line bg-surface2 px-3 py-2.5 mb-2"><div className="text-[11px] font-semibold">Lab 7 report</div><div className="text-[9px]" style={{color:'var(--coral-t)'}}>1d overdue</div></div>
            <div className="rounded-xl border px-3 py-2.5 pop-in" style={{borderColor:hexA(PALETTE.mint,0.5),background:hexA(PALETTE.mint,0.08)}}><div className="text-[11px] font-semibold flex items-center gap-1"><Icon name="plus" size={10} className="text-mint"/>Chain rule drills</div><div className="text-[9px] text-mut">just created here</div></div>
          </div>
          <div className="relative w-16 sm:w-24 h-1 rounded-full shrink-0" style={{background:'linear-gradient(90deg,'+hexA(PALETTE.violet,.5)+','+hexA(PALETTE.cyan,.5)+')'}}>
            <span className="sync-ping absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-cyan" style={{boxShadow:'0 0 12px '+PALETTE.cyan}}/>
            <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[9px] font-bold text-cyan whitespace-nowrap">~1s realtime</span></div>
          <div className="card w-36 p-3 rounded-[1.6rem] relative">
            <div className="flex items-center gap-1.5 mb-2 text-mut justify-center"><Icon name="phone" size={13}/><span className="text-[9px] font-semibold">PHONE</span></div>
            <div className="rounded-lg border border-line bg-surface2 px-2 py-2 mb-1.5"><div className="text-[9px] font-semibold">Lab 7 report</div><div className="text-[8px]" style={{color:'var(--coral-t)'}}>1d overdue</div></div>
            <div className="rounded-lg border px-2 py-2" style={{borderColor:hexA(PALETTE.mint,0.5),background:hexA(PALETTE.mint,0.08),animation:'pulseDot 2.4s infinite'}}><div className="text-[9px] font-semibold">Chain rule drills</div><div className="text-[8px] text-mut">appeared without refresh</div></div>
          </div>
        </div>
      </div>
    </section>
    {/* FAQ */}
    <section id="faq" data-sec="faq" className="reveal max-w-3xl mx-auto px-4 sm:px-6 py-20" style={{scrollMarginTop:80}}>
      <h2 className="font-display font-bold text-3xl sm:text-4xl text-center mb-10">Questions, answered honestly</h2>
      <div className="space-y-2.5">
        {FAQ.map((f,i)=><div key={i} className="card overflow-hidden">
          <button className="w-full flex items-center gap-3 px-5 py-4 text-left focus-ring" onClick={()=>setFaqOpen(faqOpen===i?-1:i)}>
            <span className="font-display font-semibold text-sm flex-1">{f.q}</span>
            <Icon name="chevD" size={16} className={cls('text-mut transition-transform duration-300',faqOpen===i&&'rotate-180')}/></button>
          <div className={cls('grid transition-all duration-300',faqOpen===i?'grid-rows-[1fr]':'grid-rows-[0fr]')}>
            <div className="overflow-hidden"><p className="px-5 pb-4 text-sm text-mut leading-relaxed">{f.a}</p></div></div>
        </div>)}
      </div>
      <div className="text-center mt-12 card p-8 mesh grain relative overflow-hidden">
        <h3 className="font-display font-bold text-2xl mb-2 relative">Your semester starts now</h3>
        <p className="text-sm text-mut mb-5 relative">Free, offline-capable, and synced. Explore Ayesha's demo or start your own story.</p>
        <div className="flex justify-center gap-3 flex-wrap relative">
          <Btn variant="g" size="lg" icon="sparkles" loading={demoBusy} onClick={demo}>Explore demo</Btn>
          <Btn variant="s" size="lg" icon="userPlus" onClick={()=>nav('/register')}>Create account</Btn></div>
      </div>
    </section>
    <footer className="border-t border-line py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-wrap items-center gap-6 justify-between">
        <div><Logo/><p className="text-[11px] text-mut mt-2">Your Intelligent Academic Workspace · React · Vercel · Supabase · Gemini · OpenAI · Claude</p></div>
        <div className="flex gap-6 text-xs text-mut">
          <button className="hover:text-ink" onClick={()=>jump('features')}>Features</button>
          <button className="hover:text-ink" onClick={()=>jump('faq')}>FAQ</button>
          <button className="hover:text-ink" onClick={()=>nav('/login')}>Sign in</button></div>
      </div>
    </footer>
  </div>;
}

export { LandingPage };
