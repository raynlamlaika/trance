export function circleRow(tx, circleId) {
  return {
    async forUpdate() {
      const [row] = await tx.$queryRaw`SELECT id FROM "TrustCircle" WHERE id = ${Number(circleId)} FOR UPDATE`;
      return row ?? null;
    },
  };
}

export async function lockCircle(tx, circleId) {
  await circleRow(tx, circleId).forUpdate();
}
