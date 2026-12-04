import express, { type Express, type Request, type Response } from 'express';

const app: Express = express();

app.get('/', (req: Request, res: Response) => {
  res.send('Hello World Railway');
});

app.listen(5000, () => {
  console.log("Server is running on the Port 5000")
})