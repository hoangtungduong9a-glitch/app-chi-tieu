import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from './lib/store'
import {
  chiaNhom,
  dichThang,
  formatTien,
  homNay,
  kyCuaNgay,
  kyHienTai,
  nhanKhoangKy,
  nhanThang
} from './lib/format'
import NhapNhanh from './components/NhapNhanh'
import TongQuan from './components/TongQuan'
import DanhSachGiaoDich from './components/DanhSachGiaoDich'
import GiaoDichForm from './components/GiaoDichForm'
import NganSach from './components/NganSach'
import DanhMuc from './components/DanhMuc'
import DinhKy from './components/DinhKy'
import VayMuon from './components/VayMuon'
import BaoCao from './components/BaoCao'
import NhapSaoKe from './components/NhapSaoKe'
import SaoLuu from './components/SaoLuu'
import { anhHuongTienMat, cacKyDenHan } from './lib/nghiepvu'
import { dayLenDrive } from './lib/drive'

const TAB = [
  { id: 'nhap', ten: 'Nhập' },
  { id: 'nha', ten: 'Tổng quan' },
  { id: 'giaodich', ten: 'Giao dịch' },
  { id: 'baocao', ten: 'Báo cáo' },
  { id: 'khac', ten: 'Khác' }
]

const MUC_KHAC = [
  { id: 'saoke', ten: 'Nhập từ ngân hàng' },
  { id: 'ngansach', ten: 'Hạn mức theo danh mục' },
  { id: 'dinhky', ten: 'Giao dịch định kỳ' },
  { id: 'vaymuon', ten: 'Sổ vay mượn' },
  { id: 'danhmuc', ten: 'Danh mục' },
  { id: 'saoluu', ten: 'Sao lưu và đồng bộ' }
]

export default function App() {
  const store = useStore()
  const { data } = store
  const [tab, setTab] = useState('nhap')
  const [thang, setThang] = useState(kyHienTai)
  const [formMo, setFormMo] = useState(false)
  const [dangSua, setDangSua] = useState(null)
  const [manKhac, setManKhac] = useState(null)
  const [anhCho, setAnhCho] = useState(null)

  function nhanAnh(files) {
    setAnhCho(files)
    setTab('khac')
    setManKhac('saoke')
  }

  // Mở từ nút Chia sẻ của Android: lấy ảnh service worker vừa cất.
  useEffect(() => {
    if (!location.search.includes('nhan-anh')) return
    history.replaceState(null, '', location.pathname)
    caches.open('anh-chia-se').then(async (kho) => {
      const khoa = await kho.keys()
      const files = await Promise.all(khoa.map(async (k) => (await kho.match(k)).blob()))
      await Promise.all(khoa.map((k) => kho.delete(k)))
      if (files.length) nhanAnh(files)
    })
  }, [])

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
  const tranMuon = data.tranMuon?.[thang] || 0
  const chiaNhomKy = useMemo(() => chiaNhom(gdThang, danhMucMap), [gdThang, danhMucMap])

  // Danh mục đã dùng từ 80% hạn mức trở lên.
  const canhBao = useMemo(
    () =>
      Object.entries(nganSachThang)
        .filter(([id, hm]) => hm > 0 && (chiTheoDanhMuc[id] || 0) / hm >= 0.8)
        .map(([id]) => ({ id, ten: danhMucMap[id]?.ten || 'Không rõ' })),
    [nganSachThang, chiTheoDanhMuc, danhMucMap]
  )

  // Tổng tiền luỹ kế: toàn bộ giao dịch, cộng ảnh hưởng của sổ vay mượn.
  const tongTichLuy = useMemo(
    () =>
      data.giaoDich.reduce((s, g) => s + (g.loai === 'thu' ? g.soTien : -g.soTien), 0) +
      anhHuongTienMat(data.vayMuon),
    [data.giaoDich, data.vayMuon]
  )

  // Số kỳ định kỳ đã đến hạn mà chưa ghi, dùng để chấm dấu nhắc.
  const soDinhKyDenHan = useMemo(
    () => data.dinhKy.reduce((s, dk) => s + cacKyDenHan(dk).length, 0),
    [data.dinhKy]
  )

  // Khoản định kỳ bật tự động thì ghi luôn khi mở app.
  const daChayTuDong = useRef(false)
  useEffect(() => {
    if (daChayTuDong.current) return
    daChayTuDong.current = true
    for (const dk of data.dinhKy) {
      if (!dk.tuDong) continue
      for (const ngay of cacKyDenHan(dk)) store.ghiDinhKy(dk.id, ngay)
    }
  }, [data.dinhKy, store])

  // Tự đẩy lên Drive sau mỗi thay đổi, gom lại để khỏi gọi liên tục.
  // Chỉ chạy khi máy này đã đồng bộ thủ công một lần, tránh máy mới còn trống đè mất bản sao lưu.
  const lanDau = useRef(true)
  useEffect(() => {
    if (!data.caiDat?.driveClientId || !data.caiDat?.dongBoLanCuoi) return
    if (lanDau.current) {
      lanDau.current = false
      return
    }
    const hen = setTimeout(() => {
      dayLenDrive(data.caiDat.driveClientId, data, false).catch(() => {})
    }, 20000)
    return () => clearTimeout(hen)
  }, [data])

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
      ghiChu: gdGanNhat.ghiChu || '',
      ...(gdGanNhat.nhom ? { nhom: gdGanNhat.nhom } : {})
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

  // Thanh chọn kỳ chỉ cần ở màn hình có số liệu theo kỳ.
  const coChonKy =
    ['nha', 'giaodich', 'baocao'].includes(tab) || (tab === 'khac' && manKhac === 'ngansach')

  return (
    <div className="mx-auto min-h-screen max-w-md pb-24">
      {coChonKy && (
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
          <NhapNhanh
            danhMuc={data.danhMuc}
            giaoDich={data.giaoDich}
            onLuu={luuGiaoDich}
            onAnh={nhanAnh}
            onSapXep={store.sapXepDanhMuc}
          />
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
            chiaNhomKy={chiaNhomKy}
            tranMuon={tranMuon}
            onXemTranMuon={() => {
              setTab('khac')
              setManKhac('ngansach')
            }}
            tongThu={tongThu}
            tongChi={tongChi}
            canhBao={canhBao}
            onXemNganSach={() => {
              setTab('khac')
              setManKhac('ngansach')
            }}
          />
        )}

        {tab === 'giaodich' && (
          <DanhSachGiaoDich giaoDich={gdThang} danhMucMap={danhMucMap} onChon={moSua} />
        )}

        {tab === 'baocao' && (
          <BaoCao
            ky={thang}
            giaoDich={data.giaoDich}
            danhMucMap={danhMucMap}
            chiTheoDanhMuc={chiTheoDanhMuc}
            tongChi={tongChi}
            tongThu={tongThu}
          />
        )}

        {tab === 'khac' && !manKhac && (
          <div className="space-y-3">
            <div className="overflow-hidden rounded-3xl bg-white">
              {MUC_KHAC.map((m, i) => (
                <button
                  key={m.id}
                  onClick={() => setManKhac(m.id)}
                  className={`flex w-full items-center gap-3 px-4 py-4 text-left active:bg-slate-50 ${
                    i > 0 ? 'border-t border-slate-100' : ''
                  }`}
                >
                  <span className="min-w-0 flex-1 text-[15px] font-semibold">{m.ten}</span>
                  {m.id === 'dinhky' && soDinhKyDenHan > 0 && (
                    <span className="shrink-0 rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-white">
                      {soDinhKyDenHan}
                    </span>
                  )}
                  <span className="shrink-0 text-xl text-slate-300">›</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'khac' && manKhac && (
          <div className="space-y-3">
            <button
              onClick={() => setManKhac(null)}
              className="-ml-1 flex min-h-[44px] items-center gap-1 pr-3 text-[15px] font-semibold text-slate-600"
            >
              <span className="text-xl">‹</span>
              {MUC_KHAC.find((m) => m.id === manKhac)?.ten}
            </button>

            {manKhac === 'saoke' && (
              <NhapSaoKe
                anhCho={anhCho}
                onDaNhanAnh={() => setAnhCho(null)}
                giaoDich={data.giaoDich}
                danhMuc={data.danhMuc}
                onLuu={(ds) => {
                  // Chuyển sang kỳ của khoản mới nhất để mở báo cáo là thấy ngay.
                  setThang(kyCuaNgay(ds.reduce((m, x) => (x.ngay > m ? x.ngay : m), '')))
                  return store.themNhieuGiaoDich(ds)
                }}
                onHoanTac={store.xoaNhieuGiaoDich}
                onXemBaoCao={() => {
                  setTab('baocao')
                  setManKhac(null)
                }}
              />
            )}

            {manKhac === 'ngansach' && (
              <NganSach
                thang={thang}
                danhMuc={data.danhMuc}
                nganSachThang={nganSachThang}
                daChiTheoDanhMuc={chiTheoDanhMuc}
                onDat={store.datNganSach}
                onChep={store.chepNganSach}
                tranMuon={tranMuon}
                daChiMuon={chiaNhomKy.muon}
                onDatTranMuon={store.datTranMuon}
              />
            )}

            {manKhac === 'dinhky' && (
              <DinhKy
                danhMuc={data.danhMuc}
                giaoDich={data.giaoDich}
                dinhKy={data.dinhKy}
                danhMucMap={danhMucMap}
                onThem={store.themDinhKy}
                onSua={store.suaDinhKy}
                onXoa={store.xoaDinhKy}
                onGhi={store.ghiDinhKy}
                onBoQua={store.boQuaDinhKy}
              />
            )}

            {manKhac === 'vaymuon' && (
              <VayMuon
                vayMuon={data.vayMuon}
                onThem={store.themVayMuon}
                onSua={store.suaVayMuon}
                onXoa={store.xoaVayMuon}
                onThemLanTra={store.themLanTra}
                onXoaLanTra={store.xoaLanTra}
              />
            )}

            {manKhac === 'danhmuc' && (
              <DanhMuc
                danhMuc={data.danhMuc}
                soGiaoDichTheoDanhMuc={soGiaoDichTheoDanhMuc}
                onThem={store.themDanhMuc}
                onSua={store.suaDanhMuc}
                onXoa={store.xoaDanhMuc}
              />
            )}

            {manKhac === 'saoluu' && (
              <SaoLuu data={data} onNhap={store.nhapDuLieu} onDatCaiDat={store.datCaiDat} />
            )}
          </div>
        )}

      </main>

      {thongBao && (
        <div
          className={`fixed left-1/2 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 ${
            // Ở tab Nhập phải đưa lên trên, nếu không sẽ che nút Lưu.
            tab === 'nhap'
              ? 'top-[calc(env(safe-area-inset-top)+0.25rem)]'
              : 'bottom-[calc(env(safe-area-inset-bottom)+4.75rem)]'
          }`}
        >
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
              onClick={() => {
                setTab(t.id)
                setManKhac(null)
              }}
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
              {t.id === 'khac' && soDinhKyDenHan > 0 && (
                <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-amber-500 align-middle" />
              )}
            </button>
          ))}
        </div>
      </nav>

      <GiaoDichForm
        mo={formMo}
        dong={() => {
          setFormMo(false)
          setDangSua(null)
        }}
        danhMuc={data.danhMuc}
        tatCaGiaoDich={data.giaoDich}
        giaoDich={dangSua}
        onLuu={luuGiaoDich}
        onXoa={store.xoaGiaoDich}
      />
    </div>
  )
}
