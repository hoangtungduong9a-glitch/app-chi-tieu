// Định dạng tiền VNĐ: phân cách nghìn bằng dấu chấm, không số lẻ.
export function formatTien(v) {
  const n = Math.round(Number(v) || 0)
  return n.toLocaleString('de-DE')
}

export function formatTienCoDau(v) {
  const n = Math.round(Number(v) || 0)
  return (n < 0 ? '-' : '') + Math.abs(n).toLocaleString('de-DE')
}

// Chuỗi người dùng gõ -> số. Bỏ mọi ký tự không phải chữ số.
export function parseTien(s) {
  const digits = String(s ?? '').replace(/\D/g, '')
  return digits ? parseInt(digits, 10) : 0
}

// Hiển thị lại ô nhập tiền có dấu chấm phân cách.
export function maskTien(s) {
  const n = parseTien(s)
  return n ? n.toLocaleString('de-DE') : ''
}

export function thangHienTai() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function homNay() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function thangCuaNgay(ngay) {
  return String(ngay || '').slice(0, 7)
}

export function nhanThang(thang) {
  const [y, m] = String(thang).split('-')
  return `Tháng ${Number(m)}/${y}`
}

export function dichThang(thang, delta) {
  const [y, m] = String(thang).split('-').map(Number)
  const d = new Date(y, m - 1 + delta, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

const THU_VN = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']

export function nhanNgay(ngay) {
  const [y, m, d] = String(ngay).split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return `${THU_VN[dt.getDay()]}, ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`
}

// ===== Kỳ chi tiêu =====
// Một kỳ bắt đầu từ ngày 10 của tháng và kết thúc hết ngày 9 tháng sau.
// Kỳ được đặt tên theo tháng bắt đầu: kỳ "2026-09" là 10/09/2026 đến 09/10/2026.
export const NGAY_BAT_DAU_KY = 10

function ma(y, m) {
  return `${y}-${String(m).padStart(2, '0')}`
}

export function kyCuaNgay(ngay) {
  const [y, m, d] = String(ngay).split('-').map(Number)
  if (d >= NGAY_BAT_DAU_KY) return ma(y, m)
  const t = new Date(y, m - 2, 1)
  return ma(t.getFullYear(), t.getMonth() + 1)
}

export function kyHienTai() {
  return kyCuaNgay(homNay())
}

export function ngayDauKy(ky) {
  return `${ky}-${String(NGAY_BAT_DAU_KY).padStart(2, '0')}`
}

export function ngayCuoiKy(ky) {
  const [y, m] = String(ky).split('-').map(Number)
  const d = new Date(y, m, NGAY_BAT_DAU_KY - 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function nhanKhoangKy(ky) {
  const dd = (s) => s.slice(8, 10) + '/' + s.slice(5, 7)
  return `${dd(ngayDauKy(ky))} – ${dd(ngayCuoiKy(ky))}`
}

// Toàn bộ các ngày trong kỳ, theo thứ tự tăng dần.
export function cacNgayTrongKy(ky) {
  const [y, m] = String(ky).split('-').map(Number)
  const dau = new Date(y, m - 1, NGAY_BAT_DAU_KY)
  const cuoi = new Date(y, m, NGAY_BAT_DAU_KY - 1)
  const ds = []
  for (let d = new Date(dau); d <= cuoi; d.setDate(d.getDate() + 1)) {
    ds.push(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    )
  }
  return ds
}

// Số tiền rút gọn cho ô lịch: 150k, 8,5tr.
export function formatGon(v) {
  const n = Math.round(Number(v) || 0)
  if (n === 0) return ''
  const dau = n < 0 ? '−' : '+'
  const a = Math.abs(n)
  if (a >= 1000000) {
    const tr = a / 1000000
    return dau + (tr >= 10 ? String(Math.round(tr)) : tr.toFixed(1).replace('.', ',')) + 'tr'
  }
  if (a >= 1000) return dau + Math.round(a / 1000) + 'k'
  return dau + a
}

// Gõ tắt số tiền: 50k = 50.000, 1tr2 = 1.200.000, 2tr = 2.000.000, 50k5 = 50.500.
export function parseTienTat(bieuThuc) {
  const s = String(bieuThuc || '').toLowerCase().replace(/[^0-9ktr]/g, '')
  if (!s) return 0

  const phanLe = (chuoi, soChuSo) =>
    chuoi ? parseInt(chuoi.slice(0, soChuSo).padEnd(soChuSo, '0'), 10) : 0

  let m = s.match(/^(\d*)tr(\d*)$/)
  if (m) return (m[1] ? parseInt(m[1], 10) : 0) * 1000000 + phanLe(m[2], 6)

  m = s.match(/^(\d*)k(\d*)$/)
  if (m) return (m[1] ? parseInt(m[1], 10) : 0) * 1000 + phanLe(m[2], 3)

  const so = s.replace(/\D/g, '')
  return so ? parseInt(so, 10) : 0
}

// Hiển thị lại biểu thức đang gõ: số thuần thì chấm phân cách, có k/tr thì giữ nguyên.
export function hienBieuThuc(bieuThuc) {
  const s = String(bieuThuc || '')
  if (!s) return ''
  if (/[ktr]/i.test(s)) return s
  return maskTien(s)
}

// Xếp danh mục theo tần suất dùng gần đây, hay dùng nhất lên đầu.
export function xepDanhMucTheoTanSuat(danhMuc, giaoDich, loai, soGanNhat = 40) {
  const gan = giaoDich
    .filter((g) => g.loai === loai)
    .sort((a, b) => b.ngay.localeCompare(a.ngay))
    .slice(0, soGanNhat)
  const diem = {}
  for (const g of gan) diem[g.danhMucId] = (diem[g.danhMucId] || 0) + 1
  return danhMuc.filter((d) => d.loai === loai).sort((a, b) => (diem[b.id] || 0) - (diem[a.id] || 0))
}

// ===== Thiết yếu và Muốn =====
// Nhóm của một khoản chi: lấy theo giao dịch nếu có ghi đè, nếu không thì theo danh mục.
export function nhomCuaGiaoDich(gd, danhMucMap) {
  if (gd.loai !== 'chi') return null
  if (gd.nhom === 'thietyeu' || gd.nhom === 'muon') return gd.nhom
  return danhMucMap[gd.danhMucId]?.nhom || 'thietyeu'
}

export const TEN_NHOM = { thietyeu: 'Thiết yếu', muon: 'Muốn' }

// Chia tổng chi của một danh sách giao dịch thành hai nhóm.
export function chiaNhom(giaoDich, danhMucMap) {
  let thietYeu = 0
  let muon = 0
  for (const g of giaoDich) {
    if (g.loai !== 'chi') continue
    if (nhomCuaGiaoDich(g, danhMucMap) === 'muon') muon += g.soTien
    else thietYeu += g.soTien
  }
  return { thietYeu, muon, tong: thietYeu + muon }
}
