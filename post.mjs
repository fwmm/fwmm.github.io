import { mkdirSync,writeFileSync,unlinkSync,readFileSync } from 'node:fs'
import { checkSlug,readPost,loadPosts } from './posts.mjs'
import { stringify } from 'yaml'
const [action,slug,lang='en']=process.argv.slice(2)
checkSlug(slug||'')
if(!['en','pt'].includes(lang))throw Error('Use en or pt')
const file=slug+'.'+lang+'.md', path='drafts/'+file
const existing=loadPosts(false).find(p=>p.slug===slug)
if(existing?.body[lang])throw Error('This language is already published')
if(action==='new'){
  mkdirSync('drafts',{recursive:true})
  const header=stringify({
    title:slug.replaceAll('-',' '),
    date:existing?.date||new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Recife'}).format(new Date()),
    tag:existing?.tag||'philosophy',
    topic:existing?.topic[lang]|| (existing&&existing.tag!=='philosophy'?existing.tag:(lang==='pt'?'Filosofia':'Philosophy'))
  })
  writeFileSync(path,'---\n'+header+'---\n\n',{flag:'wx'})
  console.log('Local draft created at '+path)
}else if(action==='ready'){
  const p=readPost(path)
  if(!p.md.trim()||p.draft)throw Error('Write the essay and remove draft: true first')
  if(existing&&(p.date!==existing.date||p.tag!==existing.tag))throw Error('Match the original date and tag')
  writeFileSync('content/'+file,readFileSync(path),{flag:'wx'})
  unlinkSync(path)
  console.log('Ready at content/'+file+'. Review and push to site-source to publish.')
}else throw Error('Use npm run new or npm run ready')
