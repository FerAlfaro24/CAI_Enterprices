import type { Receipt } from '../../../server/contracts'

export function requestReceiptMessage(state: Receipt['receiptEmail']) {
  if (state === 'pending' || state === 'sending') return 'Preparamos el correo «Recibimos tu solicitud en CAI». Revisa también Spam. Aunque no lo veas, tu solicitud quedó guardada; conserva tu folio y no la envíes otra vez.'
  if (state === 'accepted') return 'Busca el correo «Recibimos tu solicitud en CAI» en tu bandeja y en Spam. Esto confirma la recepción, no la aprobación.'
  if (state === 'failed') return 'Tu solicitud sí quedó guardada, pero no pudimos enviar el correo de confirmación. Conserva tu folio y consulta con CAI; no necesitas enviar otra solicitud.'
  return 'Conserva tu folio. La solicitud quedó guardada y está pendiente de revisión por CAI.'
}
