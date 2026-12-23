import { useEffect } from 'react'
import { maskTien, parseTien } from '../lib/format'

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
export function ODongTien({ bieuThuc }) {
  return (
    <div className="relative rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
      <div className="flex items-baseline justify-end gap-2">
        <span
          className={`min-h-[40px] text-right text-4xl font-bold tabular-nums ${
            bieuThuc ? 'text-slate-900' : 'text-slate-300'
          }`}
        >
          {maskTien(bieuThuc) || '0'}
        </span>
        <span className="text-xl font-semibold text-slate-400">đ</span>
      </div>
    </div>
  )
}

// Cột phải là hai phím xóa cao gấp đôi, số 0 rộng gấp đôi cho dễ chạm.
const PHIM = [
  { p: '1' }, { p: '2' }, { p: '3' }, { p: 'xoa', nhan: '⌫', mo: 'Xóa một ký tự', o: 'row-span-2' },
  { p: '4' }, { p: '5' }, { p: '6' },
  { p: '7' }, { p: '8' }, { p: '9' }, { p: 'c', nhan: 'C', mo: 'Xóa hết', o: 'row-span-2' },
  { p: '0', o: 'col-span-2' }, { p: '000' }
]

// Bàn phím số riêng của app, luôn hiện sẵn.
export function BanPhimSo({ onPhim }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {PHIM.map(({ p, nhan, mo, o = '' }) => (
        <button
          key={p}
          onClick={() => onPhim(p)}
          className={`min-h-[48px] rounded-xl text-xl font-semibold active:bg-slate-300 ${o} ${
            nhan ? 'bg-slate-200 text-slate-700' : 'bg-slate-100 text-slate-900'
          }`}
          aria-label={mo || p}
        >
          {nhan || p}
        </button>
      ))}
    </div>
  )
}

// Xử lý một phím bấm, trả về biểu thức mới.
export function bamPhim(bieuThuc, phim) {
  const s = String(bieuThuc || '')
  if (phim === 'c') return ''
  if (phim === 'xoa') return s.slice(0, -1)
  if (s.length >= 12) return s
  return s + phim
}

// Chọn nhóm cho một khoản chi: Thiết yếu hay Muốn.
// Danh mục để dành thì không thuộc nhóm nào; coDeDanh cho phép chọn điều đó khi sửa danh mục.
export function ChonNhom({ gia, onChon, nhomDanhMuc, coDeDanh }) {
  if (nhomDanhMuc === 'tietkiem') {
    return (
      <div className="flex min-h-[52px] items-center justify-center rounded-2xl bg-green-50 text-sm font-medium text-green-700">
        Tiền để dành, không tính là tiêu
      </div>
    )
  }
  const muc = [
    { v: 'thietyeu', t: 'Thiết yếu', mau: 'bg-sky-600' },
    { v: 'muon', t: 'Muốn', mau: 'bg-amber-500' },
    ...(coDeDanh ? [{ v: 'tietkiem', t: 'Để dành', mau: 'bg-green-600' }] : [])
  ]
  return (
    <div>
      <div
        className={`grid gap-2 rounded-2xl bg-slate-200/70 p-1 ${coDeDanh ? 'grid-cols-3' : 'grid-cols-2'}`}
      >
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
          Chỉ áp dụng cho giao dịch này.
        </div>
      )}
    </div>
  )
}
