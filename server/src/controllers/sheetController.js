import { prisma } from '../lib/prisma.js';
export async function getSheets(req, res, next) {
    try {
        const sheets = await prisma.sheet.findMany({
        include: {
         owner: { select: { id: true, name: true, email: true } },
         categories: true,
       },
    });
        res.json(sheets);
    } catch (error) {
        next(error);
    }
}
export async function getSheetById(req, res, next) {
    try {
        const id = parseInt(req.params.id, 10);
        const sheet = await prisma.sheet.findUnique({
            where: { id },
            include: {
                owner: { select: { id: true, name: true, email: true } },
                categories: true,
                guests: { include: { guest: { select: { id: true, name: true, email: true } } } },
      },
    });
        if(!sheet) {
            return res.status(404).json({error: "Sheet not found"});
        }
        res.json(sheet);
    } catch (error) {
        next(error);
    }
}

export async function createSheet(req, res, next) {
    try {
        const {name, ownerId} = req.body;
       
        const newSheet = await prisma.sheet.create({
            data: {
                name,
                ownerId,
            },
        });
    res.status(201).json(newSheet);
    } catch (error) {
        next(error);
    }
}

export async function updateSheet(req, res, next) {
    try {
        const id = parseInt(req.params.id, 10);
        const {name} = req.body;

        const updatedSheet = await prisma.sheet.update({
            where: {id},
            data: {name},
        });
        res.json(updatedSheet);
    } catch (error) {
        next(error);
    }
}

export async function deleteSheet(req, res, next) {
    try {
        const id = parseInt(req.params.id, 10);
        await prisma.sheet.delete({
            where: {id},
        });
        res.status(204).send();
    } catch (error) {
        next(error);
    }
}