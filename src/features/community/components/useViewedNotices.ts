import {useEffect,type RefObject} from 'react'

/** Solo novedades legibles en la bandeja durante un instante; no todas las descargadas. */
export function useViewedNotices(list:RefObject<HTMLUListElement|null>,root:RefObject<HTMLDivElement|null>,signature:string,enabled:boolean,onViewed:(ids:number[])=>void){
 useEffect(()=>{
  if(!enabled||!list.current||!root.current)return
  const elements=[...list.current.querySelectorAll<HTMLElement>('[data-ordinary-unread="true"]')],timers=new Map<Element,ReturnType<typeof setTimeout>>()
  const cancel=(element:Element)=>{clearTimeout(timers.get(element));timers.delete(element)}
  let observer:IntersectionObserver|undefined
  const visibility=()=>{observer?.disconnect();for(const element of elements)cancel(element);if(document.visibilityState==='visible')for(const element of elements)observer?.observe(element)}
  // El contenedor se muestra en el efecto del panel padre; medir después de abrirlo.
  const frame=requestAnimationFrame(()=>{
   const filterHeight=root.current?.querySelector('[data-notice-filters]')?.getBoundingClientRect().height??0
   observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    cancel(entry.target)
    if(entry.isIntersecting&&entry.intersectionRatio>=.6&&document.visibilityState==='visible')timers.set(entry.target,setTimeout(()=>{
     timers.delete(entry.target)
     if(entry.target.isConnected&&document.visibilityState==='visible'&&!document.querySelector('dialog[open]'))onViewed([Number((entry.target as HTMLElement).dataset.noticeId)])
    },600))
   }
   },{root:root.current,rootMargin:`-${filterHeight}px 0px 0px 0px`,threshold:[0,.6,1]})
   visibility();document.addEventListener('visibilitychange',visibility)
  })
  return()=>{cancelAnimationFrame(frame);observer?.disconnect();for(const element of elements)cancel(element);document.removeEventListener('visibilitychange',visibility)}
 },[list,root,signature,enabled,onViewed])
}
