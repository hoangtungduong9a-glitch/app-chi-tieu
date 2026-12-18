import { useEffect, useState } from 'react'
import { BanPhimSo, Nhan, Nut, O, ODongTien, Sheet, bamPhim } from './ui'
import { formatTien, homNay, nhanNgay, parseTienTat } from '../lib/format'
import { tinhKhoanVay, tongVayMuon } from '../lib/nghiepvu'

export default function VayMuon({ vayMuon, onThem, onSua, onXoa, onThemLanTra, onXoaLanTra }) {
  const [mo, setMo] = useState(false)
  const [dangSua, setDangSua] = useState(null)
  const [chieu, setChieu] = useState('chovay')
  const [doiTac, setDoiTac] = useState('')
  const [bieuThuc, setBieuThuc] = useState('')
  const [ngay, setNgay] = useState(homNay())
  const [ghiChu, setGhiChu] = useState('')
  const [loi, setLoi] = useState('')

  const [xemId, setXemId] = useState(null)
  const [btTra, setBtTra] = useState('')
  const [ngayTra, setNgayTra] = useState(homNay())

  const soTien = parseTienTat(bieuThuc)
  const dangXem = vayMuon.find((x) => x.id === xemId) || null
  const { phaiThu, phaiTra } = tongVayMuon(vayMuon)

  useEffect(() => {
    if (!mo) return
    setLoi('')
    if (dangSua) {
      setChieu(dangSua.chieu)
      setDoiTac(dangSua.doiTac)
      setBieuThuc(String(dangSua.soTien))
      setNgay(dangSua.ngay)
      setGhiChu(dangSua.ghiChu || '')
    } else {
      setChieu('chovay')
      setDoiTac('')
      setBieuThuc('')
      setNgay(homNay())
      setGhiChu('')
    }
  }, [mo, dangSua])

  useEffect(() => {
    if (xemId) {
      setBtTra('')
      setNgayTra(homNay())
    }
  }, [xemId])

  function luu() {
    if (!doiTac.trim()) return setLoi('Chưa nhập tên người vay hoặc cho vay.')
    if (soTien <= 0) return setLoi('Chưa nhập số tiền.')
    const gt = { chieu, doiTac: doiTac.trim(), soTien, ngay, ghiChu: ghiChu.trim() }
    if (dangSua) onSua(dangSua.id, gt)
    else onThem(gt)
    setMo(false)
    setDangSua(null)
  }

  function ghiLanTra() {
    const st = parseTienTat(btTra)
    if (st <= 0) return
    onThemLanTra(dangXem.id, { soTien: st, ngay: ngayTra })
    setBtTra('')
  }

  function nhomKhoan(loc, nhan, trong) {
    const ds = vayMuon.filter(loc)
    return (
      <div>
        <div className="mb-1.5 px-1 text-sm font-semibold text-slate-600">{nhan}</div>
        {ds.length === 0 ? (
          <div className="rounded-3xl bg-white px-4 py-6 text-center text-sm text-slate-500">
            {trong}
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl bg-white">
            {ds.map((vm, i) => {
              const { daTra, conLai, xong } = tinhKhoanVay(vm)
              const tiLe = vm.soTien > 0 ? (daTra / vm.soTien) * 100 : 0
              return (
                <button
                  key={vm.id}
                  onClick={() => setXemId(vm.id)}
                  className={`block w-full px-4 py-3.5 text-left active:bg-slate-50 ${
                    i > 0 ? 'border-t border-slate-100' : ''
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="min-w-0 truncate text-[15px] font-medium">
                      {vm.doiTac}
                      {vm.ghiChu ? ` · ${vm.ghiChu}` : ''}
                    </span>
                    <span
                      className={`shrink-0 tabular-nums font-semibold ${
                        xong ? 'text-slate-400' : vm.chieu === 'chovay' ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {xong ? 'Xong' : formatTien(conLai)}
                    </span>
                  </div>
                  <div className="mt-0.5 text-sm text-slate-500">
                    {nhanNgay(vm.ngay)} · gốc {formatTien(vm.soTien)}
                    {daTra > 0 && !xong ? ` · đã trả ${formatTien(daTra)}` : ''}
                  </div>
                  {!xong && daTra > 0 && (
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-green-600"
                        style={{ width: `${Math.min(tiLe, 100)}%` }}
                      />
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white px-4 py-3">
          <div className="text-xs text-slate-500">Còn phải thu</div>
          <div className="text-lg font-bold tabular-nums text-green-600">{formatTien(phaiThu)}</div>
        </div>
        <div className="rounded-2xl bg-white px-4 py-3">
          <div className="text-xs text-slate-500">Còn phải trả</div>
          <div className="text-lg font-bold tabular-nums text-red-600">{formatTien(phaiTra)}</div>
        </div>
      </div>

      <Nut
        onClick={() => {
          setDangSua(null)
          setMo(true)
        }}
      >
        + Thêm khoản vay mượn
      </Nut>

      {nhomKhoan(
        (x) => x.chieu === 'chovay' && !tinhKhoanVay(x).xong,
        'Mình cho vay',
        'Không có khoản nào đang cho vay.'
      )}
      {nhomKhoan(
        (x) => x.chieu === 'divay' && !tinhKhoanVay(x).xong,
        'Mình đi vay',
        'Không có khoản nào đang nợ.'
      )}
      {vayMuon.some((x) => tinhKhoanVay(x).xong) &&
        nhomKhoan((x) => tinhKhoanVay(x).xong, 'Đã tất toán', '')}

      <div className="rounded-2xl bg-white px-4 py-3 text-sm leading-relaxed text-slate-500">
        Khoản vay mượn có tính vào Tổng tiền đang có, nhưng không tính vào tổng thu và tổng chi của
        kỳ, vì đây không phải khoản tiêu thật.
      </div>

      <Sheet
        mo={mo}
        dong={() => {
          setMo(false)
          setDangSua(null)
        }}
        tieuDe={dangSua ? 'Sửa khoản vay mượn' : 'Thêm khoản vay mượn'}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
            {[
              { v: 'chovay', t: 'Mình cho vay' },
              { v: 'divay', t: 'Mình đi vay' }
            ].map((x) => (
              <button
                key={x.v}
                onClick={() => setChieu(x.v)}
                className={`min-h-[48px] rounded-xl text-[15px] font-semibold ${
                  chieu === x.v ? 'bg-slate-900 text-white' : 'text-slate-600'
                }`}
              >
                {x.t}
              </button>
            ))}
          </div>

          <div>
            <Nhan>{chieu === 'chovay' ? 'Cho ai vay' : 'Vay của ai'}</Nhan>
            <O
              type="text"
              value={doiTac}
              placeholder="Tên người hoặc đơn vị"
              onChange={(e) => setDoiTac(e.target.value)}
            />
          </div>

          <div>
            <Nhan>Số tiền</Nhan>
            <ODongTien bieuThuc={bieuThuc} onXoaHet={() => setBieuThuc('')} />
            <div className="mt-2">
              <BanPhimSo onPhim={(p) => setBieuThuc((b) => bamPhim(b, p))} />
            </div>
          </div>

          <div>
            <Nhan>Ngày</Nhan>
            <O type="date" value={ngay} onChange={(e) => setNgay(e.target.value)} />
          </div>

          <div>
            <Nhan>Ghi chú</Nhan>
            <O
              type="text"
              value={ghiChu}
              placeholder="Không bắt buộc"
              onChange={(e) => setGhiChu(e.target.value)}
            />
          </div>

          {loi && <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{loi}</div>}

          <div className="space-y-2 pt-1">
            <Nut onClick={luu}>Lưu</Nut>
            {dangSua && (
              <Nut
                bien="nguyHiem"
                onClick={() => {
                  if (confirm('Xóa khoản này cùng toàn bộ lần trả đã ghi?')) {
                    onXoa(dangSua.id)
                    setMo(false)
                    setDangSua(null)
                  }
                }}
              >
                Xóa khoản vay mượn
              </Nut>
            )}
          </div>
        </div>
      </Sheet>

      <Sheet mo={!!dangXem} dong={() => setXemId(null)} tieuDe={dangXem ? dangXem.doiTac : ''}>
        {dangXem && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-slate-900 px-4 py-3 text-white">
              <div className="text-sm text-slate-300">
                {dangXem.chieu === 'chovay' ? 'Còn phải thu' : 'Còn phải trả'}
              </div>
              <div className="text-2xl font-bold tabular-nums">
                {formatTien(tinhKhoanVay(dangXem).conLai)} đ
              </div>
              <div className="mt-1 text-sm text-slate-300">
                Gốc {formatTien(dangXem.soTien)} · đã trả{' '}
                {formatTien(tinhKhoanVay(dangXem).daTra)}
              </div>
            </div>

            <div>
              <Nhan>Ghi một lần trả</Nhan>
              <ODongTien bieuThuc={btTra} onXoaHet={() => setBtTra('')} />
              <div className="mt-2">
                <BanPhimSo onPhim={(p) => setBtTra((b) => bamPhim(b, p))} />
              </div>
              <div className="mt-2 flex gap-2">
                <O
                  type="date"
                  value={ngayTra}
                  onChange={(e) => setNgayTra(e.target.value)}
                  className="flex-1"
                />
                <button
                  onClick={ghiLanTra}
                  className="min-h-[52px] shrink-0 rounded-2xl bg-slate-900 px-5 font-semibold text-white active:bg-slate-700"
                >
                  Ghi
                </button>
              </div>
            </div>

            {(dangXem.lanTra || []).length > 0 && (
              <div>
                <Nhan>Các lần đã trả</Nhan>
                <div className="overflow-hidden rounded-2xl border border-slate-100">
                  {dangXem.lanTra.map((l, i) => (
                    <div
                      key={l.id}
                      className={`flex items-center justify-between px-4 py-3 ${
                        i > 0 ? 'border-t border-slate-100' : ''
                      }`}
                    >
                      <span className="text-sm text-slate-600">{nhanNgay(l.ngay)}</span>
                      <span className="flex items-center gap-3">
                        <span className="tabular-nums font-semibold">{formatTien(l.soTien)}</span>
                        <button
                          onClick={() => onXoaLanTra(dangXem.id, l.id)}
                          className="h-9 w-9 rounded-full text-slate-400 active:bg-slate-100"
                          aria-label="Xóa lần trả"
                        >
                          ×
                        </button>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Nut
              bien="phu"
              onClick={() => {
                const vm = dangXem
                setXemId(null)
                setDangSua(vm)
                setMo(true)
              }}
            >
              Sửa khoản này
            </Nut>
          </div>
        )}
      </Sheet>
    </div>
  )
}
