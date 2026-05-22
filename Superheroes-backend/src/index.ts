import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import database from './database';

import authRoutes from './routes/auth.routes';
import heroRoutes from './routes/hero.routes';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/heroes', heroRoutes);

app.listen(port, () => {
    database.raw('SELECT 1').then(() => {
        console.log('PostgreSQL Connected successfully');
    }).catch(err => {
        console.error('PostgreSQL Connection Failed', err);
    });
    console.log(`Server started on port ${port}`);
});
