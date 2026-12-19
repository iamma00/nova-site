pipeline {
    agent any

    stages {
        stage('Clone Repository') {
            steps {
                git branch: 'main', url: 'https://github.com'
            }
        }
        stage('Build App') {
            steps {
                // Replace these commands with your language's build tools
                sh 'npm install'
                sh 'npm run build'
            }
        }
    }
}
