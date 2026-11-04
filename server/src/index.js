import express from 'express';
import { prisma } from './lib/prisma.js';
import sheetRouter from './routes/sheetRoutes.js'
import expenseRouter from './routes/expenseRoutes.js' 
const app = express();
const port = 3000;

app.use(express.json());
app.use('/api/sheets', sheetRouter)
app.use('/api/expenses', expenseRouter)

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

app.get('/api/test', async (req, res) => {
  try {
    const userCount = await prisma.user.count();
    res.json({status: 'ok', users: userCount});
  } catch (error) {
    res.status(500).json({error: error.message});
  }
});
