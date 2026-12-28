// node source/prueba_bajadaTM.mjs
// Con un punto marcado, el tablero dice qué bus acerca y en qué parada bajarse.
import assert from 'node:assert/strict'
import {bajada} from '../dist/bajadaTM.js'
import {recorridosTM} from '../dist/recorridosTM.js'

const r=recorridosTM.find(r=>r.ruta==='B12'&&r.destino==='Portal Norte'),n=r.paradas.length
const cerca=s=>[s.x+60,s.z]
assert.equal(bajada(r,0,null),null,'sin marca no se sugiere nada')
for(let i=1;i<n;i++)assert.equal(bajada(r,0,cerca(r.paradas[i]))?.i,i,'la parada junto a la marca: '+r.paradas[i].nombre)
for(let i=1;i<n;i++)assert.equal(bajada(r,i,cerca(r.paradas[i])),null,'ya se llegó: '+r.paradas[i].nombre)
// Quien ya pasó de largo no recibe como consejo devolverse en el mismo bus.
const atras=bajada(r,n-2,cerca(r.paradas[0]))
assert.ok(!atras||atras.metros<Math.hypot(r.paradas[n-2].x-r.paradas[0].x,r.paradas[n-2].z-r.paradas[0].z)*.5)
assert.equal(bajada(r,n-1,cerca(r.paradas[0])),null,'en la última parada no queda nada por delante')
const fin=r.paradas[n-1]
assert.equal(bajada(r,0,[fin.x,fin.z-6000]),null,'una parada a 6 km del punto no sirve')
console.log({paradas:n})
