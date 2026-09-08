import { useCallback, useEffect, useState } from 'react'

const KEY = 'chi-tieu-v1'

export const DANH_MUC_MAC_DINH = [
  { id: 'c-anuong', ten: 'Ăn uống', loai: 'chi', mau: '#ef4444' },
  { id: 'c-dilai', ten: 'Đi lại', loai: 'chi', mau: '#f97316' },
  { id: 'c-nhao', ten: 'Nhà ở/Điện nước', loai: 'chi', mau: '#eab308' },
  { id: 'c-suckhoe', ten: 'Sức khỏe', loai: 'chi', mau: '#22c55e' },
  { id: 'c-hoctap', ten: 'Học tập', loai: 'chi', mau: '#06b6d4' },
  { id: 'c-giaitri', ten: 'Giải trí', loai: 'chi', mau: '#8b5cf6' },
  { id: 'c-hieuhi', ten: 'Hiếu hỉ', loai: 'chi', mau: '#ec4899' },
  { id: 'c-khac', ten: 'Khác', loai: 'chi', mau: '#64748b' },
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
  nganSach: {}
}

export function taoId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

function doc() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return MAC_DINH
    const data = JSON.parse(raw)
    return {
      giaoDich: Array.isArray(data.giaoDich) ? data.giaoDich : [],
      danhMuc: Array.isArray(data.danhMuc) && data.danhMuc.length ? data.danhMuc : DANH_MUC_MAC_DINH,
      nganSach: data.nganSach && typeof data.nganSach === 'object' ? data.nganSach : {}
    }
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
    const dm = Array.isArray(json.danhMuc) && json.danhMuc.length ? json.danhMuc : DANH_MUC_MAC_DINH
    setData({
      giaoDich: Array.isArray(json.giaoDich) ? json.giaoDich : [],
      danhMuc: dm,
      nganSach: json.nganSach && typeof json.nganSach === 'object' ? json.nganSach : {}
    })
  }, [])

  return {
    data,
    themGiaoDich,
    suaGiaoDich,
    xoaGiaoDich,
    themDanhMuc,
    suaDanhMuc,
    xoaDanhMuc,
    datNganSach,
    chepNganSach,
    nhapDuLieu
  }
}
