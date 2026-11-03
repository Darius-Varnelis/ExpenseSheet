import express from 'express';
import { getSheets, getSheetById, createSheet } from '../controllers/sheetController.js';

const router = express.Router();
router.get('/', getSheets);
router.get('/:id', getSheetById);
router.post('/', createSheet);
export default router;