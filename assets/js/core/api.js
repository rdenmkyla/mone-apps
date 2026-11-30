// MONE - Komunikasi dengan server (api.php)
//   api("state")        -> ambil semua data pengguna
//   api("sync", data)   -> simpan semua data pengguna
// Kalau sesi login habis (401), pengguna otomatis dialihkan ke halaman masuk.

async function api(action, body) {
  const options = { credentials: "same-origin", cache: "no-store" };
  if (body !== undefined) {
    options.method = "POST";
    options.headers = { "Content-Type": "application/json", "X-Requested-With": "fetch" };
    options.body = JSON.stringify(body);
  }

  const res = await fetch("api.php?action=" + action, options);
  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    // respons bukan JSON (mis. halaman error PHP)
  }

  if (res.status === 401) {
    location.href = "login.php";
    throw new Error("Perlu masuk lagi");
  }
  if (!res.ok) throw new Error((data && data.error) || "Server bermasalah (" + res.status + ")");
  return data;
}
