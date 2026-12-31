// toprak hesapları Clipper'ı globalThis'te arar (tarayıcıda vendor/clipper.js koyar); dunya.js'ten önce yüklenmeli.
import C from 'clipper-lib';
globalThis.ClipperLib ??= C;
