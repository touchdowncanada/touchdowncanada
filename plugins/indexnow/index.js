// Avertit Bing, Yahoo, DuckDuckGo, Yandex, etc. (IndexNow) à chaque publication du site.
// Ne fait jamais échouer le déploiement.
const fs = require('fs');
const path = require('path');
const KEY = 'e5cfee3011349c4515b2a1b06296d4e8';
const HOST = 'touchdowncanada.com';

module.exports = {
  onPostBuild({ constants }) {
    fs.writeFileSync(path.join(constants.PUBLISH_DIR, KEY + '.txt'), KEY);
  },
  async onSuccess({ constants }) {
    if (process.env.CONTEXT !== 'production') return console.log('IndexNow : pas un déploiement de production, rien envoyé.');
    try {
      const sm = fs.readFileSync(path.join(constants.PUBLISH_DIR, 'sitemap.xml'), 'utf8');
      const urlList = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]).slice(0, 10000);
      const r = await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
      });
      console.log(`IndexNow : ${urlList.length} adresses envoyées, réponse ${r.status}`);
    } catch (e) {
      console.log('IndexNow : envoi impossible (' + e.message + ')');
    }
  },
};
