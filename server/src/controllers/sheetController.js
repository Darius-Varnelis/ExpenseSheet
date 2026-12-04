import { prisma } from '../lib/prisma.js';
import { getAuthorizedSheet } from '../lib/tableAuth.js';
export async function getSheets(req, res, next) {
    try {
        const sheets = await prisma.sheet.findMany({
        include: {
         owner: { select: { id: true, name: true, email: true } },
         categories: true,
       },
       where: {
        ownerId: req.user.id,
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
        const sheet = await getAuthorizedSheet(id, req.user.id,{owner: { select: { id: true, name: true, email: true } },
                categories: true,
                guests: { include: { guest: { select: { id: true, name: true, email: true } } } },
      })
        res.json(sheet);
    } catch (error) {
        next(error);
    }
}

export async function createSheet(req, res, next) {
    try {
        const {name} = req.body;
        const ownerId = req.user.id;
       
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

        await getAuthorizedSheet(id,req.user.id);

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
        
        await getAuthorizedSheet(id,req.user.id);

        await prisma.sheet.delete({
            where: {id},
        });
        res.status(204).send();
    } catch (error) {
        next(error);
    }
}
