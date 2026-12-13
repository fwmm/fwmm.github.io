import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { parse } from 'yaml'

const read = path => readFileSync(path,'utf8')
export function checkSlug(slug) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || ['about','index','404'].includes(slug))
    throw Error('Choose a URL slug such as time-and-memory')
}

export function readPost(path){
  const parts = path.match(/\/([a-z0-9-]+)\.(en|pt)\.md$/)
  if (!parts) throw Error('Use slug.en.md or slug.pt.md in '+path)
  const [,slug,lang] = parts
  checkSlug(slug)
  const match=read(path).replaceAll('\r\n','\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if(!match) throw Error('Missing YAML header in '+path)
  const {title,date,topic,tag,draft=false}=parse(match[1])
  if(![title,topic,tag,date].every(v=>typeof v==='string' && v.trim()) ||
    !/^[a-z0-9-]+$/.test(tag) || typeof draft!=='boolean' ||
    !/^\d{4}-\d\d-\d\d$/.test(date) || isNaN(Date.parse(date)) ||
    new Date(date).toISOString().slice(0,10)!==date)
    throw Error('Check title, topic, tag, date and draft in '+path)
  return {slug,lang,title,date,topic,tag,draft,md:match[2]}
}

export function loadPosts(preview){
  const entries = new Map()
  function add(post, lang, title, topic, md, draft=false){
    if(!md.trim()&&!draft) throw Error('Empty essay '+post.slug)
    let p=entries.get(post.slug)
    if(!p) {
      p={...post,topic:{},body:{},drafts:{}}
      entries.set(p.slug,p)
    }
    if(p.date!==post.date || p.tag!==post.tag || lang in p.body)
      throw Error('Duplicate language or different dates/tags for '+post.slug)
    p[lang]=title
    p.topic[lang]=topic
    p.body[lang]=md
    p.drafts[lang]=draft
  }
  for(const dir of preview?['content','drafts']:['content']){
    if(!existsSync(dir))continue
    for(const item of readdirSync(dir,{withFileTypes:true})){
      const path=dir+'/'+item.name
      if(item.name.startsWith('.'))continue
      if(item.isDirectory()&&dir==='content'){
        checkSlug(item.name)
        const p={...JSON.parse(read(path+'/meta.json')),slug:item.name}
        if(p.draft&&!preview)continue
        for(const lang of ['en','pt']){
          const file=path+'/'+lang+'.md'
          if(existsSync(file))add(p,lang,p[lang],p.topic[lang],read(file),!!p.draft)
        }
      }else if(item.name.endsWith('.md')){
        const p=readPost(path)
        const draft=dir==='drafts'||p.draft
        if(!draft||preview)add({slug:p.slug,date:p.date,tag:p.tag},p.lang,p.title,p.topic,p.md,draft)
      }
    }
  }
  return [...entries.values()].sort((a,b)=>b.date.localeCompare(a.date)||a.slug.localeCompare(b.slug))
}
