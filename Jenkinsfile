pipeline {
  agent any

  options {
    timestamps()
    disableConcurrentBuilds()
  }

  triggers {
    githubPush()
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
            sh 'ansible-playbook -i "$STAGING_HOST," -u "${STAGING_USER:-deploy}" deploy.yml'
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
