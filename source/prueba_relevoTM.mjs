// node source/prueba_relevoTM.mjs
// En la terminal el bus cambia de letrero: quien espera en el andén ve llegar
// el servicio que sale de ahí, no solo el que termina.
import assert from 'node:assert/strict'
import {flotaTM} from '../dist/flotaTM.js'
import {servicio} from '../dist/marchaTM.js'

const obj=()=>({visible:false,parent:null,removeFromParent(){},position:{set(){}},rotation:{set(){}}})
const pintados=new Map()
const crear=(_,rotulo)=>{
 const grupo=obj();pintados.set(grupo,rotulo)
 return {grupo,animar(){},interior(){},anunciar(r){pintados.set(grupo,r)}}
}
const F=flotaTM({add(){}},crear,()=>0,()=>0)

// Cada ruta que arranca donde termina otra se anuncia allá.
const relevos=F.red.filter(r=>r.relevo)
assert.ok(relevos.length>=10,'relevos: '+relevos.length)
for(const r of relevos){
 const fin=r.paradas.length
 assert.equal(servicio({r,indice:fin-1}),r,r.nombre+': en camino a la terminal conserva su letrero')
 assert.equal(servicio({r,indice:fin}),r.siguiente,r.nombre+': en la terminal anuncia el siguiente')
}
// La que ya tiene su propia parada en la terminal no cambia antes de tiempo.
for(const r of F.red)if(!r.relevo)assert.equal(servicio({r,indice:r.paradas.length}),r)

const casos={'Portal Sur':['4 Héroes','B12 Portal Norte','K53 Portal Eldorado','S45 C.C. Santafé - Terreros'],
 'Portal 80':['6 Calle 72','H20 Portal Usme'],'Portal Tunal':['3 Corferias']}
for(const [nombre,esperados] of Object.entries(casos)){
 const parada=F.red.flatMap(r=>r.paradas).find(p=>p.nombre===nombre),p={x:parada.x+4,z:parada.z,nivel:3},vistos=new Map()
 for(let i=0;i<15*900&&esperados.some(e=>!vistos.has(e));i++){
  F.actualizar(p,1/15,[])
  for(const {bus:q,nombre:n} of F.detenidos){
   if(n!==nombre||!q.modelo||q.indice<q.r.paradas.length)continue
   const r=pintados.get(q.modelo.grupo)
   assert.equal(r,q.modelo.rotulo,'El letrero pintado es el que lleva la cuenta')
   if(!vistos.has(r))vistos.set(r,Math.round(i/15))
  }
 }
 for(const e of esperados)assert.ok(vistos.has(e),`${nombre}: nadie ve salir ${e}. Se vio ${[...vistos.keys()]}`)
 console.log(nombre,Object.fromEntries(vistos))
}
