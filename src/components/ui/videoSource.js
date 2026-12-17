import manifest from '../../data/media-manifest.json'
import { mediaKey } from './OptimizedImage'
export function mediaProfile() {
 const connection = navigator.connection
 const slow = connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || '') || (connection?.downlink > 0 && connection.downlink < 2)
 return slow ? 'slow' : window.matchMedia('(max-width:767px)').matches ? 'mobile' : 'desktop'
}
export default function videoSource(src) {
 const key = mediaKey(src)
 const entry = manifest.videos[key]
 // A transient bandwidth estimate otherwise locks the full-screen hero to 540p.
 if (key === 'videos/home/hero-laundry.mp4' && window.matchMedia('(min-width:768px)').matches && !navigator.connection?.saveData) {
   return entry?.desktop?.src || src
 }
 return entry?.[mediaProfile()]?.src || entry?.mobile?.src || src
}
