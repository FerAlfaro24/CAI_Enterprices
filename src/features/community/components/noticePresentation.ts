import type {StudentNotice} from '../../../../server/contracts'

/** Presentación de eventos existentes; no deduce identificadores desde el texto del mensaje. */
export function noticePresentation(item:StudentNotice){
 const subject=item.subject.toLocaleLowerCase('es')
 if(item.kind.startsWith('community-welcome:'))return {category:'welcome',destination:'welcome'} as const
 if(item.kind==='announcement')return {category:'announcement',destination:'home'} as const
 if(subject.includes('insignia'))return {category:'badge',destination:'badges'} as const
 if(item.kind==='learning-review')return {category:'learning',destination:'collection'} as const
 if(item.kind==='publication-review')return {category:'learning',destination:'submissions'} as const
 if(subject.includes('comentario'))return {category:'social',destination:'submissions'} as const
 if(['account','security','recovery'].includes(item.kind)||subject.includes('contraseña'))return {category:'account',destination:'account'} as const
 if(subject.includes('inscripción')||subject.includes('solicitud'))return {category:'account',destination:'enrollment'} as const
 return {category:'information',destination:null} as const
}
