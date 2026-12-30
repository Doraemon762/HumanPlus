// WEAVE-0 hardware: technical comparison §5. Studio: user guide §§1–2.
// Device output, sensor sampling and software broadcast rates describe different stages.
export const weave = {
  sensors: 10,
  outputHz: 60,
  samplingHz: 400,
  // Confirmed against V9. The comparison sheet reverses these labels.
  static: '2.0°',
  dynamic: '3.5°',
  range: '10 m',
  wireless: '2.4 GHz BLE',
  battery: '1,500 mAh',
  runtime: '8–10',
  fabric: ['90% nylon, 10% spandex', '90% 锦纶，10% 氨纶'],
  care: ['Do not wash', '不可水洗'],
}

// Studio user manual, chapter 10. Recording files and motion data are separate exports.
export const studioRecording = 'HPS (.hpmrec)'
export const studioMotion = 'BVH / FBX / CSV'
export const studioExports = `${studioRecording} / ${studioMotion}`
