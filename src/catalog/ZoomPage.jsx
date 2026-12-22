import {useEffect,useState} from 'react'
import { site } from '../data/site'

// The V9 English back cover has contact text baked into the artwork.
// This SVG uses the page's original coordinates at both reader scales.
export function CatalogEmail({page}) {
 if (!page.preview?.endsWith('/1c9be70a1202-read-v2/page-10.webp')) return null
 return (
  <svg viewBox="0 0 960 1349" aria-label={site.email} role="img"
    className="catalog-contact-email">
   <rect x="376" y="1270" width="208" height="23" fill="#e5ded8"/>
   <text x="480" y="1287" fontSize="16" textAnchor="middle" fill="#57534f">{site.email}</text>
  </svg>
 )
}

export default function ZoomPage({page,index}){
 const [loaded,setLoaded]=useState(false)
 useEffect(()=>{
  let active=true
  setLoaded(false)
  const image=new Image();image.fetchPriority='high'
  image.onload=()=>{if(active)setLoaded(true)}
  image.src=page.full
  return()=>{active=false}
 },[page.full])
 return <><img src={loaded?page.full:page.preview} alt={`第${index+1}页放大`} draggable="false" aria-busy={!loaded}/><CatalogEmail page={page}/></>
}
