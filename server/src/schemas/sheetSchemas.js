import {z} from 'zod';

export const createSheetSchema = z.object({
    name: z.string().trim().min(1, 'Sheet name is required').max(100, 'Name cannot exceed 100 characters'),
    ownerId: z.string().min(1, 'ownerId is required'),
});

export const updateSheetSchema = z.object({
    name: z.string().trim().min(1, 'Sheet name is required').max(100, 'Name cannot exceed 100 characters'),
    });
