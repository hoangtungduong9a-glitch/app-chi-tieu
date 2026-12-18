// Đồng bộ dữ liệu qua Google Drive bằng quyền drive.file:
// app chỉ đọc ghi được đúng file do chính nó tạo, không đụng tới file khác.

const SCOPE = 'https://www.googleapis.com/auth/drive.file'
const TEN_FILE = 'sao-luu-chi-tieu.json'

let token = null
let hetHan = 0
let tokenClient = null

function napScriptGis() {
  if (window.google?.accounts?.oauth2) return Promise.resolve()
  return new Promise((ok, loi) => {
    const co = document.querySelector('script[data-gis]')
    if (co) {
      co.addEventListener('load', () => ok())
      co.addEventListener('error', () => loi(new Error('Không tải được Google Identity Services')))
      return
    }
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'
    s.async = true
    s.defer = true
    s.dataset.gis = '1'
    s.onload = () => ok()
    s.onerror = () => loi(new Error('Không tải được Google Identity Services'))
    document.head.appendChild(s)
  })
}

export function dangCoToken() {
  return !!token && Date.now() < hetHan
}

export function xoaToken() {
  token = null
  hetHan = 0
}

// nhacChon=false: thử lấy token im lặng, dùng cho đồng bộ nền.
export async function layToken(clientId, nhacChon = true) {
  if (dangCoToken()) return token
  if (!clientId) throw new Error('Chưa có Client ID của Google.')
  await napScriptGis()

  return new Promise((ok, loi) => {
    tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: SCOPE,
      prompt: nhacChon ? '' : 'none',
      callback: (res) => {
        if (res.error) return loi(new Error(res.error_description || res.error))
        token = res.access_token
        hetHan = Date.now() + (Number(res.expires_in || 3600) - 60) * 1000
        ok(token)
      },
      error_callback: (e) => loi(new Error(e?.message || 'Không lấy được quyền truy cập Drive.'))
    })
    tokenClient.requestAccessToken()
  })
}

async function goi(url, tuyChon = {}) {
  const res = await fetch(url, {
    ...tuyChon,
    headers: { Authorization: `Bearer ${token}`, ...(tuyChon.headers || {}) }
  })
  if (!res.ok) {
    if (res.status === 401) xoaToken()
    throw new Error(`Drive trả về lỗi ${res.status}`)
  }
  return res
}

async function timFile() {
  const q = encodeURIComponent(`name='${TEN_FILE}' and trashed=false`)
  const res = await goi(
    `https://www.googleapis.com/drive/v3/files?q=${q}&spaces=drive&fields=files(id,name,modifiedTime)&orderBy=modifiedTime desc`
  )
  const js = await res.json()
  return js.files?.[0] || null
}

export async function dayLenDrive(clientId, duLieu, nhacChon = true) {
  await layToken(clientId, nhacChon)
  const noiDung = JSON.stringify({ phienBan: 2, luuLuc: new Date().toISOString(), ...duLieu })
  const file = await timFile()

  if (file) {
    await goi(`https://www.googleapis.com/upload/drive/v3/files/${file.id}?uploadType=media`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: noiDung
    })
    return { id: file.id, luc: new Date().toISOString() }
  }

  const ranh = '-------chitieu' + Math.random().toString(36).slice(2)
  const than =
    `--${ranh}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n` +
    JSON.stringify({ name: TEN_FILE, mimeType: 'application/json' }) +
    `\r\n--${ranh}\r\nContent-Type: application/json\r\n\r\n` +
    noiDung +
    `\r\n--${ranh}--`
  const res = await goi('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
    method: 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${ranh}` },
    body: than
  })
  const js = await res.json()
  return { id: js.id, luc: new Date().toISOString() }
}

export async function taiTuDrive(clientId, nhacChon = true) {
  await layToken(clientId, nhacChon)
  const file = await timFile()
  if (!file) return null
  const res = await goi(`https://www.googleapis.com/drive/v3/files/${file.id}?alt=media`)
  return { duLieu: await res.json(), suaLuc: file.modifiedTime }
}
