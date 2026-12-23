// Đọc file sao kê ngân hàng (xls, xlsx, csv) ngay trên máy và phân loại sơ bộ.
// Mỗi ngân hàng một mẫu nên dò cột theo tên tiêu đề, không cố định vị trí.

export function boDau(s) {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

// ===== Tìm cột =====
const LA_SO_DU = /so du|balance/
const COT = {
  no: [/\b(ghi no|phat sinh no|ps no|debit|tien ra|withdrawal)\b/, /^no$/],
  co: [/\b(ghi co|phat sinh co|ps co|credit|tien vao|deposit)\b/, /^co$/],
  tien: [/\b(so tien|amount|phat sinh)\b/],
  ngay: [/ngay (giao dich|gd)|transaction date|tnx date/, /thoi gian|\bngay\b|\bdate\b/],
  noiDung: [/noi dung|dien giai|description|details?\b|remark/, /mo ta|chi tiet|ghi chu/]
}

function timTrongDong(o) {
  const kq = {}
  const daDung = new Set()
  for (const [ten, mau] of Object.entries(COT)) {
    for (const re of mau) {
      const i = o.findIndex((t, k) => t && !daDung.has(k) && !LA_SO_DU.test(t) && re.test(t))
      if (i >= 0) {
        kq[ten] = i
        daDung.add(i)
        break
      }
    }
  }
  const coTien = (kq.no !== undefined && kq.co !== undefined) || kq.tien !== undefined
  return kq.ngay !== undefined && coTien ? kq : null
}

function timCot(dong) {
  for (let r = 0; r < Math.min(dong.length, 60); r++) {
    const o = dong[r].map(boDau)
    // Tiêu đề hai tầng, ví dụ "Phát sinh" ở trên, "Nợ" và "Có" ở dưới.
    const duoi = (dong[r + 1] || []).map(boDau)
    const gop = Array.from({ length: Math.max(o.length, duoi.length) }, (_, i) =>
      `${o[i] || ''} ${duoi[i] || ''}`.trim()
    )
    const mot = timTrongDong(o)
    const hai = timTrongDong(gop)
    if (hai && hai.no !== undefined && (!mot || mot.no === undefined)) return { cot: hai, tu: r + 2 }
    if (mot) return { cot: mot, tu: r + 1 }
  }
  return null
}

// ===== Đọc giá trị ô =====
export function docNgay(v) {
  let y, m, d
  if (typeof v === 'number') {
    if (v < 30000 || v > 80000) return null
    // Excel lưu ngày thành số ngày kể từ 30/12/1899.
    const t = new Date(Math.floor(v) * 86400000 + Date.UTC(1899, 11, 30))
    ;[y, m, d] = [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]
  } else {
    const s = String(v ?? '')
    let k = s.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/)
    if (k) [y, m, d] = [+k[1], +k[2], +k[3]]
    else {
      k = s.match(/(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})(?!\d)/)
      if (!k) return null
      ;[d, m, y] = [+k[1], +k[2], +k[3] < 100 ? 2000 + +k[3] : +k[3]]
    }
  }
  const t = new Date(y, m - 1, d)
  if (y < 2000 || y > 2100 || t.getMonth() !== m - 1 || t.getDate() !== d) return null
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

// Trả về số nguyên có dấu; bỏ phần lẻ kiểu ".00" mà không nhầm với dấu phân cách nghìn.
export function docTien(v) {
  if (typeof v === 'number') return Math.round(v)
  const s = String(v ?? '').trim()
  const am = /^\(.*\)$/.test(s) || /^[^\d]*[-−]/.test(s) || /-$/.test(s)
  const so = s.replace(/[^\d.,]/g, '').replace(/[.,]\d{1,2}$/, '').replace(/[.,]/g, '')
  return so ? (am ? -1 : 1) * parseInt(so, 10) : 0
}

export function tachGiaoDich(dong) {
  const tim = timCot(dong)
  if (!tim) return null
  const { cot, tu } = tim
  const ds = []
  let coDau = cot.no !== undefined && cot.co !== undefined
  for (const r of dong.slice(tu)) {
    const ngay = docNgay(r[cot.ngay])
    if (!ngay) continue
    let tien
    if (cot.no !== undefined && cot.co !== undefined) {
      tien = Math.abs(docTien(r[cot.co])) - Math.abs(docTien(r[cot.no]))
    } else {
      tien = docTien(r[cot.tien])
      if (tien < 0 || /^\s*\+/.test(String(r[cot.tien]))) coDau = true
    }
    if (!tien) continue
    ds.push({
      ngay,
      tien,
      noiDung: String(r[cot.noiDung] ?? '').replace(/\s+/g, ' ').trim()
    })
  }
  // File chỉ có một cột tiền và không có dấu thì không biết vào hay ra, tạm coi là chi.
  const dem = {}
  return {
    roChieu: coDau,
    ds: ds.map((x) => {
      const loai = coDau && x.tien > 0 ? 'thu' : 'chi'
      const soTien = Math.abs(x.tien)
      const goc = `${x.ngay}|${loai}|${soTien}|${boDau(x.noiDung)}`
      dem[goc] = (dem[goc] || 0) + 1
      // Hai lần chuyển giống hệt nhau trong ngày vẫn là hai khoản khác nhau.
      return { ngay: x.ngay, loai, soTien, noiDung: x.noiDung, sk: `${goc}|${dem[goc]}` }
    })
  }
}

export async function docFileSaoKe(file) {
  const XLSX = await import('xlsx')
  const wb = XLSX.read(await file.arrayBuffer(), { type: 'array', raw: true, codepage: 65001 })
  for (const ten of wb.SheetNames) {
    const dong = XLSX.utils.sheet_to_json(wb.Sheets[ten], { header: 1, raw: true, defval: '' })
    const kq = tachGiaoDich(dong)
    if (kq?.ds.length) return kq
  }
  return null
}

// ===== Phân loại =====
// Chỉ dùng cụm từ rõ nghĩa: nội dung chuyển khoản không dấu nên "cho", "pho", "com" rất dễ nhầm.
const TU_KHOA = [
  ['thu', 't-thuong', /\b(tien thuong|thuong (tet|le|quy|nam))\b/],
  ['thu', 't-luong', /\b((tra|tien|ky|nhan|tt) luong|luong (t|thang|ky) ?\d+|salary)\b/],
  ['chi', 'c-tietkiem', /\b(tiet kiem|gui gop|tich luy)\b/],
  ['chi', 'c-anvat', /\b(an vat|tra sua|tra chanh|highlands|starbucks|phuc long|cafe|ca phe|coffee|banh ngot|kem|do an vat)\b/],
  ['chi', 'c-antoi', /\b(an toi|com toi|bua toi)\b/],
  ['chi', 'c-dilai', /\b(xang|petrolimex|pvoil|grab(?! ?food)|xanh sm|taxi|gui xe|ve xe|sua xe|rua xe|vetc|epass|phi cau duong)\b/],
  ['chi', 'c-ai', /\b(chatgpt|openai|claude|anthropic|gemini|copilot|midjourney|cursor|(goi|tien|mua) ai)\b/],
  ['chi', 'c-dienthoai', /\b(tien dien thoai|nap (the|tien) (dt|dien thoai)|nap dt|cuoc (di dong|dt|dien thoai)|viettel|mobifone|vinaphone|vietnamobile)\b/],
  ['chi', 'c-thuoc', /\b(nha thuoc|quay thuoc|pharmacity|long chau|an khang|tien thuoc|mua thuoc)\b/],
  ['chi', 'c-hieuhi', /\b(dam cuoi|mung cuoi|mung tan gia|phung vieng|vieng|hieu hi|dam gio|thoi noi|mung tuoi)\b/],
  ['chi', 'c-muasam', /\b(mua sam|shopee(?! ?food)|lazada|tiki|tiktok ?shop|quan ao|giay dep|dien may xanh|the gioi di dong)\b/]
]

const TU_THUA = new Set(
  'chuyen khoan tien ck ct den tu toi cho tai tk stk so ma gd ft ref trace nhanh napas ibft mbvcb vcb tcb bidv vietinbank agribank techcombank mbbank ngan hang thanh toan qr qrpay vnpay the ngay luc thang va cua'.split(
    ' '
  )
)

// Các từ đáng kể của nội dung, dùng để nhận ra cùng một người nhận hoặc cửa hàng.
export function tuChinh(noiDung) {
  return [
    ...new Set(
      boDau(noiDung)
        .split(/[^a-z0-9]+/)
        .filter((t) => t.length > 1 && !/\d/.test(t) && !TU_THUA.has(t))
    )
  ]
}

export function giongNhau(a, b) {
  if (!a.length || !b.length) return false
  const chung = a.filter((t) => b.includes(t)).length
  return chung / (a.length + b.length - chung) >= 0.7
}

function cachNgay(a, b) {
  return Math.abs(new Date(a) - new Date(b)) / 86400000
}

// Gắn danh mục, nhóm và đánh dấu khoản đã có trong sổ.
export function phanLoai(ds, giaoDich, danhMuc) {
  const map = Object.fromEntries(danhMuc.filter((d) => !d.an).map((d) => [d.id, d]))
  const daNhap = new Set(giaoDich.map((g) => g.sk).filter(Boolean))
  // Khoản mới ghi gần đây được ưu tiên khi học theo thói quen.
  const lichSu = giaoDich
    .filter((g) => g.ghiChu && map[g.danhMucId])
    .map((g) => ({ g, tu: tuChinh(g.ghiChu) }))
    .reverse()
  // Cùng một khoản có thể vào sổ theo ba đường: gõ tay, ảnh chụp, sao kê.
  const duong = (sk) => (!sk ? 'tay' : sk.startsWith('anh|') ? 'anh' : 'saoke')
  const daGhep = new Set()

  return ds.map((x) => {
    const tu = tuChinh(x.noiDung)
    let danhMucId = ''
    let nhom = null
    // Ba lần gần nhất phải cùng danh mục mới tin, vì nội dung mặc định của ngân hàng
    // ("... chuyen tien") giống nhau cho mọi người nhận.
    const quenDs = lichSu.filter((h) => h.g.loai === x.loai && giongNhau(h.tu, tu)).slice(0, 3)
    const quen = quenDs.every((h) => h.g.danhMucId === quenDs[0].g.danhMucId) ? quenDs[0] : null
    if (quen) {
      danhMucId = quen.g.danhMucId
      nhom = quen.g.nhom || null
    } else {
      const nd = boDau(x.noiDung)
      const khop = TU_KHOA.find(([loai, id, re]) => loai === x.loai && map[id] && re.test(nd))
      if (khop) {
        danhMucId = khop[1]
      }
    }

    let trung = ''
    if (daNhap.has(x.sk)) trung = 'saoke'
    else {
      // Vào sổ bằng đường khác: cùng loại, cùng số tiền, lệch không quá một ngày.
      const tay = giaoDich.find(
        (g) =>
          (!g.sk || duong(g.sk) !== duong(x.sk)) &&
          !daGhep.has(g.id) &&
          g.loai === x.loai &&
          g.soTien === x.soTien &&
          cachNgay(g.ngay, x.ngay) <= 1
      )
      if (tay) {
        daGhep.add(tay.id)
        trung = 'tay'
      }
    }
    return { ...x, danhMucId, nhom, trung, chon: !trung }
  })
}
