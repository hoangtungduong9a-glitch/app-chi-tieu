import { useEffect, useState } from 'react'
import { BanPhimSo, Nhan, Nut, O, ODongTien, Sheet, bamPhim } from './ui'
import { formatTien, homNay, nhanNgay, parseTienTat, xepDanhMucTheoTanSuat } from '../lib/format'
import { cacKyDenHan } from '../lib/nghiepvu'

export default function DinhKy({ danhMuc, giaoDich, dinhKy, danhMucMap, onThem, onSua, onXoa, onGhi, onBoQua }) {
  const [mo, setMo] = useState(false)
  const [dangSua, setDangSua] = useState(null)
  const [loai, setLoai] = useState('chi')
  const [bieuThuc, setBieuThuc] = useState('')
  const [danhMucId, setDanhMucId] = useState('')
  const [ngayThang, setNgayThang] = useState(5)
  const [ghiChu, setGhiChu] = useState('')
  const [tuDong, setTuDong] = useState(false)
  const [loi, setLoi] = useState('')

  const ds = xepDanhMucTheoTanSuat(danhMuc, giaoDich, loai)
  const soTien = parseTienTat(bieuThuc)

  useEffect(() => {
    if (!mo) return
    setLoi('')
    if (dangSua) {
      setLoai(dangSua.loai)
      setBieuThuc(String(dangSua.soTien))
      setDanhMucId(dangSua.danhMucId)
      setNgayThang(dangSua.ngayTrongThang)
      setGhiChu(dangSua.ghiChu || '')
      setTuDong(!!dangSua.tuDong)
    } else {
      setLoai('chi')
      setBieuThuc('')
      setDanhMucId('')
      setNgayThang(5)
      setGhiChu('')
      setTuDong(false)
    }
  }, [mo, dangSua])

  function luu() {
    if (soTien <= 0) return setLoi('Chưa nhập số tiền.')
    if (!danhMucId) return setLoi('Chưa chọn danh mục.')
    const n = Number(ngayThang)
    if (!(n >= 1 && n <= 31)) return setLoi('Ngày trong tháng phải từ 1 đến 31.')
    const gt = { loai, soTien, danhMucId, ngayTrongThang: n, ghiChu: ghiChu.trim(), tuDong }
    if (dangSua) onSua(dangSua.id, gt)
    else onThem({ ...gt, batDau: homNay(), ketThuc: null, daGhiDen: null })
    setMo(false)
    setDangSua(null)
  }

  // Các kỳ đã đến hạn của tất cả khoản định kỳ, gom lại thành việc cần xử lý.
  const canXuLy = []
  for (const dk of dinhKy) {
    for (const ngay of cacKyDenHan(dk)) canXuLy.push({ dk, ngay })
  }
  canXuLy.sort((a, b) => a.ngay.localeCompare(b.ngay))

  return (
    <div className="space-y-4">
      {canXuLy.length > 0 && (
        <div>
          <div className="mb-1.5 px-1 text-sm font-semibold text-amber-700">
            {canXuLy.length} kỳ đã đến hạn, chờ ghi
          </div>
          <div className="overflow-hidden rounded-3xl border border-amber-200 bg-amber-50">
            {canXuLy.map(({ dk, ngay }, i) => (
              <div
                key={`${dk.id}-${ngay}`}
                className={`px-4 py-3 ${i > 0 ? 'border-t border-amber-200' : ''}`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="min-w-0 truncate text-[15px] font-medium">
                    {danhMucMap[dk.danhMucId]?.ten || 'Không rõ'}
                    {dk.ghiChu ? ` · ${dk.ghiChu}` : ''}
                  </span>
                  <span className="shrink-0 tabular-nums font-semibold">
                    {dk.loai === 'thu' ? '+' : '−'}
                    {formatTien(dk.soTien)}
                  </span>
                </div>
                <div className="mt-0.5 text-sm text-slate-500">{nhanNgay(ngay)}</div>
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => onGhi(dk.id, ngay)}
                    className="min-h-[44px] flex-1 rounded-xl bg-slate-900 text-sm font-semibold text-white active:bg-slate-700"
                  >
                    Ghi khoản này
                  </button>
                  <button
                    onClick={() => onBoQua(dk.id, ngay)}
                    className="min-h-[44px] flex-1 rounded-xl bg-white text-sm font-semibold text-slate-600 active:bg-slate-100"
                  >
                    Bỏ qua kỳ này
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Nut
        onClick={() => {
          setDangSua(null)
          setMo(true)
        }}
      >
        + Thêm khoản định kỳ
      </Nut>

      {dinhKy.length === 0 ? (
        <div className="rounded-3xl bg-white px-4 py-8 text-center text-slate-500">
          Chưa khai báo khoản nào. Dùng cho tiền nhà, điện nước, học phí, internet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl bg-white">
          {dinhKy.map((dk, i) => (
            <button
              key={dk.id}
              onClick={() => {
                setDangSua(dk)
                setMo(true)
              }}
              className={`flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-slate-50 ${
                i > 0 ? 'border-t border-slate-100' : ''
              }`}
            >
              <span
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ background: danhMucMap[dk.danhMucId]?.mau || '#94a3b8' }}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium">
                  {danhMucMap[dk.danhMucId]?.ten || 'Không rõ'}
                  {dk.ghiChu ? ` · ${dk.ghiChu}` : ''}
                </span>
                <span className="block text-sm text-slate-500">
                  Ngày {dk.ngayTrongThang} hằng tháng · {dk.tuDong ? 'tự ghi' : 'nhắc xác nhận'}
                </span>
              </span>
              <span
                className={`shrink-0 tabular-nums text-[15px] font-semibold ${
                  dk.loai === 'thu' ? 'text-green-600' : 'text-slate-900'
                }`}
              >
                {dk.loai === 'thu' ? '+' : '−'}
                {formatTien(dk.soTien)}
              </span>
            </button>
          ))}
        </div>
      )}

      <Sheet
        mo={mo}
        dong={() => {
          setMo(false)
          setDangSua(null)
        }}
        tieuDe={dangSua ? 'Sửa khoản định kỳ' : 'Thêm khoản định kỳ'}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
            {[
              { v: 'chi', t: 'Chi' },
              { v: 'thu', t: 'Thu' }
            ].map((x) => (
              <button
                key={x.v}
                onClick={() => setLoai(x.v)}
                className={`min-h-[48px] rounded-xl font-semibold ${
                  loai === x.v ? 'bg-slate-900 text-white' : 'text-slate-600'
                }`}
              >
                {x.t}
              </button>
            ))}
          </div>

          <div>
            <Nhan>Số tiền</Nhan>
            <ODongTien bieuThuc={bieuThuc} onXoaHet={() => setBieuThuc('')} />
            <div className="mt-2">
              <BanPhimSo onPhim={(p) => setBieuThuc((b) => bamPhim(b, p))} />
            </div>
          </div>

          <div>
            <Nhan>Danh mục</Nhan>
            <div className="grid grid-cols-3 gap-2">
              {ds.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setDanhMucId(d.id)}
                  className={`flex min-h-[46px] items-center gap-1.5 rounded-xl border px-2 text-left text-[13px] font-medium leading-tight ${
                    danhMucId === d.id
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700'
                  }`}
                >
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: d.mau }} />
                  <span className="line-clamp-2">{d.ten}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <Nhan>Ngày trong tháng</Nhan>
            <O
              type="number"
              inputMode="numeric"
              min="1"
              max="31"
              value={ngayThang}
              onChange={(e) => setNgayThang(e.target.value)}
            />
            <div className="mt-1.5 text-sm text-slate-500">
              Tháng nào không có ngày này thì app lấy ngày cuối tháng.
            </div>
          </div>

          <div>
            <Nhan>Ghi chú</Nhan>
            <O
              type="text"
              value={ghiChu}
              placeholder="Ví dụ: tiền thuê nhà"
              onChange={(e) => setGhiChu(e.target.value)}
            />
          </div>

          <button
            onClick={() => setTuDong((v) => !v)}
            className="flex w-full items-center justify-between rounded-2xl bg-slate-50 px-4 py-3.5 text-left"
          >
            <span className="min-w-0 pr-3">
              <span className="block text-[15px] font-medium">Tự động ghi khi đến ngày</span>
              <span className="block text-sm text-slate-500">
                Tắt thì app chỉ nhắc, anh bấm xác nhận mới ghi.
              </span>
            </span>
            <span
              className={`h-7 w-12 shrink-0 rounded-full p-1 transition ${
                tuDong ? 'bg-green-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-white transition ${
                  tuDong ? 'translate-x-5' : ''
                }`}
              />
            </span>
          </button>

          {loi && <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{loi}</div>}

          <div className="space-y-2 pt-1">
            <Nut onClick={luu}>Lưu</Nut>
            {dangSua && (
              <Nut
                bien="nguyHiem"
                onClick={() => {
                  if (confirm('Xóa khoản định kỳ này? Các giao dịch đã ghi vẫn giữ nguyên.')) {
                    onXoa(dangSua.id)
                    setMo(false)
                    setDangSua(null)
                  }
                }}
              >
                Xóa khoản định kỳ
              </Nut>
            )}
          </div>
        </div>
      </Sheet>
    </div>
  )
}
