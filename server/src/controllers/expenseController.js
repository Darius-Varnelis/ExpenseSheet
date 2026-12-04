import { prisma } from '../lib/prisma.js';
import { getAuthorizedItem, getAuthorizedSheet } from '../lib/tableAuth.js';
export async function createExpense(req, res, next) {
    try {
        const sheetId = parseInt(req.params.sheetId, 10);
        const {amount, spentAt, description, categoryId } = req.body;
        const creatorId = req.user.id;
        await getAuthorizedSheet(sheetId, creatorId);

        const expenseDate = spentAt ? new Date(spentAt) : new Date();

        const newExpense = await prisma.expense.create({
            data: {
                amount,
                spentAt: expenseDate,
                sheetId,
                description,
                categoryId,
                creatorId
            }
        })

        res.status(201).json(newExpense);
    } catch (error) {
        next(error);
    }
}

export async function getExpenses(req, res, next) {
    try{
        const where = {
            sheetId: parseInt(req.params.sheetId, 10),
        };
        const sheetId = parseInt(req.params.sheetId, 10)
        await getAuthorizedSheet(sheetId, req.user.id);

        if (req.query.categoryId) {
            where.categoryId = parseInt(req.query.categoryId, 10);
        }

        if (req.query.search) {
            where.description = {
                contains: req.query.search,
                mode: 'insensitive',
            };
        }

        const page = parseInt(req.query.page, 10) || 1;

        const limit = parseInt(req.query.limit, 10) || 10;
        
        const skip = (page - 1) * limit;

        const allowedSortFields = ['spentAt', 'amount', 'createdAt']; 

        const sortBy = allowedSortFields.includes(req.query.sortBy) ? req.query.sortBy : 'spentAt';

        const sortOrder = req.query.sortOrder || 'desc';

        const orderBy = {
            [sortBy]: sortOrder,
        };


        const expenses = await prisma.expense.findMany({
            where,
            orderBy,
            skip,
            take: limit,
            include: {
                category: true,
                creator: {select: {id: true, name: true}},
            },
        });

        const totalCount = await prisma.expense.count({where})

        res.json({
            data: expenses,
            pagination: {
                total: totalCount,
                page,
                limit,
                totalPages: Math.ceil(totalCount / limit),
            },
        })
    } catch (error) {
        next(error);
    }
}   

export async function updateExpense(req, res, next) {
      try {
        const id = parseInt(req.params.id, 10);

        await getAuthorizedItem('expense',id, req.user.id)

        const updatedExpense = await prisma.expense.update({
          where: { id },
          data: req.body, 
          include: { category: true },
        });

        res.json(updatedExpense);
      } catch (error) {
        next(error);
      }
    }

export async function deleteExpense(req, res, next) {
      try {
        const id = parseInt(req.params.id, 10);
        await getAuthorizedItem('expense',id, req.user.id)
        await prisma.expense.delete({
          where: { id },
        });
        res.status(204).send();
      } catch (error) {
        next(error);
      }
    }