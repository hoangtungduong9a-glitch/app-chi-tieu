import { useState } from 'react'
import { cacNgayTrongKy, formatGon, formatTien, formatTienCoDau, homNay, nhanNgay } from '../lib/format'
import { Sheet } from './ui'

const THU = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

export default function Lich({ ky, tongTheoNgay, giaoDich, danhMucMap, onChonGiaoDich }) {
  const [ngayChon, setNgayChon] = useState(null)
  const ngayDs = cacNgayTrongKy(ky)
  const nay = homNay()

  // Số ô trống đầu bảng để ngày đầu kỳ rơi đúng cột thứ trong tuần.
  const [y, m, d] = ngayDs[0].split('-').map(Number)
  const trong = (new Date(y, m - 1, d).getDay() + 6) % 7

  const gdNgay = ngayChon ? giaoDich.filter((g) => g.ngay === ngayChon) : []
  const tongNgay = ngayChon ? tongTheoNgay[ngayChon] || 0 : 0

  return (
    <div className="rounded-3xl bg-white p-3">
      <div className="mb-2 grid grid-cols-7 gap-1">
        {THU.map((t) => (
          <div key={t} className="text-center text-xs font-semibold text-slate-400">
            {t}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: trong }).map((_, i) => (
          <div key={`trong-${i}`} />
        ))}
        {ngayDs.map((ngay) => {
          const tong = tongTheoNgay[ngay] || 0
          const ngayTrongThang = Number(ngay.slice(8, 10))
          const laHomNay = ngay === nay
          return (
            <button
              key={ngay}
              onClick={() => setNgayChon(ngay)}
              className={`flex min-h-[46px] flex-col items-center justify-start rounded-lg px-0.5 pt-1 active:bg-slate-200 ${
                laHomNay ? 'bg-slate-900 text-white' : tong ? 'bg-slate-50' : ''
              }`}
            >
              <span
                className={`text-[13px] leading-none ${
                  laHomNay
                    ? 'font-bold'
                    : ngayTrongThang === 1
                      ? 'font-bold text-slate-900'
                      : 'text-slate-500'
                }`}
              >
                {ngayTrongThang}
              </span>
              {tong !== 0 && (
                <span
                  className={`mt-1 text-[10px] font-semibold leading-tight ${
                    laHomNay ? 'text-white' : tong < 0 ? 'text-red-600' : 'text-green-600'
                  }`}
                >
                  {formatGon(tong)}
                </span>
              )}
            </button>
          )
        })}
      </div>
      <div className="mt-2 px-1 text-xs text-slate-400">
        Bấm vào một ngày để xem chi tiết. Số trong ô là thu trừ chi của ngày đó.
      </div>

      <Sheet
        mo={!!ngayChon}
        dong={() => setNgayChon(null)}
        tieuDe={ngayChon ? nhanNgay(ngayChon) : ''}
      >
        <div className="space-y-3">
          <div className="rounded-2xl bg-slate-900 px-4 py-3 text-white">
            <div className="text-sm text-slate-300">Thu trừ chi trong ngày</div>
            <div
              className={`text-2xl font-bold tabular-nums ${tongNgay < 0 ? 'text-red-400' : ''}`}
            >
              {formatTienCoDau(tongNgay)} đ
            </div>
          </div>

          {gdNgay.length === 0 ? (
            <div className="rounded-2xl bg-slate-50 px-4 py-8 text-center text-slate-500">
              Ngày này chưa có giao dịch nào.
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-100">
              {gdNgay.map((g, i) => {
                const dm = danhMucMap[g.danhMucId]
                return (
                  <button
                    key={g.id}
                    onClick={() => {
                      setNgayChon(null)
                      onChonGiaoDich(g)
                    }}
                    className={`flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-slate-50 ${
                      i > 0 ? 'border-t border-slate-100' : ''
                    }`}
                  >
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ background: dm?.mau || '#94a3b8' }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-medium">
                        {dm?.ten || 'Không rõ'}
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
          )}

          {gdNgay.length > 0 && (
            <div className="px-1 text-sm text-slate-500">Bấm vào một giao dịch để sửa hoặc xóa.</div>
          )}
        </div>
      </Sheet>
    </div>
  )
}
