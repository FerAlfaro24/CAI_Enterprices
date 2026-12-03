import sky from '../../../assets/community/celestial-sky-v2.webp'
import telescopeArt from '../../../assets/community/celestial-telescope-v2.webp'

/** Decoración sin texto ni datos: la interfaz y su progreso siguen siendo elementos reales. */
export function CelestialLandscape({telescope=false}:{telescope?:boolean}) {
  return <img src={telescope?telescopeArt:sky} width="1536" height="1024" alt="" aria-hidden="true" draggable={false}/>
}

export function ConstellationGlyph({index=0}:{index?:number}) {
  const paths=['20,60 48,15 80,60 20,60','20,65 38,35 75,20 83,62 20,65','18,32 52,14 83,35 70,72 35,78 18,32','18,35 34,14 67,14 85,42 67,78 30,75 18,35']
  const points=paths[index%paths.length]!.split(' ').slice(0,-1)
  return <svg viewBox="0 0 100 90" aria-hidden="true" focusable="false"><polyline points={paths[index%paths.length]} fill="none" stroke="currentColor" strokeWidth="1.5"/>{points.map((point,i)=>{const [x,y]=point.split(',');return <path key={i} transform={`translate(${x} ${y})`} fill="currentColor" d="m0-6 1.7 4.3L6 0 1.7 1.7 0 6-1.7 1.7-6 0-1.7-1.7Z"/>})}</svg>
}
