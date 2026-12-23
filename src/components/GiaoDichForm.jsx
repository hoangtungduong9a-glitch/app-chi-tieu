import { useEffect, useState } from 'react'
import { BanPhimSo, ChonNhom, Nhan, Nut, O, ODongTien, Sheet, bamPhim } from './ui'
import { homNay, parseTien, xepDanhMucTheoTanSuat } from '../lib/format'

export default function GiaoDichForm({ mo, dong, danhMuc, tatCaGiaoDich, giaoDich, onLuu, onXoa }) {
  const [loai, setLoai] = useState('chi')
  const [bieuThuc, setBieuThuc] = useState('')
  const [danhMucId, setDanhMucId] = useState('')
  const [ngay, setNgay] = useState(homNay())
  const [ghiChu, setGhiChu] = useState('')
  const [nhom, setNhom] = useState(null)
  const [loi, setLoi] = useState('')

  const dsTheoLoai = xepDanhMucTheoTanSuat(danhMuc, tatCaGiaoDich, loai, giaoDich?.danhMucId)
  const soTien = parseTien(bieuThuc)
  const dmChon = danhMuc.find((d) => d.id === danhMucId)
  const nhomDanhMuc = dmChon?.nhom || 'thietyeu'
  const nhomHienTai = nhomDanhMuc === 'tietkiem' ? nhomDanhMuc : nhom || nhomDanhMuc

  useEffect(() => {
    if (!mo) return
    setLoi('')
    if (giaoDich) {
      setLoai(giaoDich.loai)
      setBieuThuc(String(giaoDich.soTien))
      setDanhMucId(giaoDich.danhMucId)
      setNgay(giaoDich.ngay)
      setGhiChu(giaoDich.ghiChu || '')
      setNhom(giaoDich.nhom || null)
    } else {
      setLoai('chi')
      setBieuThuc('')
      setDanhMucId('')
      setNgay(homNay())
      setGhiChu('')
      setNhom(null)
    }
  }, [mo, giaoDich])

  // Giữ danh mục hợp lệ khi đổi loại Chi/Thu.
  useEffect(() => {
    if (!dsTheoLoai.some((d) => d.id === danhMucId)) {
      setDanhMucId(dsTheoLoai[0]?.id || '')
    }
  }, [loai, danhMuc])

  function luu() {
    if (soTien <= 0) return setLoi('Chưa nhập số tiền.')
    if (!danhMucId) return setLoi('Chưa chọn danh mục.')
    onLuu({
      loai,
      soTien,
      danhMucId,
      ngay,
      ghiChu: ghiChu.trim(),
      nhom: loai === 'chi' && nhomHienTai !== nhomDanhMuc ? nhomHienTai : undefined
    })
    dong()
  }

  return (
    <Sheet mo={mo} dong={dong} tieuDe={giaoDich ? 'Sửa giao dịch' : 'Thêm giao dịch'}>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
          {[
            { v: 'chi', t: 'Chi', mau: 'bg-red-500' },
            { v: 'thu', t: 'Thu', mau: 'bg-green-600' }
          ].map((x) => (
            <button
              key={x.v}
              onClick={() => setLoai(x.v)}
              className={`min-h-[48px] rounded-xl text-base font-semibold ${
                loai === x.v ? `${x.mau} text-white` : 'text-slate-600'
              }`}
            >
              {x.t}
            </button>
          ))}
        </div>

        <div>
          <Nhan>Số tiền</Nhan>
          <ODongTien bieuThuc={bieuThuc} />
          <div className="mt-2">
            <BanPhimSo onPhim={(p) => setBieuThuc((b) => bamPhim(b, p))} />
          </div>
        </div>

        <div>
          <Nhan>Danh mục</Nhan>
          <div className="grid grid-cols-2 gap-2">
            {dsTheoLoai.map((d) => (
              <button
                key={d.id}
                onClick={() => setDanhMucId(d.id)}
                className={`flex min-h-[52px] items-center gap-2 rounded-2xl border px-3 text-left text-[15px] font-medium ${
                  danhMucId === d.id
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: d.mau }} />
                <span className="truncate">{d.ten}</span>
              </button>
            ))}
          </div>
        </div>

        {loai === 'chi' && danhMucId && (
          <div>
            <Nhan>Nhóm chi</Nhan>
            <ChonNhom gia={nhomHienTai} onChon={setNhom} nhomDanhMuc={nhomDanhMuc} />
          </div>
        )}

        <div>
          <Nhan>Ngày</Nhan>
          <O type="date" value={ngay} onChange={(e) => setNgay(e.target.value)} />
        </div>

        <div>
          <Nhan>Ghi chú</Nhan>
          <O
            type="text"
            value={ghiChu}
            placeholder="Không bắt buộc"
            onChange={(e) => setGhiChu(e.target.value)}
          />
        </div>

        {loi && <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{loi}</div>}

        <div className="space-y-2 pt-1">
          <Nut onClick={luu}>Lưu</Nut>
          {giaoDich && (
            <Nut
              bien="nguyHiem"
              onClick={() => {
                if (confirm('Xóa giao dịch này?')) {
                  onXoa(giaoDich.id)
                  dong()
                }
              }}
            >
              Xóa giao dịch
            </Nut>
          )}
        </div>
      </div>
    </Sheet>
  )
}
