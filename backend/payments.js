import { fail } from './auth.js';
// Isolated, transactional sandbox. Each refund references an existing captured payment.
export function sandboxRefund(db, orderId, amount) {
  const capture = db.payments.find((p) => p.order === orderId && p.status === 'Captured');
  if (!capture || capture.amount !== amount) fail('The refundable balance has changed.', 409);
  db.gateway ??= [];
  const key = 'sandbox:' + orderId,
    existing = db.gateway.find((r) => r.id === key);
  if (existing) {
    if (existing.amount !== amount || existing.capture !== capture.id)
      fail('Sandbox refund parameters changed.', 409);
    return existing;
  }
  const receipt = {
    id: key,
    capture: capture.id,
    order: orderId,
    amount,
    status: 'Settled',
    date: new Date().toISOString(),
  };
  db.gateway.push(receipt);
  return receipt;
}
export function verifySandboxRefund(db, refund) {
  const receipt = db.gateway?.find((r) => r.id === refund.key);
  return (
    receipt?.status === 'Settled' &&
    receipt.amount === refund.amount &&
    receipt.order === refund.order
  );
}
