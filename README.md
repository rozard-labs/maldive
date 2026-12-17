# Radova Hugo Release Templates

Struktur lengkap template Hugo untuk halaman release index (`_index.md`) dan single page chapter (`shikoku.md`).

## Isi Paket

- `hugo.toml` — Konfigurasi dasar Hugo (`baseURL`, bahasa, metadata, dan URL bawaan).
- `content/release/_index.md` — Konten section index utama.
- `content/release/chapter/shikoku.md` — Konten single page Chapter 03 (Shikoku).
- `layouts/partials/header.html` — Komponen header bersama.
- `layouts/partials/footer.html` — Komponen footer bersama.
- `layouts/release/list.html` — Template section index (`_index.md`).
- `layouts/release/single.html` — Template single page chapter (`shikoku.md`).
- `layouts/_default/list.html` — Fallback list template.
- `layouts/_default/single.html` — Fallback single template.
