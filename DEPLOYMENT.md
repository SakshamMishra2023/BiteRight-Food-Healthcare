# Cloud Deployment Guide: BiteRight

This guide walks you through deploying the **BiteRight** app with a $0 Cloud Deployment strategy.

## 1. Backend: Cloud Run (FastAPI)

We use Google Cloud Run to host the FastAPI backend in a serverless, scalable container.

### Prerequisites
- Install the [Google Cloud CLI](https://cloud.google.com/sdk/docs/install).
- Ensure your `GCP_PROJECT_ID` is correctly set and billing is enabled (Cloud Run has a generous free tier).

### Deployment Steps
From the root of your project directory (`Food_healthcare app`), where the `Dockerfile` is located, run the following command to deploy from source:

```bash
gcloud run deploy biteright-backend \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars="GOOGLE_API_KEY=your_gemini_api_key,GCP_PROJECT_ID=your_gcp_project_id"
```
*Note: Replace `your_gemini_api_key` and `your_gcp_project_id` with your actual values.*

Once deployed, Cloud Run will provide you with a **Service URL** (e.g., `https://biteright-backend-xxxx.a.run.app`).

## 2. Frontend: Firebase Hosting (React)

We use Firebase Hosting to serve the React application.

### Setting the API URL
Before building the React app, you need to point it to your new Cloud Run URL.
Create a `.env.production` file in your `frontend/` directory, or simply set the environment variable when building:

```bash
# In the frontend/ directory
echo "VITE_API_URL=https://biteright-backend-xxxx.a.run.app" > .env.production
```

### Build the React App
```bash
cd frontend
npm install
npm run build
```
This will create an optimized production build in the `frontend/dist` directory.

### Deploy to Firebase
- Install the [Firebase CLI](https://firebase.google.com/docs/cli).
- Log in to Firebase:
  ```bash
  firebase login
  ```
- Initialize Firebase in the `frontend/` directory (if not already done):
  ```bash
  firebase init hosting
  ```
  *When prompted:*
  - Select your existing Google Cloud Project.
  - Set your public directory to `dist`.
  - Configure as a single-page app (rewrite all urls to `/index.html`)? **Yes**
  - Set up automatic builds and deploys with GitHub? **No**
- Deploy:
  ```bash
  firebase deploy --only hosting
  ```

Firebase will provide you with a Hosting URL where your frontend is now live!
