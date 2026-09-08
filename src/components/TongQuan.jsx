import { formatTien, formatTienCoDau } from '../lib/format'
import Lich from './Lich'

export default function TongQuan({
  ky,
  tongTheoNgay,
  tongTichLuy,
  giaoDich,
  danhMucMap,
  onChonGiaoDich,
  tongThu,
  tongChi,
  topChi,
  canhBao,
  onXemNganSach,
  gdGanNhat,
  onLapLai
}) {
  const soDu = tongThu - tongChi
  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-slate-900 px-5 py-6 text-white">
        <div className="text-sm text-slate-300">Tổng tiền đang có</div>
        <div
          className={`mt-1 text-4xl font-bold tabular-nums ${tongTichLuy < 0 ? 'text-red-400' : ''}`}
        >
          {formatTienCoDau(tongTichLuy)} <span className="text-2xl font-semibold">đ</span>
        </div>
        <div className="mt-4 flex items-baseline justify-between rounded-2xl bg-white/10 px-4 py-3">
          <span className="text-xs text-slate-300">Số dư kỳ này</span>
          <span className={`text-xl font-bold tabular-nums ${soDu < 0 ? 'text-red-300' : ''}`}>
            {formatTienCoDau(soDu)} đ
          </span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/10 px-4 py-3">
            <div className="text-xs text-slate-300">Tổng thu</div>
            <div className="text-lg font-semibold tabular-nums text-green-300">
              {formatTien(tongThu)}
            </div>
          </div>
          <div className="rounded-2xl bg-white/10 px-4 py-3">
            <div className="text-xs text-slate-300">Tổng chi</div>
            <div className="text-lg font-semibold tabular-nums text-red-300">
              {formatTien(tongChi)}
            </div>
          </div>
        </div>
      </div>

      {canhBao.length > 0 && (
        <button
          onClick={onXemNganSach}
          className="w-full rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-left"
        >
          <div className="text-sm font-semibold text-amber-800">
            {canhBao.length} danh mục sắp hoặc đã vượt hạn mức
          </div>
          <div className="mt-0.5 truncate text-sm text-amber-700">
            {canhBao.map((c) => c.ten).join(', ')}
          </div>
        </button>
      )}

      {gdGanNhat && (
        <button
          onClick={onLapLai}
          className="w-full rounded-2xl bg-white px-4 py-3.5 text-left active:bg-slate-100"
        >
          <div className="text-sm font-semibold text-slate-600">Lặp lại giao dịch gần nhất</div>
          <div className="mt-0.5 flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate text-[15px] font-medium">
              {danhMucMap[gdGanNhat.danhMucId]?.ten || 'Không rõ'}
              {gdGanNhat.ghiChu ? ` · ${gdGanNhat.ghiChu}` : ''}
            </span>
            <span
              className={`shrink-0 tabular-nums font-semibold ${
                gdGanNhat.loai === 'thu' ? 'text-green-600' : 'text-slate-900'
              }`}
            >
              {gdGanNhat.loai === 'thu' ? '+' : '−'}
              {formatTien(gdGanNhat.soTien)}
            </span>
          </div>
        </button>
      )}

      <Lich
        ky={ky}
        tongTheoNgay={tongTheoNgay}
        giaoDich={giaoDich}
        danhMucMap={danhMucMap}
        onChonGiaoDich={onChonGiaoDich}
      />

      {topChi.length > 0 && (
        <div className="rounded-3xl bg-white p-4">
          <div className="mb-3 text-sm font-semibold text-slate-600">Chi nhiều nhất</div>
          <div className="space-y-3">
            {topChi.map((c) => (
              <div key={c.id}>
                <div className="mb-1 flex items-baseline justify-between text-[15px]">
                  <span className="font-medium">{c.ten}</span>
                  <span className="tabular-nums font-semibold">{formatTien(c.tong)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${c.phanTram}%`, background: c.mau }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
