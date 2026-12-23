import { useEffect, useState } from 'react'
import { BanPhimSo, ChonNhom, Nut, O, ODongTien, bamPhim } from './ui'
import { homNay, nhanNgay, parseTien, xepDanhMucTheoTanSuat } from '../lib/format'

// Màn hình nhập giao dịch, là màn hình mở đầu của app.
// Luồng tối thiểu: gõ số tiền -> chạm danh mục -> chạm Lưu.
export default function NhapNhanh({ danhMuc, giaoDich, onLuu, onAnh }) {
  const [loai, setLoai] = useState('chi')
  const [bieuThuc, setBieuThuc] = useState('')
  const [danhMucId, setDanhMucId] = useState('')
  const [ngay, setNgay] = useState(homNay())
  const [moLich, setMoLich] = useState(false)
  const [ghiChu, setGhiChu] = useState('')
  const [moGhiChu, setMoGhiChu] = useState(false)
  const [nhom, setNhom] = useState(null)
  const [loi, setLoi] = useState('')

  const ds = xepDanhMucTheoTanSuat(danhMuc, giaoDich, loai)
  const soTien = parseTien(bieuThuc)
  const dmChon = danhMuc.find((d) => d.id === danhMucId)
  // Chưa chọn danh mục thì chưa có nhóm mặc định, hai nút hiện sẵn nhưng để trống.
  const nhomDanhMuc = dmChon ? dmChon.nhom || 'thietyeu' : null
  const nhomHienTai = nhom || nhomDanhMuc

  // Đổi Chi/Thu thì bỏ chọn danh mục của loại cũ.
  useEffect(() => {
    if (!ds.some((d) => d.id === danhMucId)) setDanhMucId('')
  }, [loai, danhMuc])

  // Bàn phím máy tính, tiện khi dùng trên desktop.
  useEffect(() => {
    function onKey(e) {
      if (e.target.tagName === 'INPUT') return
      if (e.key >= '0' && e.key <= '9') setBieuThuc((b) => bamPhim(b, e.key))
      else if (e.key === 'Backspace') setBieuThuc((b) => bamPhim(b, 'xoa'))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function datLai() {
    setBieuThuc('')
    setDanhMucId('')
    setNgay(homNay())
    setMoLich(false)
    setGhiChu('')
    setMoGhiChu(false)
    setNhom(null)
    setLoi('')
  }

  function luu() {
    if (soTien <= 0) return setLoi('Chưa nhập số tiền.')
    if (!danhMucId) return setLoi('Chưa chọn danh mục.')
    onLuu({
      loai,
      soTien,
      danhMucId,
      ngay,
      ghiChu: ghiChu.trim(),
      ...(loai === 'chi' && nhomHienTai !== nhomDanhMuc ? { nhom: nhomHienTai } : {})
    })
    datLai()
  }

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-200/70 p-1">
        {[
          { v: 'chi', t: 'Chi', mau: 'bg-red-500' },
          { v: 'thu', t: 'Thu', mau: 'bg-green-600' }
        ].map((x) => (
          <button
            key={x.v}
            onClick={() => setLoai(x.v)}
            className={`min-h-[44px] rounded-xl text-base font-semibold ${
              loai === x.v ? `${x.mau} text-white` : 'text-slate-600'
            }`}
          >
            {x.t}
          </button>
        ))}
      </div>

      <ODongTien bieuThuc={bieuThuc} />

      <div className="grid grid-cols-3 gap-2">
        {ds.map((d) => (
          <button
            key={d.id}
            onClick={() => setDanhMucId(d.id)}
            className={`flex min-h-[46px] items-center gap-1.5 rounded-xl border px-2 text-left text-[13px] font-medium leading-tight ${
              danhMucId === d.id
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: d.mau }} />
            <span className="line-clamp-2">{d.ten}</span>
          </button>
        ))}
      </div>

      {loai === 'chi' && (
        <ChonNhom gia={nhomHienTai} onChon={setNhom} nhomDanhMuc={nhomDanhMuc} />
      )}

      <BanPhimSo onPhim={(p) => setBieuThuc((b) => bamPhim(b, p))} />

      <div className="flex gap-2">
        <button
          onClick={() => setMoLich((v) => !v)}
          className="min-h-[44px] flex-1 rounded-xl bg-white px-3 text-sm font-medium text-slate-700 active:bg-slate-100"
        >
          {ngay === homNay() ? 'Hôm nay' : nhanNgay(ngay)}
        </button>
        {!moGhiChu && (
          <button
            onClick={() => setMoGhiChu(true)}
            className="min-h-[44px] flex-1 rounded-xl bg-white px-3 text-sm font-medium text-slate-500 active:bg-slate-100"
          >
            + Ghi chú
          </button>
        )}
        <label className="flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-white px-3 text-sm font-medium text-slate-500 active:bg-slate-100">
          Ảnh chụp
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files.length) onAnh([...e.target.files])
            }}
          />
        </label>
      </div>

      {moLich && (
        <O type="date" value={ngay} onChange={(e) => setNgay(e.target.value)} autoFocus />
      )}

      {moGhiChu && (
        <O
          type="text"
          value={ghiChu}
          placeholder="Ghi chú (không bắt buộc)"
          onChange={(e) => setGhiChu(e.target.value)}
          autoFocus
        />
      )}

      {loi && <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{loi}</div>}

      <div className="sticky bottom-0 -mx-4 bg-slate-100 px-4 pb-1 pt-2">
        <Nut onClick={luu} className="!min-h-[56px] text-lg">
          Lưu
        </Nut>
      </div>
    </div>
  )
}
