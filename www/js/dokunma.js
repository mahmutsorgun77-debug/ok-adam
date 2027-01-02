// Dokunulan yerde iç içe açılan halkalar. Dokunuşu engellemez, oyunun iki sayfasında da çalışır.
addEventListener('pointerdown', e => {
  if (e.button > 0) return; const h = document.createElement('i'); h.className = 'dokunus'; h.setAttribute('aria-hidden', 'true'); h.style.left = e.clientX + 'px'; h.style.top = e.clientY + 'px';
  ([...document.querySelectorAll('dialog[open]')].pop() ?? document.body).append(h); setTimeout(() => h.remove(), 650); // açık pencere her şeyin üstündedir, halka onun içine konur
}, { capture: true, passive: true });
