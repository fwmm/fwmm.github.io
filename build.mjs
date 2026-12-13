import {readFileSync, writeFileSync, mkdirSync, rmSync, cpSync} from 'node:fs'
import {marked} from 'marked'
import katex from 'marked-katex-extension'
import {loadPosts} from './posts.mjs'
import {resolve,sep} from 'node:path'
marked.use(katex({throwOnError:true,trust:false}))
const preview=process.argv.includes('--preview')
const out=preview?'.preview/':'public/'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read = path => readFileSync(path,'utf8')
const write = (path,body) => {
  if(!resolve(out,path).startsWith(resolve(out)+sep))throw Error('Invalid output path')
  mkdirSync(out+path.slice(0,path.lastIndexOf('/')+1),{recursive:true})
  writeFileSync(out+path,body)
}
const escape = s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const origin='https://www.fabiomaia.org/'
const all=loadPosts(preview)
rmSync(out,{recursive:true,force:true})
cpSync('assets',out+'assets',{recursive:true})
cpSync('favicon-32x32.png',out+'favicon-32x32.png')
let hasMath=false
write('.nojekyll','')
write('CNAME','www.fabiomaia.org\n')
const urls=[]
for(const lang of ['en','pt']){
  const posts=all.filter(p=>p.body[lang]!==undefined)
  const pt=lang==='pt', locale=pt?'pt-BR':'en', dir=pt?'pt/':'', other=pt?'../':'pt/', root=pt?'../':''
  const t=(en,br)=>pt?br:en
  const archive=t('Archive','Arquivo'), about=t('About','Sobre')
  const subtitle=t('successive approximations of reality','aproximações sucessivas da realidade')
  const date=(p,full=true)=>'<time datetime="'+p.date+'">'+new Intl.DateTimeFormat(pt?'pt-BR':'en-GB',{day:'2-digit',month:full?'long':'short',year:full?'numeric':undefined,timeZone:'UTC'}).format(new Date(p.date))+'</time>'
  const topic=p=>escape(p.topic[lang])
  const altLang=pt?'en':'pt'
  function page(file,title,html,post){
    const paired=!post||post.body[altLang]!==undefined
    const math=html.includes('class="katex')
    if(math)hasMath=true
    const altFile=paired?file:'index.html#archive'
    const mono=post&&!paired?'<p class="note">'+t('Available in English only','Disponível apenas em português')+'</p>':''
    const draft=post?.drafts[lang]?'<div class="eyebrow">'+t('Draft','Rascunho')+'</div>':''
    const home=file==='index.html', url=origin+dir+(home?'':file)
    urls.push(url)
    write(dir+file,`<!doctype html>
<html lang="${locale}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)}</title><meta name="author" content="Fabio Maia">
<link rel="canonical" href="${url}">
${paired?'<link rel="alternate" hreflang="pt-BR" href="'+origin+'pt/'+(home?'':file)+'"><link rel="alternate" hreflang="en" href="'+origin+(home?'':file)+'">':''}
${math?'<link rel="stylesheet" href="'+root+'assets/math/katex.min.css">':''}
${preview?'<meta name="robots" content="noindex"><script defer src="/_live.js"></script>':''}
<link rel="alternate" type="application/rss+xml" href="${pt?"feed.xml":"feed-en.xml"}" title="Fabio Maia">
<link rel="stylesheet" href="${root}assets/style.css">
${home?'<script defer src="'+root+'assets/filter.js"></script>':''}
</head><body>
<header><a class="logo" aria-label="Fabio Maia" href="index.html">${home?'FM ✳':'Fabio Maia'}</a>
<nav aria-label="${t('Main','Principal')}"><a ${home?'aria-current="page"':''} href="index.html#archive">${archive}</a><a ${file==='about.html'?'aria-current="page"':''} href="about.html">${about}</a>
<span class="lang">${pt?'<a lang="en" href="'+other+altFile+'">EN</a> / <b class="active">PT-BR</b>':'<b class="active">EN</b> / <a lang="pt-BR" href="'+other+altFile+'">PT-BR</a>'}</span></nav></header>
<main>${draft}${mono}${html}</main>
<footer><a href="index.html">© Fabio Maia</a><nav><a href="${pt?"feed.xml":"feed-en.xml"}">RSS</a><a href="#top">${t('Back to top','Topo')} ↑</a></nav></footer>
</body></html>`.replace('<body>','<body id="top">'))
  }
  function prose(md){
    const notes=new Map()
    md=md.replace(/^\[\^([\w-]+)\]: (.*)$/gm,(_,key,value)=>{notes.set(key,value);return ''})
    const keys=[...notes.keys()]
    const body=marked.parse(md.replace(/\[\^([\w-]+)\]/g,(_,key)=>{
      if(!notes.has(key)) throw Error('Missing footnote '+key)
      return '<sup><a id="ref-'+key+'" href="#note-'+key+'">'+(keys.indexOf(key)+1)+'</a></sup>'
    })).replaceAll('src="assets/','src="'+root+'assets/')
    const end=keys.map(k=>'<li id="note-'+k+'">'+marked.parseInline(notes.get(k))+' <a href="#ref-'+k+'" aria-label="'+t('Return','Voltar')+'">↩</a></li>').join('')
    return '<div class="copy">'+body+(end?'<aside class="notes"><h2 class="meta">'+t('Notes','Notas')+'</h2><ol>'+end+'</ol></aside>':'')+'</div>'
  }
  // Both archives list all essays. A badge marks entries without a translation.
  const listing=all.map(p=>{
    const l=p.body[lang]!==undefined?lang:altLang
    const badge=(p.drafts[l]?t('Draft · ','Rascunho · '):'')+(l===lang?'':l==='pt'?'PT-BR · ':'EN · ')
    return {...p,href:(l===lang?'':other)+p.slug+'.html',text:escape(p[l]),label:badge+escape(p.topic[l]),l}
  })
  const years=[...new Set(listing.map(p=>p.date.slice(0,4)))]
  const categories=new Map([...listing.map(p=>[p.tag,escape(p.topic[p.l])]),...posts.map(p=>[p.tag,topic(p)])])
  const filters=[['',t('All','Tudo')],...categories].map(([id,label])=>`<button data-topic="${id}">${label}</button>`).join('')
  const groups=years.map(y=>`<section class="group"><h3 class="year">${y}</h3>${listing.filter(p=>p.date.startsWith(y)).map(p=>`<a class="row" data-topic="${p.tag}" href="${p.href}">${date(p,false)}<strong lang="${p.l}">${p.text}</strong><span class="meta">${p.label}</span></a>`).join('')}</section>`).join('')
  page('index.html','Fabio Maia · '+subtitle,`<div class="hero"><h1>Fabio Maia</h1><p>${subtitle}</p></div><section id="archive"><div class="bar"><h2>${archive}</h2><div class="filters" hidden>${filters}</div></div>${groups}</section>`)
  page('about.html',about+' · Fabio Maia',`<article><div class="portrait"><div class="eyebrow">${about}</div><h1>Fabio Maia</h1></div>${prose(read('about.'+lang+'.md'))}<div class="paging"><a href="index.html#archive">← ${archive}</a></div></article>`)
  posts.forEach((p,i)=>{
    const md=p.body[lang]
    const minutes=Math.ceil(md.split(/\s+/).length/220)
    const next=posts[i+1],prev=posts[i-1]
    const note=p.translation && !pt && p.body.pt?'<p class="note">'+escape(p.translation)+' · <a href="pt/'+p.slug+'.html" lang="pt-BR">Ler o original</a></p>':''
    page(p.slug+'.html',p[lang]+' · Fabio Maia',`<article><div class="eyebrow">${topic(p)}</div><h1>${escape(p[lang])}</h1><div class="meta">${date(p)} · ${minutes} min ${t('read','de leitura')}</div>${note}${prose(md)}<div class="paging"><a href="index.html#archive">← ${archive}</a>${next?'<a href="'+next.slug+'.html">'+t('Older essay','Texto anterior')+' →</a>':prev?'<a href="'+prev.slug+'.html">'+t('Newer essay','Texto seguinte')+' →</a>':''}</div></article>`,p)
  })
  write(pt?'pt/feed.xml':'feed-en.xml',`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Fabio Maia</title><description>${subtitle}</description><language>${locale}</language><link>${origin+dir}</link>${posts.map(p=>{const link=origin+dir+p.slug+'.html';return '<item><title>'+escape(p[lang])+'</title><link>'+link+'</link><guid>'+(pt&&p.legacyGuid?p.legacyGuid:link)+'</guid><pubDate>'+(p.published||new Date(p.date).toUTCString())+'</pubDate></item>'}).join('')}</channel></rss>`)
}
write('feed.xml',read(out+'pt/feed.xml'))
write('sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>')
function alias(path,target){
  const href='../'.repeat(path.split('/').length-1)+target
  write(path,'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Fabio Maia</title><link rel="canonical" href="'+origin+target+'"><meta http-equiv="refresh" content="0;url='+href+'"><a href="'+href+'">Fabio Maia</a></html>')
}
alias('about/index.html','about.html')
for(const p of all.filter(p=>p.category&&p.body.pt)){
  const suffix=p.date.replaceAll('-','/')+'/'+p.slug+'.html'
  const cats=p.category.split(' ').join('/')
  for(const prefix of new Set(['',cats+'/',cats.replaceAll(',','')+'/',cats.replaceAll(',','%2C')+'/'])) alias(prefix+suffix,'pt/'+p.slug+'.html')
}

if(hasMath){
  for(const file of ['katex.min.css','fonts'])cpSync(new URL(file,import.meta.resolve('katex')),out+'assets/math/'+file,{recursive:true})
  cpSync(new URL('../LICENSE',import.meta.resolve('katex')),out+'assets/math/LICENSE.txt')
}
