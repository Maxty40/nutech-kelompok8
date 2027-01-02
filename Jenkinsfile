pipeline {
  agent any

  options {
    timestamps()
    disableConcurrentBuilds()
  }

  triggers {
    githubPush()
  }

  parameters {
    booleanParam(name: 'SIMULATE_PROD_FAILURE', defaultValue: false, description: 'Demo: paksa health check production gagal supaya rollback jalan')
  }

  environment {
    REPOSITORY_URL = 'https://github.com/Maxty40/nutech-kelompok8.git'
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
      post { failure { echo 'Checkout gagal; periksa SCM dan kredensial Jenkins.' } }
    }

    stage('Build') {
      steps {
        sh 'npm ci'
        sh 'npm --prefix frontend ci --no-audit --no-fund'
        sh 'npm run frontend:build'
      }
      post { failure { echo 'Build gagal; periksa dependensi dan output Vite.' } }
    }

    stage('Unit Test') {
      steps {
        sh 'npm test -- --coverage'
      }
      post {
        always { archiveArtifacts artifacts: 'coverage/lcov.info,coverage/coverage-summary.json', allowEmptyArchive: true }
        failure { echo 'Unit test gagal atau coverage berada di bawah threshold 70%.' }
      }
    }

    stage('SAST SonarQube') {
      steps {
        withSonarQubeEnv('SonarQube') {
          sh 'sonar-scanner'
        }
        timeout(time: 10, unit: 'MINUTES') {
          waitForQualityGate abortPipeline: true
        }
      }
      post { failure { echo 'SAST/Quality Gate gagal; deploy dihentikan.' } }
    }

    stage('Archive Artifact') {
      steps {
        archiveArtifacts artifacts: 'frontend/dist/**,app/**,package.json,package-lock.json,docker/**,docker-compose.yml', fingerprint: true
      }
      post { failure { echo 'Pengarsipan artifact gagal.' } }
    }

    stage('Deploy Staging') {
      when {
        allOf {
          branch 'develop'
          expression { env.STAGING_HOST?.trim() }
        }
      }
      steps {
        sshagent(credentials: ['staging-ssh-key']) {
          withCredentials([string(credentialsId: 'staging-db-password', variable: 'DB_PASSWORD')]) {
            withEnv(["DEPLOY_REF=${env.GIT_COMMIT}"]) {
              sh 'ansible-playbook -i ansible/inventory/staging/hosts.ini -u "${STAGING_USER:-deploy}" -e "ansible_host=${STAGING_HOST}" deploy.yml'
            }
          }
        }
      }
      post { failure { echo 'Deploy staging gagal; periksa host, SSH, dan Docker Compose di target.' } }
    }

    stage('Health Check Staging') {
      when {
        allOf {
          branch 'develop'
          expression { env.STAGING_HOST?.trim() }
        }
      }
      steps {
        script {
          int status = 1
          for (int attempt = 1; attempt <= 3; attempt++) {
            status = sh(returnStatus: true, script: 'curl --fail --silent --show-error "http://${STAGING_HOST}:3000/health"')
            if (status == 0) break
            if (attempt < 3) sleep time: 30, unit: 'SECONDS'
          }
          if (status != 0) error('Staging health check returned non-zero after three attempts.')
        }
      }
      post { failure { echo 'Health check staging gagal setelah maksimal tiga percobaan.' } }
    }

    stage('Production Gate') {
      when {
        beforeInput true
        branch 'main'
      }
      options { timeout(time: 30, unit: 'MINUTES') }
      input {
        message 'Deploy ke PRODUCTION?'
        ok 'Setujui Deploy'
      }
      steps {
        echo 'Deploy production disetujui.'
      }
      post { aborted { echo 'Deploy production ditolak atau waktu persetujuan habis.' } }
    }

    stage('Deploy Production') {
      when { branch 'main' }
      steps {
        catchError(buildResult: 'FAILURE', stageResult: 'FAILURE') {
          script {
            env.PROD_OK = 'false'
            deployProduction()
            checkProduction(params.SIMULATE_PROD_FAILURE ? '/health-rusak' : '/health')
            sh 'git rev-parse HEAD > "$JENKINS_HOME/shopsec-last-good"'
            env.PROD_OK = 'true'
          }
        }
      }
      post { failure { echo 'Deploy atau health check production gagal, lanjut ke Rollback.' } }
    }

    stage('Rollback') {
      when {
        allOf {
          branch 'main'
          expression { env.PROD_OK == 'false' }
        }
      }
      steps {
        script {
          def previous = sh(returnStdout: true, script: 'cat "$JENKINS_HOME/shopsec-last-good" 2>/dev/null || true').trim()
          if (!previous) {
            error('Belum ada versi production yang sukses, rollback tidak bisa dilakukan.')
          }
          echo "Rollback ke commit ${previous}"
          sh "git checkout -f ${previous}"
          deployProduction()
          checkProduction('/health')
        }
      }
      post {
        success { echo 'Rollback berhasil, versi sebelumnya aktif kembali.' }
        failure { echo 'Rollback gagal, cek manual.' }
      }
    }
  }

  post {
    failure {
      echo 'Pipeline ShopSec berakhir gagal.'
      script {
        if (env.BUILD_NOTIFY_TO?.trim()) {
          catchError(buildResult: 'SUCCESS', stageResult: 'SUCCESS') {
            emailext(
              to: env.BUILD_NOTIFY_TO,
              subject: "FAILED: ${env.JOB_NAME} #${env.BUILD_NUMBER}",
              body: "Build ${env.BUILD_URL} gagal. Periksa log Jenkins untuk detail."
            )
          }
        }
      }
    }
    success {
      echo 'Pipeline ShopSec selesai dengan sukses.'
      script {
        if (env.BUILD_NOTIFY_TO?.trim()) {
          catchError(buildResult: 'SUCCESS', stageResult: 'SUCCESS') {
            emailext(
              to: env.BUILD_NOTIFY_TO,
              subject: "SUCCESS: ${env.JOB_NAME} #${env.BUILD_NUMBER}",
              body: "Build ${env.BUILD_URL} berhasil."
            )
          }
        }
      }
    }
  }
}

// Build image dari commit yang sedang di-checkout, lalu jalankan playbook production
def deployProduction() {
  withCredentials([
    string(credentialsId: 'staging-db-password', variable: 'DB_PASSWORD'),
    string(credentialsId: 'kibana-encryption-key', variable: 'KIBANA_ENCRYPTION_KEY')
  ]) {
    withEnv(['COMPOSE_PROJECT_NAME=nutech-kelompok8']) {
      sh 'docker compose build app'
      sh 'ansible-playbook -i ansible/inventory/production/hosts.ini ansible/deploy.yml'
    }
  }
}

// 3 kali percobaan, jeda 30 detik
def checkProduction(String path) {
  for (int attempt = 1; attempt <= 3; attempt++) {
    if (sh(returnStatus: true, script: "curl --fail --silent --show-error http://localhost:3000${path}") == 0) {
      return
    }
    if (attempt < 3) {
      sleep time: 30, unit: 'SECONDS'
    }
  }
  error('Health check production gagal setelah 3 percobaan.')
}
