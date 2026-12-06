import {z} from 'zod';

export const createExpenseSchema = z.object({
    amount: z.number().positive('Amount must be greater than 0'),
    description: z.string().trim().max(255).optional(),
    spentAt: z.coerce.date().optional(),
    categoryId: z.number().int().optional()
})

export const updateExpenseSchema = z.object({
    amount: z.number().positive('Amount must be greater than 0').optional(),
    description: z.string().trim().max(255).optional(),
    spentAt: z.coerce.date().optional(),
    categoryId: z.number().int().optional().nullable()
})