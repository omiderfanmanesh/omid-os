
/* Desktop shell for the existing CV-backed visual renderer. No backend changes. */
(() => {
  'use strict';
  const root = document.getElementById('visual-content');
  if (!root) return;
  const portfolio = window.OMID_OS?.portfolio || {};
  const appArt = window.OMID_WHITESUR || {};
  const techArt = window.OMID_DEVICON || {};
  const svgData = svg => 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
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
  const state = new Map([['welcome',{open:true,x:44,y:28,max:false,z:2}]]);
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
    if (appArt[id]) {
      n.classList.add('app-art');
      const img = el('img'); img.src = svgData(appArt[id]); img.alt = ''; img.draggable = false;
      n.append(img);
    } else n.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[id]+'</svg>';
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

  // Local vector marks and monograms keep the visual stack self-contained.
  const techMarks=[
    [/python/i,'Py','#e2effd','#306998','<path fill="#3776ab" d="M12 2c-5 0-5 2-5 5h6v2H5c-3 0-4 2-4 5s2 5 5 5h2v-5c0-2 2-4 4-4h5V6c0-3-2-4-5-4Z"/><circle fill="#fff" cx="10" cy="5" r="1"/><path fill="#ffd343" d="M12 22c5 0 5-2 5-5h-6v-2h8c3 0 4-2 4-5s-2-5-5-5h-2v5c0 2-2 4-4 4H7v4c0 3 2 4 5 4Z"/><circle fill="#fff" cx="14" cy="19" r="1"/>'],
    [/docker/i,'DK','#e3f3ff','#1688ca','<g fill="#1688ca"><path d="M2 12h15c2 0 2-2 3-4l1 2 2 1-3 3c-2 6-7 7-11 7-4 0-7-3-7-9Z"/><path d="M4 8h3v3H4zm4 0h3v3H8zm4 0h3v3h-3zm-4-4h3v3H8zm4 0h3v3h-3zm4 4h3v3h-3z"/></g>'],
    [/^git$/i,'Git','#fff0e9','#e34c26','<rect x="4" y="4" width="16" height="16" rx="2" transform="rotate(45 12 12)" fill="#e34c26"/><path d="m8 6 8 8m-4-4v8" stroke="#fff" stroke-width="1.8" fill="none"/><g fill="#fff"><circle cx="8" cy="6" r="1.8"/><circle cx="16" cy="14" r="1.8"/><circle cx="12" cy="18" r="1.8"/></g>'],
    [/azure/i,'Az','#e1efff','#0875ce','<path fill="#147bd1" d="M9 2h7L7 22H1z"/><path fill="#2499e8" d="M17 3 23 22H7l4-5h6l-4-8z"/>'],
    [/pytorch/i,'PT','#fff0e9','#ed4d2c','<path d="M15 4 6 13a6.5 6.5 0 1 0 9-9" fill="none" stroke="#ed4d2c" stroke-width="3" stroke-linecap="round"/><circle cx="18" cy="3" r="1.6" fill="#ed4d2c"/>'],
    [/tensorflow/i,'TF','#fff2dd','#e88b11','<path fill="#e88b11" d="m12 2 10 5v5l-8-4v14l-4-2V8l-8 4V7z"/><path fill="#ffb143" d="m14 13 5 2v4l-5-2z"/>'],
    [/mongodb/i,'DB','#e1f6e8','#198b4c','<path fill="#198b4c" d="M12 1C9 7 5 9 5 14c0 4 3 6 7 8 4-2 7-4 7-8 0-5-4-7-7-13Z"/><path d="M12 8v15" stroke="#fff" stroke-width="1" opacity=".8"/>'],
    [/spark/i,'SP','#fff0e2','#e87816','<path fill="#e87816" d="m12 1 3 8 8-2-6 7 2 8-7-5-7 5 2-8-6-7 8 2z"/>'],
    [/sql|retrieval/i,'DB','#e6effc','#3965a6','<g fill="none" stroke="#3965a6" stroke-width="1.8"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/></g>'],
    [/c\+\+/i,'C++','#e6edff','#315a9f'],
    [/bash/i,'>_','#e1f2eb','#28775a'],
    [/langchain/i,'LC','#e1f4ec','#24795f'],
    [/claude/i,'✳','#fff1e5','#a9502b'],
    [/cohere/i,'Co','#f0e9fc','#6f56a9'],
    [/scikit/i,'SK','#fff1de','#ad6b19'],
    [/rag|agent|llm|gpt|rerank|query/i,'✦','#eee8ff','#6d50b4'],
    [/vision/i,'CV','#e1efff','#306ba4'],
    [/model|experiment|monitor|ci\/cd/i,'↻','#e1f3eb','#2b7766']
  ];
  const logoMap = [[/^python/i,'python'],[/docker/i,'docker'],[/azure/i,'azure'],[/pytorch/i,'pytorch'],[/tensorflow/i,'tensorflow'],[/mongodb/i,'mongodb'],[/apache spark|^spark/i,'apachespark'],[/^git$/i,'git'],[/c\+\+/i,'cplusplus'],[/^bash/i,'bash'],[/mysql/i,'mysql'],[/ms sql server|microsoft sql/i,'microsoftsqlserver'],[/scikit.learn/i,'scikitlearn'],[/ci\/cd/i,'azuredevops']];
  function skillMark(label) {
    const logo = logoMap.find(([pattern])=>pattern.test(label))?.[1];
    if (logo && techArt[logo]) {
      const mark=el('span','tech-symbol tech-logo'); mark.setAttribute('aria-hidden','true');
      const img=el('img'); img.src=svgData(techArt[logo]); img.alt=''; img.draggable=false; mark.append(img); return mark;
    }
    const found=techMarks.find(m=>m[0].test(label));
    const mark=el('span','tech-symbol',found?.[1]||label.split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase());
    mark.setAttribute('aria-hidden','true');
    if(found){
      mark.style.backgroundColor=found[2];mark.style.color=found[3];
      if(found[4])mark.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+found[4]+'</svg>';
    }
    return mark;
  }
  function decorateSkills(nodes) {
    const groups=nodes.filter(n=>n.classList.contains('skill-group'));
    if(!groups.length)return nodes;
    const grid=el('div','desktop-skill-grid');
    for(const g of groups){
      const h=g.querySelector('h3');
      if(h){
        const label=h.textContent;
        const id=/cloud|data/i.test(label)?'projects':/program/i.test(label)?'terminal':/mlops/i.test(label)?'experience':/ml/i.test(label)?'activities':'skills';
        h.prepend(icon(id));
      }
      g.querySelectorAll('.chip').forEach(chip=>chip.prepend(skillMark(chip.textContent)));
      grid.append(g);
    }
    return [...nodes.filter(n=>!groups.includes(n)),grid];
  }
  let closeSpotlight=null;
  function showSpotlight() {
    if(!shell || !document.body.classList.contains('visual-mode-on') || closeSpotlight)return;
    const previous=document.activeElement;
    const overlay=el('div','desktop-spotlight');
    const panel=el('div','desktop-search-panel');
    panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Search portfolio');
    const input=el('input');input.type='search';input.placeholder='Search Omid OS…';input.setAttribute('aria-label','Search portfolio');
    const results=el('div','desktop-search-results');results.setAttribute('aria-live','polite');
    panel.append(input,results);overlay.append(panel);shell.append(overlay);
    const background=[...shell.children].filter(n=>n!==overlay);
    const header = document.getElementById('terminal-header');
    if (header) header.inert = true;
    background.forEach(n=>n.inert=true);
    const entries=[];
    for(const [id,w] of windows){
      entries.push({id,title:names[id],detail:'Application',node:null});
      if(!['experience','projects','skills','education','certifications','activities'].includes(id))continue;
      for(const node of w.querySelectorAll('.card,.skill-group')){
        const h=node.querySelector('h3');
        if(h)entries.push({id,title:h.textContent.trim(),detail:names[id],node,search:node.textContent});
      }
    }
    entries.push({id:'terminal',title:'Terminal',detail:'Ask Omid AI'},{id:'cv',title:'CV.pdf',detail:'Open résumé'});
    function close(){
      overlay.remove();background.forEach(n=>n.inert=false);if(header)header.inert=false;closeSpotlight=null;
      if(previous instanceof HTMLElement&&previous.isConnected)previous.focus();
    }
    closeSpotlight=close;
    function select(entry){
      close();
      if(entry.id==='cv'){window.open(portfolio.links?.cv||'/assets/cv/Omid_Erfanmanesh_CV.pdf','_blank','noopener');return;}
      open(entry.id);
      if(entry.node)entry.node.scrollIntoView({block:'start',behavior:'auto'});
    }
    let current=[];
    function filter(){
      const q=input.value.trim().toLowerCase();
      current=entries.filter(e=>!q||[e.title,e.detail,e.search||''].join(' ').toLowerCase().includes(q)).slice(0,9);
      results.replaceChildren();
      if(!current.length){results.append(el('p','','No matches found.'));return;}
      for(const entry of current){
        const result=button(undefined,'',()=>select(entry));
        const text=el('span','',entry.title);text.append(el('small','',entry.detail));
        result.append(icon(entry.id),text);results.append(result);
      }
    }
    input.addEventListener('input',filter);
    panel.addEventListener('keydown',e=>{
      if(e.key==='Escape'){e.preventDefault();close();return;}
      if(e.key==='Enter'&&e.target===input&&current.length){e.preventDefault();select(current[0]);return;}
      if(e.key==='ArrowDown'&&e.target===input){e.preventDefault();results.querySelector('button')?.focus();return;}
      if(e.key==='Tab'){
        const focusable=[input,...results.querySelectorAll('button')];
        if(e.shiftKey&&document.activeElement===input){e.preventDefault();focusable.at(-1)?.focus();}
        else if(!e.shiftKey&&document.activeElement===focusable.at(-1)){e.preventDefault();input.focus();}
      }
    });
    overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
    filter();input.focus();
  }

  function render() {
    // The existing controller owns facts, relevance ranking, escaping and reset.
    // Move its original nodes into windows instead of duplicating the CV.
    if(!root.querySelector(':scope > h1')) return;
    if(closeSpotlight)closeSpotlight();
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
    const oldTools=document.getElementById('desktop-menu-tools'); oldTools?.remove();
    const right=el('div','desktop-menu-right'); right.id='desktop-menu-tools';
    const search=button('⌕  Search   ⌘K','desktop-search-trigger',showSpotlight);
    search.setAttribute('aria-label','Search portfolio (Command or Control K)');
    clock=el('span','desktop-clock');
    right.append(search,clock);
    const header=document.getElementById('terminal-header');
    if(header)header.insertBefore(right,header.querySelector('.controls'));
    stage=el('div','desktop-stage');
    const shortcuts=el('nav','desktop-shortcuts');
    shortcuts.setAttribute('aria-label','Desktop applications');
    for(const key of [...sections.keys(),'terminal','cv'])shortcuts.append(launcher(key,'desktop-shortcut'));
    // All applications are now accessible from the Dock.
    const widgets=el('aside','desktop-widgets'); widgets.setAttribute('aria-label','Portfolio highlights');
    const toolkit=button(undefined,'desktop-widget',()=>open('skills'));
    toolkit.append(el('span','widget-kicker','ENGINEERING TOOLKIT'),el('strong','widget-title','Technical stack'));
    const logos=el('div','widget-logos');
    const verifiedSkills=Object.values(portfolio.skills||{}).flatMap(g=>g.items||[]);
    for(const [label,match] of [['Python',/^Python/i],['Docker',/^Docker/i],['Azure',/Microsoft Azure/i],['PyTorch',/^PyTorch/i],['Apache Spark',/Apache Spark/i],['Git',/^Git$/i]]){
      if(!verifiedSkills.some(s=>match.test(s)))continue;
      const cell=el('span','widget-tech');cell.append(skillMark(label),el('span','',label));logos.append(cell);
    }
    toolkit.append(logos);widgets.append(toolkit);
    if((portfolio.experience||[]).length){
      const career=button(undefined,'desktop-widget',()=>open('experience'));
      career.append(el('span','widget-kicker','CAREER'),el('strong','widget-title','Experience'));
      for(const role of portfolio.experience.slice(0,2)){
        const line=el('span','widget-career'); line.append(el('strong','',role.company),el('small','',role.role));career.append(line);
      }
      widgets.append(career);
    }
    const project=portfolio.projects?.[0];
    if(project){
      const featured=button(undefined,'desktop-widget widget-featured',()=>open('projects'));
      featured.append(el('span','widget-kicker','FEATURED PROJECT'),el('strong','widget-title',project.name),el('span','widget-description',project.summary));
      const tags=el('span','widget-tags');
      for(const technology of (project.technologies||[]).slice(0,3))tags.append(el('span','',technology));
      featured.append(tags,el('span','widget-link','Explore project ↗'));widgets.append(featured);
    }
    const contact=button(undefined,'desktop-widget',()=>open('contact'));
    contact.append(el('span','widget-kicker','LET’S CONNECT'),el('strong','widget-title','Open to opportunities'),el('span','widget-description','AI engineering · Data science'),el('span','widget-link','Get in touch ↗'));
    widgets.append(contact);
    const github=el('a','desktop-widget widget-github');
    github.href=portfolio.profile?.github?.url||'https://github.com/omiderfanmanesh';
    github.target='_blank';github.rel='noopener noreferrer';
    github.append(el('span','widget-kicker','OPEN SOURCE'),el('strong','widget-title','GitHub'),el('span','widget-description','Explore repositories and recent contributions'),el('span','widget-link','View GitHub ↗'));
    widgets.append(github);
    const articles=el('section','desktop-widget widget-articles');
    articles.append(el('span','widget-kicker','WRITING'),el('strong','widget-title','Latest articles'),el('span','widget-description','Technical notes and articles coming soon.'));
    widgets.append(articles);
    stage.append(widgets);
    windows=new Map();
    const actions=el('div','desktop-intro-actions');
    actions.append(button('Explore my work','desktop-primary',()=>open('projects')),button('Career history','desktop-secondary',()=>open('experience')),button('Ask Omid AI  ↗','desktop-secondary',()=>open('terminal')));
    const evidence=el('div','desktop-evidence');
    for(const [key,title,desc] of [['experience','Professional experience','Industrial AI & data'],['projects','Selected work','Real engineering projects'],['skills','Technical expertise','AI, cloud & ML']]){
      if(!sections.has(key))continue;
      const b=button(title,'',()=>open(key));b.append(el('span','',desc));evidence.append(b);
    }
    const portrait=el('img','desktop-profile-photo');
    portrait.src='/assets/art/profile.webp';portrait.alt='Omid Erfanmanesh';portrait.hidden=true;
    portrait.addEventListener('load',()=>{portrait.hidden=false});
    portrait.addEventListener('error',()=>{portrait.remove()});
    const welcome=sections.get('welcome');
    const heading=welcome.find(n=>n.tagName==='H1');
    if(heading)welcome.splice(welcome.indexOf(heading),0,portrait);
    welcome.push(actions,evidence);
    const links=sections.get('welcome').find(node=>node.classList.contains('links'));
    if(links && sections.has('contact')) sections.get('contact').push(links.cloneNode(true));
    for(const [key,nodes] of sections)windowFor(key,key==='skills'?decorateSkills(nodes):nodes);
    dock=el('nav','desktop-dock');
    dock.setAttribute('aria-label','Application dock');
    for(const key of ['welcome','experience','projects','skills','education','activities','certifications','terminal','cv','contact'])if(sections.has(key)||key==='terminal'||key==='cv')dock.append(launcher(key,''));
    shell.append(stage,dock);
    root.replaceChildren(shell);
    if(!windows.has(front))front=[...windows.keys()].filter(k=>getState(k).open).sort((a,b)=>getState(b).z-getState(a).z)[0]||null;
    updateClock();sync();
  }
  function updateClock() {
    if(clock)clock.textContent=new Intl.DateTimeFormat(undefined,{weekday:'short',hour:'2-digit',minute:'2-digit'}).format(new Date());
  }
  document.addEventListener('omid:visual-rendered',render);
  document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&document.body.classList.contains('visual-mode-on')){e.preventDefault();if(closeSpotlight)closeSpotlight();else showSpotlight();}});
  window.addEventListener('resize',()=>{if(shell)sync()});
  document.getElementById('mode-visual')?.addEventListener('click',()=>requestAnimationFrame(()=>{if(shell)sync()}));
  setInterval(updateClock,30000);
  render();
})();
