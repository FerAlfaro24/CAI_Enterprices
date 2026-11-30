import test from 'node:test'
import assert from 'node:assert/strict'
import {leaderboardMotivation} from '../../shared/leaderboard-motivation.ts'
import type {LeaderboardWindow} from '../contracts.ts'
const points=[295,285,285,270,260,240,220,200,180,60]
const ranks=[1,2,2,4,5,6,7,8,9,10]
const base:LeaderboardWindow={period:'week',startDay:'2026-11-23',endDay:'2026-11-30',participants:12,me:{rank:11,points:35},entries:points.map((score,index)=>({rank:ranks[index]!,points:score,tied:score===285,member:{id:'member-'+index,displayName:'Persona de prueba '+index,avatarColor:'#BC4833'}}))}
test('Fuera del Top10 compara con la última persona de la lista, no con el podio',()=>assert.equal(leaderboardMotivation(base,'outside').headline,'A 25 puntos del Top 10'))
test('Dentro del Top10 apunta al siguiente puesto mejor, incluso fuera del podio',()=>assert.equal(leaderboardMotivation({...base,me:{rank:5,points:260}},'member-4').headline,'A 10 puntos del #4'))
test('Un empate dentro del Top compara con el siguiente puesto superior real',()=>assert.equal(leaderboardMotivation({...base,me:{rank:2,points:285}},'member-2').headline,'A 10 puntos del #1'))
test('Fuera de la lista con puesto compartido no inventa una entrada al Top',()=>assert.equal(leaderboardMotivation({...base,me:{rank:10,points:60}},'outside').headline,'Igualas el corte del Top 10'))
test('El corte se toma de la décima persona aunque su puesto sea compartido',()=>{
 const entries=base.entries.map((entry,index)=>index===9?{...entry,points:180,rank:9,tied:true}:entry)
 assert.equal(leaderboardMotivation({...base,entries},'outside').headline,'A 145 puntos del Top 10')
})
test('Primer lugar celebra sin inventar una distancia',()=>assert.equal(leaderboardMotivation({...base,me:{rank:1,points:295}},'member-0').headline,'¡Lideras la semana!'))
test('Sin participación o sin lista no inventa una posición',()=>{
 assert.equal(leaderboardMotivation({...base,me:{rank:null,points:0},entries:[]},'outside').headline,'Tu primer punto empieza aquí')
 assert.equal(leaderboardMotivation({...base,entries:[]},'outside').headline,'Tu constancia se nota')
})
test('Una instantánea incoherente no produce una distancia negativa',()=>assert.equal(leaderboardMotivation({...base,me:{rank:11,points:80}},'outside').headline,'Tu constancia se nota'))
