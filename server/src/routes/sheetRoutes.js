import express from 'express';
import { getSheets, getSheetById, createSheet, updateSheet, deleteSheet } from '../controllers/sheetController.js';
import {createExpense, getExpenses} from '../controllers/expenseController.js';


const router = express.Router();
router.get('/', getSheets);
router.get('/:id', getSheetById);
router.post('/', createSheet);
router.put('/:id', updateSheet);
router.delete('/:id', deleteSheet);
router.post('/:sheetId/expenses', createExpense);
router.get('/:sheetId/expenses', getExpenses)

export default router;