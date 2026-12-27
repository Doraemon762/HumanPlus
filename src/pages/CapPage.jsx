import {translate, useSiteLanguage} from '../i18n'
import OptimizedImage from '../components/ui/OptimizedImage'
import Reveal from '../components/ui/Reveal'
import '../components/products/StrapZeroHero.css'
import './CapPage.css'

const specifications = [
  ['Sensor', '6-axis IMU'],
  ['Sampling rate', '30 Hz by default, adjustable'],
  ['Data output', 'Quaternions and video'],
  ['Video format', 'MKV'],
  ['Video resolution', '3840 × 1200 at 30 fps'],
  ['Field of view', 'H: 135° · V: 98° · D: 175°'],
  ['Interface', 'USB 3.0 High Speed'],
  ['Shutter', 'Global shutter'],
  ['Camera dimensions', '94 × 30 × 33 mm'],
  ['Accelerometer range', '±16 g / ±2 g'],
  ['Gyroscope range', '±15.625 dps / ±2000 dps'],
]

export default function CapPage() {
  useSiteLanguage()
  return <div className="cap-page pulse-page">
    <section className="pulse-hero cap-hero">
      <Reveal><h1>{translate("CAP")}</h1><p className="pulse-lead">{translate("Capture a first-person view")}<br />{translate("Record motion in sync")}</p><p className="pulse-sub">{translate("Synchronized stereo cameras and IMUs")}<br />{translate("Record first-person video and head pose")}</p><a className="pulse-contact" href="#/contact">{translate("Contact Us ↗")}</a></Reveal>
      <OptimizedImage sizes="(max-width: 1023px) 70vw, 35vw" src="images/products/cap.png" alt={translate("HumanPlus CAP with integrated stereo cameras")} fetchPriority="high" />
    </section>
    <section className="pulse-feature cap-vision">
      <div className="cap-vision-art" aria-hidden="true"><svg viewBox="0 0 500 400" fill="none"><path d="M165 240 30 55h290L165 240Zm170 0L190 55h280L335 240Z" fill="currentColor" opacity=".045"/><path d="M165 240 30 55m135 185L320 55M335 240 190 55m145 185L470 55" stroke="currentColor" opacity=".18"/><rect x="105" y="220" width="290" height="80" rx="28" stroke="currentColor" strokeWidth="3"/><circle cx="165" cy="260" r="22" stroke="currentColor" strokeWidth="3"/><circle cx="335" cy="260" r="22" stroke="currentColor" strokeWidth="3"/><circle cx="165" cy="260" r="8" fill="currentColor" opacity=".4"/><circle cx="335" cy="260" r="8" fill="currentColor" opacity=".4"/></svg><span>{translate("STEREO VISION")}</span></div>
      <Reveal><h2>{translate("Two cameras")}<br />{translate("One perspective")}</h2><p>{translate("Capture synchronized first-person video with stereo vision and a global shutter, supporting 3D reconstruction and wearable sensing research.")}</p><div className="cap-inline-metrics"><div><strong>{translate("30 ")}<small>{translate("fps")}</small></strong><span>{translate("3840 × 1200 video")}</span></div><div><strong>{translate("135")}<small>{translate("°")}</small></strong><span>{translate("Horizontal field of view")}</span></div></div></Reveal>
    </section>
    <section className="pulse-feature pulse-feature--battery cap-inertial">
      <Reveal><h2><em>{translate("6")}<span>{translate(" axes")}</span></em><br /><span className="pulse-feature-line">{translate("Head movement, in sync")}</span></h2><p>{translate("A six-axis IMU captures head orientation alongside first-person video. Record movement while walking, running and turning for pose estimation and human motion research.")}</p></Reveal>
      <div className="cap-feature-art"><OptimizedImage sizes="(max-width: 767px) 90vw, 55vw" src="images/products/cap.png" alt={translate("CAP combines head-mounted stereo cameras with inertial sensing")} loading="lazy" /></div>
    </section>
    <section className="pulse-data cap-capabilities">
      <Reveal><h2>{translate("Ready for everyday capture")}</h2></Reveal>
      <div className="pulse-data-grid">{[
        ['Everyday wear', 'An adjustable ergonomic fit supports comfortable, stable wear during everyday movement.', 'users'],
        ['Rapid deployment', 'A straightforward setup and USB 3.0 interface simplify the capture workflow.', 'hard-drive-upload'],
        ['Real-time recording', 'Record first-person video and head movement in real time, with quaternion and video output.', 'hard-drive-upload'],
      ].map(([title, detail, icon], index) => <Reveal key={title}><div className="pulse-feature-icon-row"><OptimizedImage className="pulse-feature-icon" src={`images/icons/manual/${icon}.svg`} alt={translate("")} aria-hidden="true"/></div><h3>{translate(title)}</h3><p>{translate(detail)}</p></Reveal>)}</div>
    </section>
    <section className="pulse-specs cap-specifications"><Reveal as="h2">{translate("Technical specifications")}</Reveal><dl>{specifications.map(([label, value]) => <div key={label}><dt>{translate(label)}</dt><dd>{translate(value)}</dd></div>)}</dl><a className="pulse-contact" href="#/contact">{translate("Contact Us ↗")}</a></section>
  </div>
}
