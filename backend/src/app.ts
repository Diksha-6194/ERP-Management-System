import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { errorHandler } from './middlewares/error.middleware';
import apiRoutes from './routes';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/v1', apiRoutes);

// Global Error Handler
app.use(errorHandler);

export default app;
