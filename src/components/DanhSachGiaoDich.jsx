import { formatTien, nhanNgay, nhomCuaGiaoDich } from '../lib/format'

export default function DanhSachGiaoDich({ giaoDich, danhMucMap, onChon }) {
  if (giaoDich.length === 0) {
    return (
      <div className="rounded-3xl bg-white px-4 py-10 text-center text-slate-500">
        Chưa có giao dịch nào trong tháng này.
      </div>
    )
  }

  // Gộp theo ngày, ngày mới nhất lên trước.
  const nhom = {}
  for (const g of giaoDich) (nhom[g.ngay] ||= []).push(g)
  const ngayDs = Object.keys(nhom).sort((a, b) => b.localeCompare(a))

  return (
    <div className="space-y-4">
      {ngayDs.map((ngay) => {
        const ds = nhom[ngay]
        const tongNgay = ds.reduce((s, g) => s + (g.loai === 'thu' ? g.soTien : -g.soTien), 0)
        return (
          <div key={ngay}>
            <div className="mb-1.5 flex items-baseline justify-between px-1 text-sm">
              <span className="font-semibold text-slate-600">{nhanNgay(ngay)}</span>
              <span className={`tabular-nums ${tongNgay < 0 ? 'text-slate-500' : 'text-green-600'}`}>
                {tongNgay < 0 ? '−' : '+'}
                {formatTien(Math.abs(tongNgay))}
              </span>
            </div>
            <div className="overflow-hidden rounded-3xl bg-white">
              {ds.map((g, i) => {
                const dm = danhMucMap[g.danhMucId]
                return (
                  <button
                    key={g.id}
                    onClick={() => onChon(g)}
                    className={`flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-slate-50 ${
                      i > 0 ? 'border-t border-slate-100' : ''
                    }`}
                  >
                    <span
                      className="h-9 w-9 shrink-0 rounded-full"
                      style={{ background: (dm?.mau || '#94a3b8') + '22' }}
                    >
                      <span
                        className="mx-auto mt-3 block h-3 w-3 rounded-full"
                        style={{ background: dm?.mau || '#94a3b8' }}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="truncate text-[15px] font-medium">
                          {dm?.ten || 'Không rõ'}
                        </span>
                        {nhomCuaGiaoDich(g, danhMucMap) === 'muon' && (
                          <span className="shrink-0 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                            MUỐN
                          </span>
                        )}
                      </span>
                      {g.ghiChu && (
                        <span className="block truncate text-sm text-slate-500">{g.ghiChu}</span>
                      )}
                    </span>
                    <span
                      className={`shrink-0 tabular-nums text-[15px] font-semibold ${
                        g.loai === 'thu' ? 'text-green-600' : 'text-slate-900'
                      }`}
                    >
                      {g.loai === 'thu' ? '+' : '−'}
                      {formatTien(g.soTien)}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
