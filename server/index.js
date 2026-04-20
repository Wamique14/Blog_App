import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import bodyParser from 'body-parser';
import path from 'path';

//components
import Connection from './database/db.js';
import Router from './routes/route.js';


dotenv.config();

const app = express();

app.use(cors());
app.use(bodyParser.json({ extended: true }));
app.use(bodyParser.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
app.use('/', Router);


const PORT = 8000;
const username = process.env.DB_USERNAME;
const password = process.env.DB_PASSWORD;

const startServer = async () => {
    try {
        await Connection(process.env.DB_USERNAME, process.env.DB_PASSWORD);

        app.use('/', Router); // AFTER DB

        app.listen(8000, () => {
            console.log("Server running on PORT 8000");
        });

    } catch (error) {
        console.log(error);
    }
};

startServer();