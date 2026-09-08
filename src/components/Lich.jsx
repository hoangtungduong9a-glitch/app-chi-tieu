import { cacNgayTrongKy, formatGon, homNay } from '../lib/format'

const THU = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

export default function Lich({ ky, tongTheoNgay }) {
  const ngayDs = cacNgayTrongKy(ky)
  const nay = homNay()

  // Số ô trống đầu bảng để ngày đầu kỳ rơi đúng cột thứ trong tuần.
  const [y, m, d] = ngayDs[0].split('-').map(Number)
  const trong = (new Date(y, m - 1, d).getDay() + 6) % 7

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
            <div
              key={ngay}
              className={`flex min-h-[46px] flex-col items-center justify-start rounded-lg px-0.5 pt-1 ${
                laHomNay ? 'bg-slate-900 text-white' : tong ? 'bg-slate-50' : ''
              }`}
            >
              <span
                className={`text-[13px] leading-none ${
                  laHomNay ? 'font-bold' : ngayTrongThang === 1 ? 'font-bold text-slate-900' : 'text-slate-500'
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
            </div>
          )
        })}
      </div>
      <div className="mt-2 px-1 text-xs text-slate-400">
        Số trong ô là thu trừ chi của ngày đó. Ngày 1 in đậm là mốc sang tháng mới.
      </div>
    </div>
  )
}
