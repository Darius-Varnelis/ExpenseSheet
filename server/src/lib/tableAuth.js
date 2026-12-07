import { prisma } from "./prisma.js";
export async function getAuthorizedItem(table, id, userId) {
  const label = table.charAt(0).toUpperCase() + table.slice(1);
  if (Number.isNaN(id)) {
    throw httpError(400, `Invalid ${label} Id`);
  }
  const item = await prisma[table].findUnique({
    where: {
      id,
    },
    include: { sheet: true },
  });
  if (!item) {
    throw httpError(404, `${label} not found`);
  }
  if (item.sheet.ownerId !== userId) {
    throw httpError(403, "Forbidden");
  }
  return item;
}

export async function getAuthorizedSheet(id, userId, include) {
  if (Number.isNaN(id)) {
    throw httpError(400, `Invalid sheet ID`);
  }
  const result = await prisma["sheet"].findUnique({
    where: {
      id,
    },
    include,
  });
  if (!result) {
    throw httpError(404, `Sheet not found`);
  }
  if (result.ownerId !== userId) {
    throw httpError(403, "Forbidden");
  }
  return result;
}

export function touchSheet(sheetId) {
  return prisma.sheet.update({
    where: { id: sheetId },
    data: { updatedAt: new Date() },
  });
}

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}
