import express from 'express';
import { deleteExpense, updateExpense } from '../controllers/expenseController.js';

const router = express.Router();

router.put('/:id', updateExpense);
router.delete('/:id', deleteExpense);

export default router;