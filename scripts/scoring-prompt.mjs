import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

export const categories = ['mall','hospital','school','park','metro','location']
export const stages = ['collect','evaluate','review']

function instruction(key) {
  const md = readFileSync(new URL('../prompts/scoring/'+key+'.md', import.meta.url),'utf8')
  const blocks = [...md.replaceAll('\r\n','\n').matchAll(/^```text\n([\s\S]+?)\n```$/gm)]
  if (blocks.length!==1) throw Error('指令代码块应恰好一个 '+key)
  return blocks[0][1]
}

export function compose(stage,kind,bundle) {
  if (!stages.includes(stage) || !categories.includes(kind)) throw Error('请指定合法阶段和类别')
  const messages=[instruction(stage),instruction(kind)]
  if (bundle) {
    const needs={collect:['task'],evaluate:['evidencePack'],review:['evidencePack','proposal']}[stage]
    const base=bundle[needs[0]]
    if (!base || base.kind!==kind || base.version!=='Q1') throw Error('缺少输入或类别、版本不符')
    for(const key of needs) {
      const row=bundle[key]
      if (!row || ['version','batch','entityId','kind','scope','asOf'].some(k=>!base[k]||row[k]!==base[k])) {
        throw Error('请检查对象、批次及范围 '+key)
      }
    }
    if(bundle.simulation)messages.push('仅做虚构资料演练。禁止联网，不得发布，只核对已给素材。')
    for(const k of needs)messages.push(k+'\n'+JSON.stringify(bundle[k],null,2))
  }
  return messages.join('\n\n')
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const [stage,kind,path]=process.argv.slice(2)
  const input=path?JSON.parse(readFileSync(path,'utf8')):undefined
  console.log(compose(stage,kind,input))
}
