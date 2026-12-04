export async function lockCircle(tx, circleId) {
  await tx.$queryRaw`SELECT id FROM "TrustCircle" WHERE id = ${Number(circleId)} FOR UPDATE`;
}
