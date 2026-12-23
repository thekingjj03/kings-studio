const version = "kings-3";
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((c) =>
        c.addAll([
          "./",
          "./app.js",
          "./index.css",
          "./processor.js",
          "./crown.svg",
          "./manifest.webmanifest",
        ]),
      ),
  );
self.onfetch = (e) => {
  if (
    new URL(e.request.url).origin === location.origin &&
    e.request.method === "GET"
  )
    e.respondWith(
      caches
        .open(version)
        .then(async (c) => (await c.match(e.request)) || fetch(e.request)),
    );
};
