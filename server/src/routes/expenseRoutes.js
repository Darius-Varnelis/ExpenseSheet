import express from "express";
import {
  deleteExpense,
  updateExpense,
} from "../controllers/expenseController.js";
import { validate } from "../middleware/validate.js";
import { updateExpenseSchema } from "../schemas/expenseSchemas.js";

const router = express.Router();

router.put("/:id", validate(updateExpenseSchema), updateExpense);
router.delete("/:id", deleteExpense);

export default router;
