import { useEffect, useRef, useState } from 'react'
import { useSiteLanguage } from '../../i18n'
import { products } from '../../data/studioProducts'
import { studioExports, weave } from '../../data/weave'
import './MotionZeroSpecs.css'

const suit = products.find(product => product.id === 'weave')
const accuracyRows = [
  ['Static accuracy', '静态精度', weave.static],
  ['Dynamic accuracy', '动态精度', weave.dynamic],
]

// Keep measurements shared. Only labels and units that need localization vary.
const groups = [
  ['Key specifications', '核心参数', [
    ['Sensors', '传感器', `${weave.sensors} × 9-axis MEMS IMUs`, `${weave.sensors} 个九轴 MEMS 惯性传感器`],
    ['Max. output rate', '最高数据输出频率', `${weave.outputHz} Hz`],
    ...accuracyRows,
    ['Wireless range', '无线距离', weave.range],
    ['Battery life per charge', '单次充电续航', `${weave.runtime} h`, `${weave.runtime} 小时`],
    ['Studio file export', 'Studio 文件导出', studioExports],
  ], { photo: 'set', src: suit.image, alt: suit.alt }],
  ['Sensors and tracking', '传感器与追踪', [
    ['Sensor model', '传感器型号', 'EMO086'],
    ['Sensor dimensions', '传感器尺寸', '13 × 22 × 7.5 mm'],
    ...accuracyRows,
    ['Accelerometer range', '加速度计量程', '±8 g'],
    ['Gyroscope range', '陀螺仪量程', '±2,000°/s'],
    ['Max. internal sampling rate', '最高内部采样频率', `${weave.samplingHz} Hz`],
    ['Finger tracking', '手指追踪', 'Not supported', '不支持'],
  ], { photo: 'imu', alt: ['Inertial sensor inside the garment', '衣内惯性传感器特写'] }],
  ['Connectivity', '通信与连接', [
    ['Connection', '通信方式', `${weave.wireless} / USB-C (wired)`, `${weave.wireless} 无线 / USB-C 有线`],
    ['Wireless band', '无线频段', '2400–2483 MHz'],
    ['Latency', '传输延迟', '20 ms wired / 30 ms wireless', '有线 20 ms / 无线 30 ms'],
    ['Wireless receiver', '无线接收器', 'Dedicated USB receiver', '专用 USB 接收器'],
    ['Wired connection', '有线连接', 'Separate USB-C cables for jacket and pants', '上衣和长裤分别通过 USB-C 连接电脑'],
    ['Studio broadcast rate', 'Studio 姿态广播帧率', '1–120 fps (default 60)', '1–120 帧/秒（默认 60）'],
  ], { photo: 'receiver', alt: ['WEAVE USB transceiver and antenna', 'WEAVE 专用 USB 收发器与天线'] }],
  ['Power', '电池与充电', [
    ['Capacity per battery', '单块电池容量', weave.battery],
    ['Battery', '电池', 'Replaceable', '可更换'],
    ['Batteries included', '标配电池', '4 (2 in use, 2 spare)', '4 块（2 用 2 备）'],
    ['Operating voltage', '工作电压', '3.8 V'],
    ['Charging port', '充电接口', 'USB-C'],
    ['Battery dimensions', '电池尺寸', '48 × 32 × 14 mm'],
  ], { photo: 'battery', src: 'images/motion-0/weave-spec-battery-studio.webp', alt: ['Replaceable WEAVE battery and power indicator', 'WEAVE 可更换电池与电量指示灯'] }],
  ['Fabric and care', '面料与保养', [
    ['Composition', '面料成分', ...weave.fabric],
    ['Fit', '版型', 'Relaxed fit with 9 adjustable straps', '宽松版型，9 处绑带可调'],
    ['Height range', '适用身高', '155–185 cm'],
    ['Weight range', '适用体重', '45–75 kg'],
    ['Care', '保养', ...weave.care],
  ], { photo: 'fabric', alt: ['The weave of the fabric seen against the light', '逆光下的面料纹理与缝线'] }],
]

const compactLabels = [
  ['Core', '核心'], ['Sensors', '传感器'], ['Connect', '连接'], ['Power', '电池'], ['Fabric', '面料'],
]

export default function MotionZeroSpecs() {
  const zh = useSiteLanguage() === 'zh'
  const [current, setCurrent] = useState(0)
  const tabs = useRef([])

  useEffect(() => {
    function followSpecLink() {
      const anchor = location.hash.split('#')[2]
      const index = groups.findIndex(([, , , image]) => anchor === 'specs-' + image.photo)
      if (index < 0) return
      setCurrent(index)
      document.getElementById('m0-specs')?.scrollIntoView({ behavior: 'instant' })
    }
    const frame = requestAnimationFrame(followSpecLink)
    window.addEventListener('hashchange', followSpecLink)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('hashchange', followSpecLink)
    }
  }, [])

  function onTabKey(event) {
    const next = {
      ArrowLeft: (current + groups.length - 1) % groups.length,
      ArrowRight: (current + 1) % groups.length,
      Home: 0,
      End: groups.length - 1,
    }[event.key]
    if (next == null) return
    event.preventDefault()
    setCurrent(next)
    tabs.current[next]?.focus({ preventScroll: true })
  }

  return (
    <section id="m0-specs" className="mzs-section mzs-browser" aria-labelledby="weave-specs-heading">
      <header className="mzs-header">
        <h2 id="weave-specs-heading">{zh ? '技术参数' : 'Technical specifications'}</h2>
        <div className="mzs-tabs" role="tablist" aria-labelledby="weave-specs-heading" onKeyDown={onTabKey}>
          {groups.map(([title, cn], index) => (
            <button key={title} type="button" role="tab" id={'mzs-tab-' + index}
              ref={node => { tabs.current[index] = node }}
              aria-controls={'mzs-panel-' + index} aria-selected={current === index}
              aria-label={zh ? cn : title} tabIndex={current === index ? 0 : -1}
              onClick={() => setCurrent(index)}>
              <span className="mzs-full">{zh ? cn : title}</span>
              <span className="mzs-short">{compactLabels[index][zh ? 1 : 0]}</span>
            </button>
          ))}
        </div>
      </header>
      <div className="mzs-panels">
        {groups.map(([title, , rows, { photo, src, alt }], index) => (
          <div key={title} className="mzs-panel" role="tabpanel" id={'mzs-panel-' + index}
            aria-labelledby={'mzs-tab-' + index} aria-hidden={current !== index}
            tabIndex={current === index ? 0 : -1}>
            <div className={`mzs-photo mzs-photo-${photo}`}>
              <img src={src ?? `images/motion-0/weave-spec-${photo}.webp`}
                alt={alt[zh ? 1 : 0]} loading="lazy" />
            </div>
            <dl className="mzs-grid" data-count={rows.length}>
              {rows.map(([label, labelZh, value, valueZh = value]) => (
                <div key={label}>
                  <dt>{zh ? labelZh : label}</dt>
                  <dd>{zh ? valueZh : value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  )
}
