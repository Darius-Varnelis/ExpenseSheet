import { prisma } from '../lib/prisma.js';
export async function createExpense(req, res) {
    try {
        const sheetId = parseInt(req.params.sheetId, 10);
        const {amount, spentAt, description, categoryId, creatorId } = req.body;
        if (!amount || typeof amount !== 'number' ) {
            return res.status(400).json({ error: 'Invalid amount' });
        } else if (amount < 0) {
            return res.status(400).json({ error: 'Amount must not be smaller than 0' });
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