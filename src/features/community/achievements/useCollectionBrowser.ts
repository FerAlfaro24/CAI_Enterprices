import { useCallback, useEffect, useRef, useState } from 'react'
import type { LearningCollectionPage, LearningCollectionQuery } from '../../../../server/contracts'
import { learningApi } from '../../local-access/api'
import type { CommunityConnection } from '../connection'

export function useCollectionBrowser(connection: CommunityConnection, enabled: boolean) {
  const [query,setQuery]=useState<LearningCollectionQuery>({q:'',category:'all',status:'all',sort:'recent'})
  const [result,setResult]=useState<{key:string;page:LearningCollectionPage}|null>(null)
  const [loading,setLoading]=useState(false),[error,setError]=useState(''),[revision,setRevision]=useState(0)
  const sequence=useRef(0),lock=useRef(false)
  const handleFailure=connection.handleFailure
  const key=JSON.stringify([connection.user.id,query]), snapshot=connection.achievements.items.map(item=>`${item.id}:${item.revision}:${item.publication?.revision}`).join('|')
  const load=useCallback(async(before=0)=>{
    if(before&&lock.current)return
    const version=++sequence.current;lock.current=true;setLoading(true);setError('')
    try {const page=await learningApi.collection(query,before);if(version===sequence.current)setResult(old=>({key,page:{...page,items:before&&old?.key===key?[...old.page.items,...page.items]:page.items}}))}
    catch(error){if(version===sequence.current){setError((error as Error).message);handleFailure(error)}}
    finally{if(version===sequence.current){lock.current=false;setLoading(false)}}
  },[query,key,handleFailure])
  useEffect(()=>{
    if(!enabled)return
    const version=sequence,locking=lock,timer=setTimeout(()=>{void load()},180)
    return()=>{clearTimeout(timer);version.current++;locking.current=false}
  },[enabled,load,snapshot,revision])
  return {query,setQuery,counts:result?.page.counts,page:result?.key===key?result.page:null,loading,error,more:()=>load(result?.key===key?result.page.nextCursor??0:0),reload:()=>setRevision(old=>old+1)}
}
