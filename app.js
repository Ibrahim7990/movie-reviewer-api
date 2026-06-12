import express from 'express';
import connectDb from './db/connectDb.js';
import dotenv from 'dotenv';
import router from './routes/auth.js';
import movieRouter from './routes/movies.js';
import reviewRouter from './routes/reviews.js';
import cors from 'cors';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use('/api/auth', router);
app.use('/api/movies', movieRouter);
app.use('/api', reviewRouter);


// Start server AFTER DB connects
const startServer = async () => {
    try {
        await connectDb();
        console.log('Database connected');

        app.listen(port, () => {
            console.log(`Server running on port ${port}`);
        });

    } catch (error) {
        console.error('Failed to connect DB:', error);
    }
};

startServer();