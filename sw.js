/* 평택 설비 호기 조회 PWA 서비스워커 — 앱 셸 오프라인 캐시 (network-first)
   사내 데이터는 여기에 저장하지 않습니다. (엑셀 업로드 데이터는 기기 IndexedDB에만 저장)
   정적 파일을 바꾸면 CACHE_VERSION 을 올려 주세요. */
const CACHE_VERSION = 'ppjt-lookup-v13';
const CACHE_PREFIX = 'ppjt-lookup-';
// 같은 origin 아래 함께 배포된 기흥·화성 PWA(/lookup/hs/)의 scope — 이 서비스워커가 건드리지 않음
const NESTED_HS_PATH = './hs/';

const APP_SHELL = [
  './',
  './index.html',
  './data.js',
  './xlsx.full.min.js',
  './manifest.webmanifest',
  './THIRD_PARTY_LICENSES.txt',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    // 한 파일이 실패해도 나머지는 캐시되도록 개별적으로 추가
    await Promise.all(APP_SHELL.map((url) =>
      cache.add(new Request(url, { cache: 'reload' })).catch(() => {})
    ));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        // 이 앱(ppjt-lookup-*)의 옛 캐시만 삭제 — 같은 origin 의 화성(hs-lookup-*) 캐시는 건드리지 않음
        .filter((key) => key.indexOf(CACHE_PREFIX) === 0 && key !== CACHE_VERSION)
        .map((key) => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // 외부 요청(docs.google.com 시트 CSV, hits.sh 배지 등)은 절대 캐시하지 않음
  if (url.origin !== self.location.origin) return;

  // 이 서비스워커의 scope 밖 요청은 건드리지 않음
  const scope = new URL(self.registration.scope);
  if (url.pathname.indexOf(scope.pathname) !== 0) return;
  // 중첩된 화성 PWA(/lookup/hs/) 영역은 화성 서비스워커가 담당
  if (url.pathname.indexOf(scope.pathname + NESTED_HS_PATH.replace('./', '')) === 0) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_VERSION);
    try {
      // network-first: 온라인이면 항상 최신 파일을 받고, 받은 김에 캐시 갱신
      const fresh = await fetch(req, { cache: 'no-cache' });
      if (fresh && fresh.ok) {
        cache.put(req, fresh.clone()).catch(() => {});
      }
      return fresh;
    } catch (err) {
      // 오프라인/네트워크 실패 시 캐시 사용
      const cached = await cache.match(req, { ignoreSearch: true });
      if (cached) return cached;
      if (req.mode === 'navigate') {
        const shell = (await cache.match('./index.html')) || (await cache.match('./'));
        if (shell) return shell;
      }
      throw err;
    }
  })());
});
