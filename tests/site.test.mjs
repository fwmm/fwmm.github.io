import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,copyFileSync,cpSync,rmSync,readFileSync,existsSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
test('Draft isolation, single language, math, translation, withdrawal and feeds',t=>{
  const tmp=mkdtempSync('./.test-')
  t.after(()=>rmSync(tmp,{recursive:true,force:true}))
  for(const f of ['build.mjs','post.mjs','posts.mjs','about.pt.md','about.en.md','favicon-32x32.png'])copyFileSync(f,tmp+'/'+f)
  for(const f of ['assets','content'])cpSync(f,tmp+'/'+f,{recursive:true})
  const run=(...args)=>execFileSync(process.execPath,args,{cwd:tmp})
  const read=f=>readFileSync(tmp+'/'+f,'utf8')
  const file='proof-of-time'
  function prepare(lang){
    run('post.mjs','new',file,lang)
    const name='drafts/'+file+'.'+lang+'.md'
    writeFileSync(tmp+'/'+name,read(name)+'A formula $x^2$.[^one]\n\n$$\n\\frac{a}{b}\n$$\n\n[^one]: Note\n')
  }
  prepare('pt')
  run('build.mjs','--preview')
  assert.match(read('.preview/pt/proof-of-time.html'),/Rascunho/)
  run('build.mjs')
  assert.doesNotMatch(read('public/index.html')+read('public/feed.xml')+read('public/sitemap.xml'),/proof-of-time/)
  assert.ok(!existsSync(tmp+'/public/pt/proof-of-time.html'))
  run('post.mjs','ready',file,'pt')
  run('build.mjs')
  assert.match(read('public/index.html'),/href="pt\/proof-of-time.html"/)
  assert.match(read('public/feed.xml'),/proof-of-time/)
  assert.doesNotMatch(read('public/feed-en.xml'),/proof-of-time/)
  const html=read('public/pt/proof-of-time.html')
  for(const fragment of ['class="katex"','katex-display','note-one','../assets/math/katex.min.css','../index.html#archive'])assert.ok(html.includes(fragment),fragment)
  assert.ok(existsSync(tmp+'/public/assets/math/katex.min.css'))
  prepare('en')
  run('post.mjs','ready',file,'en')
  run('build.mjs')
  assert.match(read('public/proof-of-time.html'),/href="pt\/proof-of-time.html"/)
  assert.match(read('public/feed-en.xml'),/proof-of-time/)
  const en='content/proof-of-time.en.md'
  writeFileSync(tmp+'/'+en,read(en).replace('---','---\ndraft: true'))
  run('build.mjs')
  assert.ok(!existsSync(tmp+'/public/proof-of-time.html'))
  assert.doesNotMatch(read('public/feed-en.xml'),/proof-of-time/)
})
