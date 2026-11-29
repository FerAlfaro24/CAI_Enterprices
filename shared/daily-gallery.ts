export function communityDay(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)
}
function hash(value:string){let seed=2166136261;for(const char of value)seed=Math.imul(seed^char.charCodeAt(0),16777619);return seed>>>0}
/** Shuffle only already-authorized gallery records. Stable all day, no new permissions. */
export function dailyGallery<T extends {id:string}>(photos:readonly T[],day:string,count=3):T[]{
  const ordered=[...new Map(photos.map(photo=>[photo.id,photo])).values()].sort((a,b)=>hash(a.id)-hash(b.id)||a.id.localeCompare(b.id))
  if(!ordered.length||count<1)return []
  const size=Math.min(Math.floor(count),ordered.length),dayNumber=Math.floor(Date.parse(day+'T00:00:00Z')/86400000)
  if(!Number.isFinite(dayNumber))return []
  // Circular shuffled deck: no repeats from yesterday when at least 2*size photos exist.
  const start=((dayNumber*size)%ordered.length+ordered.length)%ordered.length
  return Array.from({length:size},(_,index)=>ordered[(start+index)%ordered.length]!).sort((a,b)=>hash(day+a.id)-hash(day+b.id)||a.id.localeCompare(b.id))
}
