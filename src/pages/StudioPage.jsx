import { useEffect, useState } from 'react'
import { ArrowUpRight, ChevronDown, Download } from 'lucide-react'
import { useSiteLanguage } from '../i18n'
import { studioMotion, studioRecording } from '../data/weave'
import './StudioPage.css'

const release = {
  version: '0.1.0.1153',
  date: '2026-12-10',
  bytes: 285106494,
  sha256: '460A779FE5C95059ECB9619833BF1C8FB8A2D27295E78C4AC1CC0066393F646E',
  commit: 'f5b33dd3',
  installer: 'https://dl.humanplusai.cn/releases/0.1.0.1153/HumanPlusStudio-0.1.0.1153-f5b33dd-setup.exe',
  previous: '0.1.0.1146',
  rollback: 'https://dl.humanplusai.cn/releases/0.1.0.1146/HumanPlusStudio-0.1.0.1146-e0299d9-setup.exe',
  guide: 'https://humanplus-ai.feishu.cn/docx/AR1edyAACovpsjx3M08csTPVnbh',
}

function Preview({ t }) {
  const [selected, setSelected] = useState(0)
  const [loadPlayback, setLoadPlayback] = useState(false)
  const [playbackReady, setPlaybackReady] = useState(false)
  const shown = playbackReady ? selected : 0
  const views = [
    ['recording', t('Recording', '实时录制'), t('Recording view with a 3D skeleton after calibration', '录制界面显示标定完成后的三维骨骼模型')],
    ['playback', t('Playback', '动作回放'), t('Playback view with recorded clips and a timeline', '回放界面显示动作片段和时间轴')],
  ]
  return <figure className="studio-preview">
    <div className="studio-screen" id="studio-window">
      {views.map(([file, , alt], i) => (i === 0 || loadPlayback || selected === i) && <img key={file}
        src={'images/studio/' + file + '.png'} width="1442" height="901"
        onLoad={i === 1 ? () => setPlaybackReady(true) : undefined}
        aria-hidden={i !== shown} alt={alt} decoding="async" />)}
    </div>
    <figcaption role="group" aria-label={t('Studio workspace', 'Studio 界面预览')}>
      {views.map(([file, label], i) => <button key={file} type="button" aria-pressed={i === selected}
        aria-controls="studio-window"
        onPointerEnter={() => { if (i === 1) setLoadPlayback(true) }}
        onFocus={() => { if (i === 1) setLoadPlayback(true) }}
        onClick={() => setSelected(i)}>{label}</button>)}
    </figcaption>
  </figure>
}

function ReleaseNotes({ t }) {
  const changes = [
    [t('Recording', '录制与资产'), t('Recording settings are aligned, the position reset icon is back, and selected clips now use consistent highlighting in the Assets panel.', '录制设置字段对齐，恢复录制位置重置图标。资产面板中选中的录制片段采用统一的高亮样式。')],
    [t('Skeletons', '骨骼配置'), t('Import, apply and export XML files for body proportions. Skeleton profiles have their own icon, and joint colors adapt to light and dark themes.', '演员身体比例支持导入、应用和导出骨骼配置 XML 文件。骨骼配置文件有了独立图标，三维视口的骨骼点配色也随深浅主题调整。')],
    [t('BVH and cameras', 'BVH 与镜头'), t('BVH settings open by default and can be collapsed. Simulation builds support JSON camera configurations and single-camera capture.', 'BVH 设置默认展开，可手动折叠。模拟构建支持 JSON 镜头配置和单镜头拍摄。')],
  ]
  return <section className="studio-notes" aria-labelledby="studio-changes">
    <header>
      <h2 id="studio-changes">{t('Release notes', '版本更新')}</h2>
      <p><span>v{release.version}</span><time dateTime={release.date}>{release.date}</time></p>
    </header>
    <div>
      {changes.map(([title, body]) => <section key={title}><h3>{title}</h3><p>{body}</p></section>)}
      <details>
        <summary>{t('Installer details', '安装包信息')}<ChevronDown aria-hidden="true" size={18}/></summary>
        <dl>
          <dt>{t('File size', '文件大小')}</dt><dd>{release.bytes.toLocaleString('en-US')} {t('bytes', '字节')}</dd>
          <dt>{t('Source commit', '源码提交')}</dt><dd><code>{release.commit}</code></dd>
          <dt>SHA-256</dt><dd><code>{release.sha256}</code></dd>
        </dl>
      </details>
      <details>
        <summary>{t('Previous version', '历史版本')}<ChevronDown aria-hidden="true" size={18}/></summary>
        <a className="studio-text-link" href={release.rollback}>
          {t('Download', '下载')} v{release.previous} {t('for Windows x64', 'Windows x64 版')} <Download size={16} aria-hidden="true"/>
        </a>
      </details>
    </div>
  </section>
}

export default function StudioPage() {
  const zh = useSiteLanguage() === 'zh'
  const t = (en, cn) => zh ? cn : en
  // Warm only the download origin. The browser still owns the file transfer.
  useEffect(() => {
    if (navigator.connection?.saveData) return
    const link = document.createElement('link')
    link.rel = 'preconnect'
    link.href = new URL(release.installer).origin
    document.head.append(link)
    return () => link.remove()
  }, [])
  return <div className="studio-page">
    <section className="studio-cover" aria-labelledby="studio-title">
      <div className="studio-intro">
        <h1 id="studio-title">HumanPlus<br />Studio</h1>
        <p>{t(`Calibrate devices, stream poses, and record and replay 3D motion. Export recordings as ${studioRecording} or motion data as ${studioMotion}.`, `支持设备标定、实时姿态广播、动作录制与三维回放。录制文件可导出为 ${studioRecording}，动作数据可导出为 ${studioMotion}。`)}</p>
        <div className="studio-links">
          <a className="studio-download" href={release.installer}>
            <Download size={18} aria-hidden="true"/>{t('Download for Windows', '下载 Windows 版')}
          </a>
          <a className="studio-text-link" href={release.guide} target="_blank" rel="noopener noreferrer">
            {t('Installation guide', '安装指南')}<ArrowUpRight size={17} aria-hidden="true"/>
          </a>
        </div>
        <small><span>v{release.version}</span><span>Windows x64</span><span>{(release.bytes / 1e6).toFixed(1)} MB</span></small>
      </div>
      <Preview t={t} />
    </section>
    <ReleaseNotes t={t} />
  </div>
}
