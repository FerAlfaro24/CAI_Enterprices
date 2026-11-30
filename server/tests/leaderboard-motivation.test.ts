import test from 'node:test'
import assert from 'node:assert/strict'
import {leaderboardMotivation} from '../../shared/leaderboard-motivation.ts'
import type {LeaderboardWindow} from '../contracts.ts'
const base:LeaderboardWindow={period:'week',startDay:'2026-11-23',endDay:'2026-11-30',participants:10,me:{rank:5,points:265},entries:[295,285,278].map((points,index)=>({rank:index+1,points,tied:false,member:{id:'member-'+index,displayName:'Persona de prueba '+index,avatarColor:'#BC4833'}}))}
test('Top semanal: distancia real a la tercera persona del podio',()=>assert.equal(leaderboardMotivation(base).headline,'A 13 puntos del #3'))
test('Top semanal: dentro del podio invita al siguiente puesto mejor',()=>assert.equal(leaderboardMotivation({...base,me:{rank:2,points:285}}).headline,'A 10 puntos del #1'))
test('Top semanal: empates conservan el número de puesto real',()=>{
 const tied={...base,entries:base.entries.map((entry,index)=>index===2?{...entry,rank:2,points:285,tied:true}:entry)}
 assert.equal(leaderboardMotivation(tied).headline,'A 20 puntos del #2')
})
test('Top semanal: primer lugar celebra sin inventar una distancia',()=>assert.equal(leaderboardMotivation({...base,me:{rank:1,points:295}}).headline,'¡Lideras la semana!'))
test('Top semanal: sin participación ni podio no inventa una posición',()=>{
 assert.equal(leaderboardMotivation({...base,me:{rank:null,points:0},entries:[]}).headline,'Tu primer punto empieza aquí')
 assert.equal(leaderboardMotivation({...base,me:{rank:2,points:10},entries:[]}).headline,'Tu constancia se nota')
})
test('Top semanal: no muestra distancias negativas si las instantáneas coinciden',()=>assert.equal(leaderboardMotivation({...base,me:{rank:4,points:278}}).headline,'Compartes puntos con el #3'))
