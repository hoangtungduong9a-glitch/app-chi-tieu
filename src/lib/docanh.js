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

const docSo = (s) => parseInt(s.replace(/\D/g, ''), 10)

function timTien(dong) {
  let tot = null
  dong.forEach((goc, i) => {
    const d = boDau(goc)
    const truoc = boDau(dong[i - 1] || '')
    const re = /([+\-−–]\s?)?(\d{1,3}(?:\s?[.,]\s?\d{3})+|\d{1,3}(?: \d{3})+(?=\s?(?:vnd|d\b|₫))|\d{4,})(?:[.,]\d{2})?\s?(vnd|dong|d\b|₫)?/g
    for (const m of d.matchAll(re)) {
      const coTach = /[.,\s]/.test(m[2])
      if (!m[3] && !coTach) continue
      const soTien = docSo(m[2])
      if (soTien < 1000 || soTien > 1e11) continue
      let diem = (m[3] ? 3 : 0) + (m[1] ? 2 : 0)
      // Chữ "VND" nhỏ hay bị đọc hỏng, nên dòng gần như chỉ có một con số cũng được tính.
      if (coTach && d.replace(m[0], '').replace(/\W/g, '').length <= 4) diem += 2
      if (/thanh cong|hoan tat/.test(truoc)) diem += 2
      if (/so tien|tong (tien|cong|thanh toan)/.test(d) || /^so tien|^tong (tien|cong)/.test(truoc)) diem += 3
      if (/so du|\bphi\b|han muc|hotline|\bstk\b|tai khoan|ma giao dich|tham chieu|uu dai|giam gia|hoan tien/.test(d)) diem -= 6
      if (/^(so du|phi\b)/.test(truoc)) diem -= 6
      if (diem > 0 && (!tot || diem > tot.diem)) tot = { diem, soTien, cong: (m[1] || '').includes('+'), o: i }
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

// Giữ nguyên chữ hoa của tên, đưa phần còn lại về không dấu để so với nội dung mặc định.
function boTen(s) {
  const k = s.match(/^((?:\p{Lu}+ )+)(.*)$/u)
  return k ? k[1] + boDau(k[2]) : s
}

// Rút số tiền, ngày, người nhận, nội dung từ phần chữ đọc được.
export function tachBienLai(chu, ngayMacDinh) {
  const dong = chu.split('\n').map(chuan)
  const tien = timTien(dong)
  const oNgay = dong.findIndex((s) => timNgay(s))
  const ngay = oNgay >= 0 ? timNgay(dong[oNgay]) : null
  const coChu = (s) => /\p{L}{2,}/u.test(s)
  let noiDung = theoNhan(dong, NHAN_ND, coChu)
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
  // "TEN MINH chuyen tien" là nội dung mặc định, khoản nào cũng giống nhau nên bỏ đi.
  if (nguoi && /^\p{Lu}+( \p{Lu}+)+ (chuyen (tien|khoan)|ck)$/u.test(boTen(noiDung))) noiDung = ''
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
    sk: `anh|${bam(boDau(chu))}`,
    oTien: tien ? tien.o : -1,
    oNgay
  }
}

// Phóng ảnh về cỡ vừa đọc, chuyển xám và tăng tương phản để xóa hoa văn mờ trên nền.
async function chuanBi(file) {
  const anh = await createImageBitmap(file)
  const tiLe = Math.min(Math.max(1400 / anh.width, 0.5), 2.5)
  const c = document.createElement('canvas')
  c.width = Math.round(anh.width * tiLe)
  c.height = Math.round(anh.height * tiLe)
  const g = c.getContext('2d')
  g.filter = 'grayscale(1) contrast(1.6)'
  g.drawImage(anh, 0, 0, c.width, c.height)
  anh.close()
  return c
}

// Phần dòng từ con số đầu đến con số cuối, bỏ vết bẩn và biểu tượng ở hai đầu.
function vungCoSo(dong) {
  const tu = (dong.words || []).filter((w) => /\d/.test(w.text)).map((w) => w.bbox)
  if (!tu.length) return dong.bbox
  return {
    x0: Math.max(Math.min(...tu.map((b) => b.x0)) - 4, 0),
    x1: Math.max(...tu.map((b) => b.x1)) + 4,
    y0: Math.max(Math.min(...tu.map((b) => b.y0)) - 4, 0),
    y1: Math.max(...tu.map((b) => b.y1)) + 4
  }
}

// Cắt riêng một dòng, đưa về cỡ chữ mà bộ đọc nhận số tốt nhất.
function catDong(hinh, { x0, y0, x1, y1 }) {
  const le = 12
  const cao = y1 - y0
  const tiLe = Math.min(Math.max(60 / cao, 0.4), 1.6)
  const c = document.createElement('canvas')
  c.width = Math.round((x1 - x0) * tiLe) + le * 2
  c.height = Math.round(cao * tiLe) + le * 2
  const g = c.getContext('2d')
  // Lấy màu nền ngay cạnh dòng chữ để viền không thành nét lạ.
  g.drawImage(hinh, x0, Math.max(y0 - 3, 0), 1, 1, 0, 0, c.width, c.height)
  g.drawImage(hinh, x0, y0, x1 - x0, cao, le, le, c.width - le * 2, c.height - le * 2)
  return c
}

export async function docCacAnh(files, ngayCuaFile, onTienDo) {
  const { createWorker } = await import('tesseract.js')
  const goc = new URL(`${import.meta.env.BASE_URL}ocr`, location.href).href
  const tao = (tieng) =>
    createWorker(tieng, 1, {
      workerPath: `${goc}/worker.min.js`,
      corePath: goc,
      langPath: goc,
      workerBlobURL: false
    })
  // Bộ tiếng Việt đọc chữ có dấu nhưng hay nhầm số 3 thành 5 với phông của BIDV,
  // nên dòng số tiền và ngày được đọc lại bằng bộ tiếng Anh.
  const [docChu, docSoLieu] = await Promise.all([tao('vie'), tao('eng')])

  const cacDong = async (w, hinh, cheDo) => {
    await w.setParameters({ tessedit_pageseg_mode: cheDo })
    const { data } = await w.recognize(hinh, {}, { text: true, blocks: true })
    return (data.blocks || [])
      .flatMap((b) => b.paragraphs.flatMap((p) => p.lines))
      .map((d) => ({ chu: d.text.replace(/\n/g, ' '), bbox: d.bbox, vungSo: vungCoSo(d) }))
  }
  const cacSo = (chu) =>
    [...chu.matchAll(/\d{1,3}(?:\s?[.,]\s?\d{3}|\s\d{3})+(?!\d)|\d{4,}/g)].map((m) => docSo(m[0]))

  async function docMot(hinh, cheDo, ngayFile) {
    const [viet, so] = await Promise.all([
      cacDong(docChu, hinh, cheDo),
      cacDong(docSoLieu, hinh, cheDo)
    ])
    const { oTien, oNgay, ...x } = tachBienLai(viet.map((d) => d.chu).join('\n'), ngayFile)
    await docSoLieu.setParameters({ tessedit_pageseg_mode: '7' })
    const docLai = async (d) => (d ? (await docSoLieu.recognize(catDong(hinh, d.vungSo))).data.text : '')
    // Dòng của bộ đọc số nằm cùng độ cao với dòng đã chọn.
    const cungCho = (d) =>
      d && so.find((e) => Math.min(e.bbox.y1, d.bbox.y1) - Math.max(e.bbox.y0, d.bbox.y0) > (d.bbox.y1 - d.bbox.y0) / 2)

    const tienSo = timTien(so.map((d) => chuan(d.chu)))
    const dongTien = viet[oTien] || (tienSo && so[tienSo.o])
    if (dongTien) {
      // Đọc hai lần độc lập: trong cả trang và riêng một dòng. Chỉ khi trùng nhau mới coi là chắc.
      const caTrang = cacSo(cungCho(dongTien)?.chu || '')
      const rieng = cacSo(await docLai(cungCho(dongTien) || dongTien))
      const trung = caTrang.find((v) => v >= 1000 && rieng.includes(v))
      x.nghiNgo = !trung
      x.soTien = trung || caTrang[0] || rieng[0] || x.soTien
    }

    const dongNgay = so.find((d) => timNgay(d.chu))
    const ngay =
      (dongNgay && timNgay(dongNgay.chu)) || (oNgay >= 0 && timNgay(await docLai(viet[oNgay]))) || null
    if (ngay) x.ngay = ngay
    // Bộ tiếng Việt hay nhầm số nên ngày chỉ do nó đọc được thì cần nhìn lại.
    x.doanNgay = !ngay
    return x
  }

  const ds = []
  try {
    for (const [i, f] of files.entries()) {
      onTienDo(i + 1, files.length)
      const hinh = await chuanBi(f)
      // Chế độ 3 tự chia khối; không thấy số tiền thì thử chế độ 11 dò chữ rời rạc.
      let x = await docMot(hinh, '3', ngayCuaFile(f))
      if (!x.soTien) x = { ...(await docMot(hinh, '11', ngayCuaFile(f))), sk: x.sk }
      if (!ds.some((y) => y.sk === x.sk)) ds.push({ ...x, anh: URL.createObjectURL(f) })
    }
  } finally {
    await Promise.all([docChu.terminate(), docSoLieu.terminate()])
  }
  return ds
}
