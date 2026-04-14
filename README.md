# 🐳 Docker Layer Visualizer (LayerViz)

![Project Banner](photo/2.png)

> **Visualize, Analyze, and Optimize your Docker images with ease.**

LayerViz is a high-performance tool designed to peel back the layers of your Docker images. Using **React**, **D3.js**, and a robust **Node.js** backend, it provides an interactive treemap of your image layers, helping you identify bloated layers and optimization opportunities in seconds.

---

## ✨ Features

- 🏎️ **Asynchronous Analysis**: Powered by **Redis & Bull Queue** to process large images without blocking the UI.
- 📊 **Interactive D3.js Treemap**: Deep-dive into layer sizes with an intuitive, nested visualization.
- 💡 **Optimization Insights**: Automatically flags duplicate `RUN` commands and uncleaned package managers.
- 🚢 **Cloud Native**: Ready for **Docker Compose** and **Kubernetes** deployment.
- 🤖 **Automated CI/CD**: Fully integrated **Jenkins** pipeline for automated testing and deployment.

---

## 🛠️ Tech Stack

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![D3.js](https://img.shields.io/badge/D3.js-F9A03C?style=for-the-badge&logo=d3.js&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)
![Jenkins](https://img.shields.io/badge/Jenkins-D24939?style=for-the-badge&logo=jenkins&logoColor=white)

---

## 🚀 Quick Start

### 1. Prerequistes
- Docker Desktop / Engine
- Docker Compose v2+

### 2. Launch with Docker Compose
```bash
# Clone the repository
git clone https://github.com/your-username/docker-layer-vi.git
cd docker-layer-vi

# Start the full stack
docker-compose up -d --build
```

### 3. Access the App
- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **API Server**: [http://localhost:5005](http://localhost:5005)

---

## 🏗️ Architecture

```mermaid
graph LR
    User(User) --> Frontend[React SPA]
    Frontend --> API[Express API]
    API --> DB[(PostgreSQL)]
    API --> Redis[Redis Queue]
    Redis --> Worker[Background Worker]
    Worker --> Docker[Docker Daemon]
    Worker --> DB
```

1.  **Frontend**: Built with React & Vite, using D3.js for high-fidelity visualizations.
2.  **API Backend**: Handles user requests and coordinates the analysis jobs.
3.  **Background Worker**: Interacts with the Docker socket to pull and inspect images asynchronously.
4.  **Database Layer**: Postgres for persistence and Redis for task queuing.

---

## ☸️ Kubernetes Deployment

Deploy the entire stack to your local or remote cluster:

```bash
# Create namespace and apply manifests
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/
```

Verify the deployment:
```bash
kubectl get pods -n layerviz
```

---

## 🤖 CI/CD Pipeline

The project includes a production-grade `Jenkinsfile` that automates:
1. **Security Scanning**: Checks for loose secrets/configs.
2. **Build**: Concurrent service building.
3. **Health Checks**: Automated spin-up and endpoint validation.
4. **Distribution**: Pushes verified images to Docker Hub.
5. **Deployment**: Atomic rollouts to Kubernetes.

![Jenkins Pipeline](photo/1.png)

---

## 📸 Screenshots

### Analysis Results (D3.js Treemap)
![Results](photo/3.png)

### Built-in Insights
> "Spotting bloat has never been more satisfying."

---

## 🛡️ License
Distrubuted under the MIT License. See `LICENSE` for more information.
