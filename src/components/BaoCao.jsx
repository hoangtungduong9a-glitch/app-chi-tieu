import { useMemo } from 'react'
import {
  chiaNhom,
  dichThang,
  formatGon,
  formatTien,
  kyCuaNgay,
  nhanThang
} from '../lib/format'

// Vẽ một cung của biểu đồ tròn.
function cung(cx, cy, r, tuGoc, denGoc) {
  const rad = (g) => ((g - 90) * Math.PI) / 180
  const x1 = cx + r * Math.cos(rad(tuGoc))
  const y1 = cy + r * Math.sin(rad(tuGoc))
  const x2 = cx + r * Math.cos(rad(denGoc))
  const y2 = cy + r * Math.sin(rad(denGoc))
  const lon = denGoc - tuGoc > 180 ? 1 : 0
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${lon} 1 ${x2} ${y2} Z`
}

export default function BaoCao({ ky, giaoDich, danhMucMap, chiTheoDanhMuc, tongChi, tongThu }) {
  const chia = chiaNhom(
    giaoDich.filter((g) => kyCuaNgay(g.ngay) === ky),
    danhMucMap
  )

  // Phân bổ theo thu nhập của kỳ, đối chiếu quy tắc 50/30/20.
  // Tiền đã gửi tiết kiệm và tiền chưa tiêu đều là phần để dành.
  const conLai = tongThu - tongChi + chia.tietKiem
  const pt = (v) => (tongThu > 0 ? Math.round((v / tongThu) * 100) : 0)
  const kyTruoc = dichThang(ky, -1)

  // Sáu kỳ gần nhất, cũ đến mới, mỗi kỳ tách hai nhóm.
  const sauKy = useMemo(() => {
    const ds = []
    for (let i = 5; i >= 0; i--) {
      const k = dichThang(ky, -i)
      const gdKy = giaoDich.filter((g) => kyCuaNgay(g.ngay) === k)
      const c = chiaNhom(gdKy, danhMucMap)
      ds.push({ ky: k, ...c, ca: c.tong + c.tietKiem })
    }
    return ds
  }, [ky, giaoDich, danhMucMap])

  const maxCot = Math.max(...sauKy.map((x) => x.ca), 1)

  // Chi theo danh mục của kỳ trước, dùng để tính mức tăng giảm.
  const chiKyTruoc = useMemo(() => {
    const m = {}
    for (const g of giaoDich) {
      if (g.loai !== 'chi' || kyCuaNgay(g.ngay) !== kyTruoc) continue
      m[g.danhMucId] = (m[g.danhMucId] || 0) + g.soTien
    }
    return m
  }, [giaoDich, kyTruoc])

  // Gồm cả danh mục kỳ trước có chi mà kỳ này không, để thấy được mức giảm.
  const mieng = useMemo(() => {
    const ids = new Set([...Object.keys(chiTheoDanhMuc), ...Object.keys(chiKyTruoc)])
    const ds = [...ids]
      .map((id) => ({
        id,
        tong: chiTheoDanhMuc[id] || 0,
        ten: danhMucMap[id]?.ten || 'Không rõ',
        mau: danhMucMap[id]?.mau || '#94a3b8'
      }))
      .sort((a, b) => b.tong - a.tong)
    let goc = 0
    return ds.map((x) => {
      const phan = tongChi > 0 ? x.tong / tongChi : 0
      const tu = goc
      goc += phan * 360
      // Cung tròn đủ 360 độ sẽ không vẽ được nên dừng ngay trước đó.
      return { ...x, tu, den: Math.min(goc, tu + 359.99) }
    })
  }, [chiTheoDanhMuc, chiKyTruoc, danhMucMap, tongChi])

  const tongTruoc = Object.values(chiKyTruoc).reduce((s, v) => s + v, 0)
  const lechTong = tongChi - tongTruoc

  if (tongChi === 0 && tongTruoc === 0) {
    return (
      <div className="rounded-3xl bg-white px-4 py-10 text-center text-slate-500">
        Chưa có khoản chi nào trong kỳ này và kỳ trước để lập báo cáo.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-white p-4">
        <div className="mb-3 text-sm font-semibold text-slate-600">Cơ cấu chi</div>
        {tongChi === 0 ? (
          <div className="py-6 text-center text-slate-500">Kỳ này chưa có khoản chi nào.</div>
        ) : (
          <>
            <div className="flex justify-center">
              <svg viewBox="0 0 200 200" className="h-44 w-44">
                {mieng.filter((m) => m.tong > 0).map((m) => (
                  <path key={m.id} d={cung(100, 100, 96, m.tu, m.den)} fill={m.mau} />
                ))}
                <circle cx="100" cy="100" r="56" fill="#fff" />
                <text
                  x="100"
                  y="94"
                  textAnchor="middle"
                  className="fill-slate-400"
                  style={{ fontSize: 13 }}
                >
                  Tổng chi
                </text>
                <text
                  x="100"
                  y="116"
                  textAnchor="middle"
                  className="fill-slate-900"
                  style={{ fontSize: 19, fontWeight: 700 }}
                >
                  {formatGon(-tongChi).replace('−', '')}
                </text>
              </svg>
            </div>
            <div className="mt-3 space-y-2">
              {mieng.map((m) => {
                const lech = m.tong - (chiKyTruoc[m.id] || 0)
                return (
                  <div key={m.id} className="flex items-center gap-2 text-[15px]">
                    <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: m.mau }} />
                    <span className="min-w-0 flex-1 truncate">{m.ten}</span>
                    <span className="w-24 shrink-0 text-right tabular-nums font-semibold">
                      {formatTien(m.tong)}
                    </span>
                    <span
                      className={`w-20 shrink-0 text-right text-sm font-semibold tabular-nums ${
                        lech > 0 ? 'text-red-600' : lech < 0 ? 'text-green-600' : 'text-slate-300'
                      }`}
                    >
                      {lech === 0 ? '—' : (lech > 0 ? '+' : '−') + formatTien(Math.abs(lech))}
                    </span>
                  </div>
                )
              })}
            </div>
            <div className="mt-2 flex items-baseline justify-between border-t border-slate-100 pt-2 text-sm">
              <span className="text-slate-500">So với {nhanThang(kyTruoc).toLowerCase()}</span>
              <span
                className={`font-semibold tabular-nums ${
                  lechTong > 0 ? 'text-red-600' : lechTong < 0 ? 'text-green-600' : 'text-slate-400'
                }`}
              >
                {lechTong === 0
                  ? 'không đổi'
                  : `${lechTong > 0 ? 'tăng' : 'giảm'} ${formatTien(Math.abs(lechTong))}`}
              </span>
            </div>
          </>
        )}
      </div>

      {tongThu > 0 && tongChi > 0 && (
        <div className="rounded-3xl bg-white p-4">
          <div className="mb-3 text-sm font-semibold text-slate-600">
            So với thu nhập (mốc 50/30/20)
          </div>
          {[
            { ten: 'Thiết yếu', muc: 50, thuc: pt(chia.thietYeu), tien: chia.thietYeu, mau: 'bg-sky-600' },
            { ten: 'Muốn', muc: 30, thuc: pt(chia.muon), tien: chia.muon, mau: 'bg-amber-500' },
            { ten: 'Để dành', muc: 20, thuc: pt(conLai), tien: conLai, mau: 'bg-green-600' }
          ].map((x) => (
            <div key={x.ten} className="mb-2.5">
              <div className="flex items-baseline justify-between text-sm">
                <span>
                  {x.ten}{' '}
                  <span className="tabular-nums text-slate-400">{formatTien(x.tien)}</span>
                </span>
                <span className="tabular-nums">
                  <span
                    className={`font-semibold ${
                      x.ten === 'Để dành'
                        ? x.thuc >= x.muc
                          ? 'text-green-600'
                          : 'text-amber-600'
                        : x.thuc > x.muc
                          ? 'text-red-600'
                          : 'text-green-600'
                    }`}
                  >
                    {x.thuc}%
                  </span>
                  <span className="text-slate-400"> / {x.muc}%</span>
                </span>
              </div>
              <div className="relative mt-1 h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${x.mau}`}
                  style={{ width: `${Math.min(Math.max(x.thuc, 0), 100)}%` }}
                />
                <span
                  className="absolute top-0 h-full w-0.5 bg-slate-900/40"
                  style={{ left: `${x.muc}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-3xl bg-white p-4">
        <div className="mb-3 flex items-baseline justify-between">
          <span className="text-sm font-semibold text-slate-600">Sáu kỳ gần nhất</span>
          <span className="text-xs font-semibold text-amber-600">% Muốn</span>
        </div>
        <div className="flex items-end justify-between gap-2">
          {sauKy.map((x) => (
            <div key={x.ky} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-[11px] font-semibold tabular-nums text-slate-500">
                {x.ca ? formatGon(-x.ca).replace('−', '') : ''}
              </span>
              <div
                className="flex w-full flex-col overflow-hidden rounded-t-lg bg-slate-200"
                style={{ height: `${Math.max(Math.round((x.ca / maxCot) * 110), 3)}px` }}
              >
                {x.ca > 0 && (
                  <>
                    <div className="bg-green-600" style={{ height: `${(x.tietKiem / x.ca) * 100}%` }} />
                    <div className="bg-amber-500" style={{ height: `${(x.muon / x.ca) * 100}%` }} />
                    <div className="flex-1 bg-sky-600" />
                  </>
                )}
              </div>
              <span
                className={`text-xs ${x.ky === ky ? 'font-bold text-slate-900' : 'text-slate-400'}`}
              >
                T{Number(x.ky.slice(5, 7))}
              </span>
              <span className="h-4 text-[11px] font-semibold tabular-nums text-amber-600">
                {x.tong ? `${Math.round((x.muon / x.tong) * 100)}%` : ''}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
