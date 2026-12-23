import { useEffect, useRef, useState } from 'react'

const GIU = 350 // ms nhấn giữ trước khi kéo được
const LECH = 8 // px nhích tay cho phép trong lúc giữ

// Lưới danh mục: chạm để chọn, nhấn giữ rồi kéo để đổi chỗ.
export default function LuoiDanhMuc({ ds, chonId, onChon, onSapXep }) {
  const luoiRef = useRef(null)
  const giu = useRef(null)
  const keoRef = useRef(null)
  const vuaKeo = useRef(false)
  const [keo, setKeo] = useState(null)

  function dat(k) {
    keoRef.current = k
    setKeo(k)
  }

  // Khi đang kéo phải chặn cuộn trang; React gắn touchmove dạng passive nên tự gắn lấy.
  useEffect(() => {
    const luoi = luoiRef.current
    const chan = (e) => {
      if (keoRef.current) e.preventDefault()
    }
    luoi.addEventListener('touchmove', chan, { passive: false })
    return () => {
      luoi.removeEventListener('touchmove', chan)
      clearTimeout(giu.current?.hen)
    }
  }, [])

  function nhan(e, id) {
    vuaKeo.current = false
    if (e.button || !e.isPrimary) return
    const { clientX: x, clientY: y } = e
    giu.current = {
      x,
      y,
      hen: setTimeout(() => {
        vuaKeo.current = true
        navigator.vibrate?.(15)
        dat({ id, x, y, thuTu: ds.map((d) => d.id) })
      }, GIU)
    }
  }

  function di(e) {
    const k = keoRef.current
    const { clientX: x, clientY: y } = e
    if (!k) {
      const g = giu.current
      if (g && Math.hypot(x - g.x, y - g.y) > LECH) clearTimeout(g.hen)
      return
    }
    const den = document.elementFromPoint(x, y)?.closest('[data-dm]')?.dataset.dm
    let { thuTu } = k
    if (den && den !== k.id && thuTu.includes(den)) {
      const vi = thuTu.indexOf(den)
      thuTu = thuTu.filter((i) => i !== k.id)
      thuTu.splice(vi, 0, k.id)
    }
    dat({ ...k, x, y, thuTu })
  }

  function tha(luu) {
    clearTimeout(giu.current?.hen)
    giu.current = null
    const k = keoRef.current
    if (!k) return
    if (luu && k.thuTu.some((id, i) => id !== ds[i].id)) onSapXep(k.thuTu)
    dat(null)
  }

  return (
    <div
      ref={luoiRef}
      onPointerMove={di}
      onPointerUp={() => tha(true)}
      onPointerCancel={() => tha(false)}
      onContextMenu={(e) => e.preventDefault()}
      className="grid select-none grid-cols-4 gap-2 [-webkit-touch-callout:none]"
    >
      {ds.map((d) => (
        <button
          key={d.id}
          data-dm={d.id}
          onPointerDown={(e) => nhan(e, d.id)}
          onClick={() => {
            if (!vuaKeo.current) onChon(d.id)
          }}
          // Đổi chỗ bằng order để không gỡ nút đang chạm khỏi trang, tránh đứt thao tác kéo.
          style={keo ? { order: keo.thuTu.indexOf(d.id) } : undefined}
          className={`flex min-h-[46px] items-center justify-center rounded-xl border px-1 text-center text-[13px] font-medium leading-tight ${
            keo?.id === d.id
              ? 'border-dashed border-slate-400 bg-slate-200 text-slate-400'
              : chonId === d.id
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-700'
          }`}
        >
          <span className="line-clamp-2">{d.ten}</span>
        </button>
      ))}
      {keo && (
        <div
          style={{ left: keo.x, top: keo.y }}
          className="pointer-events-none fixed z-50 flex min-h-[46px] w-20 -translate-x-1/2 -translate-y-[85%] items-center justify-center rounded-xl bg-slate-900 px-1 text-center text-[13px] font-semibold leading-tight text-white shadow-xl"
        >
          {ds.find((d) => d.id === keo.id)?.ten}
        </div>
      )}
    </div>
  )
}
