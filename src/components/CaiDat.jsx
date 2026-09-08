import { useRef, useState } from 'react'
import { Nut } from './ui'
import { homNay } from '../lib/format'

export default function CaiDat({ data, onNhap }) {
  const inputRef = useRef(null)
  const [thongBao, setThongBao] = useState('')

  function xuat() {
    const json = JSON.stringify(
      { phienBan: 1, xuatLuc: new Date().toISOString(), ...data },
      null,
      2
    )
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sao-luu-chi-tieu-${homNay()}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setThongBao('Đã tạo file sao lưu.')
  }

  async function nhap(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const json = JSON.parse(await file.text())
      if (!Array.isArray(json.giaoDich)) throw new Error('Sai định dạng')
      const n = json.giaoDich.length
      if (!confirm(`Nhập ${n} giao dịch từ file? Toàn bộ dữ liệu hiện tại sẽ bị thay thế.`)) return
      onNhap(json)
      setThongBao(`Đã nhập ${n} giao dịch.`)
    } catch {
      setThongBao('File không hợp lệ. Cần file JSON do chính ứng dụng này xuất ra.')
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-white p-4">
        <div className="text-sm font-semibold text-slate-600">Dữ liệu hiện có</div>
        <div className="mt-2 grid grid-cols-3 gap-2 text-center">
          {[
            ['Giao dịch', data.giaoDich.length],
            ['Danh mục', data.danhMuc.length],
            ['Tháng có hạn mức', Object.keys(data.nganSach).length]
          ].map(([t, v]) => (
            <div key={t} className="rounded-2xl bg-slate-50 px-2 py-3">
              <div className="text-xl font-bold tabular-nums">{v}</div>
              <div className="text-xs text-slate-500">{t}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Nut onClick={xuat}>Xuất dữ liệu (JSON)</Nut>
        <Nut bien="phu" onClick={() => inputRef.current?.click()}>
          Nhập dữ liệu từ file
        </Nut>
        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          onChange={nhap}
          className="hidden"
        />
      </div>

      {thongBao && (
        <div className="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-700">{thongBao}</div>
      )}

      <div className="rounded-2xl bg-white px-4 py-3 text-sm leading-relaxed text-slate-500">
        Dữ liệu lưu ngay trên máy (localStorage), không gửi đi đâu. Xóa dữ liệu duyệt web hoặc gỡ
        ứng dụng sẽ mất dữ liệu — nên xuất file sao lưu định kỳ.
      </div>
    </div>
  )
}
