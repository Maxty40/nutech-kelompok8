# Jenkins CI/CD dan verifikasi Docker

## Jenkins CI and SonarQube Quality Gate

Gunakan **Multibranch Pipeline** dari SCM agar Jenkins dapat membangun push ke `develop` dan Pull Request menuju `main`. Aktifkan penemuan branch dan Pull Request dari origin melalui GitHub Branch Source, lalu buat webhook repository ke `https://<jenkins-url>/github-webhook/` untuk event `push` dan `pull_request`. Jenkinsfile juga memakai trigger `githubPush()` untuk job branch biasa.

Agent memerlukan Node.js 22, npm, SonarScanner CLI, Ansible, `community.docker`, `curl`, serta plugin Jenkins SonarQube Scanner, GitHub, SSH Agent, Credentials Binding, dan Email Extension.

Tambahkan server SonarQube dengan nama konfigurasi Jenkins `SonarQube`. Di SonarQube, buat Quality Gate `ShopSec UAS`, tetapkan sebagai gate proyek `shopsec-ecommerce`, lalu tambahkan kondisi:

| Cakupan | Metrik | Gagal jika |
| --- | --- | --- |
| New Code | New Blocker Issues | lebih dari 0 |
| New Code | New Critical Issues | lebih dari 0 |
| Overall Code | Coverage | kurang dari 70% |
| Overall Code | Duplicated Lines (%) | mencapai 15% atau lebih |

Ketentuan PDF menyebut nol bug baru Blocker/Critical, coverage minimal 70%, dan duplikasi di bawah 15%. Kondisi severity di atas dibuat pada issue baru; gate coverage dan duplikasi berlaku untuk keseluruhan kode. Jika UI SonarQube hanya menyediakan operator `greater than` untuk duplikasi, gunakan batas 14.99 agar nilai 15% gagal.

Di proyek SonarQube, tambahkan webhook ke `https://<jenkins-url>/sonarqube-webhook/`. `waitForQualityGate abortPipeline: true` di Jenkins akan menggagalkan pipeline jika gate merah. Pastikan Jenkins global SonarQube server memakai nama `SonarQube` dan token/credential valid.

`sonar-project.properties` memindai `app` dan `frontend/src`, tetapi Jest saat ini hanya menghasilkan coverage untuk backend `app/**/*.js`. Properti `sonar.coverage.exclusions` mengecualikan `frontend/src/**` dan `app/server.js` dari metrik coverage sambil tetap menganalisis source tersebut untuk temuan SAST. Jest sendiri tetap memaksa minimal 70% coverage global untuk cakupan backend.

Pipeline menyediakan email hasil build jika variabel job `BUILD_NOTIFY_TO` terisi. Konfigurasikan SMTP pada Jenkins global dan isi variabel itu dengan alamat penerima. Jika variabel kosong, tahap build tidak mengirim email.

Pipeline menjalankan Checkout, Build, Unit Test, SAST SonarQube, dan Archive Artifact berurutan. Ambang coverage 70% juga dipaksakan Jest melalui `jest.config.js`. Stage deploy hanya berjalan pada branch `develop` jika variabel Jenkins `STAGING_HOST` terisi. Simpan private key sebagai Jenkins credential ID `staging-ssh-key` dan password database sebagai secret text credential ID `staging-db-password`. Atur variabel Jenkins `STAGING_USER` (default `deploy`). User SSH harus memiliki hak sudo tanpa prompt untuk playbook, dan host harus punya Git, Docker Engine, serta plugin Compose. URL repo harus dapat diakses host tersebut.

Deploy memakai `deploy.yml` dan `community.docker.docker_compose_v2`. Pasang koleksi pada agent dengan:

```bash
ansible-galaxy collection install -r requirements.yml
```

Health check meminta `http://$STAGING_HOST:3000/health` paling banyak tiga kali, dengan jeda 30 detik di antara percobaan gagal. Jika staging memakai port atau URL berbeda, sesuaikan URL pada stage `Health Check Staging` di `Jenkinsfile`.

## Ukuran image

Jalankan dua build berikut pada mesin yang memiliki akses ke Docker daemon, lalu catat hasil `SIZE` atau byte untuk bukti laporan:

```bash
docker build --target builder -t shopsec:builder .
docker build --target production -t shopsec:production .
docker image inspect shopsec:builder shopsec:production \
  --format '{{.RepoTags}} {{.Size}} bytes'
```

Image production seharusnya lebih kecil karena hanya membawa runtime dependency dan hasil bundle frontend. Perbandingan aktual belum dapat direkam dari lingkungan ini karena akses ke `/var/run/docker.sock` ditolak. Simpan output command atau screenshot Docker Desktop sebagai bukti; jangan menebak ukuran image.

## Stack Compose sehat

Siapkan `.env` lokal (file ini diabaikan Git) dengan `DB_PASSWORD` dan `KIBANA_ENCRYPTION_KEY` sebelum menjalankan stack. `.env.example` hanya menyediakan placeholder; ganti keduanya dengan nilai lokal yang sesuai sebelum start.

```bash
docker compose up --build -d
docker compose ps
```

Seluruh 12 service memiliki Compose health check. `app` menunggu database sehat, dan Filebeat menunggu Logstash sehat sebelum start. Periksa `docker compose ps` untuk status runtime; seluruh service belum dibuktikan sehat bersama-sama. Perintah ini memerlukan Docker daemon yang aktif.
