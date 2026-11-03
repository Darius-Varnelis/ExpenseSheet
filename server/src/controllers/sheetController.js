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
        const id = parseInt(req.params.id, 10)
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