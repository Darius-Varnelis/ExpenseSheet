import express from "express";
import {
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController.js";
import { updateCategorySchema } from "../schemas/categorySchemas.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();
router.put("/:id", validate(updateCategorySchema), updateCategory);
router.delete("/:id", deleteCategory);

export default router;
