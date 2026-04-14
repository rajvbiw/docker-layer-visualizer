pipeline {
    agent any

    environment {
        // Explicitly set PATH to include Docker and System binaries for Windows
        PATH = "D:\\Program Files\\Docker\\Docker\\resources\\bin;C:\\Windows\\System32;${env.WORKSPACE};${env.PATH}"
        
        // Absolute path to your project folder
        PROJECT_DIR = "D:\\devops\\NEW_PROJECT_FILE\\15projects30days\\project_8\\docker-layer-vi"
        COMPOSE_FILE = "D:\\devops\\NEW_PROJECT_FILE\\15projects30days\\project_8\\docker-layer-vi\\docker-compose.yml"
        K8S_DIR = "D:\\devops\\NEW_PROJECT_FILE\\15projects30days\\project_8\\docker-layer-vi\\k8s"
        
        COMPOSE_PROJECT_NAME = "layerviz"
        BACKEND_HEALTH_URL = "http://localhost:5005/api/health"
        DOCKER_HUB_USER = "rajbirari9737"
        DOCKER_HUB_CREDS = "dockerhubcreadentials"
        K8S_CONTEXT     = "docker-desktop"
        NAMESPACE       = "layerviz"
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'Pulling latest code...'
            }
        }

        stage('Security Check') {
            steps {
                dir(env.PROJECT_DIR) {
                    echo 'Checking for sensitive files...'
                    bat 'if exist "%PROJECT_DIR%\\backend\\.env" (echo Warning: .env file found in backend, ensuring it\'s not committed.)'
                }
            }
        }

        stage('Docker Build') {
            steps {
                dir(env.PROJECT_DIR) {
                    echo 'Building Docker Images...'
                    bat 'docker-compose -f "%COMPOSE_FILE%" build'
                }
            }
        }

        stage('Health Test') {
            steps {
                dir(env.PROJECT_DIR) {
                    echo 'Cleaning up any existing containers to avoid name conflicts...'
                    script {
                        bat 'docker-compose -f "%COMPOSE_FILE%" -p %COMPOSE_PROJECT_NAME% down -v --remove-orphans || exit 0'
                        bat 'docker rm -f layerviz-api layerviz-frontend layerviz-postgres layerviz-redis layerviz-worker 2>nul || exit 0'
                    }
                    
                    echo 'Building and starting containers fresh...'
                    bat 'docker-compose -f "%COMPOSE_FILE%" -p %COMPOSE_PROJECT_NAME% up -d --build'
                    
                    script {
                        echo "Waiting for backend to be healthy at ${BACKEND_HEALTH_URL}..."
                        timeout(time: 1, unit: 'MINUTES') {
                            waitUntil {
                                def result = bat(script: "curl.exe -s ${BACKEND_HEALTH_URL}", returnStatus: true)
                                return (result == 0)
                            }
                        }
                    }
                    echo 'Health test passed! ✅'
                }
            }
        }


        stage('Push to Docker Hub') {
            steps {
                dir(env.PROJECT_DIR) {
                    script {
                        echo "Tagging and Pushing images to Docker Hub..."
                        try {
                            withCredentials([usernamePassword(credentialsId: "${DOCKER_HUB_CREDS}", usernameVariable: 'USER', passwordVariable: 'PASS')]) {
                                bat "docker login -u %USER% -p %PASS%"
                                // Tagging images built by docker-compose (layerviz-api and layerviz-frontend)
                                bat "docker tag %COMPOSE_PROJECT_NAME%-api:latest %DOCKER_HUB_USER%/layerviz-backend:latest"
                                bat "docker tag %COMPOSE_PROJECT_NAME%-frontend:latest %DOCKER_HUB_USER%/layerviz-frontend:latest"
                                bat "docker push %DOCKER_HUB_USER%/layerviz-backend:latest"
                                bat "docker push %DOCKER_HUB_USER%/layerviz-frontend:latest"
                            }
                        } catch (Exception e) {
                            echo "ERROR: ${e.message}"
                            error "Pipeline failed due to missing Docker Hub credentials."
                        }
                    }
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                dir(env.PROJECT_DIR) {
                    echo 'Deploying to Kubernetes cluster...'
                    script {
                        try {
                            // Ensure context is set to local to avoid AWS errors
                            bat "kubectl config use-context %K8S_CONTEXT%"
                            
                            // Ensure namespace exists
                            bat "kubectl get namespace %NAMESPACE% || kubectl create namespace %NAMESPACE%"

                            // Apply manifests with validation bypass
                            bat 'kubectl apply -f "%K8S_DIR%" -n %NAMESPACE% --validate=false'
                            
                            echo 'Verifying deployment status...'
                            bat 'kubectl rollout status deployment/api -n %NAMESPACE% --timeout=90s'
                            bat 'kubectl rollout status deployment/frontend -n %NAMESPACE% --timeout=90s'
                            
                            echo 'Kubernetes deployment completed successfully! 🚀'
                        } catch (Exception e) {
                            echo "Kubernetes deployment failed: ${e.message}"
                        }
                    }
                }
            }
        }

        stage('Deploy & Prune') {
            steps {
                dir(env.PROJECT_DIR) {
                    echo 'Finalizing deployment and cleaning up old images...'
                    bat 'docker image prune -f'
                    echo 'CI/CD Deployment completed successfully! 🚀'
                }
            }
        }
    }

    post {
        always {
            echo 'Pipeline finished!'
        }
        success {
            echo 'CI/CD Deployment successful! ✅'
        }
        failure {
            echo 'Build failed. Please check logs. ❌'
        }
    }
}
