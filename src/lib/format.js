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
