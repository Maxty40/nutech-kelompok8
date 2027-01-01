# Jenkins CI/CD dan verifikasi Docker

## Jenkins CI

Jenkins job harus menggunakan **Pipeline script from SCM** dan menunjuk ke `Jenkinsfile` pada branch `develop`. Agent memerlukan Node.js 22, npm, SonarScanner CLI, Ansible, `community.docker`, `curl`, dan plugin Jenkins SonarQube Scanner serta SSH Agent.

Tambahkan server SonarQube dengan nama konfigurasi Jenkins `SonarQube`. Buat webhook SonarQube ke `https://<jenkins-url>/sonarqube-webhook/`; `waitForQualityGate` menggunakannya agar pipeline berhenti saat gate gagal. Atur quality gate proyek `shopsec-ecommerce` dengan kondisi coverage pada kode baru minimal 70%, duplikasi kode baru maksimal 15%, dan tidak ada issue baru severity Blocker atau Critical. File `sonar-project.properties` mengirim source, test, serta laporan coverage Jest.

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

Periksa status `app`, `db`, dan `elasticsearch` pada `docker compose ps`; ketiganya memiliki health check. `app` menunggu database sehat sebelum start. Logstash, Kibana, dan Filebeat belum memiliki Compose health check. Perintah ini memerlukan Docker daemon yang aktif.
