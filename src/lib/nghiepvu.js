import { homNay } from './format.js'

function chuoiNgay(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`
}

// Ngày thứ n của tháng, nếu tháng không có ngày đó thì lấy ngày cuối tháng.
function ngayTrongThang(nam, thang, ngay) {
  const soNgay = new Date(nam, thang + 1, 0).getDate()
  return new Date(nam, thang, Math.min(ngay, soNgay))
}

// Các kỳ của một khoản định kỳ đã đến hạn mà chưa được ghi hoặc bỏ qua.
export function cacKyDenHan(dk, den = homNay()) {
  if (!dk || !dk.batDau) return []
  const ds = []
  const [by, bm] = dk.batDau.split('-').map(Number)
  const moc = dk.daGhiDen || null
  let d = ngayTrongThang(by, bm - 1, dk.ngayTrongThang)
  // Nếu ngày bắt đầu rơi sau mốc ngày trong tháng thì tính từ tháng kế tiếp.
  if (chuoiNgay(d) < dk.batDau) d = ngayTrongThang(by, bm, dk.ngayTrongThang)

  for (let i = 0; i < 240; i++) {
    const s = chuoiNgay(d)
    if (s > den) break
    if (dk.ketThuc && s > dk.ketThuc) break
    if (!moc || s > moc) ds.push(s)
    d = ngayTrongThang(d.getFullYear(), d.getMonth() + 1, dk.ngayTrongThang)
  }
  return ds
}

// Tổng đã trả, còn lại và trạng thái của một khoản vay mượn.
export function tinhKhoanVay(vm) {
  const daTra = (vm.lanTra || []).reduce((s, l) => s + (l.soTien || 0), 0)
  const conLai = Math.max(vm.soTien - daTra, 0)
  return { daTra, conLai, xong: conLai === 0 }
}

// Ảnh hưởng của sổ vay mượn lên số tiền đang có.
// Cho vay: tiền ra khỏi túi, thu nợ thì quay về. Đi vay thì ngược lại.
export function anhHuongTienMat(vayMuon) {
  let tong = 0
  for (const vm of vayMuon) {
    const { daTra } = tinhKhoanVay(vm)
    if (vm.chieu === 'chovay') tong += -vm.soTien + daTra
    else tong += vm.soTien - daTra
  }
  return tong
}

// Tổng còn phải thu và còn phải trả.
export function tongVayMuon(vayMuon) {
  let phaiThu = 0
  let phaiTra = 0
  for (const vm of vayMuon) {
    const { conLai } = tinhKhoanVay(vm)
    if (vm.chieu === 'chovay') phaiThu += conLai
    else phaiTra += conLai
  }
  return { phaiThu, phaiTra }
}
