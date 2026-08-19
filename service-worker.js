// ======================================================
// Service Worker برای DayCoach PWA
// ======================================================

const CACHE_NAME = 'daycoach-v1';
const urlsToCache = [
    'index.html',
    'style.css',
    'script.js',
    'manifest.json',
    'icons/icon-192.png',
    'icons/icon-512.png'
];

// نصب سرویس ورکر و ذخیره فایل‌ها در کش
self.addEventListener('install', function(event) {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(function(cache) {
                console.log('📦 کش باز شد');
                return cache.addAll(urlsToCache);
            })
            .then(function() {
                return self.skipWaiting();
            })
    );
});

// فعال‌سازی و پاکسازی کش قدیمی
self.addEventListener('activate', function(event) {
    const cacheWhitelist = [CACHE_NAME];
    event.waitUntil(
        caches.keys().then(function(cacheNames) {
            return Promise.all(
                cacheNames.map(function(cacheName) {
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(function() {
            return self.clients.claim();
        })
    );
});

// پاسخ به درخواست‌ها (ابتدا از کش، سپس شبکه)
self.addEventListener('fetch', function(event) {
    event.respondWith(
        caches.match(event.request)
            .then(function(response) {
                // اگر فایل در کش بود، از همان استفاده کن
                if (response) {
                    return response;
                }
                // در غیر این صورت از شبکه دریافت کن
                return fetch(event.request);
            })
    );
});

// ======================================================
// مدیریت اعلان‌های پوش (برای زمان بسته بودن برنامه)
// ======================================================

self.addEventListener('push', function(event) {
    const data = event.data ? event.data.json() : {};
    const title = data.title || 'DayCoach';
    const options = {
        body: data.body || 'یادآوری جدید',
        icon: 'icons/icon-192.png',
        badge: 'icons/icon-192.png',
        vibrate: [200, 100, 200],
        sound: 'default',
        requireInteraction: true,
        actions: [
            { action: 'open', title: '📱 باز کردن برنامه' },
            { action: 'dismiss', title: 'بعداً' }
        ]
    };
    event.waitUntil(
        self.registration.showNotification(title, options)
    );
});

// کلیک روی اعلان
self.addEventListener('notificationclick', function(event) {
    event.notification.close();
    if (event.action === 'open' || !event.action) {
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});