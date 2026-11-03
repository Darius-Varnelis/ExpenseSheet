import express from 'express';
import { getSheets, getSheetById } from '../controllers/sheetController.js';

const router = express.Router();
router.get('/', getSheets);
router.get('/:id', getSheetById);
export default router;