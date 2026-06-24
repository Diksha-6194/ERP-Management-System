# Deployment Guide

This guide covers deploying the Skybirsk ERP stack across production-grade platforms.

## 1. Database: MongoDB Atlas
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Under **Network Access**, add `0.0.0.0/0` to allow connections from anywhere (or whitelist your specific backend IP).
3. Under **Database Access**, create a user (e.g., `skybirsk_admin`) with a secure password.
4. Click **Connect** on your cluster, select "Connect your application", and copy the connection string.
   - Example: `mongodb+srv://skybirsk_admin:<password>@cluster0.mongodb.net/erp?retryWrites=true&w=majority`

## 2. Backend: Render (Web Service)
1. Push your repository to GitHub.
2. Log into [Render](https://render.com) and click **New > Web Service**.
3. Connect your GitHub repository.
4. **Settings:**
   - **Root Directory**: `backend`
   - **Environment**: Node
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
5. **Environment Variables**:
   - `MONGO_URI`: (Paste your Atlas connection string)
   - `JWT_SECRET`: (Generate a secure random string)
   - `JWT_EXPIRE`: `30d`
   - `NODE_ENV`: `production`
6. Click **Deploy**. Copy the resulting `.onrender.com` URL once successful.

## 3. Frontend: Vercel
1. Log into [Vercel](https://vercel.com) and click **Add New > Project**.
2. Import your GitHub repository.
3. **Settings:**
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. **Environment Variables**:
   - `VITE_API_URL`: (Paste your Render backend URL, e.g., `https://skybirsk-api.onrender.com/api/v1`)
5. Click **Deploy**. Vercel will automatically build and publish your frontend.
