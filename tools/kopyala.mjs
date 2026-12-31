// Satın alma kitaplığını paketleyicisiz yüklenebilecek biçimde www/vendor içine koyar: npm run kopyala
import fs from 'node:fs'; const y = p => new URL('../' + p, import.meta.url);
fs.copyFileSync(y('node_modules/@capacitor/core/dist/index.js'), y('www/vendor/capacitor-core.js'));
const s = fs.readFileSync(y('node_modules/capacitor-plugin-cdv-purchase/dist/index.js'), 'utf8'), a = "from '@capacitor/core'"; if (s.split(a).length !== 2) throw new Error('kitaplığın yükleme satırı değişmiş');
fs.writeFileSync(y('www/vendor/satinalma.js'), s.replace(a, "from './capacitor-core.js'").replace(/\n\/\/# sourceMappingURL.*/, ''));
