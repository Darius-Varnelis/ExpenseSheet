import express from 'express';
import { getSheets, getSheetById, createSheet, updateSheet, deleteSheet } from '../controllers/sheetController.js';
import {createExpense, getExpenses} from '../controllers/expenseController.js';
import {validate} from '../middleware/validate.js';
import { createSheetSchema, updateSheetSchema } from '../schemas/sheetSchemas.js';
import { createExpenseSchema } from '../schemas/expenseSchemas.js';
const router = express.Router();
router.get('/', getSheets);
router.get('/:id', getSheetById);
router.post('/', validate(createSheetSchema), createSheet);
router.put('/:id', validate(updateSheetSchema), updateSheet);
router.delete('/:id', deleteSheet);
router.post('/:sheetId/expenses',validate(createExpenseSchema), createExpense);
router.get('/:sheetId/expenses', getExpenses)

export default router;