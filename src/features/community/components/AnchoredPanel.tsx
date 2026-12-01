import {useEffect, useRef, type ReactNode, type RefObject} from 'react'
import s from './account-popovers.module.css'

export type PanelAnchor = RefObject<HTMLButtonElement | null>

/** Panel no modal en la capa superior; conserva los estilos del árbol de comunidad. */
export function AnchoredPanel({anchor,otherAnchor,id,labelledBy,onClose,children,wide=false}:{anchor:PanelAnchor;otherAnchor:PanelAnchor;id:string;labelledBy:string;onClose:()=>void|Promise<unknown>;children:ReactNode;wide?:boolean}) {
 const panel=useRef<HTMLDivElement>(null),close=useRef(onClose)
 useEffect(()=>{close.current=onClose},[onClose])
 useEffect(()=>{
  const element=panel.current,trigger=anchor.current
  if(!element||!trigger)return
  const position=()=>{const rect=trigger.getBoundingClientRect(),view=window.visualViewport;const width=view?.width??innerWidth,height=view?.height??innerHeight;const left=Math.max(12,Math.min(rect.right-element.offsetWidth,width-element.offsetWidth-12));element.style.setProperty('--panel-left',left+'px');element.style.setProperty('--panel-top',Math.min(rect.bottom+10,height-180)+'px')}
  element.showPopover();position();element.focus({preventScroll:true})
  const resize=new ResizeObserver(position);resize.observe(element);resize.observe(trigger)
  const outside=(event:PointerEvent)=>{if(document.querySelector('dialog[open]'))return;const target=event.target as Node;if(!element.contains(target)&&!trigger.contains(target)&&!otherAnchor.current?.contains(target))void close.current()}
  const keyboard=(event:KeyboardEvent)=>{
   if(document.querySelector('dialog[open]'))return
   if(event.key==='Escape'){event.preventDefault();event.stopPropagation();void close.current()}
   if(event.key==='Tab'){
    const controls=[...element.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),[tabindex="0"]')].filter(el=>el.getClientRects().length&&el.tabIndex>=0)
    const first=controls[0],last=controls.at(-1)
    if(!controls.length){event.preventDefault();return}
    if(event.shiftKey&&(document.activeElement===first||document.activeElement===element)){event.preventDefault();last?.focus()}
    else if(!event.shiftKey&&(document.activeElement===last||document.activeElement===element)){event.preventDefault();first?.focus()}
   }
  }
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',keyboard,true);window.addEventListener('resize',position);window.visualViewport?.addEventListener('resize',position)
  return()=>{resize.disconnect();document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',keyboard,true);window.removeEventListener('resize',position);window.visualViewport?.removeEventListener('resize',position);if(element.matches(':popover-open'))element.hidePopover();if(trigger.isConnected&&(element.contains(document.activeElement)||document.activeElement===document.body))trigger.focus({preventScroll:true})}
 },[anchor,otherAnchor])
 return <div ref={panel} id={id} popover="manual" role="dialog" aria-labelledby={labelledBy} tabIndex={-1} className={`${s.panel} ${wide?s.wide:''}`}>{children}</div>
}
