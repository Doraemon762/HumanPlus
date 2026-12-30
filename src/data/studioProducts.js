import { studioExports, weave } from './weave'

export const products = [
  {
    id: 'weave',
    image: 'images/motion-0/weave-suit-final.webp',
    alt: ['Black WEAVE jacket and pants', '黑色 WEAVE 动捕上衣和长裤'],
    category: ['Motion capture suit', '全身动捕服'],
    description: [
      `${weave.sensors} sensors in the jacket and pants deliver full-body motion data at up to ${weave.outputHz} Hz`,
      `上衣和长裤内置 ${weave.sensors} 个惯性传感器，全身动作数据输出频率最高 ${weave.outputHz} Hz`,
    ],
    specs: [
      ['Full-body motion', '全身动作'],
      [`${weave.sensors} IMUs`, `${weave.sensors} 个 IMU`],
      [`Up to ${weave.outputHz} Hz`, `最高 ${weave.outputHz} Hz`],
      [`${studioExports} export in Studio`, `通过 Studio 导出 ${studioExports}`],
    ],
  },
  {
    id: 'link',
    image: 'images/products/pulse-strap-new.png',
    alt: ['LINK sensor on its adjustable strap', 'LINK 传感器与可调节绑带'],
    category: ['Motion capture straps', '绑带式动捕设备'],
    description: [
      'Adjustable straps hold 17 sensors in place to stream full-body motion in real time',
      '可调节绑带固定 17 个传感器，实时传输全身动作数据',
    ],
    specs: [
      ['Full-body motion', '全身动作'],
      ['17 nine-axis IMUs', '17 个九轴 IMU'],
      ['60 Hz', '60 Hz'],
      ['Real-time BVH stream', '实时 BVH 数据流'],
    ],
  },
  {
    id: 'glove',
    image: 'images/products/glove-pro-updated.png',
    alt: ['GLOVE PRO with sensors along each finger', '手指上装有传感器的 GLOVE PRO'],
    category: ['Hand tracking', '手部动捕手套'],
    description: [
      'Track hand and finger movements in real time with 6 sensors per glove or 11 on GLOVE PRO',
      '实时追踪手部和手指动作，标准版每只手套配备 6 个传感器，PRO 版配备 11 个',
    ],
    specs: [
      ['Hand and finger motion', '手部与手指动作'],
      ['6 or 11 IMUs', '6 或 11 个 IMU'],
      ['45 Hz (30 Hz for PRO)', '45 Hz（PRO 版 30 Hz）'],
      ['Acceleration and quaternions', '加速度与四元数'],
    ],
  },
  {
    id: 'cap',
    image: 'images/products/cap.png',
    alt: ['CAP with integrated stereo cameras', '集成双目相机的 CAP'],
    category: ['First-person vision', '第一视角采集帽'],
    description: [
      'Two cameras and a six-axis IMU record first-person stereo video and head movement in sync',
      '两颗摄像头配合六轴 IMU，同步记录第一视角立体视频和头部姿态',
    ],
    specs: [
      ['First-person video and head pose', '第一视角视频与头部姿态'],
      ['Stereo cameras and a six-axis IMU', '双目相机与六轴 IMU'],
      ['30 Hz with 30 fps video', '30 Hz，视频 30 fps'],
      ['MKV video and quaternions', 'MKV 视频与四元数'],
    ],
  },
]
