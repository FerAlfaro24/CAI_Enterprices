import { StudentAccessEmail } from './StudentAccessEmail'
import { useState } from 'react'
import { Link } from 'react-router'
import { cx } from '../../landing/utils'
import s from '../admin.module.css'
import { formatDate, useAdmin, type DirectoryStudent } from '../state'
import { useAdminModal } from '../useAdminModal'
import { StudentAssignment } from './StudentAssignment'
import { StudentRecordEditor } from './StudentRecordEditor'
import { Avatar, Icon, StatusBadge } from './ui'
function SuspendConfirmation({name,busy,error,onCancel,onConfirm}:{name:string;busy:boolean;error:string;onCancel:()=>void;onConfirm:()=>void}){
 const ref=useAdminModal()
 return <dialog ref={ref} className={s.dialog} aria-label="Confirmar suspensión" onCancel={event=>{event.preventDefault();event.stopPropagation();if(!busy)onCancel()}}><div className={s['dialog-head']}><h2>¿Suspender el acceso de {name}?</h2></div><div className={s['dialog-body']}><p>No podrá entrar a la comunidad y se cerrarán sus sesiones. Su expediente y contenido se conservan. Esta medida no tiene fecha de finalización; puedes reactivar la inscripción desde su ficha.</p>{error&&<p role="alert" className={s.alert}>{error}</p>}</div><div className={s['dialog-foot']}><button type="button" className={s.btn} disabled={busy} onClick={onCancel}>Cancelar</button><button type="button" className={`${s.btn} ${s['btn--reject']}`} disabled={busy} onClick={onConfirm}>{busy?'Suspendiendo…':'Confirmar suspensión'}</button></div></dialog>
}
function StudentDetail({student,onClose}:{student:DirectoryStudent;onClose:()=>void}){
 const ref=useAdminModal(),{dispatch,announce,connection}=useAdmin(),[tab,setTab]=useState('resumen'),[confirm,setConfirm]=useState(false)
 const account=connection?.students.find(item=>item.id===student.id),restriction=account?.restriction,manualSuspension=account?account.status==='suspendido':student.status==='suspendido'
 const close=()=>{if(!connection?.busy)onClose()}
 const suspend=async()=>{if(connection){if(await connection.mutate({type:'suspend',id:student.id}))onClose()}else{dispatch({type:'suspend',id:student.id});announce(`${student.name} suspendido.`);onClose()}}
 return <dialog ref={ref} className={s.dialog} aria-labelledby="student-dialog-title" onCancel={event=>{event.preventDefault();close()}}>
 <header className={s['dialog-head']}><Avatar name={student.name}/><div><h2 id="student-dialog-title">{student.name}</h2><p>{student.id} · Alumno desde {formatDate(student.joinedAt)}</p></div><button type="button" className={s['icon-btn']} disabled={connection?.busy} aria-label="Cerrar ficha" onClick={close}><Icon name="close"/></button></header>
 <div className={s['dialog-body']}><div className={s.hubTabs} role="group" aria-label="Apartados de la ficha">{Object.entries({resumen:'Cuenta y acceso',grupo:'Clase',expediente:'Expediente privado'}).map(([id,label])=><button key={id} type="button" aria-pressed={tab===id} onClick={()=>setTab(id)}>{label}</button>)}</div>
 {tab==='resumen'&&<><div className={s.studentAccessState}><Icon name={manualSuspension||restriction?'lock':'check'} size={23}/><div><strong>{manualSuspension||restriction?'Acceso suspendido':account?.accountStatus==='activada'?'Cuenta lista para entrar':'Inscripción aprobada · Falta activar la cuenta'}</strong><p>{manualSuspension?'La inscripción fue suspendida desde la ficha del alumno.':restriction?'Hay una medida de moderación vigente.':account?.accountStatus==='activada'?'Puede entrar con su contraseña o con Google si está vinculado.':'Envía el enlace de activación y comprueba su estado de entrega.'}</p></div></div>
 {restriction&&<div className={s.archiveNotice}><strong>Suspensión por moderación</strong><p>{restriction.reason}</p><p>{restriction.expiresAt?'Finaliza: '+new Date(restriction.expiresAt).toLocaleString('es-MX'):'Duración: permanente'}</p><Link to="/admin/comunidad?vista=suspensiones" onClick={close}>Gestionar suspensiones →</Link>{manualSuspension&&<p>Para recuperar el acceso se deben resolver ambas medidas: inscripción y moderación.</p>}</div>}
 <dl className={s.details}><dt>Clase</dt><dd>{student.program}</dd><dt>Estado de inscripción</dt><dd><StatusBadge status={account?.status??student.status}/></dd><dt>Publicaciones compartidas</dt><dd>{student.posts}</dd>{student.guardianConsent!==undefined&&<><dt>Autorización histórica del tutor</dt><dd>{student.guardianConsent==='recibida'?'Recibida':'Pendiente del registro anterior'}</dd></>}</dl>
 {account&&connection&&<StudentAccessEmail student={account} busy={connection.busy||Boolean(restriction)} onManual={async()=>{if(await connection.invite(account.id))onClose()}} onReload={connection.refresh} onError={connection.handleFailure}/>}
 </>}
 {tab==='grupo'&&account&&<StudentAssignment key={`${account.id}-${account.revision}`} student={account} onSaved={onClose}/>}
 {tab==='expediente'&&account&&<StudentRecordEditor key={account.id} studentId={account.id}/>}
 {connection?.error&&!confirm&&<p role="alert" className={s.alert}>{connection.error}</p>}</div>
 <footer className={s['dialog-foot']}><button type="button" className={s.btn} disabled={connection?.busy} onClick={close}>Cerrar ficha</button>{manualSuspension?<button type="button" className={cx(s.btn,s['btn--approve'])} disabled={connection?.busy} onClick={async()=>{if(connection){if(await connection.mutate({type:'reactivate',id:student.id}))onClose()}else{dispatch({type:'reactivate',id:student.id});onClose()}}}>Reactivar inscripción</button>:!restriction&&<button type="button" className={cx(s.btn,s['btn--reject'])} disabled={connection?.busy} onClick={()=>setConfirm(true)}><Icon name="lock" size={16}/>Suspender acceso</button>}</footer>
 {confirm&&<SuspendConfirmation name={student.name} busy={connection?.busy??false} error={connection?.error??''} onCancel={()=>setConfirm(false)} onConfirm={()=>{void suspend()}}/>}</dialog>
}
export function StudentDialog({student,onClose}:{student:DirectoryStudent|null;onClose:()=>void}){return student?<StudentDetail key={student.id} student={student} onClose={onClose}/>:null}
