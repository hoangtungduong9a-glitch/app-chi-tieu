import { useState } from 'react'
import { Nhan, Nut, ONhapTien, Sheet } from './ui'
import { dichThang, formatTien, nhanKhoangKy, nhanThang } from '../lib/format'

// Ngưỡng đổi màu thanh tiến độ.
function mauTheoTiLe(tiLe) {
  if (tiLe >= 100) return { thanh: 'bg-red-500', chu: 'text-red-600' }
  if (tiLe >= 80) return { thanh: 'bg-amber-500', chu: 'text-amber-600' }
  return { thanh: 'bg-green-600', chu: 'text-slate-500' }
}

export default function NganSach({
  thang,
  danhMuc,
  nganSachThang,
  daChiTheoDanhMuc,
  onDat,
  onChep,
  tranMuon,
  daChiMuon,
  onDatTranMuon
}) {
  const [dangSua, setDangSua] = useState(null)
  const [soTien, setSoTien] = useState(0)
  const [moTran, setMoTran] = useState(false)
  const [tienTran, setTienTran] = useState(0)

  const dsChi = danhMuc.filter((d) => d.loai === 'chi')
  const tongHanMuc = dsChi.reduce((s, d) => s + (nganSachThang[d.id] || 0), 0)
  const tongDaChi = dsChi.reduce((s, d) => s + (daChiTheoDanhMuc[d.id] || 0), 0)

  function moSua(dm) {
    setDangSua(dm)
    setSoTien(nganSachThang[dm.id] || 0)
  }

  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-white p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-semibold text-slate-600">
            Hạn mức {nhanThang(thang).toLowerCase()} ({nhanKhoangKy(thang)})
          </span>
          <span className="tabular-nums text-sm text-slate-500">
            {formatTien(tongDaChi)} / {formatTien(tongHanMuc)}
          </span>
        </div>
        <button
          onClick={() => {
            const nguon = dichThang(thang, -1)
            if (confirm(`Chép hạn mức từ ${nhanThang(nguon).toLowerCase()} sang kỳ này? Hạn mức hiện tại sẽ bị thay thế.`)) {
              onChep(nguon, thang)
            }
          }}
          className="mt-3 w-full rounded-2xl bg-slate-100 py-3 text-sm font-semibold text-slate-700 active:bg-slate-200"
        >
          Chép hạn mức từ kỳ trước
        </button>
      </div>

      <button
        onClick={() => {
          setTienTran(tranMuon || 0)
          setMoTran(true)
        }}
        className="block w-full rounded-3xl bg-white p-4 text-left active:bg-slate-50"
      >
        <div className="flex items-baseline justify-between">
          <span className="flex items-center gap-2 text-sm font-semibold text-slate-600">
            <span className="h-3 w-3 rounded-full bg-amber-500" />
            Trần chi nhóm Muốn
          </span>
          <span className="tabular-nums text-sm text-slate-500">
            {tranMuon > 0 ? (
              <>
                <span
                  className={`font-semibold ${
                    daChiMuon >= tranMuon
                      ? 'text-red-600'
                      : daChiMuon / tranMuon >= 0.8
                        ? 'text-amber-600'
                        : 'text-slate-500'
                  }`}
                >
                  {formatTien(daChiMuon)}
                </span>
                {' / '}
                {formatTien(tranMuon)}
              </>
            ) : (
              <span className="text-slate-400">Chưa đặt</span>
            )}
          </span>
        </div>
        {tranMuon > 0 && (
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full ${
                daChiMuon >= tranMuon
                  ? 'bg-red-500'
                  : daChiMuon / tranMuon >= 0.8
                    ? 'bg-amber-500'
                    : 'bg-green-600'
              }`}
              style={{ width: `${Math.min((daChiMuon / tranMuon) * 100, 100)}%` }}
            />
          </div>
        )}
        <div className="mt-2 text-sm text-slate-500">
          Giới hạn chung cho mọi khoản xếp nhóm Muốn trong kỳ.
        </div>
      </button>

      <div className="overflow-hidden rounded-3xl bg-white">
        {dsChi.map((d, i) => {
          const hanMuc = nganSachThang[d.id] || 0
          const daChi = daChiTheoDanhMuc[d.id] || 0
          const tiLe = hanMuc > 0 ? (daChi / hanMuc) * 100 : 0
          const mau = mauTheoTiLe(tiLe)
          return (
            <button
              key={d.id}
              onClick={() => moSua(d)}
              className={`block w-full px-4 py-3.5 text-left active:bg-slate-50 ${
                i > 0 ? 'border-t border-slate-100' : ''
              }`}
            >
              <div className="flex items-baseline justify-between">
                <span className="flex items-center gap-2 text-[15px] font-medium">
                  <span className="h-3 w-3 rounded-full" style={{ background: d.mau }} />
                  {d.ten}
                </span>
                <span className="tabular-nums text-sm text-slate-500">
                  {hanMuc > 0 ? (
                    <>
                      <span className={`font-semibold ${mau.chu}`}>{formatTien(daChi)}</span>
                      {' / '}
                      {formatTien(hanMuc)}
                    </>
                  ) : (
                    <span className="text-slate-400">Chưa đặt hạn mức</span>
                  )}
                </span>
              </div>
              {hanMuc > 0 && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${mau.thanh}`}
                      style={{ width: `${Math.min(tiLe, 100)}%` }}
                    />
                  </div>
                  <span className={`w-12 shrink-0 text-right text-xs font-semibold ${mau.chu}`}>
                    {Math.round(tiLe)}%
                  </span>
                </div>
              )}
              {hanMuc > 0 && daChi > hanMuc && (
                <div className="mt-1 text-xs font-medium text-red-600">
                  Vượt {formatTien(daChi - hanMuc)} đ
                </div>
              )}
            </button>
          )
        })}
      </div>

      <Sheet mo={moTran} dong={() => setMoTran(false)} tieuDe="Trần chi nhóm Muốn">
        <div className="space-y-4">
          <div>
            <Nhan>Trần chi {nhanThang(thang).toLowerCase()}</Nhan>
            <ONhapTien value={tienTran} onChange={setTienTran} autoFocus />
            <div className="mt-2 text-sm text-slate-500">Để 0 nếu không đặt trần.</div>
          </div>
          <Nut
            onClick={() => {
              onDatTranMuon(thang, tienTran)
              setMoTran(false)
            }}
          >
            Lưu
          </Nut>
        </div>
      </Sheet>

      <Sheet mo={!!dangSua} dong={() => setDangSua(null)} tieuDe={`Hạn mức: ${dangSua?.ten || ''}`}>
        <div className="space-y-4">
          <div>
            <Nhan>Hạn mức {nhanThang(thang).toLowerCase()}</Nhan>
            <ONhapTien value={soTien} onChange={setSoTien} autoFocus />
            <div className="mt-2 text-sm text-slate-500">Để 0 nếu không đặt hạn mức.</div>
          </div>
          <Nut
            onClick={() => {
              onDat(thang, dangSua.id, soTien)
              setDangSua(null)
            }}
          >
            Lưu
          </Nut>
        </div>
      </Sheet>
    </div>
  )
}
