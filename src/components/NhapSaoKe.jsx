import { useRef, useState } from 'react'
import { Nut } from './ui'
import { formatTien, nhanNgay } from '../lib/format'
import { docFileSaoKe, giongNhau, phanLoai, tuChinh } from '../lib/saoke'

export default function NhapSaoKe({ giaoDich, danhMuc, onLuu, onHoanTac, onXemBaoCao }) {
  const inputRef = useRef(null)
  const [ds, setDs] = useState([])
  const [roChieu, setRoChieu] = useState(true)
  const [loi, setLoi] = useState('')
  const [dangDoc, setDangDoc] = useState(false)
  const [ketQua, setKetQua] = useState(null)

  const nhomGoc = (id) => danhMuc.find((d) => d.id === id)?.nhom || 'thietyeu'

  async function chonFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setLoi('')
    setKetQua(null)
    setDangDoc(true)
    try {
      const kq = await docFileSaoKe(file)
      if (!kq) setLoi('Không tìm thấy bảng giao dịch trong file. Cần file Excel hoặc CSV tải từ ngân hàng.')
      else {
        setRoChieu(kq.roChieu)
        setDs(phanLoai(kq.ds, giaoDich, danhMuc))
      }
    } catch {
      setLoi('Không mở được file. File PDF hoặc file có mật khẩu chưa đọc được.')
    } finally {
      setDangDoc(false)
    }
  }

  function sua(i, moi) {
    setDs((cu) => cu.map((x, k) => (k === i ? { ...x, ...moi } : x)))
  }

  // Chọn danh mục cho một khoản thì áp luôn cho các khoản cùng nội dung chưa có danh mục.
  function chonDanhMuc(i, danhMucId) {
    setDs((cu) => {
      const tu = tuChinh(cu[i].noiDung)
      return cu.map((x, k) => {
        if (k === i) return { ...x, danhMucId, nhom: null }
        const cung =
          !x.danhMucId && x.loai === cu[i].loai && giongNhau(tuChinh(x.noiDung), tu)
        return cung ? { ...x, danhMucId } : x
      })
    })
  }

  function doiLoai(i) {
    sua(i, { loai: ds[i].loai === 'chi' ? 'thu' : 'chi', danhMucId: '', nhom: null })
  }

  const chon = ds.filter((x) => x.chon)
  const thieu = chon.filter((x) => !x.danhMucId).length

  function luu() {
    const moi = chon.map((x) => ({
      loai: x.loai,
      soTien: x.soTien,
      danhMucId: x.danhMucId,
      ngay: x.ngay,
      ghiChu: x.noiDung.slice(0, 160),
      sk: x.sk,
      ...(x.loai === 'chi' && x.nhom && x.nhom !== nhomGoc(x.danhMucId) ? { nhom: x.nhom } : {})
    }))
    const ids = onLuu(moi)
    const tong = (loai) => moi.filter((x) => x.loai === loai).reduce((s, x) => s + x.soTien, 0)
    setKetQua({ ids, thu: tong('thu'), chi: tong('chi') })
    setDs([])
    window.scrollTo(0, 0)
  }

  function dongKhoan(x, i) {
    const nhom = x.nhom || nhomGoc(x.danhMucId)
    return (
      <div key={x.sk} className="border-t border-slate-100 px-3 py-3 first:border-t-0">
        <div className="flex items-start gap-3">
          <button
            onClick={() => sua(i, { chon: !x.chon })}
            aria-label={x.chon ? 'Bỏ khoản này' : 'Lấy khoản này'}
            className={`mt-0.5 h-7 w-7 shrink-0 rounded-lg border text-sm font-bold ${
              x.chon ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 text-transparent'
            }`}
          >
            ✓
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm text-slate-500">{nhanNgay(x.ngay)}</span>
              <button
                onClick={() => doiLoai(i)}
                aria-label="Đổi giữa thu và chi"
                className={`font-semibold tabular-nums ${x.loai === 'thu' ? 'text-green-600' : 'text-slate-900'}`}
              >
                {x.loai === 'thu' ? '+' : '−'}
                {formatTien(x.soTien)}
              </button>
            </div>
            <div className="line-clamp-2 break-words text-sm">{x.noiDung || 'Không có nội dung'}</div>
            {x.trung && (
              <div className="text-xs font-medium text-amber-700">
                {x.trung === 'saoke' ? 'Đã nhập từ sao kê trước' : 'Có vẻ đã ghi tay'}
              </div>
            )}
          </div>
        </div>
        {x.chon && (
          <div className="mt-2 flex gap-2 pl-10">
            <select
              value={x.danhMucId}
              onChange={(e) => chonDanhMuc(i, e.target.value)}
              aria-label="Danh mục"
              className={`min-h-[44px] min-w-0 flex-1 rounded-xl border px-3 ${
                x.danhMucId ? 'border-slate-200 bg-slate-50' : 'border-amber-400 bg-amber-50'
              }`}
            >
              <option value="" disabled>
                Chọn danh mục
              </option>
              {danhMuc
                .filter((d) => d.loai === x.loai)
                .map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.ten}
                  </option>
                ))}
            </select>
            {x.loai === 'chi' && x.danhMucId && (
              <button
                onClick={() => sua(i, { nhom: nhom === 'muon' ? 'thietyeu' : 'muon' })}
                className={`min-h-[44px] w-24 shrink-0 rounded-xl text-sm font-semibold text-white ${
                  nhom === 'muon' ? 'bg-amber-500' : 'bg-sky-600'
                }`}
              >
                {nhom === 'muon' ? 'Muốn' : 'Thiết yếu'}
              </button>
            )}
          </div>
        )}
      </div>
    )
  }

  const danhSo = ds.map((x, i) => ({ x, i }))
  const phan = [
    ['Cần chọn danh mục', danhSo.filter(({ x }) => !x.trung && !x.danhMucId)],
    ['Đã phân loại', danhSo.filter(({ x }) => !x.trung && x.danhMucId)],
    ['Đã có trong sổ', danhSo.filter(({ x }) => x.trung)]
  ]

  return (
    <div className="space-y-3">
      <input ref={inputRef} type="file" accept=".xls,.xlsx,.csv" onChange={chonFile} className="hidden" />

      {ketQua && (
        <div className="rounded-3xl bg-white p-4">
          <div className="font-semibold">Đã ghi {ketQua.ids.length} khoản</div>
          <div className="mt-1 text-[15px] text-slate-600">
            Thu {formatTien(ketQua.thu)} · Chi {formatTien(ketQua.chi)}
          </div>
          <div className="mt-3 space-y-2">
            <Nut onClick={onXemBaoCao}>Xem báo cáo</Nut>
            <Nut
              bien="nguyHiem"
              onClick={() => {
                onHoanTac(ketQua.ids)
                setKetQua(null)
              }}
            >
              Hoàn tác
            </Nut>
          </div>
        </div>
      )}

      {ds.length === 0 && (
        <>
          <Nut bien={ketQua ? 'phu' : 'chinh'} disabled={dangDoc} onClick={() => inputRef.current?.click()}>
            {dangDoc ? 'Đang đọc file...' : 'Chọn file sao kê'}
          </Nut>
          {!ketQua && (
            <div className="px-1 text-sm text-slate-500">
              File Excel hoặc CSV tải từ ngân hàng. File chỉ được đọc trên máy này, không gửi đi đâu.
            </div>
          )}
        </>
      )}

      {loi && <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{loi}</div>}

      {ds.length > 0 && (
        <>
          {!roChieu && (
            <div className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
              File không ghi rõ tiền vào hay tiền ra nên tạm coi tất cả là chi. Chạm vào số tiền để
              đổi khoản thu.
            </div>
          )}
          {phan.map(
            ([ten, muc]) =>
              muc.length > 0 && (
                <div key={ten}>
                  <div className="mb-1.5 px-1 text-sm font-semibold text-slate-600">
                    {ten} ({muc.length})
                  </div>
                  <div className="overflow-hidden rounded-3xl bg-white">
                    {muc.map(({ x, i }) => dongKhoan(x, i))}
                  </div>
                </div>
              )
          )}
          <div className="sticky bottom-[calc(env(safe-area-inset-bottom)+3.8rem)] -mx-4 flex gap-2 bg-slate-100 px-4 py-2">
            <button
              onClick={() => setDs([])}
              className="min-h-[52px] shrink-0 rounded-2xl bg-white px-5 font-semibold text-slate-600"
            >
              Hủy
            </button>
            <Nut disabled={!chon.length || thieu > 0} onClick={luu}>
              {thieu > 0 ? `Còn ${thieu} khoản chưa chọn` : `Ghi ${chon.length} khoản`}
            </Nut>
          </div>
        </>
      )}
    </div>
  )
}
