import { useCallback, useEffect, useState } from 'react'

const KEY = 'chi-tieu-v2'
const KEY_CU = 'chi-tieu-v1'

export const DANH_MUC_MAC_DINH = [
  { id: 'c-anuong', ten: 'Ăn uống', loai: 'chi', mau: '#ef4444', nhom: 'thietyeu' },
  { id: 'c-dilai', ten: 'Đi lại', loai: 'chi', mau: '#f97316', nhom: 'thietyeu' },
  { id: 'c-nhao', ten: 'Nhà ở/Điện nước', loai: 'chi', mau: '#eab308', nhom: 'thietyeu' },
  { id: 'c-suckhoe', ten: 'Sức khỏe', loai: 'chi', mau: '#22c55e', nhom: 'thietyeu' },
  { id: 'c-hoctap', ten: 'Học tập', loai: 'chi', mau: '#06b6d4', nhom: 'thietyeu' },
  { id: 'c-giaitri', ten: 'Giải trí', loai: 'chi', mau: '#8b5cf6', nhom: 'muon' },
  { id: 'c-hieuhi', ten: 'Hiếu hỉ', loai: 'chi', mau: '#ec4899', nhom: 'thietyeu' },
  { id: 'c-khac', ten: 'Khác', loai: 'chi', mau: '#64748b', nhom: 'muon' },
  { id: 't-luong', ten: 'Lương', loai: 'thu', mau: '#16a34a' },
  { id: 't-thuong', ten: 'Thưởng', loai: 'thu', mau: '#0ea5e9' },
  { id: 't-khac', ten: 'Khác', loai: 'thu', mau: '#64748b' }
]

export const MAU_CHON = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#16a34a',
  '#06b6d4', '#0ea5e9', '#8b5cf6', '#ec4899', '#64748b'
]

const MAC_DINH = {
  giaoDich: [],
  danhMuc: DANH_MUC_MAC_DINH,
  // nganSach: { "2026-09": { "c-anuong": 3000000 } }
  nganSach: {},
  // tranMuon: { "2026-12": 2000000 } — trần chi cho nhóm Muốn mỗi kỳ
  tranMuon: {},
  // dinhKy: khoản lặp hằng tháng, sinh ra giao dịch khi đến ngày
  dinhKy: [],
  // vayMuon: sổ cho vay / đi vay, mỗi khoản có danh sách lần trả
  vayMuon: [],
  caiDat: { driveClientId: '', xuatLanCuoi: null, dongBoLanCuoi: null }
}

export function taoId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

// Chuẩn hoá dữ liệu đọc vào, đồng thời nâng cấp bản v1 cũ lên v2.
function chuanHoa(data) {
  if (!data || typeof data !== 'object') return MAC_DINH
  return {
    giaoDich: Array.isArray(data.giaoDich) ? data.giaoDich : [],
    danhMuc: (Array.isArray(data.danhMuc) && data.danhMuc.length
      ? data.danhMuc
      : DANH_MUC_MAC_DINH
    ).map((d) =>
      d.loai === 'chi' && !d.nhom
        ? { ...d, nhom: DANH_MUC_MAC_DINH.find((m) => m.id === d.id)?.nhom || 'thietyeu' }
        : d
    ),
    nganSach: data.nganSach && typeof data.nganSach === 'object' ? data.nganSach : {},
    tranMuon: data.tranMuon && typeof data.tranMuon === 'object' ? data.tranMuon : {},
    dinhKy: Array.isArray(data.dinhKy) ? data.dinhKy : [],
    vayMuon: Array.isArray(data.vayMuon) ? data.vayMuon : [],
    caiDat: { ...MAC_DINH.caiDat, ...(data.caiDat || {}) }
  }
}

function doc() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return chuanHoa(JSON.parse(raw))
    // Lần đầu chạy bản mới: lấy lại dữ liệu của bản cũ nếu có.
    const rawCu = localStorage.getItem(KEY_CU)
    if (rawCu) return chuanHoa(JSON.parse(rawCu))
    return MAC_DINH
  } catch {
    return MAC_DINH
  }
}

export function useStore() {
  const [data, setData] = useState(doc)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data))
    } catch (e) {
      console.error('Không lưu được dữ liệu', e)
    }
  }, [data])

  // Trả về id để nơi gọi có thể hoàn tác giao dịch vừa thêm.
  const themGiaoDich = useCallback((gd) => {
    const id = taoId()
    setData((d) => ({ ...d, giaoDich: [...d.giaoDich, { ...gd, id }] }))
    return id
  }, [])

  // Ghi nhiều giao dịch một lần khi nhập sao kê, trả về các id để hoàn tác.
  const themNhieuGiaoDich = useCallback((ds) => {
    const moi = ds.map((gd) => ({ ...gd, id: taoId() }))
    setData((d) => ({ ...d, giaoDich: [...d.giaoDich, ...moi] }))
    return moi.map((g) => g.id)
  }, [])

  const xoaNhieuGiaoDich = useCallback((ids) => {
    const bo = new Set(ids)
    setData((d) => ({ ...d, giaoDich: d.giaoDich.filter((x) => !bo.has(x.id)) }))
  }, [])

  const suaGiaoDich = useCallback((id, gd) => {
    setData((d) => ({
      ...d,
      giaoDich: d.giaoDich.map((x) => (x.id === id ? { ...x, ...gd } : x))
    }))
  }, [])

  const xoaGiaoDich = useCallback((id) => {
    setData((d) => ({ ...d, giaoDich: d.giaoDich.filter((x) => x.id !== id) }))
  }, [])

  const themDanhMuc = useCallback((dm) => {
    setData((d) => ({ ...d, danhMuc: [...d.danhMuc, { ...dm, id: taoId() }] }))
  }, [])

  const suaDanhMuc = useCallback((id, dm) => {
    setData((d) => ({
      ...d,
      danhMuc: d.danhMuc.map((x) => (x.id === id ? { ...x, ...dm } : x))
    }))
  }, [])

  // Xóa danh mục: chuyển các giao dịch cũ về danh mục "Khác" cùng loại.
  const xoaDanhMuc = useCallback((id) => {
    setData((d) => {
      const dm = d.danhMuc.find((x) => x.id === id)
      if (!dm) return d
      const thayThe = d.danhMuc.find((x) => x.loai === dm.loai && x.id !== id && x.ten === 'Khác')
        || d.danhMuc.find((x) => x.loai === dm.loai && x.id !== id)
      const nganSach = {}
      for (const [thang, muc] of Object.entries(d.nganSach)) {
        const { [id]: _bo, ...conLai } = muc
        nganSach[thang] = conLai
      }
      return {
        ...d,
        danhMuc: d.danhMuc.filter((x) => x.id !== id),
        giaoDich: d.giaoDich.map((g) =>
          g.danhMucId === id ? { ...g, danhMucId: thayThe ? thayThe.id : '' } : g
        ),
        nganSach
      }
    })
  }, [])

  const datNganSach = useCallback((thang, danhMucId, soTien) => {
    setData((d) => {
      const muc = { ...(d.nganSach[thang] || {}) }
      if (soTien > 0) muc[danhMucId] = soTien
      else delete muc[danhMucId]
      return { ...d, nganSach: { ...d.nganSach, [thang]: muc } }
    })
  }, [])

  // Sao chép hạn mức từ tháng trước sang tháng đang xem.
  const chepNganSach = useCallback((thangNguon, thangDich) => {
    setData((d) => {
      const nguon = d.nganSach[thangNguon]
      if (!nguon) return d
      return { ...d, nganSach: { ...d.nganSach, [thangDich]: { ...nguon } } }
    })
  }, [])

  const nhapDuLieu = useCallback((json) => {
    setData(chuanHoa(json))
  }, [])

  // ===== Giao dịch định kỳ =====
  const themDinhKy = useCallback((dk) => {
    const id = taoId()
    setData((d) => ({ ...d, dinhKy: [...d.dinhKy, { ...dk, id }] }))
    return id
  }, [])

  const suaDinhKy = useCallback((id, dk) => {
    setData((d) => ({
      ...d,
      dinhKy: d.dinhKy.map((x) => (x.id === id ? { ...x, ...dk } : x))
    }))
  }, [])

  const xoaDinhKy = useCallback((id) => {
    setData((d) => ({ ...d, dinhKy: d.dinhKy.filter((x) => x.id !== id) }))
  }, [])

  // Ghi nhận một kỳ của khoản định kỳ: tạo giao dịch và đánh dấu đã ghi đến ngày đó.
  const ghiDinhKy = useCallback((id, ngay) => {
    const idGd = taoId()
    setData((d) => {
      const dk = d.dinhKy.find((x) => x.id === id)
      if (!dk) return d
      return {
        ...d,
        giaoDich: [
          ...d.giaoDich,
          {
            id: idGd,
            loai: dk.loai,
            soTien: dk.soTien,
            danhMucId: dk.danhMucId,
            ngay,
            ghiChu: dk.ghiChu || '',
            tuDinhKy: id
          }
        ],
        dinhKy: d.dinhKy.map((x) => (x.id === id ? { ...x, daGhiDen: ngay } : x))
      }
    })
    return idGd
  }, [])

  // Bỏ qua một kỳ: không tạo giao dịch, chỉ dời mốc đã xử lý.
  const boQuaDinhKy = useCallback((id, ngay) => {
    setData((d) => ({
      ...d,
      dinhKy: d.dinhKy.map((x) => (x.id === id ? { ...x, daGhiDen: ngay } : x))
    }))
  }, [])

  // ===== Sổ vay mượn =====
  const themVayMuon = useCallback((vm) => {
    const id = taoId()
    setData((d) => ({ ...d, vayMuon: [...d.vayMuon, { ...vm, id, lanTra: [] }] }))
    return id
  }, [])

  const suaVayMuon = useCallback((id, vm) => {
    setData((d) => ({
      ...d,
      vayMuon: d.vayMuon.map((x) => (x.id === id ? { ...x, ...vm } : x))
    }))
  }, [])

  const xoaVayMuon = useCallback((id) => {
    setData((d) => ({ ...d, vayMuon: d.vayMuon.filter((x) => x.id !== id) }))
  }, [])

  const themLanTra = useCallback((id, lan) => {
    setData((d) => ({
      ...d,
      vayMuon: d.vayMuon.map((x) =>
        x.id === id ? { ...x, lanTra: [...(x.lanTra || []), { ...lan, id: taoId() }] } : x
      )
    }))
  }, [])

  const xoaLanTra = useCallback((id, idLan) => {
    setData((d) => ({
      ...d,
      vayMuon: d.vayMuon.map((x) =>
        x.id === id ? { ...x, lanTra: (x.lanTra || []).filter((l) => l.id !== idLan) } : x
      )
    }))
  }, [])

  const datTranMuon = useCallback((ky, soTien) => {
    setData((d) => {
      const t = { ...d.tranMuon }
      if (soTien > 0) t[ky] = soTien
      else delete t[ky]
      return { ...d, tranMuon: t }
    })
  }, [])

  const datCaiDat = useCallback((moi) => {
    setData((d) => ({ ...d, caiDat: { ...d.caiDat, ...moi } }))
  }, [])

  return {
    data,
    themGiaoDich,
    themNhieuGiaoDich,
    xoaNhieuGiaoDich,
    suaGiaoDich,
    xoaGiaoDich,
    themDanhMuc,
    suaDanhMuc,
    xoaDanhMuc,
    datNganSach,
    chepNganSach,
    nhapDuLieu,
    themDinhKy,
    suaDinhKy,
    xoaDinhKy,
    ghiDinhKy,
    boQuaDinhKy,
    themVayMuon,
    suaVayMuon,
    xoaVayMuon,
    themLanTra,
    xoaLanTra,
    datTranMuon,
    datCaiDat
  }
}
