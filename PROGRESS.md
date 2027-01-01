# PROGRESS — Proyek UAS DevSecOps (`nutech-kelompok8`)

Tracker progres pengerjaan proyek akhir mata kuliah **DevOpsSec**.

>**Terakhir diperbarui:** 2027-01-01
>**Repository:** `https://github.com/Maxty40/nutech-kelompok8`  

**Aturan Branch:** 
- `main` untuk kode yang sudah lulus uji dan final 
- `develop` untuk kode yang ingin masuk ketahap testing/scanning
- `feature/` untuk pengembangan perfitur 
- `hotfix/` untuk penrubahan yang krusial/bug

**Alur Branch:** `feature/` atau `hotfix/` -> `develop` -> `main`

**Aplikasi target:** ShopSec E-Commerce (React.js + Node.js / Express + PostgreSQL)

---

## Ringkasan Status per Komponen

| Kode | Komponen | Status | Kesiapan Saat Ini |
| --- | --- | :---: | --- |
| **Umum** | Kelompok, aplikasi objek, integrasi end-to-end | 🟡 Berjalan | Aplikasi target dan beberapa komponen CI/CD serta ELK tersedia di repo; integrasi runtime end-to-end belum dibuktikan |
| **a** | Repository & Version Control (Git / GitHub / GitFlow) | 🟡 Berjalan | Repo, `main`, `develop`, `docs/`, `.gitignore`, `README.md` ada; branch protection, `feature/*`, `hotfix/*`, commit anggota, dan verifikasi publik belum |
| **b** | Continuous Integration (Jenkins & SonarQube) | 🟡 Berjalan | `Jenkinsfile` berisi CI, trigger GitHub, dan email opsional; scanner serta coverage exclusions tersedia. Quality Gate, webhook, SMTP/penerima, dan bukti scan server belum diverifikasi |
| **c** | Configuration Management (Ansible) | 🟡 Berjalan | `deploy.yml`, koleksi `community.docker`, dan `secrets.yml` terenkripsi tersedia; provisioning, inventory, pemisahan variabel environment, integrasi Vault ke deploy, dan uji idempotency belum lengkap |
| **d** | Continuous Deployment (Jenkins CD & Rollback) | 🟡 Berjalan | Stage deploy dan health check staging tersedia; production gate dan rollback belum |
| **e** | Kontainerisasi & Orkestrasi (Docker & Compose) | 🟡 Berjalan | Compose mendefinisikan 6 service (`app`, `db`, dan 4 komponen ELK); Nginx/Prometheus belum ada dan health check belum tersedia di semua service |
| **f** | Monitoring Infrastruktur & Keamanan (Prometheus & Grafana) | 🟡 Berjalan | Endpoint `GET /metrics` sudah siap; Prometheus config, exporters, alerts, Alertmanager, Grafana belum |
| **g** | Manajemen Log (ELK Stack & Filebeat) | 🟡 Berjalan | Service Elasticsearch, Logstash, Kibana, Filebeat serta konfigurasi Logstash/Filebeat sudah ada; dashboard, alert Kibana, dan bukti runtime belum |
| **Docs** | Laporan PDF (40%), Slide & Demo Live (40%), Q&A (20%) | UAS | 🔴 Belum | Bahan ADR & arsitektur awal ada; laporan, slide, dan simulasi demo belum |

**Legenda:** `✅ Selesai` | `🟡 Berjalan / Sebagian` | `🔴 Belum Mulai`

---

## Pembagian Tugas Anggota (7–9 Mahasiswa)

> Setiap anggota wajib bertanggung jawab atas **minimal 1 komponen teknis** dan memiliki **minimal 5 commit bermakna (non-merge)**.

| No | Nama | NIM | Username GitHub | Komponen PIC | Commit Non-Merge (≥ 5) | Status |
| :---: | --- | --- | --- | --- | :---: | :---: |
| 1 | Dhiauddin Arfa | 0110225146 | Maxty40 | DevOps | 7 / 5 | 🟢 |
| 2 | Yulia Fitri | 0110225050 | yuliafitry | DevOps | 1 / 5 | 🔴 |
| 3 | Fabian Damar Setiawan | 0110225140 | FabianDamarSetiawan | Developer | 8 / 5 | 🟢 |
| 4 | Zufar Muzhaffar A. N. | 0110225029 | Haaciih | Security | 0 / 5 | 🔴 |
| 5 | M. Taufiq Ridho | 0110225031 | RidhoTI01 | Security | 1 / 5 | 🔴 |
| 6 | Zihan Diva | 0110225069 | Zihandiva444 | QA & Docs | 0 / 5 | 🔴 |
| 7 | Alya Dwi Cahyani | 0110225138 | alyaadwicahya524-lgtm  | QA & Docs | 1 / 5 | 🔴 |
| 8 | Harits Qital | 0110225 | qitalhharis | Monitoring | 2 / 5 | 🔴 |
| 9 | Giza Reifan | 0110225029 | PanXLucifer | Monitoring | 0 / 5 | 🔴 |

---

## Checklist Detail per Ketentuan

### 0. Ketentuan Umum

- [x] Kelompok beranggotakan 7–9 mahasiswa dengan pembagian komponen teknis jelas
- [x] Memilih 1 aplikasi web sederhana sebagai objek proyek (`ShopSec` E-Commerce di `app/`)
- [ ] Seluruh komponen terintegrasi: 1 push → CI/CD otomatis → container ter-deploy → log tampil di Kibana → metrik tampil di Grafana
- [ ] Sistem berjalan nyata (*running system*) siap didemokan langsung di laptop kelompok
- [ ] Pastikan nama kelompok, repo publik, dan laporan orisinal (bebas plagiarisme)

---

### a) Repository & Version Control (Pertemuan 3)

- [x] Inisialisasi Git & konfigurasi remote `origin` (`https://github.com/Maxty40/nutech-kelompok8`)
- [x] Pastikan visibility repository GitHub sudah **Public** (wajib publik paling lambat **H-1** sebelum presentasi)
- [x] Source code aplikasi tersedia di repo (`app/`)
- [ ] Seluruh file konfigurasi pipeline ada di repo (`Jenkinsfile`, `docker-compose.yml` ✅, Ansible playbooks, konfigurasi Prometheus, Grafana, Nginx, ELK)
- [x] Folder `docs/` berisi dokumentasi teknis & diagram arsitektur (`docs/architecture.md` + `docs/adr/`)
- [x] Branch utama `main` (production-ready) dan `develop` (integration) sudah dibuat
- [x] Penerapan branching strategy GitFlow penuh: gunakan branch `feature/*` dan `hotfix/*` dengan PR ke `develop`/`main`
- [ ] Konfigurasi **branch protection rules** pada `main` dan `develop`:
  - [x] Wajib minimal 1 reviewer sebelum merge
  - [ ] Pipeline CI wajib hijau (status check passed)
  - [x] Larangan *direct push* ke branch utama
- [ ] Setiap anggota memiliki **minimal 5 commit bermakna (non-merge)** *(saat ini baru 1 commit: `Chore: Init Commit`)*
- [ ] `README.md` lengkap:
  - [x] Penjelasan arsitektur sistem disertai diagram
  - [x] Cara menjalankan proyek lokal step-by-step
  - [ ] Cara men-trigger pipeline CI/CD
- [x] `.gitignore` memfilter file build (`dist/`, `build/`), coverage (`coverage/`), dependensi (`node_modules/`), log (`*.log`), dan credential (`.env`, `.env.local`, `.env.*.local`)

---

### b) Continuous Integration dengan Jenkins (Pertemuan 4–6)

- [x] Unit & integration test suite siap dan coverage ≥ 70% (`jest.config.js` threshold 70%; hasil run 2027-01-01: 7 suites / 31 tests passed — Stmts `86.61%`, Branch `75.38%`, Funcs `89.36%`, Lines `87.29%`)
- [x] Buat `Jenkinsfile` declarative pipeline dengan minimal **5 stage berurutan**:
  - [x] Stage 1: `Checkout` (clone repo)
  - [x] Stage 2: `Build` (install dependensi & compile)
  - [x] Stage 3: `Unit Test` (jalankan test suite; pipeline **GAGAL** otomatis jika coverage < 70%)
  - [x] Stage 4: `SAST via SonarQube` (analisis keamanan kode; pipeline **GAGAL** otomatis jika quality gate tidak lulus)
  - [x] Stage 5: `Archive Artifact` (simpan hasil build)
- [x] Setiap stage memiliki blok `post { failure { ... } }` untuk penanganan error
- [x] Tambahkan konfigurasi scanner SonarQube (`sonar-project.properties`); aturan Quality Gate perlu disetel pada server SonarQube:
  - [ ] 0 bug baru kategori `BLOCKER` / `CRITICAL`
  - [ ] Code coverage ≥ 70%
  - [ ] Duplikasi kode < 15%
- [ ] Simpan screenshot hasil analisis SonarQube untuk laporan
- [ ] Demonstrasikan pipeline berhenti otomatis saat Quality Gate gagal
- [ ] Aktifkan GitHub webhook agar pipeline otomatis ter-trigger saat *(Jenkinsfile kini mendeklarasikan `githubPush()`, tetapi webhook dan Multibranch Pipeline belum diverifikasi)*:
  - [ ] Push ke branch `develop`
  - [ ] Pull Request ke branch `main` dibuat
- [ ] Konfigurasi notifikasi hasil build (berhasil/gagal) ke email dosen atau Slack/Discord kelompok (+ dokumentasikan konfigurasinya di laporan) *(email opsional tersedia lewat `BUILD_NOTIFY_TO`; SMTP dan alamat penerima belum dikonfigurasi)*
- [ ] Pastikan riwayat build dan log dapat dilihat di Jenkins dashboard

---

### c) Configuration Management dengan Ansible (Pertemuan 7)

- [ ] Buat playbook `provision.yml` (instal dependensi server target: Docker, Jenkins agent, Python, dsb.) — wajib **idempotent** *(belum ada)*
- [ ] Buat playbook `deploy.yml` (pull image terbaru, stop container lama secara graceful, jalankan stack versi terbaru) — wajib **idempotent** *(playbook deploy sudah ada, tetapi belum memakai alur pull image/stop graceful yang diminta dan belum diuji idempotency)*
- [ ] Buat struktur inventory terpisah: `inventory/staging` dan `inventory/production`
- [ ] Gunakan `group_vars/` dan `host_vars/` untuk memisahkan environment staging & production
- [ ] Definisikan variabel terpisah minimal:
  - [ ] `app_port`
  - [ ] `app_version`
  - [ ] `db_name`
  - [ ] `deploy_env`
- [ ] Simpan semua nilai sensitif (password, API key, token) menggunakan **Ansible Vault** (dilarang plaintext di repo) *(file `secrets.yml` sudah terenkripsi, tetapi `deploy.yml` masih mengambil `DB_PASSWORD` dari Jenkins credential dan belum membaca Vault)*
- [ ] Uji eksekusi ulang kedua playbook untuk membuktikan idempotency (berjalan ulang tanpa error)

---

### d) Continuous Deployment dengan Jenkins (Pertemuan 9–10)

- [x] Aplikasi menyediakan endpoint `GET /health` → HTTP 200 `{"status":"healthy"}` (`app/routes/observability.js`)
- [x] Perluas `Jenkinsfile` setelah stage SAST berhasil:
  - [x] Stage `Deploy Staging`: eksekusi `ansible-playbook deploy.yml` ke host staging dari variabel Jenkins `STAGING_HOST`
  - [x] Stage `Health Check Staging`: HTTP GET ke `/health` staging; **GAGAL** otomatis jika bukan HTTP 200 setelah **3 percobaan** dengan jeda **30 detik**
- [ ] Tambahkan **Production Gate** menggunakan `input` step Jenkins (menunggu approval manual dosen / PIC sebelum deploy ke production)
- [ ] Tambahkan stage `Deploy Production` & health check production
- [ ] Implementasikan **rollback otomatis** ke versi sebelumnya jika deploy production / health check gagal (sertakan stage `rollback` di `Jenkinsfile`)

---

### e) Kontainerisasi & Orkestrasi Docker (Pertemuan 11)

- [x] `docker/Dockerfile` menggunakan multi-stage build (`builder` → `production`) dengan base image minimal (`node:22-alpine`)
- [x] Image production dijalankan sebagai non-root (`USER node`) dan tidak mengandung `devDependencies` (`npm ci --omit=dev`) maupun `.env*` (`.dockerignore`)
- [x] `HEALTHCHECK` sudah ada di `docker/Dockerfile` (`--interval=30s --timeout=5s --start-period=10s --retries=3`)
- [ ] Verifikasi ukuran image belum dapat dijalankan karena akses Docker daemon ditolak; prosedur dan perintah dicatat di `docs/devops-pipeline.md` *(lihat Catatan Teknis #1)*
- [ ] Tinjau penyalinan `app/` mentah di stage `production` agar sesuai aturan *"tidak mengandung source code lengkap"* (atau siapkan bundling/penjelasan teknis saat presentasi) *(lihat Catatan Teknis #2)*
- [ ] Lengkapi service wajib pada `docker-compose.yml` *(saat ini ada 6 service, tetapi Nginx dan Prometheus belum tersedia)*:
  - [x] `app` (aplikasi utama)
  - [x] `db` (PostgreSQL 16)
  - [ ] `nginx` (reverse proxy dengan `nginx.conf` kustom)
  - [ ] `prometheus` (monitoring)
- [ ] Pastikan **setiap service** di `docker-compose.yml` memiliki:
  - [ ] `healthcheck` (`interval`, `timeout`, `retries`) *(sudah di `app`, `db`, dan Elasticsearch; Logstash, Kibana, Filebeat belum)*
  - [x] `restart: unless-stopped` *(sudah di semua 6 service saat ini)*
  - [x] Named `networks` (`ecommerce-net`)
  - [x] Named `volumes` (`postgres_data` — tambah volume untuk Prometheus/Grafana/ELK sesuai kebutuhan)
- [x] Compose membaca `DB_PASSWORD` dan `KIBANA_ENCRYPTION_KEY` dari environment; `.env` diabaikan Git *(lihat Catatan Teknis #3)*
- [ ] Verifikasi `docker compose up -d` berjalan hingga **semua service `healthy`** tanpa intervensi manual

---

### f) Monitoring Infrastruktur & Keamanan (Pertemuan 12–13)

- [x] Aplikasi mengekspos `GET /metrics` via `prom-client` (`http_requests_total`, `http_errors_total`, `http_request_duration_seconds`, `ecommerce_*`)
- [ ] Deploy Prometheus & buat `prometheus.yml` dengan scrape target ke:
  - [ ] Endpoint `/metrics` aplikasi
  - [ ] `node-exporter` (metrik host)
  - [ ] `cAdvisor` (metrik container)
  - [ ] Nginx (`stub_status` / `nginx-prometheus-exporter`)
- [ ] Buat `alert.rules.yml` dengan minimal **5 alert rule**:
  - [ ] `ServiceDown` (instance down > 1 menit)
  - [ ] `HighCPUUsage` (CPU > 80% selama 5 menit)
  - [ ] `HighMemoryUsage` (memory > 85%)
  - [ ] `DiskSpaceCritical` (sisa disk < 15%)
  - [ ] `HighHTTPErrorRate` (error 5xx > 5% selama 2 menit)
- [ ] Konfigurasi Alertmanager & ambil **bukti nyata notifikasi alert terkirim**
- [ ] Buat Grafana Dashboard menggunakan file provisioning YAML di `grafana/provisioning/dashboards/` dengan minimal **8 panel**:
  - [ ] (1) Service uptime/availability
  - [ ] (2) CPU usage per container
  - [ ] (3) Memory usage per container
  - [ ] (4) Disk I/O throughput
  - [ ] (5) HTTP request rate per detik
  - [ ] (6) HTTP error rate 4xx dan 5xx
  - [ ] (7) Response time persentil p50/p95/p99
  - [ ] (8) Active connections *(lihat Catatan Teknis #4)*
- [ ] Pastikan dashboard menampilkan data real-time saat demo & dapat dibagikan via **Grafana share link**

---

### g) Manajemen Log dengan ELK Stack (Pertemuan 14–15)

- [x] Aplikasi mengeluarkan structured JSON log per baris ke `stdout` (`timestamp`, `level`, `message`, `method`, `url`, `statusCode`, `responseTime`)
- [x] Definisikan service stack ELK di Docker Compose *(runtime belum diverifikasi)*:
  - [x] Elasticsearch (`discovery.type=single-node`)
  - [x] Logstash
  - [x] Kibana
- [x] Buat `logstash.conf` dengan 3 bagian wajib:
  - [x] `input`: baca dari Beats port `5044`
  - [x] `filter`: parsing JSON log container aplikasi dan Grok pola access log Nginx
  - [x] `output`: kirim ke Elasticsearch dengan indeks terpisah `nginx-logs-*` dan `app-logs-*`
- [ ] Verifikasi data masuk menggunakan `GET /_cat/indices`
- [x] Tambahkan konfigurasi Filebeat **autodiscover** untuk container berlabel *(runtime belum diverifikasi)*
- [x] Tambahkan label `co.elastic.logs/enabled: 'true'` pada service app yang dimonitor di `docker-compose.yml`
- [ ] Buat Kibana Dashboard dengan minimal **5 visualisasi**:
  - [ ] (1) Pie chart distribusi HTTP status code
  - [ ] (2) Line chart request per menit
  - [ ] (3) Bar chart top 10 URL terbanyak diakses
  - [ ] (4) Data table error log (level `ERROR`/`WARN`) beserta timestamp
  - [ ] (5) Metric tile total request 24 jam terakhir
- [ ] Tambahkan minimal **1 Kibana Alert** (notifikasi jika error log dalam 5 menit terakhir > 10 entri)

---

## Tracking Kerentanan Terkontrol & Remediasi (Laporan Poin 5)

> Sesuai `docs/adr/002-controlled-vulnerabilities.md`. Laporan wajib memuat screenshot scan, tabel temuan, dan **bukti remediasi minimal 3 kerentanan**.

| ID | Kategori | Lokasi | Baseline Scan | Remediasi (PR) | Status |
| --- | --- | --- | :---: | :---: | :---: |
| `VULN-1` | SAST / SQL Injection | `app/routes/products.js`, `app/config/db.js` | [ ] Tercatat | [ ] Parameterized query (`$1`, `$2`) | 🔴 Belum diremediasi |
| `VULN-2` | SAST / Hardcoded Secret | `app/routes/auth.js` | [ ] Tercatat | [ ] Load `process.env.JWT_SECRET` / Vault | 🔴 Belum diremediasi |
| `VULN-3` | SAST / Weak Cryptography | `app/utils/crypto.js`, `app/config/db.js`, `docker/init.sql` | [ ] Tercatat | [ ] Migrasi ke `bcrypt`/`argon2` | 🔴 Belum diremediasi |
| `VULN-4` | DAST / Stored XSS | `app/routes/products.js`, `frontend/src/components/ProductCard.jsx` | [ ] Tercatat | [ ] Sanitasi input & render JSX aman (hapus `dangerouslySetInnerHTML`) | 🔴 Belum diremediasi |
| `VULN-5` | DAST / Misconfig & Broken Access Control | `app/app.js`, `app/routes/admin.js`, `frontend/src/api.js` | [ ] Tercatat | [ ] Helmet & akses admin; [x] CORS dibatasi via `ALLOWED_ORIGIN`; [x] header `X-Powered-By` dinonaktifkan; [ ] JWT/role admin dan Authorization header | 🟡 Remediasi sebagian |

---

## Deliverables Non-Kode (Laporan & Presentasi)

### Laporan Tertulis PDF (Bobot 40% — kumpul sebelum presentasi)
- [ ] 1. **Cover dan Identitas** (nama kelompok, nama & NIM semua anggota, mata kuliah, semester, tanggal UAS)
- [ ] 2. **Pendahuluan** (latar belakang, deskripsi aplikasi, diagram arsitektur sistem keseluruhan)
- [ ] 3. **Implementasi per Komponen (a s.d. g)** (screenshot/bukti, penjelasan konfigurasi kunci, kendala & solusi)
- [ ] 4. **Alur Pipeline End-to-End** (1 push kode → CI → CD → monitoring → log Kibana)
- [ ] 5. **Analisis Keamanan (SonarQube)** (screenshot hasil scan, tabel temuan, bukti remedasi min 3 kerentanan)
- [ ] 6. **Kesimpulan** (pelajaran, perbandingan sebelum & sesudah DevSecOps, rekomendasi lanjutan)
- [ ] 7. **Lampiran** (link repo GitHub publik; link video demo opsional untuk nilai bonus)

### Presentasi & Demo Live (Bobot 40%) + Tanya Jawab Individual (Bobot 20%)
- [ ] Slide presentasi selesai
- [ ] **Pembukaan (3 menit):** perkenalan anggota, deskripsi aplikasi & arsitektur
- [ ] **Demo Live (12–15 menit):** push kode nyata → CI → CD → Grafana metrik → Kibana log + **simulasi 1 skenario kegagalan** (mis. container down) hingga alert terdeteksi
- [ ] **Pembahasan Teknis (5 menit):** keputusan arsitektur & tantangan terbesar
- [ ] **Tanya Jawab Individual (5–7 menit):** tiap anggota siap menjawab pertanyaan teknis sesuai komponennya
- [ ] Semua service sudah dijalankan & sehat di laptop kelompok sebelum giliran presentasi

---

## Catatan Teknis & Hal yang Perlu Diperhatikan

1. **Ukuran image Docker (`production` vs `builder`):** `docker/Dockerfile` sekarang sudah memiliki tahap build nyata (`frontend/` React + Vite di stage `builder` → hanya menyalin `frontend/dist` ke stage `production`). Tetap lakukan verifikasi ukuran image via `docker build --target builder` vs `docker build --target production` setelah build berjalan.
2. **Aturan *"tidak boleh mengandung source code lengkap"* di image production:** Frontend di image `production` kini hanya berupa bundle statis ter-minify (`frontend/dist/`). Untuk backend Express (`app/`), siapkan penjelasan arsitektural bila ditanyakan saat presentasi (Node.js runtime tanpa kompilasi biner).
3. **Credential:** `docker-compose.yml` membaca `DB_PASSWORD` dan `KIBANA_ENCRYPTION_KEY` dari environment, bukan nilai rahasia literal; `.env` diabaikan Git dan `.env.example` hanya berisi placeholder. File `secrets.yml` sudah terenkripsi dengan Ansible Vault, tetapi `deploy.yml` belum memakainya dan masih mengambil password staging dari Jenkins credential. Hubungkan Vault ke playbook sebelum menandai seluruh rahasia memakai Vault.
4. **Metrik `Active connections` (Grafana Panel 8):** Belum diekspos dari aplikasi Express. Bisa diambil dari Nginx (`stub_status` + `nginx-prometheus-exporter`) atau ditambahkan gauge koneksi aktif di `app/middleware/metrics.js`.
5. **Monolith vs "microservices":** Narasi pengantar PDF menyebut platform e-commerce microservices, tetapi Tugas poin 2 memperbolehkan *"satu aplikasi web sederhana"*. Cantumkan alasan pemilihan arsitektur di bagian Pendahuluan laporan.
6. **Folder opsional:** Folder `k8s/`, `terraform/`, dan `policy/` saat ini berisi `.gitkeep` dan tidak menjadi syarat wajib PDF.

---

## Log Perubahan Progres

| Tanggal | PIC | Perubahan |
| --- | --- | --- |
| 2026-12-28 | Tim | Audit awal proyek terhadap ketentuan PDF UAS; verifikasi `npm run test:coverage` (31/31 passed, Stmts 86.88%) |
| 2026-12-29 | Maxty40 | Inisialisasi Git, rename `master` → `main`, buat branch `develop`, tambah remote `origin` (`nutech-kelompok8`) |
| 2026-12-29 | — | Membuat `PROGRESS.md` sebagai tracker resmi progres UAS |
| 2026-12-29 | — | Integrasi frontend React.js + Vite di `frontend/` (disajikan Express dari `frontend/dist`, UI identik, `VULN-4` & `VULN-5` dipertahankan untuk baseline scan) |
| 2027-01-01 | — | Crosscheck repo branch `develop`: memperbarui status Jenkins/SonarQube, Ansible Vault, Compose, dan ELK; konfigurasi server dan bukti runtime tetap menunggu verifikasi |
