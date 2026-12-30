// WEAVE-0 hardware: technical comparison §5. Studio: user guide §§1–2.
// Device output, sensor sampling and software broadcast rates describe different stages.
export const weave = {
  sensors: 10,
  outputHz: 60,
  samplingHz: 400,
  // Retain the published accuracy figures pending technical confirmation.
  dynamic: '2.0°',
  static: '3.5°',
  range: '10 m',
  wireless: '2.4 GHz BLE',
  battery: '1,500 mAh',
  runtime: '8–10',
  fabric: ['90% nylon, 10% spandex', '90% 锦纶，10% 氨纶'],
  care: ['Do not wash', '不可水洗'],
}

// The current Studio client offers both file exports and a separate live stream.
export const studioExports = 'BVH / FBX'
