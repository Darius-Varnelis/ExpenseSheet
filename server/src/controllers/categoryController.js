import { prisma } from "../lib/prisma.js";
import {
  getAuthorizedItem,
  getAuthorizedSheet,
  touchSheet,
} from "../lib/tableAuth.js";
export async function getCategories(req, res, next) {
  try {
    const sheetId = parseInt(req.params.sheetId, 10);
    await getAuthorizedSheet(sheetId, req.user.id);
    const categories = await prisma.category.findMany({
      where: { sheetId },
      orderBy: { name: "asc" },
    });
    res.json(categories);
  } catch (error) {
    next(error);
  }
}

export async function createCategory(req, res, next) {
  try {
    const sheetId = parseInt(req.params.sheetId, 10);
    await getAuthorizedSheet(sheetId, req.user.id);
    const [category] = await prisma.$transaction([
      prisma.category.create({
        data: { ...req.body, sheetId },
      }),
      touchSheet(sheetId),
    ]);
    res.status(201).json(category);
  } catch (error) {
    next(error);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const category = await getAuthorizedItem("category", id, req.user.id);
    const [updatedCategory] = await prisma.$transaction([
      prisma.category.update({
        where: { id },
        data: req.body,
      }),
      touchSheet(category.sheetId),
    ]);
    res.json(updatedCategory);
  } catch (error) {
    next(error);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const category = await getAuthorizedItem("category", id, req.user.id);
    await prisma.$transaction([
      prisma.category.delete({ where: { id } }),
      touchSheet(category.sheetId),
    ]);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
