// ok-adam.pages.dev adresine gelen isteği oda ve sıra sunucusuna (sunucu/worker.mjs) iletir. ODA_SUNUCU: Pages projesindeki servis bağlantısı.
export const onRequest = ({ request, env }) => env.ODA_SUNUCU.fetch(request);
