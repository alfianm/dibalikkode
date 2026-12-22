#!/bin/sh
# Menyalakan server, lalu menyegarkan cache halaman setelah server siap.
# Migrasi database berjalan otomatis saat Payload pertama kali diinisialisasi (prodMigrations).
set -e

node server.js &
SERVER_PID=$!

node -e '
const url = "http://127.0.0.1:" + (process.env.PORT || 3000);
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  for (let i = 0; i < 60; i++) {
    try {
      await fetch(url + "/robots.txt");
      const r = await fetch(url + "/api/segarkan", { method: "POST", headers: { "x-segarkan": process.env.PAYLOAD_SECRET || "" } });
      console.log("[start] cache disegarkan:", r.status);
      await fetch(url + "/");
      return;
    } catch { await tunggu(1000); }
  }
  console.warn("[start] server tidak menjawab dalam 60 detik; cache akan segar sendiri lewat ISR");
})();
' || true

wait $SERVER_PID
