// Đọc ảnh chụp màn hình giao dịch ngân hàng. Mọi thứ chạy trên máy, ảnh không gửi đi đâu.
import { boDau, docNgay } from './saoke.js'

const chuan = (s) => s.normalize('NFC').replace(/\s+/g, ' ').trim()

const NHAN_ND = /^(noi dung( (chuyen (khoan|tien)|giao dich|ck|thanh toan))?|loi nhan|dien giai|mo ta|ghi chu)\b[ :.-]*/
const NHAN_NGUOI =
  /^((ten )?(nguoi|don vi|tai khoan) (thu huong|nhan|huong)|ten (nguoi|tai khoan)( nhan| thu huong)?|chuyen (den|toi)|den|toi|(cua hang|nha cung cap)(?=\s*(:|$)))(?![a-z])[ :.-]*/
const NHAN_KHAC =
  /^(tu|nguoi (chuyen|gui)|tai khoan (nguon|chuyen)|ngan hang|so tien|phi|thoi gian|ngay|ma |so tham chieu|so du|trang thai|loai|hinh thuc|chia se|luu|ve trang|giao dich|thuc hien|hoan (tat|thanh))/

// Giá trị nằm cùng dòng sau nhãn, hoặc ở dòng ngay dưới.
function theoNhan(dong, nhan, hopLe) {
  for (let i = 0; i < dong.length; i++) {
    const k = boDau(dong[i]).match(nhan)
    if (!k) continue
    const cung = dong[i].slice(k[0].length).trim()
    if (hopLe(cung)) return cung
    const duoi = dong[i + 1] || ''
    const d = boDau(duoi)
    if (!cung && hopLe(duoi) && !NHAN_KHAC.test(d) && !NHAN_ND.test(d) && !NHAN_NGUOI.test(d)) return duoi
  }
  return ''
}

function timTien(dong) {
  let tot = null
  dong.forEach((goc, i) => {
    const d = boDau(goc)
    const truoc = boDau(dong[i - 1] || '')
    const re = /([+\-−–]\s?)?(\d{1,3}(?:[.,]\s?\d{3})+|\d{1,3}(?: \d{3})+(?=\s?(?:vnd|d\b|₫))|\d{4,})(?:[.,]\d{2})?\s?(vnd|dong|d\b|₫)?/g
    for (const m of d.matchAll(re)) {
      const coTach = /[.,\s]/.test(m[2])
      if (!m[3] && !coTach) continue
      const soTien = parseInt(m[2].replace(/\D/g, ''), 10)
      if (soTien < 1000 || soTien > 1e11) continue
      let diem = (m[3] ? 3 : 0) + (m[1] ? 2 : 0)
      if (/so tien|tong (tien|cong|thanh toan)/.test(d) || /^so tien|^tong (tien|cong)/.test(truoc)) diem += 3
      if (/so du|\bphi\b|han muc|hotline|\bstk\b|tai khoan|ma giao dich|tham chieu|uu dai|giam gia|hoan tien/.test(d)) diem -= 6
      if (/^(so du|phi\b)/.test(truoc)) diem -= 6
      if (diem > 0 && (!tot || diem > tot.diem)) tot = { diem, soTien, cong: (m[1] || '').includes('+') }
    }
  })
  return tot
}

function timNgay(chu) {
  const d = boDau(chu)
  const k = d.match(/(\d{1,2})\s*(?:thang|thg|th)\.?\s*(\d{1,2})[,\s]*(?:nam)?\s*(20\d{2})/)
  if (k) return docNgay(`${k[1]}/${k[2]}/${k[3]}`)
  for (const m of d.matchAll(/\d{1,2}[-/.]\d{1,2}[-/.]20\d{2}|20\d{2}-\d{1,2}-\d{1,2}/g)) {
    const n = docNgay(m[0])
    if (n) return n
  }
  return null
}

function bam(s) {
  let h = 5381
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0
  return h.toString(36)
}

// Rút số tiền, ngày, người nhận, nội dung từ phần chữ đọc được.
export function tachBienLai(chu, ngayMacDinh) {
  const dong = chu.split('\n').map(chuan).filter(Boolean)
  const tien = timTien(dong)
  const ngay = timNgay(chu)
  const coChu = (s) => /\p{L}{2,}/u.test(s)
  const noiDung = theoNhan(dong, NHAN_ND, coChu)
  let nguoi = theoNhan(dong, NHAN_NGUOI, coChu)
  if (!nguoi) {
    // Không có nhãn thì lấy dòng tên viết hoa đầu tiên không phải người chuyển.
    nguoi =
      dong.find(
        (s, i) =>
          /^\p{Lu}{2,}( \p{Lu}{1,}){1,5}$/u.test(s) &&
          !/^(tu|nguoi (chuyen|gui)|tai khoan (nguon|chuyen))/.test(boDau(dong[i - 1] || '')) &&
          !/bank|ngan hang|vnd|napas|thanh cong|chuyen/.test(boDau(s))
      ) || ''
  }
  const thu =
    !!tien?.cong ||
    // Xét từng dòng: ghép lại thì "Lời nhắn" và "tien dien" thành "nhan tien".
    dong.some((s) => /^(nhan tien|tien vao|ghi co)\b|\b(da|vua) nhan( duoc)? [+\d]/.test(boDau(s)))
  return {
    ngay: ngay || ngayMacDinh,
    doanNgay: !ngay,
    loai: thu ? 'thu' : 'chi',
    soTien: tien?.soTien || 0,
    noiDung: [nguoi, noiDung].filter(Boolean).join(' · '),
    sk: `anh|${bam(boDau(chu))}`
  }
}

// Phóng ảnh về cỡ vừa đọc và chuyển xám, giúp nhận chữ nhỏ trên nền màu.
async function chuanBi(file) {
  const anh = await createImageBitmap(file)
  const tiLe = Math.min(Math.max(1400 / anh.width, 0.5), 2.5)
  const c = document.createElement('canvas')
  c.width = Math.round(anh.width * tiLe)
  c.height = Math.round(anh.height * tiLe)
  const g = c.getContext('2d')
  g.filter = 'grayscale(1)'
  g.drawImage(anh, 0, 0, c.width, c.height)
  anh.close()
  return c
}

export async function docCacAnh(files, ngayCuaFile, onTienDo) {
  const { createWorker } = await import('tesseract.js')
  const goc = new URL(`${import.meta.env.BASE_URL}ocr`, location.href).href
  const w = await createWorker('vie', 1, {
    workerPath: `${goc}/worker.min.js`,
    corePath: goc,
    langPath: goc,
    workerBlobURL: false
  })
  const ds = []
  try {
    for (const [i, f] of files.entries()) {
      onTienDo(i + 1, files.length)
      const hinh = await chuanBi(f)
      const doc = async (cheDo) => {
        await w.setParameters({ tessedit_pageseg_mode: cheDo })
        return tachBienLai((await w.recognize(hinh)).data.text, ngayCuaFile(f))
      }
      // Chế độ 3 tự chia khối; không thấy số tiền thì thử chế độ 11 dò chữ rời rạc.
      let x = await doc('3')
      if (!x.soTien) x = { ...(await doc('11')), sk: x.sk }
      if (!ds.some((y) => y.sk === x.sk)) ds.push({ ...x, anh: URL.createObjectURL(f) })
    }
  } finally {
    await w.terminate()
  }
  return ds
}
