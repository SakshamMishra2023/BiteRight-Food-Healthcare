# 🍏 BiteRight - AI Nutrition Coach

[![Live Demo](https://img.shields.io/badge/Live_Demo-BiteRight-blue?style=for-the-badge)](https://biterighthealthcare.web.app)

BiteRight is a production-ready, full-stack AI healthcare application that acts as a behavioral nutrition coach. By leveraging Google's Gemini Vision API, the app analyzes user-uploaded meal images and their current physical/emotional context to generate actionable, personalized micro-habits. 

### 🚀 Tech Stack & Architecture
- **Frontend**: React, Vite, Tailwind CSS, Recharts (Data Visualization), Web Speech API (Accessibility)
- **Backend**: Python, FastAPI (Asynchronous API), `google-genai` SDK
- **AI/ML**: Gemini 2.5 Flash Vision Model (Multimodal Image + Text analysis)
- **Database**: Google Cloud Firestore (NoSQL Document DB)
- **Deployment**: Google Cloud Run (Containerized Docker Backend), Firebase Hosting (Static Frontend)

### 🌟 Key Features
- **Decoupled Serverless Architecture**: Fully separated React client and FastAPI backend communicating via RESTful endpoints.
- **Multimodal AI Pipeline**: Converts image files to base64 on the client, transmitting them to the Python backend for processing by Gemini Vision.
- **Accessibility First**: Implemented Text-to-Speech (TTS) integration for reading AI-generated advice aloud.

---

### 💻 Local Development

#### 1. Clone the repository
```bash
git clone https://github.com/SakshamMishra2023/BiteRight-Food-Healthcare.git
cd BiteRight-Food-Healthcare
```

#### 2. Run the FastAPI Backend
Create a `.env` file in the root directory:
```env
GOOGLE_API_KEY=your_gemini_api_key_here
```
Install dependencies and run:
```bash
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

#### 3. Run the React Frontend
Open a new terminal, navigate to the frontend folder, and set the environment variable:
```bash
cd frontend
npm install
```
Create a `.env.local` file in the `frontend/` directory:
```env
VITE_API_URL=http://localhost:8000
```
Start the development server:
```bash
npm run dev
```

---
### 📄 License
This project is licensed under the MIT License.
