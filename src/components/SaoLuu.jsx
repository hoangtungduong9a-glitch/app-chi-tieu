import { useRef, useState } from 'react'
import { Nhan, Nut, O } from './ui'
import { homNay } from '../lib/format'
import { dayLenDrive, taiTuDrive } from '../lib/drive'

function nhanLuc(iso) {
  if (!iso) return 'chưa lần nào'
  const d = new Date(iso)
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(
    2,
    '0'
  )}/${d.getFullYear()} lúc ${String(d.getHours()).padStart(2, '0')}:${String(
    d.getMinutes()
  ).padStart(2, '0')}`
}

export default function SaoLuu({ data, onNhap, onDatCaiDat }) {
  const inputRef = useRef(null)
  const [thongBao, setThongBao] = useState('')
  const [loi, setLoi] = useState('')
  const [dangChay, setDangChay] = useState('')
  const [moCaiDat, setMoCaiDat] = useState(false)
  const [clientId, setClientId] = useState(data.caiDat?.driveClientId || '')

  const daNoi = !!data.caiDat?.driveClientId

  function xuatFile() {
    const json = JSON.stringify({ phienBan: 2, xuatLuc: new Date().toISOString(), ...data }, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sao-luu-chi-tieu-${homNay()}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    onDatCaiDat({ xuatLanCuoi: new Date().toISOString() })
    setLoi('')
    setThongBao('Đã tạo file sao lưu.')
  }

  async function nhapFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const json = JSON.parse(await file.text())
      if (!Array.isArray(json.giaoDich)) throw new Error('Sai định dạng')
      if (!confirm(`Nhập ${json.giaoDich.length} giao dịch? Dữ liệu hiện tại sẽ bị thay thế.`)) return
      onNhap(json)
      setLoi('')
      setThongBao(`Đã nhập ${json.giaoDich.length} giao dịch.`)
    } catch {
      setLoi('File không hợp lệ. Cần file JSON do chính ứng dụng này xuất ra.')
    }
  }

  async function dayLen() {
    setLoi('')
    setThongBao('')
    setDangChay('day')
    try {
      const kq = await dayLenDrive(data.caiDat.driveClientId, data)
      onDatCaiDat({ dongBoLanCuoi: kq.luc })
      setThongBao('Đã đẩy dữ liệu lên Google Drive.')
    } catch (e) {
      setLoi(e.message || 'Không đẩy lên được.')
    } finally {
      setDangChay('')
    }
  }

  async function taiVe() {
    setLoi('')
    setThongBao('')
    setDangChay('tai')
    try {
      const kq = await taiTuDrive(data.caiDat.driveClientId)
      if (!kq) {
        setLoi('Trên Drive chưa có file sao lưu nào của app.')
        return
      }
      const n = Array.isArray(kq.duLieu.giaoDich) ? kq.duLieu.giaoDich.length : 0
      if (!confirm(`Tải bản trên Drive về? ${n} giao dịch. Dữ liệu trên máy này sẽ bị thay thế.`))
        return
      onNhap(kq.duLieu)
      onDatCaiDat({ dongBoLanCuoi: new Date().toISOString() })
      setThongBao(`Đã tải về ${n} giao dịch.`)
    } catch (e) {
      setLoi(e.message || 'Không tải về được.')
    } finally {
      setDangChay('')
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-white p-4">
        <div className="text-sm font-semibold text-slate-600">Dữ liệu hiện có</div>
        <div className="mt-2 grid grid-cols-4 gap-2 text-center">
          {[
            ['Giao dịch', data.giaoDich.length],
            ['Danh mục', data.danhMuc.length],
            ['Định kỳ', data.dinhKy.length],
            ['Vay mượn', data.vayMuon.length]
          ].map(([t, v]) => (
            <div key={t} className="rounded-2xl bg-slate-50 px-1 py-3">
              <div className="text-xl font-bold tabular-nums">{v}</div>
              <div className="text-[11px] text-slate-500">{t}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-3xl bg-white p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-semibold text-slate-600">Google Drive</span>
          <span className={`text-sm ${daNoi ? 'text-green-600' : 'text-slate-400'}`}>
            {daNoi ? 'đã cấu hình' : 'chưa cấu hình'}
          </span>
        </div>
        <div className="mt-1 text-sm text-slate-500">
          Đồng bộ lần cuối: {nhanLuc(data.caiDat?.dongBoLanCuoi)}
        </div>

        {daNoi ? (
          <div className="mt-3 space-y-2">
            <Nut onClick={dayLen} disabled={!!dangChay}>
              {dangChay === 'day' ? 'Đang đẩy lên...' : 'Đẩy lên Drive'}
            </Nut>
            <Nut bien="phu" onClick={taiVe} disabled={!!dangChay}>
              {dangChay === 'tai' ? 'Đang tải về...' : 'Tải từ Drive về'}
            </Nut>
            <button
              onClick={() => setMoCaiDat((v) => !v)}
              className="w-full py-2 text-sm font-medium text-slate-500"
            >
              Sửa Client ID
            </button>
          </div>
        ) : (
          <div className="mt-3">
            <Nut bien="phu" onClick={() => setMoCaiDat((v) => !v)}>
              Cấu hình Google Drive
            </Nut>
          </div>
        )}

        {moCaiDat && (
          <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
            <Nhan>Client ID của Google</Nhan>
            <O
              type="text"
              value={clientId}
              placeholder="....apps.googleusercontent.com"
              onChange={(e) => setClientId(e.target.value)}
            />
            <div className="text-sm leading-relaxed text-slate-500">
              Lấy ở Google Cloud Console, mục OAuth client dạng Web. Không phải mật khẩu, để lộ cũng
              không ai truy cập được dữ liệu của anh.
            </div>
            <Nut
              onClick={() => {
                onDatCaiDat({ driveClientId: clientId.trim() })
                setMoCaiDat(false)
                setThongBao('Đã lưu Client ID.')
              }}
            >
              Lưu Client ID
            </Nut>
          </div>
        )}
      </div>

      <div className="rounded-3xl bg-white p-4">
        <div className="mb-3 text-sm font-semibold text-slate-600">Sao lưu ra file</div>
        <div className="mb-3 text-sm text-slate-500">
          Xuất file lần cuối: {nhanLuc(data.caiDat?.xuatLanCuoi)}
        </div>
        <div className="space-y-2">
          <Nut bien="phu" onClick={xuatFile}>
            Xuất dữ liệu (JSON)
          </Nut>
          <Nut bien="phu" onClick={() => inputRef.current?.click()}>
            Nhập dữ liệu từ file
          </Nut>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          onChange={nhapFile}
          className="hidden"
        />
      </div>

      {thongBao && (
        <div className="rounded-2xl bg-green-50 px-4 py-3 text-sm text-green-700">{thongBao}</div>
      )}
      {loi && <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{loi}</div>}

      <div className="rounded-2xl bg-white px-4 py-3 text-sm leading-relaxed text-slate-500">
        Dữ liệu lưu trên máy. Khi bật Google Drive, app chỉ tạo và sửa đúng một file sao lưu trong
        Drive của anh, không đọc được file nào khác.
      </div>
    </div>
  )
}
