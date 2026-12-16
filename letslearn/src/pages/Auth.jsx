import React, { useEffect, useState } from 'react';
import { Logo } from '../app/Shell.jsx';
import { createDemoSession } from '../data/demo.js';
import { PALETTE, clamp, cls, hexA } from '../lib/utils.js';
import { store } from '../store/store.js';
import { KeyInputRow, keyRowError } from '../ui/AiKeys.jsx';
import { Icon } from '../ui/Icon.jsx';
import { Btn, Field, useApp } from '../ui/primitives.jsx';

/* ================= AUTH PAGES ================= */
function AuthFrame({children,title,sub,wide}){
  return <div className="landing h-full overflow-y-auto mesh grain relative">
    <div className="blob w-[420px] h-[420px]" style={{background:hexA(PALETTE.violet,0.3),top:'-10%',left:'-8%'}}/>
    <div className="blob w-[360px] h-[360px]" style={{background:hexA(PALETTE.cyan,0.18),bottom:'-10%',right:'-6%',animationDelay:'-7s'}}/>
    <div className="relative min-h-full flex flex-col items-center justify-center px-4 py-10">
      <button onClick={()=>{location.hash='#/landing';}} className="mb-6 focus-ring rounded-xl"><Logo size={30} light/></button>
      <div className={cls('card w-full p-6 sm:p-8 pop-in',wide?'max-w-2xl':'max-w-md')}>
        <h1 className="font-display font-bold text-2xl mb-1">{title}</h1>
        <p className="text-sm text-mut mb-6">{sub}</p>{children}</div>
    </div></div>;
}
function LoginPage(){
  const{nav,toast,afterAuth}=useApp();
  const[form,setForm]=useState({email:'',password:''});const[show,setShow]=useState(false);const[err,setErr]=useState({});const[busy,setBusy]=useState(false);const[demoBusy,setDemoBusy]=useState(false);
  const submit=async(e)=>{e&&e.preventDefault();const errs={};
    if(!/^\S+@\S+\.\S+$/.test(form.email))errs.email='Enter a valid email.';if(!form.password)errs.password='Enter your password.';
    if(Object.keys(errs).length){setErr(errs);return;}
    setBusy(true);setErr({});
    try{const sess=store.hosted?await store.hostedSignIn(form.email,form.password):await store.loginLocal(form.email,form.password);afterAuth(sess);toast('Welcome back!','success');
}
    catch(ex){setErr({password:ex.message});}
    setBusy(false);};
  const demo=async()=>{setDemoBusy(true);try{const sess=await createDemoSession();afterAuth(sess);toast('Demo workspace ready — Ayesha\'s 6 weeks of study data.','success');}catch(ex){toast('Demo failed: '+ex.message,'error');}setDemoBusy(false);};
  return <AuthFrame title="Welcome back" sub="Sign in to your workspace — it's waiting on every device.">
    <form onSubmit={submit} className="space-y-4">
      <Field label="Email" error={err.email}><input className={cls('inp',err.email&&'inp-err')} type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} placeholder="you@university.edu" autoFocus/></Field>
      <Field label="Password" error={err.password}><div className="relative">
        <input className={cls('inp !pr-10',err.password&&'inp-err')} type={show?'text':'password'} value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))} placeholder="••••••••"/>
        <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-mut hover:text-ink" onClick={()=>setShow(s=>!s)} aria-label="Toggle password visibility"><Icon name={show?'eyeOff':'eye'} size={15}/></button></div></Field>
      <div className="flex justify-end"><button type="button" className="text-xs font-semibold text-violet hover:underline" onClick={()=>nav('/forgot')}>Forgot password?</button></div>
      <Btn variant="p" size="lg" icon="login" className="w-full" loading={busy} type="submit">Sign in</Btn>
    </form>
    <div className="flex items-center gap-3 my-5"><div className="flex-1 h-px bg-line"/><span className="text-[10px] text-mut uppercase tracking-wider">or</span><div className="flex-1 h-px bg-line"/></div>
    <Btn variant="g" size="lg" icon="sparkles" className="w-full" loading={demoBusy} onClick={demo}>Explore demo — one click</Btn>
    <p className="text-[11px] text-mut text-center mt-2">Opens a labeled sample workspace in this browser only: 4 subjects, 10 deadlines, 18 attempts, 56 days of activity.</p>
    <p className="text-sm text-mut text-center mt-5">New here? <button className="font-semibold text-violet hover:underline" onClick={()=>nav('/register')}>Create an account</button></p>
  </AuthFrame>;
}
function RegisterPage(){
  const{nav,toast,afterAuth}=useApp();
  const[form,setForm]=useState({name:'',email:'',password:'',confirm:'',university:'',degree:'BS Computer Science',semester:1,learning_style:'Visual',skipKeys:false});
  const[keyRows,setKeyRows]=useState([{provider:'auto',apiKey:''}]);const[keyErrs,setKeyErrs]=useState([]);
  const[err,setErr]=useState({});const[busy,setBusy]=useState(false);const[sent,setSent]=useState(null);
  const strength=form.password.length>=12&&/\d/.test(form.password)&&/[A-Z]/.test(form.password)?3:form.password.length>=8?2:form.password.length>0?1:0;
  const submit=async(e)=>{e.preventDefault();const errs={};
    if(!form.name.trim())errs.name='Your name, please.';
    if(!/^\S+@\S+\.\S+$/.test(form.email))errs.email='Enter a valid email.';
    if(form.password.length<8)errs.password='At least 8 characters.';
    if(form.confirm!==form.password)errs.confirm='Passwords do not match.';
    if(!form.university.trim())errs.university='Where do you study?';
    const filled=keyRows.filter(r=>r.apiKey.trim());
    const rowErrs=keyRows.map(keyRowError);
    if(store.hosted&&!form.skipKeys){
      if(rowErrs.some(Boolean))errs.keys='Fix the highlighted key, or remove it.';}
    setKeyErrs(form.skipKeys?[]:rowErrs);
    if(Object.keys(errs).length){setErr(errs);return;}
    setBusy(true);setErr({});
    try{
      if(store.hosted){const keys=form.skipKeys?[]:keyRows.filter(r=>r.apiKey.trim()).map(r=>({apiKey:r.apiKey.trim(),provider:r.provider==='auto'?undefined:r.provider}));
        const res=await store.hostedSignUp({...form,keys});
        if(res.confirmEmail){setSent(res.email);setBusy(false);return;}
        afterAuth(res);toast('Account created — your chats now save to your account.','success');
        if(res.keyErrors&&res.keyErrors.length)toast((res.keysSaved?res.keysSaved+' key(s) saved, but ':'Account ready, but ')+res.keyErrors.length+' key(s) were not: '+res.keyErrors.map(k=>k.message).join(' ')+' Add them in Settings → AI keys.','warn',{label:'Open settings',fn:()=>nav('/app/settings',{scroll:'keys'})});}
      else{const sess=await store.registerLocal(form);afterAuth(sess);toast('Account created — your workspace starts fresh. Follow the checklist!','success');}}
    catch(ex){setErr({email:ex.message||'Could not create the account.'});}
    setBusy(false);};
  if(sent)return <AuthFrame title="Check your inbox" sub={'We sent a confirmation link to '+sent+'.'}>
    <div className="space-y-4 text-sm text-mut">
      <p>Open the link to confirm your email, then sign in. For your security your AI keys were not stored anywhere yet — after signing in, paste them once in Settings → AI keys (the assistant will remind you).</p>
      <Btn variant="p" size="lg" icon="login" className="w-full" onClick={()=>nav('/login')}>Go to sign in</Btn></div>
  </AuthFrame>;
  return <AuthFrame title="Create your account" sub="Fresh workspace, onboarding checklist, and the full offline library from second one." wide>
    <form onSubmit={submit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Full name" error={err.name}><input className={cls('inp',err.name&&'inp-err')} value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="Ayesha Khan" autoFocus/></Field>
        <Field label="Email" error={err.email}><input className={cls('inp',err.email&&'inp-err')} type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} placeholder="you@university.edu"/></Field>
        <Field label="Password" error={err.password}><input className={cls('inp',err.password&&'inp-err')} type="password" value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))} placeholder="8+ characters"/>
          <div className="flex gap-1 mt-1.5">{[1,2,3].map(i=><div key={i} className="h-1 flex-1 rounded-full transition-colors" style={{background:strength>=i?PALETTE[strength===3?'mint':strength===2?'amber':'coral']:'var(--surface2)'}}/>)}</div></Field>
        <Field label="Confirm password" error={err.confirm}><input className={cls('inp',err.confirm&&'inp-err')} type="password" value={form.confirm} onChange={e=>setForm(f=>({...f,confirm:e.target.value}))} placeholder="Repeat it"/></Field>
        <Field label="University" error={err.university}><input className={cls('inp',err.university&&'inp-err')} value={form.university} onChange={e=>setForm(f=>({...f,university:e.target.value}))} placeholder="NED University…"/></Field>
        <Field label="Degree"><select className="inp" value={form.degree} onChange={e=>setForm(f=>({...f,degree:e.target.value}))}>
          {['BS Computer Science','BS Software Engineering','BS Mathematics','BS Physics','BS Electrical Engineering','BBA','Other'].map(d=><option key={d}>{d}</option>)}</select></Field>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Semester"><div className="flex items-center gap-3">
          <Btn type="button" variant="s" icon="minus" onClick={()=>setForm(f=>({...f,semester:clamp(f.semester-1,1,12)}))} aria-label="Decrease"/>
          <span className="font-display font-bold text-xl w-8 text-center">{form.semester}</span>
          <Btn type="button" variant="s" icon="plus" onClick={()=>setForm(f=>({...f,semester:clamp(f.semester+1,1,12)}))} aria-label="Increase"/></div></Field>
        <Field label="Learning style"><div className="grid grid-cols-4 gap-1.5">
          {[{v:'Visual',icon:'eye'},{v:'Auditory',icon:'headphones'},{v:'Reading',icon:'bookOpen'},{v:'Kinesthetic',icon:'move'}].map(s=>
            <button type="button" key={s.v} title={s.v} onClick={()=>setForm(f=>({...f,learning_style:s.v}))} className={cls('flex flex-col items-center gap-1 py-2 rounded-xl border text-[9px] font-semibold transition-all focus-ring',form.learning_style===s.v?'border-violet bg-violet/12 text-violet':'border-line text-mut')}>
              <Icon name={s.icon} size={15}/>{s.v.slice(0,6)}</button>)}</div></Field>
      </div>
      {store.hosted&&<div className="rounded-xl border border-line bg-surface2 p-4">
        <div className="flex items-center justify-between gap-2 mb-1"><span className="text-xs font-semibold text-mut">Your AI keys</span>
          {!form.skipKeys&&<button type="button" className="text-[11px] text-mut hover:text-ink" onClick={()=>{setForm(f=>({...f,skipKeys:true}));setErr(e=>({...e,keys:undefined}));}}>I’ll add keys later</button>}</div>
        <p className="text-[11px] text-mut mb-3">Optional — use a free Gemini key, or your OpenAI / Anthropic key, and add as many as you like (you can also add them later in Settings). Each is checked with its provider, stored encrypted, and used only for your own chats.</p>
        {form.skipKeys
          ?<div className="flex items-center gap-2 text-xs text-mut py-1"><Icon name="info" size={13}/>You can add keys later in Settings — the offline engine answers until then.<button type="button" className="font-semibold text-violet hover:underline ml-auto" onClick={()=>setForm(f=>({...f,skipKeys:false}))}>Add now</button></div>
          :<div className="space-y-3">
            {keyRows.map((r,i)=><KeyInputRow key={i} value={r} error={keyErrs[i]} compact onChange={v=>{setKeyRows(rs=>rs.map((x,j)=>j===i?v:x));setKeyErrs(es=>es.map((x,j)=>j===i?null:x));setErr(e=>({...e,keys:undefined}));}}
              onRemove={keyRows.length>1?()=>{setKeyRows(rs=>rs.filter((_,j)=>j!==i));setKeyErrs(es=>es.filter((_,j)=>j!==i));}:null}/>)}
            {keyRows.length<5&&<button type="button" className="text-xs font-semibold text-violet hover:underline flex items-center gap-1" onClick={()=>setKeyRows(rs=>[...rs,{provider:'auto',apiKey:''}])}><Icon name="plus" size={12}/>Add another key</button>}
            {err.keys&&<p className="text-[11px] flex items-center gap-1" style={{color:'var(--coral-t)'}}><Icon name="warn" size={11}/>{err.keys}</p>}
          </div>}
      </div>}
      <Btn variant="g" size="lg" icon="userPlus" className="w-full" loading={busy} type="submit">Create account</Btn>
      <p className="text-sm text-mut text-center">Already registered? <button type="button" className="font-semibold text-violet hover:underline" onClick={()=>nav('/login')}>Sign in</button></p>
    </form>
  </AuthFrame>;
}
function ForgotPage(){
  const{nav,toast}=useApp();
  const[email,setEmail]=useState('');const[err,setErr]=useState('');const[busy,setBusy]=useState(false);const[code,setCode]=useState(null);const[mailed,setMailed]=useState(false);
  const submit=async(e)=>{e.preventDefault();
    if(!/^\S+@\S+\.\S+$/.test(email)){setErr('Enter a valid email.');return;}
    setBusy(true);setErr('');
    if(store.hosted){try{await store.hostedReset(email);setMailed(true);}catch(ex){setErr(ex.message);}setBusy(false);return;}
    try{const c=await store.requestReset(email);setCode(c);}catch(ex){setErr(ex.message);}
    setBusy(false);};
  if(mailed)return <AuthFrame title="Check your inbox" sub={'If an account exists for '+email+', a reset link is on its way.'}>
    <p className="text-sm text-mut mb-4">Open the link in this browser to choose a new password.</p>
    <Btn variant="s" size="lg" icon="login" className="w-full" onClick={()=>nav('/login')}>Back to sign in</Btn></AuthFrame>;
  return <AuthFrame title="Reset your password" sub="We'll get you back into your workspace.">
    {code
      ?<div className="space-y-4">
        <div className="rounded-xl border p-4" style={{borderColor:hexA(PALETTE.mint,0.4),background:hexA(PALETTE.mint,0.07)}}>
          <div className="flex items-center gap-2 text-sm font-semibold mb-1" style={{color:'var(--mint-t)'}}><Icon name="key" size={15}/>Your reset code</div>
          <p className="text-xs text-mut mb-2">Local mode has no email service, so the code is shown here honestly. With Supabase connected, a real reset email is sent instead.</p>
          <div className="flex items-center gap-2"><span className="font-mono font-bold text-2xl tracking-[0.3em]">{code}</span>
            <Btn size="sm" variant="s" icon="copy" onClick={()=>{navigator.clipboard?.writeText(code);toast('Code copied.','success');}}>Copy</Btn></div>
          <p className="text-[10px] text-mut mt-2">Expires in 15 minutes.</p></div>
        <Btn variant="p" size="lg" icon="arrowR" className="w-full" onClick={()=>nav('/reset',{email,code})}>Continue to reset</Btn>
      </div>
      :<form onSubmit={submit} className="space-y-4">
        <Field label="Account email" error={err}><input className={cls('inp',err&&'inp-err')} type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@university.edu" autoFocus/></Field>
        <Btn variant="p" size="lg" icon="mail" className="w-full" loading={busy} type="submit">Send reset {store.hosted?'email':'code'}</Btn>
        <p className="text-sm text-mut text-center"><button type="button" className="font-semibold text-violet hover:underline" onClick={()=>nav('/login')}>Back to sign in</button></p>
      </form>}
  </AuthFrame>;
}
function HostedResetPage(){
  const{nav,toast,session}=useApp();
  const[form,setForm]=useState({password:'',confirm:''});const[err,setErr]=useState({});const[busy,setBusy]=useState(false);
  if(!session||store.engine!=='cloud')return <AuthFrame title="Link expired" sub="This reset link has expired or was opened in a different browser.">
    <Btn variant="p" size="lg" icon="mail" className="w-full" onClick={()=>nav('/forgot')}>Send a new link</Btn></AuthFrame>;
  const submit=async(e)=>{e.preventDefault();const errs={};
    if(form.password.length<8)errs.password='At least 8 characters.';
    if(form.confirm!==form.password)errs.confirm='Passwords do not match.';
    if(Object.keys(errs).length){setErr(errs);return;}
    setBusy(true);
    try{await store.hostedUpdatePassword(form.password);toast('Password updated.','success');nav('/app/dashboard');}
    catch(ex){setErr({password:ex.message});}
    setBusy(false);};
  return <AuthFrame title="Choose a new password" sub={'For '+session.email}>
    <form onSubmit={submit} className="space-y-4">
      <Field label="New password" error={err.password}><input className={cls('inp',err.password&&'inp-err')} type="password" value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))} autoFocus/></Field>
      <Field label="Confirm new password" error={err.confirm}><input className={cls('inp',err.confirm&&'inp-err')} type="password" value={form.confirm} onChange={e=>setForm(f=>({...f,confirm:e.target.value}))}/></Field>
      <Btn variant="p" size="lg" icon="key" className="w-full" loading={busy} type="submit">Update password</Btn>
    </form></AuthFrame>;
}
function ResetPage(){return store.hosted?<HostedResetPage/>:<LocalResetPage/>;}
function LocalResetPage(){
  const{nav,toast,intent,clearIntent}=useApp();
  const[form,setForm]=useState({email:'',code:'',password:'',confirm:''});const[err,setErr]=useState({});const[busy,setBusy]=useState(false);
  useEffect(()=>{if(intent?.email){setForm(f=>({...f,email:intent.email,code:intent.code||''}));clearIntent();}},[intent]);
  const submit=async(e)=>{e.preventDefault();const errs={};
    if(!/^\S+@\S+\.\S+$/.test(form.email))errs.email='Valid email required.';
    if(!/^\d{6}$/.test(form.code.trim()))errs.code='6-digit code from the previous step.';
    if(form.password.length<8)errs.password='At least 8 characters.';
    if(form.confirm!==form.password)errs.confirm='Passwords do not match.';
    if(Object.keys(errs).length){setErr(errs);return;}
    setBusy(true);
    try{await store.resetPassword(form.email,form.code,form.password);toast('Password updated — sign in with the new one.','success');nav('/login');}
    catch(ex){setErr({code:ex.message});}
    setBusy(false);};
  return <AuthFrame title="Choose a new password" sub="Enter the code you received and your new password.">
    <form onSubmit={submit} className="space-y-4">
      <Field label="Email" error={err.email}><input className={cls('inp',err.email&&'inp-err')} type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}/></Field>
      <Field label="Reset code" error={err.code}><input className={cls('inp font-mono tracking-widest',err.code&&'inp-err')} value={form.code} onChange={e=>setForm(f=>({...f,code:e.target.value}))} placeholder="000000" maxLength={6}/></Field>
      <Field label="New password" error={err.password}><input className={cls('inp',err.password&&'inp-err')} type="password" value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))}/></Field>
      <Field label="Confirm new password" error={err.confirm}><input className={cls('inp',err.confirm&&'inp-err')} type="password" value={form.confirm} onChange={e=>setForm(f=>({...f,confirm:e.target.value}))}/></Field>
      <Btn variant="p" size="lg" icon="key" className="w-full" loading={busy} type="submit">Update password</Btn>
    </form>
  </AuthFrame>;
}

export { AuthFrame, ForgotPage, HostedResetPage, LocalResetPage, LoginPage, RegisterPage, ResetPage };
