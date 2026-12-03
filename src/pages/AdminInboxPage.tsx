import { Navigate, useSearchParams } from 'react-router'
import { ContactInbox } from '../features/admin/components/ContactInbox'
import s from '../features/admin/admin.module.css'
export function AdminInboxPage(){
 const [params]=useSearchParams()
 if(params.get('bandeja')==='avisos')return <Navigate to="/admin/configuracion?seccion=avanzado" replace/>
 return <><header className={s['page-head']}><div><p className={s.eyebrow}>CONTACTO Y SEGUIMIENTO</p><h1 className={s['page-title']}>Consultas</h1><p className={s['page-lead']}>Atiende los mensajes que llegan desde el sitio de CAI y registra su seguimiento.</p></div></header><section className={s.card}><ContactInbox/></section></>
}
