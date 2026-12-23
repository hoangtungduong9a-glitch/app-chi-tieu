// Nhận ảnh từ nút Chia sẻ của Android: cất tạm vào cache rồi mở app để đọc.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'POST' || !url.pathname.endsWith('/nhan-anh')) return
  e.respondWith(
    (async () => {
      const anh = (await e.request.formData()).getAll('anh')
      const kho = await caches.open('anh-chia-se')
      await Promise.all(
        anh.map((f, i) =>
          kho.put(
            `${self.registration.scope}anh-chia-se/${Date.now()}-${i}`,
            new Response(f, { headers: { 'Content-Type': f.type } })
          )
        )
      )
      return Response.redirect(`${self.registration.scope}?nhan-anh=1`, 303)
    })()
  )
})
