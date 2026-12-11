import express, { type Request, type Response } from 'express';
import app from "../../app.ts"


export const availabilityRouter = express.Router();

availabilityRouter.get('/', (req: Request, res: Response) => {
    res.send('Server is Available and coming by rail road');
});

availabilityRouter.get('/events', (req, res) => {
    res.send({ message: 'Tom Tom' });
})

// mount the router on an app