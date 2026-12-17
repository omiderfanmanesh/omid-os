// Cloudflare D1 blog. All published content is plain text and escaped in HTML.
const json=(data,status=200)=>Response.json(data,{status,headers:{'cache-control':'no-store','x-content-type-options':'nosniff'}});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Allow only HTTPS Markdown images; escape all surrounding text and attributes.
function renderInline(content){
  const pattern=/!\[([^\]\n]{0,200})\]\((https:\/\/[^\s)]+)\)/g;
  let out='', last=0;
  for(const match of content.matchAll(pattern)){
    let url; try { url=new URL(match[2]); } catch { continue; }
    if(url.protocol!=='https:')continue;
    out+=esc(content.slice(last,match.index))+'<img src="'+esc(url.href)+'" alt="'+esc(match[1])+'" loading="lazy" referrerpolicy="no-referrer">';
    last=match.index+match[0].length;
  }
  return out+esc(content.slice(last));
}
function renderContent(content){
  let result='', inFence=false;
  for(const line of content.split(/(?<=\n)/)){
    if(/^ {0,3}(```|~~~)/.test(line))inFence=!inFence;
    const heading=!inFence && line.match(/^ {0,3}(#{1,6})[ \t]+(.+?)[ \t]*#*[ \t]*(?:\r?\n)?$/);
    if(heading){const level=heading[1].length;result+='<h'+level+' class="blog-heading">'+esc(heading[2])+'</h'+level+'>';}
    else result+=renderInline(line);
  }
  return result;
}
const slugPattern=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const isoDate=s=>typeof s==='string' && /^\d{4}-\d{2}-\d{2}T/.test(s) && Number.isFinite(Date.parse(s));
async function authorized(request,secret){
  if(typeof secret!=='string'||secret.length<32)return false;
  const header=request.headers.get('authorization')||'';
  if(!header.startsWith('Bearer '))return false;
  const encoder=new TextEncoder();
  const [a,b]=await Promise.all([header.slice(7),secret].map(s=>crypto.subtle.digest('SHA-256',encoder.encode(s))));
  const aa=new Uint8Array(a),bb=new Uint8Array(b);let diff=0;
  for(let i=0;i<aa.length;i++)diff|=aa[i]^bb[i];
  return diff===0;
}
async function boundedJSON(request){
  if(!request.body)throw Error('Missing body');
  const reader=request.body.getReader(), chunks=[];let total=0;
  while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>131072){await reader.cancel();throw Error('Payload too large');}chunks.push(value)}
  const data=new Uint8Array(total);let offset=0;for(const c of chunks){data.set(c,offset);offset+=c.byteLength}
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data));
}
function validated(p){
  if(!p||typeof p!=='object'||Array.isArray(p))return null;
  const slug=typeof p.slug==='string'?p.slug.trim():'',title=typeof p.title==='string'?p.title.trim():'',content=typeof p.content==='string'?p.content.trim():'';
  const lang=p.language??'en',excerpt=typeof p.excerpt==='string'?p.excerpt.trim():Array.from(content).slice(0,200).join('');
  if(!slugPattern.test(slug)||slug.length>100||!title||title.length>200||!content||content.length>60000||excerpt.length>500||!['en','fa'].includes(lang))return null;
  if(p.published_at!==undefined&&!isoDate(p.published_at))return null;
  let source_url=null;
  if(p.source_url){try{const u=new URL(p.source_url);if(u.protocol!=='https:')return null;source_url=u.href;if(source_url.length>2000)return null}catch{return null}}
  return {slug,title,content,excerpt,language:lang,source_url,published_at:p.published_at?new Date(p.published_at).toISOString():new Date().toISOString()};
}
const columns='slug,title,excerpt,language,source_url,published_at';
async function listing(db,lang){return (await db.prepare('SELECT '+columns+' FROM posts WHERE language=? AND published_at<=? ORDER BY published_at DESC, slug DESC LIMIT 100').bind(lang,new Date().toISOString()).all()).results||[]}
function page(title,description,body,lang,canonical,status=200,ogType='website'){
  const fa=lang==='fa';
  return new Response('<!doctype html><html lang="'+lang+'" dir="'+(fa?'rtl':'ltr')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(description)+'"><link rel="canonical" href="'+esc(canonical)+'"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:type" content="'+ogType+'"><meta property="og:url" content="'+esc(canonical)+'"><meta property="og:locale" content="'+(fa?'fa_IR':'en_US')+'"><meta name="twitter:card" content="summary"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;600;700&display=swap"><style>body{margin:0;background:#e8eef3;color:#17283a;font:17px/1.85 system-ui,sans-serif}html[lang=fa] body{font-family:Vazirmatn,Tahoma,sans-serif}main{max-width:760px;margin:32px auto;padding:24px}nav{display:flex;gap:18px;flex-wrap:wrap}a{color:#145aa0}article,.post{background:#ffffffb8;border:1px solid white;border-radius:20px;padding:24px;margin:18px 0;box-shadow:0 6px 24px #17283a12}h1,h2{line-height:1.35;overflow-wrap:anywhere}p{overflow-wrap:anywhere}time{color:#52657a;font-size:14px}.body{white-space:pre-wrap;overflow-wrap:anywhere}.body .blog-heading{font-family:system-ui,sans-serif;line-height:1.35;color:#17283a;margin:1.5rem 0 .4rem}html[lang=fa] .body .blog-heading{font-family:Vazirmatn,Tahoma,sans-serif}.body img{display:block;max-width:100%;height:auto;border-radius:12px;margin:1rem auto} @media(max-width:600px){main{margin:12px auto;padding:14px}article,.post{padding:18px}}</style></head><body><main><nav><a href="/">'+(fa?'دسکتاپ':'Desktop')+'</a><a href="/blog'+(fa?'?lang=fa':'')+'">'+(fa?'بلاگ':'Blog')+'</a><a href="/blog'+(fa?'':'?lang=fa')+'">'+(fa?'English':'فارسی')+'</a></nav>'+body+'</main></body></html>',{status,headers:{'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=60','x-content-type-options':'nosniff','content-security-policy':"default-src 'none'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src https:; base-uri 'none'; frame-ancestors 'none'"}});
}
export async function handleBlog(request,env){
  const url=new URL(request.url),path=url.pathname,lang=url.searchParams.get('lang')==='fa'?'fa':'en',origin=env.BLOG_ORIGIN||url.origin;
  const db=env.BLOG_DB;
  if(path==='/api/blog/webhook'){
    if(request.method!=='POST')return json({error:'Method not allowed'},405);
    if(!env.BLOG_WEBHOOK_SECRET||!db)return json({error:'Blog not configured'},503);
    if(!await authorized(request,env.BLOG_WEBHOOK_SECRET))return json({error:'Unauthorized'},401);
    if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')||''))return json({error:'Expected application/json'},415);
    let p;try{p=validated(await boundedJSON(request))}catch{return json({error:'Invalid JSON or payload too large'},400)}
    if(!p)return json({error:'Invalid post: slug, title, content and optional language, excerpt, published_at, source_url'},400);
    await db.prepare('INSERT INTO posts (slug,title,content,excerpt,language,source_url,published_at) VALUES (?,?,?,?,?,?,?) ON CONFLICT(slug) DO UPDATE SET title=excluded.title,content=excluded.content,excerpt=excluded.excerpt,language=excluded.language,source_url=excluded.source_url,published_at=excluded.published_at').bind(p.slug,p.title,p.content,p.excerpt,p.language,p.source_url,p.published_at).run();
    return json({ok:true,slug:p.slug,url:origin+'/blog/'+p.slug});
  }
  if(request.method!=='GET')return json({error:'Method not allowed'},405);
  if(!db)return json({error:'Blog database not configured'},503);
  if(path==='/api/blog/posts')return json({posts:await listing(db,lang)});
  if(path.startsWith('/api/blog/posts/')){
    const slug=path.slice('/api/blog/posts/'.length);
    if(!slugPattern.test(slug))return json({error:'Not found'},404);
    const post=await db.prepare('SELECT '+columns+',content FROM posts WHERE slug=? AND published_at<=?').bind(slug,new Date().toISOString()).first();
    return post?json({post}):json({error:'Not found'},404);
  }
  if(path==='/blog'||path==='/blog/'){
    const posts=await listing(db,lang);
    const heading=lang==='fa'?'مقالات امید عرفان‌منش':'Omid Erfanmanesh — Blog';
    return page(heading,heading,'<h1>'+heading+'</h1>'+ (posts.length?posts.map(p=>'<section class="post"><h2><a href="/blog/'+esc(p.slug)+'">'+esc(p.title)+'</a></h2><time datetime="'+esc(p.published_at)+'">'+esc(p.published_at.slice(0,10))+'</time><p>'+esc(p.excerpt)+'</p></section>').join(''):'<p>'+(lang==='fa'?'هنوز مقاله‌ای منتشر نشده است.':'No published articles yet.')+'</p>'),lang,origin+'/blog'+(lang==='fa'?'?lang=fa':''));
  }
  const slug=path.slice('/blog/'.length);
  if(path.startsWith('/blog/')&&slugPattern.test(slug)){
    const p=await db.prepare('SELECT '+columns+',content FROM posts WHERE slug=? AND published_at<=?').bind(slug,new Date().toISOString()).first();
    if(!p)return page('Not found','Article not found','<h1>404</h1>',lang,origin+path,404);
    return page(p.title,p.excerpt,'<article><h1>'+esc(p.title)+'</h1><time datetime="'+esc(p.published_at)+'">'+esc(p.published_at.slice(0,10))+'</time><div class="body">'+renderContent(p.content)+'</div>'+(p.source_url?'<p><a rel="noopener noreferrer" href="'+esc(p.source_url)+'">'+(p.language==='fa'?'منبع اصلی':'Original post')+'</a></p>':'')+'</article>',p.language,origin+path,200,'article');
  }
  return json({error:'Not found'},404);
}
