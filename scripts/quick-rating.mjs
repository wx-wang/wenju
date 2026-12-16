import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {quickRating,sameCase,stages} from '../src/quick-rating.mjs'

export function composeQuick(stage,bundle) {
  const i=stages.indexOf(stage)
  if(i<0)throw Error('未知步骤')
  const blocks=[stage,'rules'].map(key=>{
    const s=readFileSync(new URL('../prompts/scoring/quick/'+key+'.md',import.meta.url),'utf8')
    const body=s.replaceAll('\r\n','\n').match(/```text\n([\s\S]+?)\n```/)
    if(!body)throw Error('指令缺失 '+key)
    return body[1]
  })
  if(bundle) {
    sameCase(bundle,i+1)
    for(const key of [['task'],['evidencePack'],['evidencePack','proposal']][i])
      blocks.push(key+'\n'+JSON.stringify(bundle[key],null,2))
  }
  return blocks.join('\n\n')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [, , action,path]=process.argv
  const bundle=path?JSON.parse(readFileSync(path,'utf8')):undefined
  console.log(action==='score'?JSON.stringify(quickRating(bundle),null,2):composeQuick(action,bundle))
}
