import { useEffect } from 'react'
import { formatTien, hienBieuThuc, maskTien, parseTien, parseTienTat } from '../lib/format'

// Tấm trượt từ dưới lên, dễ thao tác bằng ngón cái.
export function Sheet({ mo, dong, tieuDe, children }) {
  useEffect(() => {
    if (!mo) return
    const truoc = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = truoc }
  }, [mo])

  if (!mo) return null
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={dong} />
      <div className="relative max-h-[92vh] overflow-y-auto rounded-t-3xl bg-white pb-[env(safe-area-inset-bottom)] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-4 py-3">
          <h2 className="text-lg font-semibold">{tieuDe}</h2>
          <button
            onClick={dong}
            className="-mr-2 h-11 w-11 rounded-full text-2xl leading-none text-slate-500 active:bg-slate-100"
            aria-label="Đóng"
          >
            ×
          </button>
        </div>
        <div className="px-4 py-4">{children}</div>
      </div>
    </div>
  )
}

export function Nhan({ children }) {
  return <div className="mb-1.5 text-sm font-medium text-slate-600">{children}</div>
}

const oCss =
  'w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base outline-none focus:border-slate-900 focus:bg-white'

export function O(props) {
  return <input {...props} className={`${oCss} ${props.className || ''}`} />
}

export function OChon(props) {
  return <select {...props} className={`${oCss} appearance-none ${props.className || ''}`} />
}

// Ô nhập tiền: bàn phím số trên điện thoại, tự chèn dấu chấm phân cách.
export function ONhapTien({ value, onChange, autoFocus, placeholder = '0' }) {
  return (
    <div className="relative">
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        autoFocus={autoFocus}
        placeholder={placeholder}
        value={maskTien(value)}
        onChange={(e) => onChange(parseTien(e.target.value))}
        className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-4 pl-4 pr-12 text-right text-3xl font-bold tabular-nums outline-none focus:border-slate-900 focus:bg-white"
      />
      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-lg font-semibold text-slate-400">
        đ
      </span>
    </div>
  )
}

export function Nut({ children, bien = 'chinh', className = '', ...rest }) {
  const kieu = {
    chinh: 'bg-slate-900 text-white active:bg-slate-700',
    phu: 'bg-slate-100 text-slate-800 active:bg-slate-200',
    nguyHiem: 'bg-red-50 text-red-600 active:bg-red-100'
  }[bien]
  return (
    <button
      {...rest}
      className={`min-h-[52px] w-full rounded-2xl px-4 text-base font-semibold disabled:opacity-50 ${kieu} ${className}`}
    >
      {children}
    </button>
  )
}

// Ô hiển thị số tiền đang gõ, dùng chung với BanPhimSo bên dưới.
export function ODongTien({ bieuThuc, onXoaHet }) {
  const so = parseTienTat(bieuThuc)
  const coGoTat = /[ktr]/i.test(bieuThuc || '')
  return (
    <div className="relative rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
      <div className="flex items-baseline justify-end gap-2">
        <span
          className={`min-h-[40px] text-right text-4xl font-bold tabular-nums ${
            bieuThuc ? 'text-slate-900' : 'text-slate-300'
          }`}
        >
          {hienBieuThuc(bieuThuc) || '0'}
        </span>
        <span className="text-xl font-semibold text-slate-400">đ</span>
      </div>
      {coGoTat && so > 0 && (
        <div className="mt-1 text-right text-sm font-medium text-slate-500">
          = {formatTien(so)} đ
        </div>
      )}
      {bieuThuc && (
        <button
          onClick={onXoaHet}
          className="absolute left-2 top-1/2 h-10 w-10 -translate-y-1/2 rounded-full text-slate-400 active:bg-slate-200"
          aria-label="Xóa hết"
        >
          ⨯
        </button>
      )}
    </div>
  )
}

const PHIM = ['1', '2', '3', 'xoa', '4', '5', '6', 'k', '7', '8', '9', 'tr', 'c', '0', '000', '']

// Bàn phím số riêng của app: luôn hiện sẵn, có phím gõ tắt k và tr.
export function BanPhimSo({ onPhim }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {PHIM.map((p, i) => {
        if (p === '') return <div key={`trong-${i}`} />
        const nhan = p === 'xoa' ? '⌫' : p === 'c' ? 'C' : p
        const phu = p === 'xoa' || p === 'c' || p === 'k' || p === 'tr'
        return (
          <button
            key={p}
            onClick={() => onPhim(p)}
            className={`min-h-[48px] rounded-xl text-xl font-semibold active:bg-slate-300 ${
              phu ? 'bg-slate-200 text-slate-700' : 'bg-slate-100 text-slate-900'
            }`}
            aria-label={p === 'xoa' ? 'Xóa một ký tự' : p === 'c' ? 'Xóa hết' : nhan}
          >
            {nhan}
          </button>
        )
      })}
    </div>
  )
}

// Xử lý một phím bấm, trả về biểu thức mới.
export function bamPhim(bieuThuc, phim) {
  const s = String(bieuThuc || '')
  if (phim === 'c') return ''
  if (phim === 'xoa') return s.endsWith('tr') ? s.slice(0, -2) : s.slice(0, -1)
  if (phim === 'k' || phim === 'tr') {
    if (!s || /[ktr]/i.test(s)) return s
    return s + phim
  }
  if (s.replace(/[^0-9]/g, '').length >= 12) return s
  return s + phim
}

// Chọn nhóm cho một khoản chi: Thiết yếu hay Muốn.
export function ChonNhom({ gia, onChon, nhomDanhMuc }) {
  const muc = [
    { v: 'thietyeu', t: 'Thiết yếu', mau: 'bg-sky-600' },
    { v: 'muon', t: 'Muốn', mau: 'bg-amber-500' }
  ]
  return (
    <div>
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-200/70 p-1">
        {muc.map((x) => (
          <button
            key={x.v}
            onClick={() => onChon(x.v)}
            className={`min-h-[44px] rounded-xl text-[15px] font-semibold ${
              gia === x.v ? `${x.mau} text-white` : 'text-slate-600'
            }`}
          >
            {x.t}
          </button>
        ))}
      </div>
      {nhomDanhMuc && gia !== nhomDanhMuc && (
        <div className="mt-1.5 px-1 text-xs text-slate-500">
          Khoản này được xếp khác mặc định của danh mục, chỉ áp dụng cho giao dịch này.
        </div>
      )}
    </div>
  )
}
