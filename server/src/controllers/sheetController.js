import { prisma } from '../lib/prisma.js';
export async function getSheets(req, res) {
    try {
        const sheets = await prisma.sheet.findMany({
        include: {
         owner: { select: { id: true, name: true, email: true } },
         categories: true,
       },
    });
        res.json(sheets);
    } catch (error) {
        res.status(500).json({error: error.message});
    }
}
export async function getSheetById(req, res) {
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
        res.status(500).json({error: error.message});
    }
}

export async function createSheet(req, res) {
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
        res.status(500).json({error: error.message});
    }
}

export async function updateSheet(req, res) {
    try {
        const id = parseInt(req.params.id, 10);
        const {name} = req.body;

        const updatedSheet = await prisma.sheet.update({
            where: {id},
            data: {name},
        });
        res.json(updatedSheet);
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'Sheet not found' });
        }
        res.status(500).json({ error: error.message });
    }
}

export async function deleteSheet(req, res) {
    try {
        const id = parseInt(req.params.id, 10);
        await prisma.sheet.delete({
            where: {id},
        });
        res.status(204).send();
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'Sheet not found' });
        }
        res.status(500).json({ error: error.message });
    }
}