import express from 'express';
import { updateExpense } from '../controllers/expenseController.js';

const router = express.Router();

router.put('/:id', updateExpense);

export default router;