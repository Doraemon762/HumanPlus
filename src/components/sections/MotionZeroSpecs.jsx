import { useSiteLanguage } from '../../i18n'
import './MotionZeroSpecs.css'

// WEAVE — HUMANPLUS column and section 5 of the product comparison.
// Keep measurements shared. Only labels and units that need localization vary.
const groups = [
  ['Key specifications', '核心参数', [
    ['Sensors', '传感器', '10 × 9-axis MEMS IMUs', '10 个九轴 MEMS 惯性传感器'],
    ['Output rate', '数据输出频率', '60 Hz'],
    ['Dynamic accuracy', '动态精度', '2.0°'],
    ['Export formats', '导出格式', 'BVH / FBX / CSV'],
    ['Wireless range', '无线距离', '10 m'],
    ['Battery life per charge', '单次充电续航', '8–10 h', '8–10 小时'],
  ]],
  ['Sensors and tracking', '传感器与追踪', [
    ['Sensor model', '传感器型号', 'EMO086'],
    ['Sensor dimensions', '传感器尺寸', '13 × 22 × 7.5 mm'],
    ['Internal sampling rate', '内部采样频率', 'Up to 400 Hz', '最高 400 Hz'],
    ['Static accuracy', '静态精度', '3.5°'],
    ['Accelerometer range', '加速度计量程', '±8 g'],
    ['Gyroscope range', '陀螺仪量程', '±2,000°/s'],
    ['Finger tracking', '手指追踪', 'Not supported', '不支持'],
  ]],
  ['Connectivity', '通信与连接', [
    ['Connection', '通信方式', 'Dedicated 2.4 GHz wireless / wired', '专用 2.4 GHz 无线 / 有线'],
    ['Wireless band', '无线频段', '2400–2483 MHz'],
    ['Latency', '传输延迟', '20 ms wired / 30 ms wireless', '有线 20 ms / 无线 30 ms'],
    ['Receiver / cable', '接收器与线缆', 'Dedicated transceiver / USB-C cable', '专用收发器 / USB-C 数据线'],
    ['PC interface', '电脑接口', 'USB (wireless) / USB-C (wired)', '无线 USB / 有线 USB-C'],
  ]],
  ['Power', '电池与充电', [
    ['Capacity', '电池容量', '1,500 mAh'],
    ['Battery', '电池', 'Replaceable', '可更换'],
    ['Operating voltage', '工作电压', '3.8 V'],
    ['Charging port', '充电接口', 'USB-C'],
    ['Battery dimensions', '电池尺寸', '48 × 32 × 14 mm'],
  ]],
  ['Fabric and care', '面料与保养', [
    ['Main fabric', '主面料', 'Double-layer nylon mini-jacquard hiking fabric with four-way stretch and a fine double-line check', '双层小提花尼龙四面弹双线小方格登山布'],
    ['Composition', '成分', '90% nylon, 10% spandex', '90% 锦纶、10% 氨纶'],
    ['Fabric weight', '面料克重', '140 g/m²'],
    ['Finish', '表面处理', 'Water-repellent finish', '防泼水处理'],
  ]],
]

function SpecTable({ group: [title, cn, rows], zh }) {
  return <table aria-label={zh ? cn : title}>
    <thead><tr>
      <th scope="col">{zh ? '项目' : 'Item'}</th>
      <th scope="col">{zh ? '规格' : 'Details'}</th>
    </tr></thead>
    <tbody>{rows.map(([label, labelZh, value, valueZh = value]) => (
      <tr key={label}>
        <th scope="row">{zh ? labelZh : label}</th>
        <td>{zh ? valueZh : value}</td>
      </tr>
    ))}</tbody>
  </table>
}

export default function MotionZeroSpecs() {
  const zh = useSiteLanguage() === 'zh'
  return (
    <section id="m0-specs" className="mzs-section" aria-labelledby="weave-specs-heading">
      <h2 id="weave-specs-heading">{zh ? '技术参数' : 'Technical specifications'}</h2>
      <SpecTable group={groups[0]} zh={zh} />
      <div className="mzs-more">
        {groups.slice(1).map(group => (
          <details key={group[0]}>
            <summary>{group[zh ? 1 : 0]}</summary>
            <SpecTable group={group} zh={zh} />
            {group[0] === 'Fabric and care' && <div className="mzs-care">
              <h3>{zh ? '清洗与保养' : 'Washing and care'}</h3>
              <p>{zh
                ? '清洗前取出所有电池，清空口袋，只保留衣物自带的电池线。电池和接收器不可水洗。将衣裤叠好放入洗衣袋，用直筒式洗衣机的快洗模式清洗，勿用滚筒式洗衣机。洗后挂起晾干，完全干燥后再收纳'
                : 'Remove all batteries and empty every pocket, leaving only the built-in battery cables in place. Never wash the batteries or receiver. Fold the jacket and pants, place them in a laundry bag, and run a quick cycle in a top-loading, upright tub washer. Do not use a drum washer. Hang to dry completely before storing.'}</p>
            </div>}
          </details>
        ))}
      </div>
    </section>
  )
}
