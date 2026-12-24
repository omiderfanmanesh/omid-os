
/* Desktop shell for the existing CV-backed visual renderer. No backend changes. */
(() => {
  'use strict';
  const root = document.getElementById('visual-content');
  if (!root) return;
  const portfolio = window.OMID_OS?.portfolio || {};
  // Original app artwork for the blog and consultation, sized to match the dock.
  const appArt = {
    ...(window.OMID_WHITESUR || {}),
    blog: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cover" x2="0" y2="1"><stop stop-color="#6ac4f4"/><stop offset="1" stop-color="#1463ba"/></linearGradient><linearGradient id="sheet" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#dfeaf6"/></linearGradient></defs><rect x="7" y="6" width="50" height="52" rx="12" fill="url(#cover)" stroke="#d3f0ff"/><rect x="14" y="11" width="35" height="42" rx="4" fill="url(#sheet)"/><path d="M19 11v42" stroke="#b1c9dd"/><rect x="23" y="17" width="20" height="10" rx="2" fill="#a2cde7"/><path d="M24 33h19M24 38h19M24 43h14" stroke="#6b8da9" stroke-width="2" stroke-linecap="round"/><path d="m43 43 9-9 3 3-9 9-5 2z" fill="#ffcc72" stroke="#a75e21" stroke-width="1.2"/><path d="m52 34 2-2 3 3-2 2z" fill="#ff8e69"/></svg>`,
    consultation: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="base" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#d9e8f4"/></linearGradient><linearGradient id="top" x2="0" y2="1"><stop stop-color="#ff987e"/><stop offset="1" stop-color="#e94e53"/></linearGradient></defs><rect x="7" y="8" width="50" height="48" rx="11" fill="url(#base)" stroke="#c4d6e5"/><path d="M7 19a11 11 0 0 1 11-11h28a11 11 0 0 1 11 11v5H7z" fill="url(#top)"/><path d="M19 6v8M45 6v8" stroke="#667e91" stroke-width="4" stroke-linecap="round"/><path d="M18 31h5m5 0h5m5 0h5M18 38h5m5 0h5m5 0h5M18 45h5m5 0h5" stroke="#a6b8c6" stroke-width="3" stroke-linecap="round"/><circle cx="45" cy="44" r="10" fill="#2589e4" stroke="#f8fcff" stroke-width="2"/><path d="M45 38v6l4 2" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`
  };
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
    consultation:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-12 4h3m-3 3h6"/>',
    blog:'<path d="M5 3h14v18H5zM8 7h8M8 11h8M8 15h6"/>',
    cv:'<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 13h6m-6 4h6"/>'
  };
  const names = {consultation:'Consultation',blog:'Blog',welcome:'Welcome',experience:'Experience',projects:'Projects',skills:'Skills',education:'Education',activities:'Activities',certifications:'Certifications',contact:'Contact',terminal:'Terminal',cv:'CV.pdf'};
  const tones = {consultation:'blue',blog:'blue',welcome:'slate',experience:'gold',projects:'blue',skills:'violet',education:'green',activities:'violet',certifications:'gold',contact:'blue',terminal:'terminal',cv:'pdf'};
  const state = new Map([['welcome',{open:true,x:44,y:28,max:false,z:2}]]);
  let z = 2, front = 'welcome', stage, dock, shell, windows = new Map(), clock, flowObserver;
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
  // Illustrate the simplified RAG workflow with a compact, local motion graphic.
  function createRagFlow() {
    const figure=el('figure','desktop-flow');
    figure.append(el('figcaption','desktop-flow-caption','How RAG works'));
    const track=el('div','desktop-flow-track');
    const steps=[['question','?','Question'],['retrieve','⌕','Retrieval'],['answer','✓','Answer']];
    for(const [index,[kind,symbol,label]] of steps.entries()){
      if(index){
        const connector=el('span','desktop-flow-line');
        connector.setAttribute('aria-hidden','true');
        track.append(connector);
      }
      const step=el('div','desktop-flow-step flow-'+kind);
      const mark=el('span','desktop-flow-mark',symbol);
      mark.setAttribute('aria-hidden','true');
      step.append(mark,el('span','desktop-flow-label',label));
      track.append(step);
    }
    figure.append(track);
    return figure;
  }
  function observeRagFlow(flow) {
    // Animate when the illustration is actually visible (including on mobile).
    flowObserver?.disconnect();
    flowObserver=null;
    if(!('IntersectionObserver' in window)){
      flow.classList.add('is-in-view');
      return;
    }
    const observer=new IntersectionObserver(entries=>{
      if(flowObserver!==observer || !entries.some(entry=>entry.isIntersecting && entry.intersectionRatio>=.65))return;
      flow.classList.add('is-in-view');
      observer.disconnect();
      flowObserver=null;
    },{threshold:.65});
    flowObserver=observer;
    observer.observe(flow);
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
    if(s.width) {s.width=Math.min(s.width,stage.clientWidth);w.style.width=s.width+'px';}
    if(s.height) {s.height=Math.min(s.height,stage.clientHeight);w.style.height=s.height+'px';}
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
    if(id==='blog') loadBlog();
    if(id==='consultation') {const frame=windows.get(id)?.querySelector('iframe');if(frame && !frame.src)frame.src=frame.dataset.src;}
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
    // A window can be dragged immediately, even while its entrance is running.
    w.addEventListener('pointerdown',()=>{
      for(const animation of w.getAnimations?.() || []){
        if(animation.animationName==='desktop-window-arrive')animation.cancel();
      }
    },{capture:true});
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
    for(const edge of ['n','s','e','w','ne','nw','se','sw']){
      const handle=el('div','desktop-resize-handle resize-'+edge);
      handle.setAttribute('aria-hidden','true');
      handle.addEventListener('pointerdown',e=>{
        const s=getState(id);
        if(e.button!==0||s.max||mobile())return;
        e.preventDefault();e.stopPropagation();activate(id);
        const x=s.x,y=s.y,width=w.offsetWidth,height=w.offsetHeight,startX=e.clientX,startY=e.clientY;
        const minW=Math.min(300,stage.clientWidth),minH=Math.min(220,stage.clientHeight);
        handle.setPointerCapture(e.pointerId);
        w.classList.add('is-resizing');
        const move=ev=>{
          const dx=ev.clientX-startX,dy=ev.clientY-startY;
          let l=x,t=y,r=x+width,b=y+height;
          if(edge.includes('w'))l=Math.max(0,Math.min(r-minW,x+dx));
          if(edge.includes('e'))r=Math.min(stage.clientWidth,Math.max(l+minW,r+dx));
          if(edge.includes('n'))t=Math.max(0,Math.min(b-minH,y+dy));
          if(edge.includes('s'))b=Math.min(stage.clientHeight,Math.max(t+minH,b+dy));
          Object.assign(s,{x:l,y:t,width:r-l,height:b-t});
          clampPosition(id);
        };
        const finish=()=>{w.classList.remove('is-resizing');handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',finish);handle.removeEventListener('pointercancel',finish);handle.removeEventListener('lostpointercapture',finish)};
        handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',finish);handle.addEventListener('pointercancel',finish);handle.addEventListener('lostpointercapture',finish);
      });
      w.append(handle);
    }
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

  // Translate presentation only; keep application IDs and source CV data unchanged.
  const fa = {
  "Welcome": "خوش آمدید",
  "Experience": "سوابق کاری",
  "Projects": "پروژه‌ها",
  "Skills": "مهارت‌ها",
  "Education": "تحصیلات",
  "Activities": "فعالیت‌ها",
  "Certifications": "گواهینامه‌ها",
  "Contact": "تماس",
  "Terminal": "ترمینال",
  "Desktop": "دسکتاپ",
  "CV.pdf": "رزومه",
  "Omid Erfanmanesh": "امید عرفان‌منش",
  "AI Engineer • Data Scientist": "مهندس هوش مصنوعی • دانشمند داده",
  "AI Engineer": "مهندس هوش مصنوعی",
  "Data Scientist (Master’s Thesis)": "دانشمند داده (پایان‌نامه کارشناسی ارشد)",
  "AI Team Member": "عضو تیم هوش مصنوعی",
  "Download CV": "دانلود رزومه",
  "Email": "ایمیل",
  "Present": "اکنون",
  "Live": "فعال",
  "ENGINEERING TOOLKIT": "ابزارهای مهندسی",
  "Technical stack": "فناوری‌ها",
  "CAREER": "مسیر حرفه‌ای",
  "FEATURED PROJECT": "پروژه منتخب",
  "Explore project ↗": "مشاهده پروژه ↗",
  "LET’S CONNECT": "ارتباط با من",
  "Open to opportunities": "آماده همکاری",
  "How RAG works": "نحوه کار RAG",
  "Question": "سؤال",
  "Retrieval": "بازیابی",
  "Answer": "پاسخ",
  "AI engineering · Data science": "مهندسی هوش مصنوعی · علم داده",
  "Get in touch ↗": "تماس با من ↗",
  "OPEN SOURCE": "متن‌باز",
  "Explore repositories and recent contributions": "مشاهده مخازن و مشارکت‌های اخیر",
  "View GitHub ↗": "مشاهده گیت‌هاب ↗",
  "WRITING": "نوشته‌ها",
  "Consultation": "مشاوره",
  "Book a consultation": "رزرو جلسه مشاوره",
  "Choose a time for your AI or automation project.": "زمانی برای گفت‌وگو درباره پروژه هوش مصنوعی یا اتوماسیون خود انتخاب کنید.",
  "Open booking page in a new tab": "باز کردن صفحه رزرو در تب جدید",
  "Latest articles": "آخرین مقالات",
  "Read my latest technical articles":"مطالعه آخرین نوشته‌های فنی من",
  "Technical notes and articles coming soon.": "یادداشت‌ها و مقالات فنی به‌زودی منتشر می‌شوند.",
  "Explore my work": "مشاهده پروژه‌ها",
  "Career history": "سوابق کاری",
  "Ask Omid AI  ↗": "از هوش مصنوعی امید بپرس ↗",
  "Professional experience": "تجربه حرفه‌ای",
  "Industrial AI & data": "هوش مصنوعی صنعتی و داده",
  "Selected work": "نمونه کارها",
  "Real engineering projects": "پروژه‌های واقعی مهندسی",
  "Technical expertise": "تخصص فنی",
  "AI, cloud & ML": "هوش مصنوعی، رایانش ابری و یادگیری ماشین",
  "GenAI & LLMs": "هوش مصنوعی مولد و مدل‌های زبانی",
  "ML & Data Science": "یادگیری ماشین و علم داده",
  "Programming": "برنامه‌نویسی",
  "Cloud & Data": "رایانش ابری و داده",
  "MLOps & DevOps": "عملیات یادگیری ماشین و توسعه",
  "M.Sc. Data Science and Engineering": "کارشناسی ارشد علم و مهندسی داده",
  "B.Sc. Information Technology Engineering": "کارشناسی مهندسی فناوری اطلاعات",
  "Polytechnic University of Turin": "دانشگاه پلی‌تکنیک تورین",
  "Jahrom University": "دانشگاه جهرم",
  "Milan, Italy": "میلان، ایتالیا",
  "No matches found.": "نتیجه‌ای یافت نشد.",
  "Search Omid OS…": "جستجو در امید OS…",
  "Application": "برنامه",
  "Open résumé": "باز کردن رزومه",
  "AI-tailored resume view": "نمای رزومه متناسب با پرسش شما",
  "Reset view": "بازنشانی نما",
  "No public project listings available.": "پروژه عمومی برای نمایش موجود نیست.",
  "AI Engineer with 4+ years of experience building and deploying production AI systems across Generative AI, RAG, AI agents, computer vision and data engineering. Experienced in taking AI solutions from proof of concept to production on Azure, with applications spanning engineering knowledge systems, industrial computer vision and modern data platforms. Strong focus on reliable, maintainable AI systems that deliver measurable value in real-world environments.": "مهندس هوش مصنوعی با بیش از چهار سال تجربه در ساخت و استقرار سامانه‌های عملیاتی هوش مصنوعی، شامل هوش مصنوعی مولد، RAG، عامل‌های هوشمند، بینایی ماشین و مهندسی داده. دارای تجربه انتقال راهکارها از اثبات مفهوم تا محیط عملیاتی Azure، در حوزه مدیریت دانش مهندسی، بینایی ماشین صنعتی و پلتفرم‌های مدرن داده. تمرکز بر سامانه‌های قابل اعتماد و نگهداری‌پذیر با ارزش قابل اندازه‌گیری در محیط واقعی.",
  "Building AI solutions for engineering and manufacturing teams, with a current focus on Generative AI and modern data platforms.": "ساخت راهکارهای هوش مصنوعی برای تیم‌های مهندسی و تولید، با تمرکز بر هوش مصنوعی مولد و پلتفرم‌های مدرن داده.",
  "Developing data pipelines and streaming applications on Azure Databricks using Apache Spark, Delta Lake and Event Hubs.": "توسعه خطوط پردازش داده و برنامه‌های جریان داده روی Azure Databricks با Apache Spark، Delta Lake و Event Hubs.",
  "Designing LLM applications and AI agents to automate internal workflows and improve access to engineering knowledge.": "طراحی برنامه‌های مدل زبانی و عامل‌های هوشمند برای خودکارسازی فرایندهای داخلی و بهبود دسترسی به دانش مهندسی.",
  "Working with software, data and domain experts to turn business requirements into production-ready AI solutions.": "همکاری با متخصصان نرم‌افزار، داده و حوزه تخصصی برای تبدیل نیازهای کسب‌وکار به راهکارهای عملیاتی هوش مصنوعی.",
  "Contributing to the design of scalable data architectures using Unity Catalog and Azure services.": "مشارکت در طراحی معماری‌های مقیاس‌پذیر داده با Unity Catalog و خدمات Azure.",
  "Shipped production AI systems for engineering knowledge and industrial computer vision.": "استقرار سامانه‌های عملیاتی هوش مصنوعی برای دانش مهندسی و بینایی ماشین صنعتی.",
  "Shipped a RAG system on Azure used daily by ~50 engineers and operators to search 1,000 pages of technical, code and legal docs.": "استقرار سامانه RAG روی Azure برای استفاده روزانه حدود ۵۰ مهندس و اپراتور و جستجو در ۱۰۰۰ صفحه مستندات فنی، کد و حقوقی.",
  "Built an advanced retrieval pipeline combining hybrid BM25 + vector search, reranking, query rewriting and chunk augmentation, plus a multi-agent workflow for complex cross-document queries.": "ساخت خط بازیابی پیشرفته شامل جستجوی ترکیبی BM25 و برداری، بازرتبه‌بندی، بازنویسی پرسش، غنی‌سازی قطعات متن و فرایند چندعاملی برای پرسش‌های پیچیده بین اسناد.",
  "Set up an evaluation loop with DeepEval, curated test sets and user feedback, replacing ad-hoc releases with measurable iteration.": "راه‌اندازی چرخه ارزیابی با DeepEval، مجموعه آزمون‌های منتخب و بازخورد کاربران برای بهبود قابل اندازه‌گیری.",
  "Built an agentic workflow on Claude Sonnet that writes unit tests, opens PRs and triggers CI, introducing automated testing in a codebase that had none.": "ساخت فرایند عامل‌محور با Claude Sonnet برای نوشتن آزمون واحد، ایجاد PR و اجرای CI در کدی که آزمون خودکار نداشت.",
  "Built a document understanding pipeline (ingestion, OCR, LLM extraction, structured output) for invoice processing, removing manual data entry for the finance team.": "ساخت خط پردازش و درک اسناد شامل دریافت، OCR، استخراج با مدل زبانی و خروجی ساختاریافته برای پردازش فاکتورها و حذف ورود دستی داده تیم مالی.",
  "Pushed adoption of MLOps practices (Docker, CI/CD, model versioning, experiment tracking) across LLM and classical ML work.": "ترویج روش‌های MLOps شامل Docker، CI/CD، نسخه‌بندی مدل و رهگیری آزمایش‌ها در پروژه‌های مدل زبانی و یادگیری ماشین کلاسیک.",
  "Deployed a CV model for scrap detection on the production line (~250–300 images/day), replacing a licensed solution and saving ~€12k.": "استقرار مدل بینایی ماشین برای تشخیص ضایعات در خط تولید (حدود ۲۵۰ تا ۳۰۰ تصویر در روز)، جایگزینی راهکار دارای مجوز و صرفه‌جویی حدود ۱۲ هزار یورو.",
  "Deployed a CV model for crack detection on pump surfaces, replacing manual inspection on the line.": "استقرار مدل بینایی ماشین برای تشخیص ترک سطح پمپ‌ها و جایگزینی بازرسی دستی خط تولید.",
  "Trained a CNN for semantic segmentation to help UAVs identify safe emergency landing spots, then deployed it on a Jetson Nano, using pruning and quantization to fit the edge compute budget.": "آموزش شبکه عصبی کانولوشنی برای بخش‌بندی معنایی و تشخیص محل امن فرود اضطراری پهپاد، سپس استقرار روی Jetson Nano با هرس و کمّی‌سازی متناسب با محدودیت پردازشی.",
  "Built training pipelines on AWS SageMaker and designed data cleaning and augmentation strategies to improve model robustness across varying lighting, terrain and weather conditions.": "ساخت خطوط آموزش روی AWS SageMaker و طراحی روش‌های پاک‌سازی و افزایش داده برای بهبود پایداری مدل در شرایط متنوع نور، زمین و آب‌وهوا.",
  "A Telegram bot that answers student questions about Italian regional scholarships across all 20 regions.": "ربات تلگرام پاسخ‌گو به پرسش‌های دانشجویان درباره بورسیه‌های منطقه‌ای در هر ۲۰ منطقه ایتالیا.",
  "Combines graph-based knowledge retrieval with a multi-agent setup and Tavily web search for facts that change year to year.": "ترکیب بازیابی دانش مبتنی بر گراف، معماری چندعاملی و جستجوی وب Tavily برای اطلاعات متغیر سالانه.",
  "Built a Telegram bot (@ApplyGPTBot) for Italian regional scholarships.": "ساخت ربات تلگرام (@ApplyGPTBot) برای بورسیه‌های منطقه‌ای ایتالیا.",
  "Split work across specialized agents (scholarship lookup, regional eligibility, live web research), reducing hallucinations and combining structured graph data with current sources.": "تقسیم کار میان عامل‌های تخصصی جستجوی بورسیه، شرایط منطقه‌ای و پژوهش زنده وب برای کاهش خطا و ترکیب داده ساختاریافته گراف با منابع روز.",
  "Owned the full stack: data ingestion, graph construction, agent orchestration and Telegram interface.": "توسعه کل پشته شامل دریافت داده، ساخت گراف، هماهنگی عامل‌ها و رابط تلگرام.",
  "Developed AI components for UAV autonomy (trajectory planning, obstacle detection, object recognition) using ROS, Gazebo and ArduPilot.": "توسعه اجزای هوش مصنوعی برای خودمختاری پهپاد شامل برنامه‌ریزی مسیر، تشخیص مانع و شناسایی اشیا با ROS، Gazebo و ArduPilot.",
  "Developed AI components for UAV autonomy (trajectory planning, obstacle detection, and object recognition) using ROS, Gazebo, and ArduPilot.": "توسعه اجزای هوش مصنوعی برای خودمختاری پهپاد شامل برنامه‌ریزی مسیر، تشخیص مانع و شناسایی اشیا با ROS، Gazebo و ArduPilot.",
  "Worked alongside aerospace, software, and controls teammates to integrate perception and planning modules into simulated and real flight workflows.": "همکاری با اعضای تیم هوافضا، نرم‌افزار و کنترل برای یکپارچه‌سازی ماژول‌های ادراک و برنامه‌ریزی در فرایندهای پرواز واقعی و شبیه‌سازی‌شده."
};
  let language='en';
  try {language=localStorage.getItem('omid-language')==='fa'?'fa':'en'} catch {}
  const translate = value => {
    if(language!=='fa') return value;
    if(Object.hasOwn(fa,value)) return fa[value];
    return value.replace(/^(AI Engineer|Data Scientist \(Master’s Thesis\)|AI Team Member) — /,(_,role)=>fa[role]+' — ').replace(/ — Present$/, ' — اکنون').replace(/ • Live$/, ' • فعال').replace(/ • Milan, Italy$/, ' • میلان، ایتالیا');
  };
  function localize(container){
    const walker=document.createTreeWalker(container,NodeFilter.SHOW_TEXT);
    let node;
    while((node=walker.nextNode())){
      if(!node.parentElement || node.parentElement.closest('svg,script,style'))continue;
      if(node.__omidOriginal===undefined)node.__omidOriginal=node.nodeValue;
      const original=node.__omidOriginal;
      const trimmed=original.trim();
      if(trimmed)node.nodeValue=original.replace(trimmed,translate(trimmed));
    }
  }
  function applyLanguage(){
    updateLatestArticles();
    if(windows.has('blog') && getState('blog').open) loadBlog();
    document.documentElement.lang=language;
    document.documentElement.dataset.language=language;
    root.querySelectorAll('.desktop-body,.desktop-widget,.desktop-titlebar,.desktop-dock').forEach(localize);
    if(language==='fa') root.querySelectorAll('.desktop-titlebar strong').forEach(n=>{const original=n.__omidTitle||(n.__omidTitle=n.textContent);n.textContent=translate(original.replace(/\\.app$/,''))});
    else root.querySelectorAll('.desktop-titlebar strong').forEach(n=>{if(n.__omidTitle)n.textContent=n.__omidTitle});
    const control=document.getElementById('desktop-language');
    if(control){control.textContent=language==='fa'?'EN':'فارسی';control.setAttribute('aria-label',language==='fa'?'Switch to English':'تغییر زبان به فارسی')}
    for(const id of ['mode-terminal','mode-visual']){const n=document.getElementById(id);if(n)n.textContent=translate(id==='mode-terminal'?'Terminal':'Desktop')}
    const search=document.querySelector('.desktop-search-trigger');if(search)search.textContent=language==='fa'?'⌕ جستجو ⌘K':'⌕ Search ⌘K';
  }

  let closeSpotlight=null;
  function showSpotlight() {
    if(!shell || !document.body.classList.contains('visual-mode-on') || closeSpotlight)return;
    const previous=document.activeElement;
    const overlay=el('div','desktop-spotlight');
    const panel=el('div','desktop-search-panel');
    panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Search portfolio');
    const input=el('input');input.type='search';input.placeholder=translate('Search Omid OS…');input.setAttribute('aria-label','Search portfolio');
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
      current=entries.filter(e=>!q||[e.title,translate(e.title),e.detail,e.search||''].join(' ').toLowerCase().includes(q)).slice(0,9);
      results.replaceChildren();
      if(!current.length){results.append(el('p','',translate('No matches found.')));return;}
      for(const entry of current){
        const result=button(undefined,'',()=>select(entry));
        const text=el('span','',entry.title);text.append(el('small','',entry.detail));
        result.append(icon(entry.id),text);results.append(result);localize(result);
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
    const lang=button('فارسی','desktop-language',()=>{language=language==='en'?'fa':'en';try{localStorage.setItem('omid-language',language)}catch{}applyLanguage();});lang.id='desktop-language';right.append(search,clock,lang);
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
    const project=portfolio.projects?.[0];
    if(project){
      const featured=button(undefined,'desktop-widget widget-featured',()=>open('projects'));
      featured.append(el('span','widget-kicker','FEATURED PROJECT'),el('strong','widget-title',project.name),el('span','widget-description',project.summary));
      const tags=el('span','widget-tags');
      for(const technology of (project.technologies||[]).slice(0,3))tags.append(el('span','',technology));
      featured.append(tags,el('span','widget-link','Explore project ↗'));widgets.append(featured);
    }
    const articles=el('section','desktop-widget widget-articles');
    articles.append(el('span','widget-kicker','WRITING'),el('strong','widget-title','Latest articles'),el('div','latest-article-list'));
    const allArticles=button('View all articles','latest-all',()=>open('blog'));
    articles.append(allArticles);widgets.append(articles);
    stage.append(widgets);
    windows=new Map();
    const actions=el('div','desktop-intro-actions');
    actions.append(button('Book a consultation','desktop-primary',()=>open('consultation')),button('Explore my work','desktop-secondary',()=>open('projects')),button('Career history','desktop-secondary',()=>open('experience')),button('Ask Omid AI  ↗','desktop-secondary',()=>open('terminal')));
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
    const availability=button(undefined,'desktop-availability',()=>open('contact'));
    const statusDot=el('span','availability-dot');
    statusDot.setAttribute('aria-hidden','true');
    availability.append(statusDot,el('span','','Open to opportunities'));
    const roleline=welcome.find(n=>n.classList.contains('roleline'));
    if(roleline)welcome.splice(welcome.indexOf(roleline)+1,0,availability);
    else welcome.push(availability);
    const ragFlow=createRagFlow();
    welcome.push(actions,ragFlow,evidence);
    const links=sections.get('welcome').find(node=>node.classList.contains('links'));
    if(links && sections.has('contact')) sections.get('contact').push(links.cloneNode(true));
    for(const [key,nodes] of sections)windowFor(key,key==='skills'?decorateSkills(nodes):nodes);
    windowFor('blog',[el('div','blog-app')]);
    const bookingUrl='https://cal.com/omid-erfanmanesh-hkw57y/ai-automation-consultation';
    const booking=el('div','consultation-app');
    booking.append(el('h1','','Book a consultation'),el('p','','Choose a time for your AI or automation project.'));
    const fallback=el('a','consultation-fallback','Open booking page in a new tab');fallback.href=bookingUrl;fallback.target='_blank';fallback.rel='noopener noreferrer';
    const frame=el('iframe','consultation-frame');frame.dataset.src=bookingUrl+'?embed=true';frame.title='Book a consultation with Omid';frame.loading='lazy';
    booking.append(fallback,frame);windowFor('consultation',[booking]);
    dock=el('nav','desktop-dock');
    dock.setAttribute('aria-label','Application dock');
    for(const key of ['welcome','experience','projects','skills','education','activities','certifications','blog','consultation','terminal','cv','contact'])if(sections.has(key)||key==='blog'||key==='consultation'||key==='terminal'||key==='cv')dock.append(launcher(key,''));
    shell.append(stage,dock);
    root.replaceChildren(shell);
    observeRagFlow(ragFlow);
    if(!windows.has(front))front=[...windows.keys()].filter(k=>getState(k).open).sort((a,b)=>getState(b).z-getState(a).z)[0]||null;
    updateClock();sync();applyLanguage();
  }
  function renderBlogContent(text) {
    const container=el('div','blog-content');
    function appendText(text) {
    const pattern=/!\[([^\]\n]{0,200})\]\((https:\/\/[^\s)]+)\)/g;
    let last=0;
    for(const match of text.matchAll(pattern)){
      let url; try { url=new URL(match[2]); } catch { continue; }
      if(url.protocol!=='https:')continue;
      container.append(document.createTextNode(text.slice(last,match.index)));
      const image=el('img');image.src=url.href;image.alt=match[1];image.loading='lazy';image.referrerPolicy='no-referrer';
      container.append(image);last=match.index+match[0].length;
    }
    container.append(document.createTextNode(text.slice(last)));
    }
    let inFence=false;
    for(const line of text.split(/(?<=\n)/)){
      if(/^ {0,3}(```|~~~)/.test(line))inFence=!inFence;
      const heading=!inFence && line.match(/^ {0,3}(#{1,6})[ \t]+(.+?)[ \t]*#*[ \t]*(?:\r?\n)?$/);
      if(heading){container.append(el('h'+heading[1].length,'blog-heading',heading[2]));}
      else appendText(line);
    }
    return container;
  }
  let latestRequest=0;
  async function updateLatestArticles(){
    const host=root.querySelector('.latest-article-list');
    if(!host)return;
    const request=++latestRequest, fa=language==='fa';
    const all=root.querySelector('.latest-all');
    if(all)all.textContent=fa?'همه مقاله‌ها':'View all articles';
    host.replaceChildren(el('span','latest-status',fa?'در حال بارگذاری…':'Loading…'));
    try {
      const response=await fetch('/api/blog/posts?lang='+language,{headers:{Accept:'application/json'}});
      if(!response.ok)throw new Error('Request failed');
      const data=await response.json();
      if(request!==latestRequest || !host.isConnected)return;
      if(!Array.isArray(data.posts))throw new Error('Invalid response');
      host.replaceChildren();
      if(!data.posts.length)host.append(el('span','latest-status',fa?'هنوز مقاله‌ای منتشر نشده است.':'No published articles yet.'));
      for(const post of data.posts.slice(0,3)){
        const item=button(post.title,'latest-article',()=>{open('blog');loadBlog(post.slug)});
        item.append(el('time','latest-date',post.published_at.slice(0,10)));
        host.append(item);
      }
    } catch {
      if(request!==latestRequest || !host.isConnected)return;
      host.replaceChildren(el('span','latest-status',fa?'بارگذاری مقاله‌ها ممکن نشد.':'Could not load articles.'));
      host.append(button(fa?'تلاش دوباره':'Try again','latest-all',updateLatestArticles));
    }
  }
  let blogRequest=0;
  async function loadBlog(slug) {
    const host=windows.get('blog')?.querySelector('.blog-app');
    if(!host)return;
    const request=++blogRequest, fa=language==='fa';
    host.dir=fa?'rtl':'ltr'; host.lang=language;
    host.replaceChildren(el('p','blog-status',fa?'در حال بارگذاری…':'Loading…'));
    try {
      const url=slug?'/api/blog/posts/'+encodeURIComponent(slug):'/api/blog/posts?lang='+language;
      const response=await fetch(url,{headers:{'Accept':'application/json'}});
      if(!response.ok)throw new Error('Request failed');
      const data=await response.json();
      if(request!==blogRequest || !host.isConnected)return;
      host.replaceChildren();
      if(slug){
        const post=data.post;
        host.dir=post.language==='fa'?'rtl':'ltr';host.lang=post.language;
        host.append(button(fa?'بازگشت به مقالات':'Back to articles','blog-back',()=>loadBlog()));
        host.append(el('h1','',post.title),el('time','blog-date',post.published_at.slice(0,10)),renderBlogContent(post.content));
        if(post.source_url){const source=el('a','blog-source',fa?'منبع اصلی':'Original post');source.href=post.source_url;source.target='_blank';source.rel='noopener noreferrer';host.append(source)}
      } else {
        host.append(el('h1','',fa?'مقالات':'Articles'));
        if(!data.posts.length)host.append(el('p','blog-status',fa?'هنوز مقاله‌ای منتشر نشده است.':'No published articles yet.'));
        for(const post of data.posts){
          const card=button(undefined,'blog-card',()=>loadBlog(post.slug));
          card.append(el('strong','blog-card-title',post.title),el('time','blog-date',post.published_at.slice(0,10)),el('span','blog-excerpt',post.excerpt));host.append(card);
        }
      }
    } catch {
      if(request!==blogRequest || !host.isConnected)return;
      host.replaceChildren(el('p','blog-status',fa?'بارگذاری مقالات ممکن نشد.':'Could not load articles.'));
      host.append(button(fa?'تلاش دوباره':'Try again','blog-back',()=>loadBlog(slug)));
    }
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
