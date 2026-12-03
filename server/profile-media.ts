import { randomUUID } from 'node:crypto'
import sharp from 'sharp'
import type { Database } from './database.ts'
import { HttpError } from './validation.ts'
import { unrestrictedStudent } from './student-restrictions.ts'

export type ProfileImageKind = 'avatar' | 'cover'
export type PreparedProfileImage = { bytes: Buffer; width: number; height: number } | null | undefined
export const profileMediaBodyLimit = 8_500_000
let processing = 0

export function profileAppearance(db: Database, owner: number) {
  const paths: { avatarPath?: string; coverPath?: string } = {}
  for (const row of db.prepare('SELECT id,kind FROM profile_images WHERE request_id=?').all(owner)) {
    paths[row.kind === 'avatar' ? 'avatarPath' : 'coverPath'] = `/api/local/profile-images/${row.id}`
  }
  return paths
}

export async function prepareProfileImage(value: unknown, kind: ProfileImageKind): Promise<PreparedProfileImage> {
  if (value === undefined || value === null) return value
  if (typeof value !== 'string' || value.length > 4_194_400) throw new HttpError(400, 'Elige una imagen JPEG o PNG de hasta 3 MB.')
  const match = value.match(/^data:image\/(jpeg|png);base64,([A-Za-z0-9+/]+={0,2})$/)
  if (!match) throw new HttpError(400, 'Elige una imagen JPEG o PNG estática.')
  const bytes = Buffer.from(match[2]!, 'base64')
  if (!bytes.length || bytes.length > 3 * 1024 * 1024 || bytes.toString('base64') !== match[2]) throw new HttpError(400, 'La imagen está incompleta o supera 3 MB.')
  if (processing >= 2) throw new HttpError(429, 'Se están preparando otras fotos. Inténtalo de nuevo en unos segundos.')
  processing++
  try {
    const source = sharp(bytes, { failOn: 'warning', limitInputPixels: 12_000_000, animated: false })
    const meta = await source.metadata()
    if (meta.format !== (match[1] === 'jpeg' ? 'jpeg' : 'png') || (meta.pages ?? 1) !== 1) throw Error('format')
    const result = await source.rotate().resize(kind === 'avatar' ? { width: 512, height: 512, fit: 'cover' } : { width: 1600, height: 600, fit: 'cover' }).webp({ quality: 82 }).timeout({ seconds: 8 }).toBuffer({ resolveWithObject: true })
    return { bytes: result.data, width: result.info.width, height: result.info.height }
  } catch { throw new HttpError(400, 'No pudimos procesar la imagen. Usa un JPEG o PNG estático de hasta 12 millones de píxeles.') }
  finally { processing-- }
}

export function sameProfileImage(db: Database, owner: number, kind: ProfileImageKind, value: PreparedProfileImage) {
  if (value === undefined) return true
  const old = db.prepare('SELECT bytes FROM profile_images WHERE request_id=? AND kind=?').get(owner, kind)
  return value === null ? !old : Boolean(old && Buffer.from(old.bytes as Uint8Array).equals(value.bytes))
}

export function storeProfileImages(db: Database, owner: number, images: { avatar: PreparedProfileImage; cover: PreparedProfileImage }) {
  const replaced = Object.keys(images).filter(kind => images[kind as ProfileImageKind] !== undefined)
  const previous = db.prepare('SELECT request_id,kind,length(bytes) AS size FROM profile_images').all()
  const used = previous.reduce((sum, row) => sum + (row.request_id === owner && replaced.includes(String(row.kind)) ? 0 : Number(row.size)), 0)
  const incoming = Object.values(images).reduce((sum, image) => sum + (image?.bytes.length ?? 0), 0)
  if (used + incoming > 100 * 1024 * 1024) throw new HttpError(409, 'Se alcanzó el espacio disponible para fotos de perfil. Consulta con coordinación.')
  for (const kind of ['avatar', 'cover'] as const) {
    const image = images[kind]
    if (image === undefined || sameProfileImage(db, owner, kind, image)) continue
    db.prepare('DELETE FROM profile_images WHERE request_id=? AND kind=?').run(owner, kind)
    if (image) db.prepare('INSERT INTO profile_images VALUES (?,?,?,?,?,?)').run(randomUUID(), owner, kind, image.bytes, image.width, image.height)
  }
}

/** Las fotos pertenecen a la comunidad aprobada, nunca a una URL pública anónima. */
export function readProfileImage(db: Database, id: string) {
  const row = db.prepare(`SELECT i.bytes FROM profile_images i JOIN requests r ON r.id=i.request_id JOIN students s ON s.request_id=r.id
    WHERE i.id=? AND r.status='aprobada' AND s.status='activo' AND ${unrestrictedStudent('r.id')}`).get(id)
  if (!row) throw new HttpError(404, 'La foto de perfil no está disponible.')
  return row.bytes as Uint8Array
}
