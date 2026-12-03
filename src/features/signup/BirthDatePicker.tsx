import s from './signup.module.css'

const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

export function BirthDatePicker({ id, value, onChange, error, describedBy }: {
  id: string; value: string; onChange: (value: string) => void; error?: string; describedBy: string
}) {
  const [year = '', month = '', day = ''] = value.split('-')
  const currentYear = new Date().getFullYear()
  const daysIn = (y: string, m: string) => m ? new Date(Date.UTC(Number(y) || 2000, Number(m), 0)).getUTCDate() : 31
  const update = (part: 'year' | 'month' | 'day', next: string) => {
    const y = part === 'year' ? next : year, m = part === 'month' ? next : month
    let d = part === 'day' ? next : day
    if (Number(d) > daysIn(y, m)) d = ''
    onChange([y, m, d].join('-'))
  }
  return <div className={s.birthDate} role="group" aria-label="Fecha de nacimiento">
    <label htmlFor={id}><span>Día</span><select id={id} name="birthDay" autoComplete="bday-day" value={day} onChange={e => update('day', e.target.value)} aria-invalid={Boolean(error)} aria-describedby={describedBy} required>
      <option value="">Día</option>{Array.from({ length: daysIn(year, month) }, (_, i) => <option key={i} value={String(i + 1).padStart(2, '0')}>{i + 1}</option>)}
    </select></label>
    <label htmlFor={id + '-month'}><span>Mes</span><select id={id + '-month'} name="birthMonth" autoComplete="bday-month" value={month} onChange={e => update('month', e.target.value)} aria-invalid={Boolean(error)} aria-describedby={describedBy} required>
      <option value="">Mes</option>{months.map((name, i) => <option key={name} value={String(i + 1).padStart(2, '0')}>{name}</option>)}
    </select></label>
    <label htmlFor={id + '-year'}><span>Año</span><select id={id + '-year'} name="birthYear" autoComplete="bday-year" value={year} onChange={e => update('year', e.target.value)} aria-invalid={Boolean(error)} aria-describedby={describedBy} required>
      <option value="">Año</option>{Array.from({ length: 101 }, (_, i) => <option key={i} value={currentYear - i}>{currentYear - i}</option>)}
    </select></label>
  </div>
}
