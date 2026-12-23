// Chép bộ đọc chữ vào public/ocr để app tự phục vụ, không phải tải từ máy chủ bên ngoài.
import fs from 'node:fs'

const dich = 'public/ocr'
fs.mkdirSync(dich, { recursive: true })
const nguon = [
  'node_modules/tesseract.js/dist/worker.min.js',
  'node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js',
  'node_modules/tesseract.js-core/tesseract-core-simd-lstm.wasm.js',
  'node_modules/tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm.js',
  'node_modules/@tesseract.js-data/vie/4.0.0_best_int/vie.traineddata.gz',
  'node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz'
]
for (const f of nguon) fs.copyFileSync(f, `${dich}/${f.split('/').pop()}`)
