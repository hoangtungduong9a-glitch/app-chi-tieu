import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from './lib/store'
import { dichThang, formatTien, homNay, kyCuaNgay, kyHienTai, nhanKhoangKy, nhanThang } from './lib/format'
import NhapNhanh from './components/NhapNhanh'
import TongQuan from './components/TongQuan'
import DanhSachGiaoDich from './components/DanhSachGiaoDich'
import GiaoDichForm from './components/GiaoDichForm'
import NganSach from './components/NganSach'
import DanhMuc from './components/DanhMuc'
import CaiDat from './components/CaiDat'

const TAB = [
  { id: 'nhap', ten: 'Nhập' },
  { id: 'nha', ten: 'Tổng quan' },
  { id: 'giaodich', ten: 'Giao dịch' },
  { id: 'ngansach', ten: 'Hạn mức' },
  { id: 'khac', ten: 'Khác' }
]

export default function App() {
  const store = useStore()
  const { data } = store
  const [tab, setTab] = useState('nhap')
  const [thang, setThang] = useState(kyHienTai)
  const [formMo, setFormMo] = useState(false)
  const [dangSua, setDangSua] = useState(null)
  const [tabKhac, setTabKhac] = useState('danhmuc')

  const danhMucMap = useMemo(
    () => Object.fromEntries(data.danhMuc.map((d) => [d.id, d])),
    [data.danhMuc]
  )

  const gdThang = useMemo(
    () =>
      data.giaoDich
        .filter((g) => kyCuaNgay(g.ngay) === thang)
        .sort((a, b) => b.ngay.localeCompare(a.ngay)),
    [data.giaoDich, thang]
  )

  const { tongThu, tongChi, chiTheoDanhMuc, tongTheoNgay } = useMemo(() => {
    let thu = 0
    let chi = 0
    const theoDm = {}
    const theoNgay = {}
    for (const g of gdThang) {
      if (g.loai === 'thu') thu += g.soTien
      else {
        chi += g.soTien
        theoDm[g.danhMucId] = (theoDm[g.danhMucId] || 0) + g.soTien
      }
      theoNgay[g.ngay] = (theoNgay[g.ngay] || 0) + (g.loai === 'thu' ? g.soTien : -g.soTien)
    }
    return { tongThu: thu, tongChi: chi, chiTheoDanhMuc: theoDm, tongTheoNgay: theoNgay }
  }, [gdThang])

  const nganSachThang = data.nganSach[thang] || {}

  const topChi = useMemo(() => {
    const max = Math.max(...Object.values(chiTheoDanhMuc), 0)
    return Object.entries(chiTheoDanhMuc)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, tong]) => ({
        id,
        tong,
        ten: danhMucMap[id]?.ten || 'Không rõ',
        mau: danhMucMap[id]?.mau || '#94a3b8',
        phanTram: max ? (tong / max) * 100 : 0
      }))
  }, [chiTheoDanhMuc, danhMucMap])

  // Danh mục đã dùng từ 80% hạn mức trở lên.
  const canhBao = useMemo(
    () =>
      Object.entries(nganSachThang)
        .filter(([id, hm]) => hm > 0 && (chiTheoDanhMuc[id] || 0) / hm >= 0.8)
        .map(([id]) => ({ id, ten: danhMucMap[id]?.ten || 'Không rõ' })),
    [nganSachThang, chiTheoDanhMuc, danhMucMap]
  )

  // Tổng tiền luỹ kế của toàn bộ dữ liệu, không giới hạn theo kỳ.
  const tongTichLuy = useMemo(
    () =>
      data.giaoDich.reduce((s, g) => s + (g.loai === 'thu' ? g.soTien : -g.soTien), 0),
    [data.giaoDich]
  )

  const soGiaoDichTheoDanhMuc = useMemo(() => {
    const d = {}
    for (const g of data.giaoDich) d[g.danhMucId] = (d[g.danhMucId] || 0) + 1
    return d
  }, [data.giaoDich])

  // Thông báo ngắn kèm nút Hoàn tác, tự tắt sau 5 giây.
  const [thongBao, setThongBao] = useState(null)
  const dongHo = useRef(null)

  useEffect(() => () => clearTimeout(dongHo.current), [])

  function baoDaLuu(id, gd) {
    const dm = danhMucMap[gd.danhMucId]
    setThongBao({
      id,
      chu: `Đã lưu ${gd.loai === 'thu' ? '+' : '−'}${formatTien(gd.soTien)} đ · ${dm ? dm.ten : ''}`
    })
    clearTimeout(dongHo.current)
    dongHo.current = setTimeout(() => setThongBao(null), 5000)
  }

  function hoanTac() {
    if (!thongBao) return
    store.xoaGiaoDich(thongBao.id)
    clearTimeout(dongHo.current)
    setThongBao(null)
  }

  // Chép lại giao dịch mới nhất sang hôm nay, dùng cho các khoản chi cố định.
  const gdGanNhat = useMemo(() => {
    if (data.giaoDich.length === 0) return null
    return [...data.giaoDich].sort((a, b) => a.ngay.localeCompare(b.ngay)).at(-1)
  }, [data.giaoDich])

  function lapLai() {
    if (!gdGanNhat) return
    const gd = {
      loai: gdGanNhat.loai,
      soTien: gdGanNhat.soTien,
      danhMucId: gdGanNhat.danhMucId,
      ngay: homNay(),
      ghiChu: gdGanNhat.ghiChu || ''
    }
    const id = store.themGiaoDich(gd)
    const t = kyCuaNgay(gd.ngay)
    if (t !== thang) setThang(t)
    baoDaLuu(id, gd)
  }

  function moSua(g) {
    setDangSua(g)
    setFormMo(true)
  }

  function luuGiaoDich(gd) {
    if (dangSua) store.suaGiaoDich(dangSua.id, gd)
    else {
      const id = store.themGiaoDich(gd)
      // Nhảy sang kỳ của giao dịch vừa nhập để thấy ngay kết quả.
      const t = kyCuaNgay(gd.ngay)
      if (t !== thang) setThang(t)
      baoDaLuu(id, gd)
    }
  }

  return (
    <div className="mx-auto min-h-screen max-w-md pb-24">
      {tab !== 'nhap' && (
      <header className="sticky top-0 z-30 bg-slate-100/95 px-4 pb-2 pt-[calc(env(safe-area-inset-top)+0.75rem)] backdrop-blur">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setThang(dichThang(thang, -1))}
            className="h-11 w-11 rounded-full text-xl text-slate-600 active:bg-slate-200"
            aria-label="Tháng trước"
          >
            ‹
          </button>
          <button
            onClick={() => setThang(kyHienTai())}
            className="leading-tight"
            title="Về kỳ hiện tại"
          >
            <span className="block text-lg font-bold">{nhanThang(thang)}</span>
            <span className="block text-xs font-medium text-slate-500">{nhanKhoangKy(thang)}</span>
          </button>
          <button
            onClick={() => setThang(dichThang(thang, 1))}
            className="h-11 w-11 rounded-full text-xl text-slate-600 active:bg-slate-200"
            aria-label="Tháng sau"
          >
            ›
          </button>
        </div>
      </header>
      )}

      <main className="px-4 pt-[calc(env(safe-area-inset-top)+0.5rem)]">
        {tab === 'nhap' && (
          <NhapNhanh danhMuc={data.danhMuc} giaoDich={data.giaoDich} onLuu={luuGiaoDich} />
        )}

        {tab === 'nha' && (
          <TongQuan
            ky={thang}
            tongTheoNgay={tongTheoNgay}
            tongTichLuy={tongTichLuy}
            giaoDich={gdThang}
            danhMucMap={danhMucMap}
            onChonGiaoDich={moSua}
            gdGanNhat={gdGanNhat}
            onLapLai={lapLai}
            tongThu={tongThu}
            tongChi={tongChi}
            topChi={topChi}
            canhBao={canhBao}
            onXemNganSach={() => setTab('ngansach')}
          />
        )}

        {tab === 'giaodich' && (
          <DanhSachGiaoDich giaoDich={gdThang} danhMucMap={danhMucMap} onChon={moSua} />
        )}

        {tab === 'ngansach' && (
          <NganSach
            thang={thang}
            danhMuc={data.danhMuc}
            nganSachThang={nganSachThang}
            daChiTheoDanhMuc={chiTheoDanhMuc}
            onDat={store.datNganSach}
            onChep={store.chepNganSach}
          />
        )}

        {tab === 'khac' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-200/70 p-1">
              {[
                { v: 'danhmuc', t: 'Danh mục' },
                { v: 'dulieu', t: 'Sao lưu' }
              ].map((x) => (
                <button
                  key={x.v}
                  onClick={() => setTabKhac(x.v)}
                  className={`min-h-[44px] rounded-xl text-[15px] font-semibold ${
                    tabKhac === x.v ? 'bg-white text-slate-900' : 'text-slate-600'
                  }`}
                >
                  {x.t}
                </button>
              ))}
            </div>
            {tabKhac === 'danhmuc' ? (
              <DanhMuc
                danhMuc={data.danhMuc}
                soGiaoDichTheoDanhMuc={soGiaoDichTheoDanhMuc}
                onThem={store.themDanhMuc}
                onSua={store.suaDanhMuc}
                onXoa={store.xoaDanhMuc}
              />
            ) : (
              <CaiDat data={data} onNhap={store.nhapDuLieu} />
            )}
          </div>
        )}
      </main>

      {thongBao && (
        <div className="fixed bottom-[calc(env(safe-area-inset-bottom)+4.75rem)] left-1/2 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2">
          <div className="flex items-center gap-3 rounded-2xl bg-slate-900 px-4 py-3 text-white shadow-lg">
            <span className="min-w-0 flex-1 truncate text-sm font-medium">{thongBao.chu}</span>
            <button
              onClick={hoanTac}
              className="shrink-0 rounded-xl bg-white/15 px-3 py-2 text-sm font-semibold active:bg-white/25"
            >
              Hoàn tác
            </button>
          </div>
        </div>
      )}

      <nav className="fixed bottom-0 left-1/2 z-30 w-full max-w-md -translate-x-1/2 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5">
          {TAB.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`min-h-[60px] px-1 text-[13px] font-semibold ${
                tab === t.id ? 'text-slate-900' : 'text-slate-400'
              }`}
            >
              <span
                className={`mx-auto mb-1 block h-1 w-6 rounded-full ${
                  tab === t.id ? 'bg-slate-900' : 'bg-transparent'
                }`}
              />
              {t.ten}
            </button>
          ))}
        </div>
      </nav>

      <GiaoDichForm
        mo={formMo}
        dong={() => setFormMo(false)}
        danhMuc={data.danhMuc}
        tatCaGiaoDich={data.giaoDich}
        giaoDich={dangSua}
        onLuu={luuGiaoDich}
        onXoa={store.xoaGiaoDich}
      />
    </div>
  )
}
