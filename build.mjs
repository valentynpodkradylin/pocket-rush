const bundle=async params=>(await import('esbuild')).build(params)
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const out='./index.html'
const txt=f=>read(f,'utf8')
const data=f=>read(f).toString('base64')
const js=await bundle({absWorkingDir:process.cwd(),entryPoints:['game.js'],bundle:true,format:'iife',platform:'browser',target:'es2020',minify:true,write:false,legalComments:'inline'})
const fonts=['latin','cyrillic'].flatMap(set=>['exo-2','russo-one'].map((font,i)=>{
 const file='node_modules/@fontsource/'+font+'/files/'+font+'-'+set+(i?'-400-normal':'-900-italic')+'.woff2'
 return '@font-face{font-family:'+(i?'Russo':'Exo')+';src:url(data:font/woff2;base64,'+data(file)+') format("woff2");unicode-range:'+(set==='latin'?'U+0000-03FF,U+2000-206F':'U+0400-052F')+'}'
})).join('')
const licenses=['three','@fontsource/russo-one','@fontsource/exo-2'].map(n=>txt('node_modules/'+n+'/LICENSE')).join('\n')
const library=["worn_asphalt_diff_1k.jpg","worn_asphalt_nor_gl_1k.jpg","sparse_grass_diff_1k.jpg","wooden_floor_02_diff_1k.jpg","wooden_floor_02_nor_gl_1k.jpg","brick_wall_09_diff_1k.jpg","brick_wall_09_nor_gl_1k.jpg","kloppenheim_05_puresky_2k.hdr","rosendal_park_sunset_puresky_1k.hdr"]
const scans=library.map(file=>file.endsWith('.hdr')?
 '<script id="'+(file.startsWith("rosendal")?"sunset":"daylight")+'" type="application/octet-stream">'+data(file)+'</script>':
 '<img class="scan" id="'+file.split('_1k.')[0]+'" hidden src="data:image/jpeg;base64,'+data(file)+'">').join('')
const html=txt('page.html').replace('/*css*/',()=>txt('style.css').replace('@postcards@',data('postcards.jpg'))).replace('@logo@',()=>txt('logo.svg')).replace('@cover@','data:image/png;base64,'+data('cover.png'))
write(out,'<!doctype html><html lang="ru"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>Pocket Rush • RC Racing</title><style>'+fonts+'</style></head><body>'+html+scans+'<img id="atlas" hidden src="data:image/png;base64,'+data('boxes.png')+'"><script>'+js.outputFiles[0].text+'</script><!--\n'+licenses+'\n--></body></html>')
console.log('Built '+out)
