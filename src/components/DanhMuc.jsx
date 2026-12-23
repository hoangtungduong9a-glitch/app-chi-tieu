import { useEffect, useState } from 'react'
import { ChonNhom, Nhan, Nut, O, Sheet } from './ui'
import { TEN_NHOM } from '../lib/format'
import { MAU_CHON } from '../lib/store'

export default function DanhMuc({ danhMuc, soGiaoDichTheoDanhMuc, onThem, onSua, onXoa }) {
  const [mo, setMo] = useState(false)
  const [dangSua, setDangSua] = useState(null)
  const [ten, setTen] = useState('')
  const [loai, setLoai] = useState('chi')
  const [mau, setMau] = useState(MAU_CHON[0])
  const [nhom, setNhom] = useState('thietyeu')
  const [loi, setLoi] = useState('')

  useEffect(() => {
    if (!mo) return
    setLoi('')
    if (dangSua) {
      setTen(dangSua.ten)
      setLoai(dangSua.loai)
      setMau(dangSua.mau)
      setNhom(dangSua.nhom || 'thietyeu')
    } else {
      setTen('')
      setLoai('chi')
      setMau(MAU_CHON[0])
      setNhom('thietyeu')
    }
  }, [mo, dangSua])

  function luu() {
    const t = ten.trim()
    if (!t) return setLoi('Chưa nhập tên danh mục.')
    const trung = danhMuc.some(
      (d) => d.loai === loai && d.ten.toLowerCase() === t.toLowerCase() && d.id !== dangSua?.id
    )
    if (trung) return setLoi('Danh mục này đã có.')
    const gt = { ten: t, loai, mau, ...(loai === 'chi' ? { nhom } : {}) }
    if (dangSua) onSua(dangSua.id, gt)
    else onThem(gt)
    setMo(false)
    setDangSua(null)
  }

  function nhomDanhMuc(loc, nhan) {
    const ds = danhMuc.filter(loc)
    if (!ds.length) return null
    return (
      <div>
        <div className="mb-1.5 px-1 text-sm font-semibold text-slate-600">{nhan}</div>
        <div className="overflow-hidden rounded-3xl bg-white">
          {ds.map((d, i) => (
            <button
              key={d.id}
              onClick={() => {
                setDangSua(d)
                setMo(true)
              }}
              className={`flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-slate-50 ${
                i > 0 ? 'border-t border-slate-100' : ''
              }`}
            >
              <span className="h-4 w-4 shrink-0 rounded-full" style={{ background: d.mau }} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium">{d.ten}</span>
                <span className="block text-sm text-slate-400">
                  {soGiaoDichTheoDanhMuc[d.id] || 0} giao dịch
                </span>
              </span>
              {d.loai === 'chi' && (
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                    {
                      muon: 'bg-amber-100 text-amber-700',
                      tietkiem: 'bg-green-100 text-green-700'
                    }[d.nhom] || 'bg-sky-100 text-sky-700'
                  }`}
                >
                  {TEN_NHOM[d.nhom] || TEN_NHOM.thietyeu}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <Nut
        onClick={() => {
          setDangSua(null)
          setMo(true)
        }}
      >
        + Thêm danh mục
      </Nut>
      {nhomDanhMuc((d) => d.loai === 'chi' && !d.an, 'Danh mục chi')}
      {nhomDanhMuc((d) => d.loai === 'thu' && !d.an, 'Danh mục thu')}
      {nhomDanhMuc((d) => d.an, 'Danh mục cũ, đã ẩn')}

      <Sheet
        mo={mo}
        dong={() => {
          setMo(false)
          setDangSua(null)
        }}
        tieuDe={dangSua ? 'Sửa danh mục' : 'Thêm danh mục'}
      >
        <div className="space-y-4">
          <div>
            <Nhan>Tên danh mục</Nhan>
            <O type="text" value={ten} onChange={(e) => setTen(e.target.value)} autoFocus />
          </div>

          <div>
            <Nhan>Loại</Nhan>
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
          </div>

          {loai === 'chi' && (
            <div>
              <Nhan>Nhóm mặc định</Nhan>
              <ChonNhom gia={nhom} onChon={setNhom} coDeDanh />
            </div>
          )}

          <div>
            <Nhan>Màu</Nhan>
            <div className="flex flex-wrap gap-3">
              {MAU_CHON.map((m) => (
                <button
                  key={m}
                  onClick={() => setMau(m)}
                  aria-label={`Màu ${m}`}
                  className={`h-11 w-11 rounded-full ${
                    mau === m ? 'ring-2 ring-slate-900 ring-offset-2' : ''
                  }`}
                  style={{ background: m }}
                />
              ))}
            </div>
          </div>

          {loi && <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{loi}</div>}

          <div className="space-y-2 pt-1">
            <Nut onClick={luu}>Lưu</Nut>
            {dangSua?.an && (
              <Nut
                bien="phu"
                onClick={() => {
                  onSua(dangSua.id, { an: false })
                  setMo(false)
                  setDangSua(null)
                }}
              >
                Dùng lại danh mục này
              </Nut>
            )}
            {dangSua && (
              <Nut
                bien="nguyHiem"
                onClick={() => {
                  const n = soGiaoDichTheoDanhMuc[dangSua.id] || 0
                  const hoi = n
                    ? `Danh mục này có ${n} giao dịch. Xóa danh mục sẽ chuyển các giao dịch đó sang danh mục "Khác". Tiếp tục?`
                    : 'Xóa danh mục này?'
                  if (confirm(hoi)) {
                    onXoa(dangSua.id)
                    setMo(false)
                    setDangSua(null)
                  }
                }}
              >
                Xóa danh mục
              </Nut>
            )}
          </div>
        </div>
      </Sheet>
    </div>
  )
}
