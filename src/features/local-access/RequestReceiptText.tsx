import { Fragment } from 'react'
import type { Receipt } from '../../../server/contracts'
import { requestReceiptMessage } from './requestReceiptMessage'

export function RequestReceiptText({ state }: { state: Receipt['receiptEmail'] }) {
  return requestReceiptMessage(state).split(/(spam)/i).map((part, i) =>
    /^spam$/i.test(part) ? <strong key={i}>SPAM</strong> : <Fragment key={i}>{part}</Fragment>)
}
