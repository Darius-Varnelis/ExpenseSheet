import { prisma } from '../lib/prisma.js';
export async function createExpense(req, res) {
    try {
        const sheetId = parseInt(req.params.sheetId, 10);
        const {amount, spentAt, description, categoryId, creatorId } = req.body;
        if (!amount || typeof amount !== 'number' ) {
            return res.status(400).json({ error: 'Invalid amount' });
        } else if (amount < 0) {
            return res.status(400).json({ error: 'Amount must be a positive number' });
        }

        if (!sheetId) {
            return res.status(400).json({ error: 'sheetId is required' });
        }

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
        res.status(500).json({error: error.message});
    }
}

export async function getExpenses(req, res) {
    try{
        const where = {
            sheetId: parseInt(req.params.sheetId, 10),
        };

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
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'Sheet not found' });
        }
        res.status(500).json({ error: error.message });
    }
}   

export async function updateExpense(req, res) {
    try{
        const id = parseInt(req.params.id, 10);
        const { amount, description, spentAt, categoryId } = req.body;

        const data = {};

        if (amount !== undefined) {
            if (typeof amount !== 'number' || amount <= 0) {
                return res.status(400).json({error: 'Amount must be a positive number'})
            }
            data.amount = amount;
        }

        if (description !== undefined) {
            data.description = description;
        }

        if (spentAt !== undefined) {
            data.spentAt = new Date(spentAt);
        }

        if (categoryId !== undefined) {
            data.categoryId = categoryId;
        }

        const updatedExpense = await prisma.expense.update({
            where: {id},
            data,
            include: {category: true},
        });

        res.json(updatedExpense);
    } catch (error){
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'Expense not found' });
        }
        res.status(500).json({ error: error.message });
    }
}

export async function deleteExpense(req, res){
    try{
        const id = parseInt(req.params.id, 10);
        await prisma.expense.delete({ where: {
            id
        }});
        return res.status(204).send();
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'Expense not found' });
        }
        res.status(500).json({ error: error.message });
    }
}