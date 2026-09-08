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
      className={`min-h-[52px] w-full rounded-2xl px-4 text-base font-semibold ${kieu} ${className}`}
    >
      {children}
    </button>
  )
}
