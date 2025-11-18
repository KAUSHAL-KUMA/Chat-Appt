import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import connectDB from './db/database.js';
import userRoutes from './routes/userrouter.js';
import { errorHandler } from './middaleware/error.js';

const app = express();
dotenv.config();
connectDB();

app.use(cors({
    origin: [process.env.FRONTEND_URL],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true
}))

app.use(express.json())
app.use(cookieParser())

// Routes
//app.get('/', (req, res) => {
    //res.send('api working...')
//})

app.use('/api/users', userRoutes)

// Error handler middleware (must be last)
app.use(errorHandler)

const port = process.env.PORT || 2020;

app.listen(port, () => {
    console.log(`server run at http://localhost:${port}`)
})



