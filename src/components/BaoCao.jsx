import { useMemo } from 'react'
import {
  chiaNhom,
  dichThang,
  formatGon,
  formatTien,
  kyCuaNgay,
  nhanKhoangKy,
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

function tongChiCuaKy(giaoDich, ky) {
  return giaoDich
    .filter((g) => g.loai === 'chi' && kyCuaNgay(g.ngay) === ky)
    .reduce((s, g) => s + g.soTien, 0)
}

export default function BaoCao({ ky, giaoDich, danhMucMap, chiTheoDanhMuc, tongChi, tongThu }) {
  const chia = chiaNhom(
    giaoDich.filter((g) => kyCuaNgay(g.ngay) === ky),
    danhMucMap
  )

  // Tỷ lệ Muốn trên tổng chi của sáu kỳ gần nhất.
  const xuHuongMuon = useMemo(() => {
    const ds = []
    for (let i = 5; i >= 0; i--) {
      const k = dichThang(ky, -i)
      const c = chiaNhom(
        giaoDich.filter((g) => kyCuaNgay(g.ngay) === k),
        danhMucMap
      )
      ds.push({ ky: k, tiLe: c.tong > 0 ? (c.muon / c.tong) * 100 : null, ...c })
    }
    return ds
  }, [ky, giaoDich, danhMucMap])

  // Phân bổ theo thu nhập của kỳ, đối chiếu quy tắc 50/30/20.
  const conLai = tongThu - tongChi
  const pt = (v) => (tongThu > 0 ? Math.round((v / tongThu) * 100) : 0)
  const kyTruoc = dichThang(ky, -1)

  // Sáu kỳ gần nhất, cũ đến mới.
  const sauKy = useMemo(() => {
    const ds = []
    for (let i = 5; i >= 0; i--) {
      const k = dichThang(ky, -i)
      ds.push({ ky: k, tong: tongChiCuaKy(giaoDich, k) })
    }
    return ds
  }, [ky, giaoDich])

  const maxCot = Math.max(...sauKy.map((x) => x.tong), 1)

  const mieng = useMemo(() => {
    const ds = Object.entries(chiTheoDanhMuc)
      .map(([id, tong]) => ({
        id,
        tong,
        ten: danhMucMap[id]?.ten || 'Không rõ',
        mau: danhMucMap[id]?.mau || '#94a3b8',
        nhom: danhMucMap[id]?.nhom || 'thietyeu'
      }))
      .sort((a, b) => b.tong - a.tong)
    let goc = 0
    return ds.map((x) => {
      const phan = tongChi > 0 ? x.tong / tongChi : 0
      const tu = goc
      goc += phan * 360
      return { ...x, tu, den: goc, phanTram: phan * 100 }
    })
  }, [chiTheoDanhMuc, danhMucMap, tongChi])

  // So sánh từng danh mục giữa kỳ này và kỳ trước.
  const soSanh = useMemo(() => {
    const truoc = {}
    for (const g of giaoDich) {
      if (g.loai !== 'chi' || kyCuaNgay(g.ngay) !== kyTruoc) continue
      truoc[g.danhMucId] = (truoc[g.danhMucId] || 0) + g.soTien
    }
    const ids = new Set([...Object.keys(chiTheoDanhMuc), ...Object.keys(truoc)])
    return [...ids]
      .map((id) => ({
        id,
        ten: danhMucMap[id]?.ten || 'Không rõ',
        mau: danhMucMap[id]?.mau || '#94a3b8',
        nay: chiTheoDanhMuc[id] || 0,
        truoc: truoc[id] || 0
      }))
      .map((x) => ({ ...x, lech: x.nay - x.truoc }))
      .sort((a, b) => Math.abs(b.lech) - Math.abs(a.lech))
  }, [giaoDich, kyTruoc, chiTheoDanhMuc, danhMucMap])

  const tongTruoc = soSanh.reduce((s, x) => s + x.truoc, 0)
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
        <div className="mb-1 text-sm font-semibold text-slate-600">
          Cơ cấu chi {nhanThang(ky).toLowerCase()}
        </div>
        <div className="mb-3 text-xs text-slate-400">{nhanKhoangKy(ky)}</div>
        {tongChi === 0 ? (
          <div className="py-6 text-center text-slate-500">Kỳ này chưa có khoản chi nào.</div>
        ) : (
          <>
            <div className="flex justify-center">
              <svg viewBox="0 0 200 200" className="h-44 w-44">
                {mieng.map((m) => (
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
              {mieng.map((m) => (
                <div key={m.id} className="flex items-center gap-2 text-[15px]">
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: m.mau }} />
                  <span className="min-w-0 flex-1 truncate">{m.ten}</span>
                  <span className="shrink-0 text-sm text-slate-500">
                    {Math.round(m.phanTram)}%
                  </span>
                  <span className="w-24 shrink-0 text-right tabular-nums font-semibold">
                    {formatTien(m.tong)}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="rounded-3xl bg-white p-4">
        <div className="mb-3 text-sm font-semibold text-slate-600">Thiết yếu và Muốn</div>
        {chia.tong === 0 ? (
          <div className="py-4 text-center text-slate-500">Kỳ này chưa có khoản chi nào.</div>
        ) : (
          <>
            <div className="flex h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="bg-sky-600"
                style={{ width: `${(chia.thietYeu / chia.tong) * 100}%` }}
              />
              <div className="bg-amber-500" style={{ width: `${(chia.muon / chia.tong) * 100}%` }} />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-sky-50 px-3 py-2.5">
                <div className="text-xs text-sky-700">Thiết yếu</div>
                <div className="text-lg font-bold tabular-nums">{formatTien(chia.thietYeu)}</div>
                <div className="text-xs text-slate-500">
                  {Math.round((chia.thietYeu / chia.tong) * 100)}% khoản chi
                  {tongThu > 0 ? ` · ${pt(chia.thietYeu)}% thu nhập` : ''}
                </div>
              </div>
              <div className="rounded-2xl bg-amber-50 px-3 py-2.5">
                <div className="text-xs text-amber-700">Muốn</div>
                <div className="text-lg font-bold tabular-nums">{formatTien(chia.muon)}</div>
                <div className="text-xs text-slate-500">
                  {Math.round((chia.muon / chia.tong) * 100)}% khoản chi
                  {tongThu > 0 ? ` · ${pt(chia.muon)}% thu nhập` : ''}
                </div>
              </div>
            </div>

            {tongThu > 0 && (
              <div className="mt-4 border-t border-slate-100 pt-3">
                <div className="mb-2 text-sm font-semibold text-slate-600">
                  Đối chiếu quy tắc 50/30/20
                </div>
                {[
                  { ten: 'Thiết yếu', muc: 50, thuc: pt(chia.thietYeu), mau: 'bg-sky-600' },
                  { ten: 'Muốn', muc: 30, thuc: pt(chia.muon), mau: 'bg-amber-500' },
                  { ten: 'Còn lại để dành', muc: 20, thuc: pt(conLai), mau: 'bg-green-600' }
                ].map((x) => (
                  <div key={x.ten} className="mb-2">
                    <div className="flex items-baseline justify-between text-sm">
                      <span>{x.ten}</span>
                      <span className="tabular-nums">
                        <span
                          className={`font-semibold ${
                            x.ten === 'Còn lại để dành'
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
                        <span className="text-slate-400"> / mốc {x.muc}%</span>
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
                <div className="mt-2 text-xs leading-relaxed text-slate-500">
                  Đây là mốc tham khảo phổ biến, không phải chuẩn bắt buộc. Tính trên thu nhập ghi
                  trong kỳ này.
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {xuHuongMuon.some((x) => x.tiLe !== null) && (
        <div className="rounded-3xl bg-white p-4">
          <div className="mb-3 text-sm font-semibold text-slate-600">
            Tỷ lệ chi cho nhóm Muốn qua các kỳ
          </div>
          <div className="flex items-end justify-between gap-2">
            {xuHuongMuon.map((x) => (
              <div key={x.ky} className="flex flex-1 flex-col items-center justify-end gap-1">
                <span className="text-[10px] font-semibold tabular-nums text-slate-500">
                  {x.tiLe === null ? '' : `${Math.round(x.tiLe)}%`}
                </span>
                <div
                  className={`w-full rounded-t-lg ${x.ky === ky ? 'bg-amber-500' : 'bg-amber-200'}`}
                  style={{ height: `${Math.max(Math.round(((x.tiLe || 0) / 100) * 110), 3)}px` }}
                />
                <span
                  className={`text-[11px] ${
                    x.ky === ky ? 'font-bold text-slate-900' : 'text-slate-400'
                  }`}
                >
                  T{Number(x.ky.slice(5, 7))}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-3xl bg-white p-4">
        <div className="mb-3 text-sm font-semibold text-slate-600">Chi sáu kỳ gần nhất</div>
        <div className="flex items-end justify-between gap-2">
          {sauKy.map((x) => (
            <div key={x.ky} className="flex flex-1 flex-col items-center justify-end gap-1">
              <span className="text-[10px] font-semibold tabular-nums text-slate-500">
                {x.tong ? formatGon(-x.tong).replace('−', '') : ''}
              </span>
              <div
                className={`w-full rounded-t-lg ${x.ky === ky ? 'bg-slate-900' : 'bg-slate-200'}`}
                style={{ height: `${Math.max(Math.round((x.tong / maxCot) * 110), 3)}px` }}
              />
              <span
                className={`text-[11px] ${x.ky === ky ? 'font-bold text-slate-900' : 'text-slate-400'}`}
              >
                T{Number(x.ky.slice(5, 7))}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-3xl bg-white p-4">
        <div className="mb-1 text-sm font-semibold text-slate-600">So với kỳ trước</div>
        <div className="mb-3 text-xs text-slate-400">
          {nhanThang(ky)} so với {nhanThang(kyTruoc).toLowerCase()}
        </div>

        <div className="mb-3 flex items-baseline justify-between rounded-2xl bg-slate-50 px-4 py-3">
          <span className="text-sm text-slate-600">Tổng chi</span>
          <span className="text-right">
            <span className="block tabular-nums font-bold">{formatTien(tongChi)}</span>
            <span
              className={`block text-sm font-semibold ${
                lechTong > 0 ? 'text-red-600' : lechTong < 0 ? 'text-green-600' : 'text-slate-400'
              }`}
            >
              {lechTong === 0
                ? 'không đổi'
                : `${lechTong > 0 ? 'tăng' : 'giảm'} ${formatTien(Math.abs(lechTong))}`}
            </span>
          </span>
        </div>

        <div className="space-y-2">
          {soSanh.map((x) => (
            <div key={x.id} className="flex items-center gap-2 text-[15px]">
              <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: x.mau }} />
              <span className="min-w-0 flex-1 truncate">{x.ten}</span>
              <span className="w-24 shrink-0 text-right tabular-nums">{formatTien(x.nay)}</span>
              <span
                className={`w-20 shrink-0 text-right text-sm font-semibold tabular-nums ${
                  x.lech > 0 ? 'text-red-600' : x.lech < 0 ? 'text-green-600' : 'text-slate-300'
                }`}
              >
                {x.lech === 0 ? '—' : (x.lech > 0 ? '+' : '−') + formatTien(Math.abs(x.lech))}
              </span>
            </div>
          ))}
        </div>
      </div>

      {tongThu > 0 && (
        <div className="rounded-2xl bg-white px-4 py-3 text-sm leading-relaxed text-slate-500">
          Kỳ này thu {formatTien(tongThu)} đ, chi {formatTien(tongChi)} đ, tương đương{' '}
          {Math.round((tongChi / tongThu) * 100)}% số thu.
        </div>
      )}
    </div>
  )
}
