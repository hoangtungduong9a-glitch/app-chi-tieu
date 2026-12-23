import { useEffect, useRef, useState } from 'react'
import { Nut } from './ui'
import { formatTien, homNay, maskTien, nhanNgay, parseTien } from '../lib/format'
import { docCacAnh } from '../lib/docanh'
import { docFileSaoKe, giongNhau, phanLoai, tuChinh } from '../lib/saoke'

export default function NhapSaoKe({
  giaoDich,
  danhMuc,
  onLuu,
  onHoanTac,
  onXemBaoCao,
  anhCho,
  onDaNhanAnh
}) {
  const inputRef = useRef(null)
  const anhRef = useRef(null)
  const [ds, setDs] = useState([])
  const [roChieu, setRoChieu] = useState(true)
  const [loi, setLoi] = useState('')
  const [dangDoc, setDangDoc] = useState('')
  const [ketQua, setKetQua] = useState(null)
  const [xemAnh, setXemAnh] = useState(null)

  const nhomGoc = (id) => danhMuc.find((d) => d.id === id)?.nhom || 'thietyeu'

  async function chonFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setLoi('')
    setKetQua(null)
    setDangDoc('Đang đọc file...')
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
      setDangDoc('')
    }
  }

  async function docAnh(files) {
    setLoi('')
    setKetQua(null)
    setDangDoc('Đang chuẩn bị...')
    try {
      // Ảnh không ghi ngày thì lấy ngày của file, thường là ngày chụp.
      const ngayFile = (f) =>
        f.lastModified ? new Date(f.lastModified).toLocaleDateString('sv-SE') : homNay()
      const kq = await docCacAnh(files, ngayFile, (n, tong) => setDangDoc(`Đang đọc ảnh ${n}/${tong}...`))
      setRoChieu(true)
      setDs(phanLoai(kq, giaoDich, danhMuc))
    } catch {
      setLoi('Không đọc được ảnh. Lần đầu dùng cần có mạng để tải bộ đọc chữ.')
    } finally {
      setDangDoc('')
    }
  }

  useEffect(() => {
    if (!anhCho) return
    onDaNhanAnh()
    docAnh(anhCho)
  }, [anhCho])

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
  const chuaDu = (x) => !x.danhMucId || !x.soTien || !x.ngay
  const thieu = chon.filter(chuaDu).length

  function luu() {
    const moi = chon.map((x) => ({
      loai: x.loai,
      soTien: x.soTien,
      danhMucId: x.danhMucId,
      ngay: x.ngay,
      ghiChu: x.noiDung.slice(0, 160),
      sk: x.sk,
      ...(x.loai === 'chi' && nhomGoc(x.danhMucId) !== 'tietkiem' && x.nhom && x.nhom !== nhomGoc(x.danhMucId) ? { nhom: x.nhom } : {})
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
              {x.anh ? (
                <input
                  type="date"
                  value={x.ngay}
                  onChange={(e) => sua(i, { ngay: e.target.value })}
                  aria-label="Ngày"
                  className={`min-h-[40px] min-w-0 rounded-lg border px-2 text-sm ${
                    x.doanNgay ? 'border-amber-400 bg-amber-50' : 'border-slate-200'
                  }`}
                />
              ) : (
                <span className="text-sm text-slate-500">{nhanNgay(x.ngay)}</span>
              )}
              <button
                onClick={() => doiLoai(i)}
                aria-label="Đổi giữa thu và chi"
                className={`font-semibold tabular-nums ${x.loai === 'thu' ? 'text-green-600' : 'text-slate-900'}`}
              >
                {x.anh ? (x.loai === 'thu' ? 'Thu' : 'Chi') : x.loai === 'thu' ? '+' : '−'}
                {!x.anh && formatTien(x.soTien)}
              </button>
            </div>
            {x.anh && (
              <div className="my-2 flex gap-2">
                <button onClick={() => setXemAnh(x.anh)} aria-label="Xem ảnh" className="shrink-0">
                  <img src={x.anh} alt="" className="h-14 w-10 rounded-lg object-cover object-top" />
                </button>
                <input
                  type="text"
                  inputMode="numeric"
                  value={maskTien(x.soTien)}
                  onChange={(e) => sua(i, { soTien: parseTien(e.target.value), nghiNgo: false })}
                  placeholder="Nhập số tiền"
                  aria-label="Số tiền"
                  className={`min-w-0 flex-1 rounded-xl border px-3 text-right !text-xl font-bold tabular-nums ${
                    x.soTien && !x.nghiNgo ? 'border-slate-200' : 'border-amber-400 bg-amber-50'
                  }`}
                />
              </div>
            )}
            {x.nghiNgo && x.soTien > 0 && (
              <div className="mb-1 text-xs font-medium text-amber-700">
                Số chưa chắc, chạm ảnh để đối chiếu
              </div>
            )}
            <div className="line-clamp-2 break-words text-sm">{x.noiDung || 'Không có nội dung'}</div>
            {x.trung && (
              <div className="text-xs font-medium text-amber-700">
                {x.trung === 'saoke' ? 'Đã nhập trước đó' : 'Có vẻ đã ghi rồi'}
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
                .filter((d) => d.loai === x.loai && !d.an)
                .map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.ten}
                  </option>
                ))}
            </select>
            {x.loai === 'chi' && x.danhMucId && nhomGoc(x.danhMucId) !== 'tietkiem' && (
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
    ['Cần bổ sung', danhSo.filter(({ x }) => !x.trung && chuaDu(x))],
    ['Đã phân loại', danhSo.filter(({ x }) => !x.trung && !chuaDu(x))],
    ['Đã có trong sổ', danhSo.filter(({ x }) => x.trung)]
  ]

  return (
    <div className="space-y-3">
      <input ref={inputRef} type="file" accept=".xls,.xlsx,.csv" onChange={chonFile} className="hidden" />
      <input
        ref={anhRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => {
          const files = [...e.target.files]
          e.target.value = ''
          if (files.length) docAnh(files)
        }}
        className="hidden"
      />

      {xemAnh && (
        <button
          onClick={() => setXemAnh(null)}
          aria-label="Đóng ảnh"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <img src={xemAnh} alt="" className="max-h-full max-w-full rounded-xl" />
        </button>
      )}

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
          {dangDoc ? (
            <div className="rounded-3xl bg-white px-4 py-8 text-center text-slate-600">{dangDoc}</div>
          ) : (
            <>
              <Nut bien={ketQua ? 'phu' : 'chinh'} onClick={() => anhRef.current?.click()}>
                Chọn ảnh chụp màn hình
              </Nut>
              <Nut bien="phu" onClick={() => inputRef.current?.click()}>
                Chọn file sao kê
              </Nut>
            </>
          )}
          {!ketQua && (
            <div className="px-1 text-sm text-slate-500">
              Ảnh và file chỉ được đọc trên máy này, không gửi đi đâu.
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
              {thieu > 0 ? `Còn ${thieu} khoản cần bổ sung` : `Ghi ${chon.length} khoản`}
            </Nut>
          </div>
        </>
      )}
    </div>
  )
}
