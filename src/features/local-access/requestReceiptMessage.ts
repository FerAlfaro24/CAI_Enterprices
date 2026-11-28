import type { Receipt } from '../../../server/contracts'

export function requestReceiptMessage(state: Receipt['receiptEmail']) {
  if (state === 'pending' || state === 'sending') return 'Estamos enviando la confirmación a tu correo. Revisa también la carpeta de spam.'
  if (state === 'accepted') return 'Busca «Recibimos tu solicitud en CAI» en tu correo. Si no aparece en Recibidos, revisa spam.'
  if (state === 'failed') return 'Tu solicitud está guardada. No pudimos enviar la confirmación por correo; si necesitas ayuda, contacta con CAI e indica tu folio.'
  return 'Tu solicitud está guardada. Conserva este folio para cualquier consulta con CAI.'
}
