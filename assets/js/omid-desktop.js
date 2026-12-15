
/* Desktop shell for the existing CV-backed visual renderer. No backend changes. */
(() => {
  'use strict';
  const root = document.getElementById('visual-content');
  if (!root) return;
  const portfolio = window.OMID_OS?.portfolio || {};
  const icons = {
    welcome:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
    experience:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 13h18m-11 0v2h4v-2"/>',
    projects:'<path d="M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9H3z"/><path d="m9 12-2 2 2 2m6-4 2 2-2 2"/>',
    skills:'<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3"/>',
    education:'<path d="m2 9 10-5 10 5-10 5zM6 11v6q6 5 12 0v-6m4-2v8"/>',
    activities:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',
    certifications:'<circle cx="12" cy="9" r="6"/><path d="m8 14-2 7 6-3 6 3-2-7"/>',
    contact:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/>',
    terminal:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 4 3-4 3m6 0h4"/>',
    cv:'<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 13h6m-6 4h6"/>'
  };
  const names = {welcome:'Welcome',experience:'Experience',projects:'Projects',skills:'Skills',education:'Education',activities:'Activities',certifications:'Certifications',contact:'Contact',terminal:'Terminal',cv:'CV.pdf'};
  const tones = {welcome:'slate',experience:'gold',projects:'blue',skills:'violet',education:'green',activities:'violet',certifications:'gold',contact:'blue',terminal:'terminal',cv:'pdf'};
  const state = new Map([['welcome',{open:true,x:24,y:12,max:false,z:2}]]);
  let z = 2, front = 'welcome', stage, dock, shell, windows = new Map(), clock;
  const mobile = () => window.matchMedia('(max-width:680px)').matches;
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };
  function icon(id) {
    const n = el('span','desktop-icon');
    n.dataset.tone = tones[id] || 'slate';
    n.setAttribute('aria-hidden','true');
    n.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[id]+'</svg>';
    return n;
  }
  function button(label, cls, fn) {
    const n = el('button',cls,label);
    n.type='button'; n.addEventListener('click',fn);
    return n;
  }
  function launcher(id, cls) {
    let n;
    if (id === 'cv') {
      n=el('a',cls);
      n.href=portfolio.links?.cv || '/assets/cv/Omid_Erfanmanesh_CV.pdf';
      n.target='_blank'; n.rel='noopener';
    } else {
      n=button(undefined,cls,()=>open(id));
      n.dataset.launch=id;
      if(id!=='terminal') n.setAttribute('aria-pressed','false');
    }
    n.append(icon(id),el('span','',names[id]));
    n.setAttribute('aria-label',id==='cv'?'Open CV PDF in new tab':'Open '+names[id]);
    return n;
  }
  function getState(id) {
    if(!state.has(id)) {
      const offset=(state.size%5)*23;
      state.set(id,{open:false,x:24+offset,y:12+offset,max:false,z:0});
    }
    return state.get(id);
  }
  function clampPosition(id) {
    const w=windows.get(id), s=getState(id);
    if(!w||!stage||!stage.clientWidth||w.hidden||s.max||mobile()) return;
    s.x=Math.max(0,Math.min(s.x,stage.clientWidth-w.offsetWidth));
    s.y=Math.max(0,Math.min(s.y,stage.clientHeight-w.offsetHeight));
    w.style.left=s.x+'px'; w.style.top=s.y+'px';
  }
  function sync() {
    for(const [id,w] of windows) {
      const s=getState(id);
      w.hidden=!s.open||(mobile()&&id!==front);
      w.classList.toggle('is-max',s.max);
      w.classList.toggle('is-front',id===front);
      w.style.zIndex=String(s.z);
      w.style.left=s.x+'px'; w.style.top=s.y+'px';
      const max=w.querySelector('[data-action="max"]');
      max.setAttribute('aria-label',s.max?'Restore window':'Maximize window');
      max.textContent=s.max?'❐':'□';
      clampPosition(id);
    }
    shell.querySelectorAll('[data-launch]').forEach(n=>{
      if(n.dataset.launch!=='terminal') n.setAttribute('aria-pressed',String(!!getState(n.dataset.launch).open));
    });
  }
  function activate(id) {
    const s=getState(id);
    if(front!==id) s.z=++z;
    front=id; sync();
  }
  function open(id) {
    if(id==='terminal') {document.getElementById('mode-terminal')?.click();return;}
    if(!windows.has(id)) return;
    getState(id).open=true; activate(id);
    windows.get(id).querySelector('.desktop-body')?.focus({preventScroll:true});
  }
  function hide(id) {
    getState(id).open=false;
    if(front===id) front=[...windows.keys()].filter(k=>getState(k).open).sort((a,b)=>getState(b).z-getState(a).z)[0]||null;
    sync();
    dock.querySelector('[data-launch="'+id+'"]')?.focus();
  }
  function maximize(id) {
    const s=getState(id);s.max=!s.max;activate(id);
  }
  function windowFor(id,nodes) {
    const w=el('section','desktop-window');
    const headingId='desktop-title-'+id;
    w.setAttribute('aria-labelledby',headingId);
    const bar=el('header','desktop-titlebar');
    const title=el('strong','',names[id]+'.app'); title.id=headingId;
    const controls=el('div','desktop-controls');
    for(const [action,label,symbol,fn] of [
      ['min','Minimize window','−',()=>hide(id)],
      ['max','Maximize window','□',()=>maximize(id)],
      ['close','Close window','×',()=>hide(id)]
    ]) {
      const c=button(symbol,'',fn);c.dataset.action=action;c.setAttribute('aria-label',label);c.title=label;controls.append(c);
    }
    bar.append(title,controls);
    const content=el('div','desktop-body'+(id==='welcome'?' desktop-welcome':''));
    content.tabIndex=0;
    content.append(...nodes);
    w.append(bar,content);
    w.addEventListener('pointerdown',()=>{if(front!==id)activate(id)});
    w.addEventListener('focusin',()=>{if(front!==id)activate(id)});
    bar.addEventListener('dblclick',e=>{if(!e.target.closest('button'))maximize(id)});
    bar.addEventListener('pointerdown',e=>{
      const s=getState(id);
      if(e.button!==0||s.max||mobile()||e.target.closest('button'))return;
      activate(id); e.preventDefault(); bar.setPointerCapture(e.pointerId);
      const ox=e.clientX-s.x,oy=e.clientY-s.y;
      const move=ev=>{s.x=ev.clientX-ox;s.y=ev.clientY-oy;clampPosition(id)};
      const finish=()=>{bar.removeEventListener('pointermove',move);bar.removeEventListener('pointerup',finish);bar.removeEventListener('pointercancel',finish);bar.removeEventListener('lostpointercapture',finish)};
      bar.addEventListener('pointermove',move);
      bar.addEventListener('pointerup',finish);
      bar.addEventListener('pointercancel',finish);
      bar.addEventListener('lostpointercapture',finish);
    });
    windows.set(id,w);stage.append(w);
  }
  function render() {
    // The existing controller owns facts, relevance ranking, escaping and reset.
    // Move its original nodes into windows instead of duplicating the CV.
    if(!root.querySelector(':scope > h1')) return;
    const sections=new Map([['welcome',[]]]);
    let id='welcome';
    for(const child of [...root.children]){
      if(child.tagName==='H2') {
        id=child.textContent.trim().toLowerCase();
        if(!names[id]) id='welcome';
        if(!sections.has(id))sections.set(id,[]);
      }
      sections.get(id).push(child);
    }
    shell=el('div','desktop-shell');
    const menu=el('div','desktop-menubar');
    const menuName=el('strong','','Personal workspace  /  Omid Erfanmanesh');
    clock=el('span','desktop-clock');
    menu.append(menuName,clock);
    stage=el('div','desktop-stage');
    const shortcuts=el('nav','desktop-shortcuts');
    shortcuts.setAttribute('aria-label','Desktop applications');
    for(const key of [...sections.keys(),'terminal','cv'])shortcuts.append(launcher(key,'desktop-shortcut'));
    stage.append(shortcuts);
    windows=new Map();
    const actions=el('div','desktop-intro-actions');
    actions.append(button('Explore my work','desktop-primary',()=>open('projects')),button('Career history','desktop-secondary',()=>open('experience')),button('Ask Omid AI  ↗','desktop-secondary',()=>open('terminal')));
    const evidence=el('div','desktop-evidence');
    for(const [key,title,desc] of [['experience','Professional experience','Industrial AI & data'],['projects','Selected work','Real engineering projects'],['skills','Technical expertise','AI, cloud & ML']]){
      if(!sections.has(key))continue;
      const b=button(title,'',()=>open(key));b.append(el('span','',desc));evidence.append(b);
    }
    sections.get('welcome').push(actions,evidence);
    const links=sections.get('welcome').find(node=>node.classList.contains('links'));
    if(links && sections.has('contact')) sections.get('contact').push(links.cloneNode(true));
    for(const [key,nodes] of sections)windowFor(key,nodes);
    dock=el('nav','desktop-dock');
    dock.setAttribute('aria-label','Application dock');
    for(const key of ['welcome','experience','projects','skills','education','terminal','cv','contact'])if(sections.has(key)||key==='terminal'||key==='cv')dock.append(launcher(key,''));
    shell.append(menu,stage,dock,el('div','desktop-watermark','OMID/OS  •  WORKSPACE'));
    root.replaceChildren(shell);
    if(!windows.has(front))front=[...windows.keys()].filter(k=>getState(k).open).sort((a,b)=>getState(b).z-getState(a).z)[0]||null;
    updateClock();sync();
  }
  function updateClock() {
    if(clock)clock.textContent=new Intl.DateTimeFormat(undefined,{weekday:'short',hour:'2-digit',minute:'2-digit'}).format(new Date());
  }
  document.addEventListener('omid:visual-rendered',render);
  window.addEventListener('resize',()=>{if(shell)sync()});
  document.getElementById('mode-visual')?.addEventListener('click',()=>requestAnimationFrame(()=>{if(shell)sync()}));
  setInterval(updateClock,30000);
  render();
})();
