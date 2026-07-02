import dotenv from 'dotenv';
dotenv.config(); // sabse pehle — baaki sab env variables use karte hain

import { validateEnv } from './config/env';
import connectDB from './config/db';
import app from './app';

const PORT = process.env.PORT || 5000;

const start = async (): Promise<void> => {
  validateEnv();       // step 1: check env
  await connectDB();   // step 2: connect db
                       // step 3: start server
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

start();