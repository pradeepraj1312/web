# MediAssist AI — Production Deployment Guide (Neon + Render + Vercel)

This repository is pre-configured for deploying:
- **Database**: Neon Serverless PostgreSQL
- **Backend**: Spring Boot (Java 21 Docker) on Render
- **Frontend**: React + Vite on Vercel

---

## 1. Database Setup on Neon (PostgreSQL)

1. Sign in to [Neon](https://neon.tech) and click **New Project** (e.g., `mediassist-db`).
2. Copy the **Connection string** from the Neon Dashboard (choose **Direct** or **Pooled**, e.g.):
   ```text
   postgresql://neondb_owner:YOUR_PASSWORD@ep-xxxx.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
3. You do not need to run SQL migrations manually: Hibernate (`ddl-auto=update`) creates all tables (`users`, `patient_profiles`, `medical_reports`, `medicines`, `foods`, `menstrual_cycles`), and `DataInitializer` automatically seeds 36 foods and 22 medicines on first boot.

---

## 2. Backend Deployment on Render (Docker)

1. Push your latest `medassist` (or `main`) branch to GitHub.
2. In [Render](https://render.com), choose **New + -> Blueprint** (uses `render.yaml`) **or** **New + -> Web Service**:
   - **Root Directory**: `backend`
   - **Runtime**: `Docker`
   - **Health Check Path**: `/api/health`
3. Set these **Environment Variables** in Render:
   - `SPRING_PROFILES_ACTIVE` = `prod`
   - `DATABASE_URL` = *(paste your Neon `postgresql://...` connection string — `NeonDatabaseUrlInitializer` automatically converts it into JDBC URL + credentials)*
   - `JWT_SECRET` = *(a long random string, at least 32 characters)*
   - `CORS_ALLOWED_ORIGINS` = `https://your-vercel-app.vercel.app,https://*.vercel.app,http://localhost:5173`
   - `OPENAI_API_KEY` = *(optional — enables live OpenAI medical report, prescription, and food photo vision; structured educational fallbacks work even without it)*
   - `OPENAI_MODEL` = `gpt-4o-mini`
4. Wait for Render to finish building `backend/Dockerfile` and verify `https://<your-render-service>.onrender.com/api/health` returns:
   `MediAssist AI Backend is running successfully`

> Note: Render Free tier spins down after 15 minutes of inactivity, so the first request after idle may take ~30–50 seconds.

---

## 3. Frontend Deployment on Vercel

1. In [Vercel](https://vercel.com), click **Add New... -> Project** and import your GitHub repository.
2. Configure Project Settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add the **Environment Variable**:
   - `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com` *(no trailing slash)*
4. Click **Deploy**.
5. After Vercel assigns your live domain (e.g., `https://mediassist-ai.vercel.app`), optionally lock down `CORS_ALLOWED_ORIGINS` in Render to your exact Vercel domain + `http://localhost:5173` and redeploy Render if changed.
