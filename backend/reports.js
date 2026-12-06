import PDFDocument from 'pdfkit';
import { createHash } from 'node:crypto';
export const digest = (x) =>
  createHash('sha256')
    .update(typeof x === 'string' ? x : JSON.stringify(x))
    .digest('hex');
const cash = (n) => 'INR ' + (n / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 });
export function reportRows(f) {
  const rows = [];
  if (f.paymentDiagnosis) {
    const p = f.paymentDiagnosis;
    rows.push(
      ['Transaction', p.id],
      ['Order', p.order],
      ['Status', p.status],
      ['Amount', cash(p.amount)],
      ['Recorded reason', p.reason || 'None recorded'],
    );
  }
  if (f.failures) {
    rows.push(
      ['Payment failures', f.failures.count],
      ['Affected value', cash(f.failures.amount)],
      ...f.failures.groups.map((g) => [
        g.method + ' / ' + g.reason,
        g.count + ' attempts, ' + cash(g.amount),
      ]),
    );
  }
  if (f.sales) {
    rows.push(
      ['Revenue', cash(f.sales.revenue)],
      ['Orders', f.sales.orders],
      ['Average order', cash(f.sales.average)],
      ['Customers', f.sales.customers],
    );
    if (f.sales.previous)
      rows.push(
        ['Previous month', cash(f.sales.previous.revenue)],
        ['Revenue growth', f.sales.growth == null ? 'No prior revenue' : f.sales.growth + '%'],
      );
  }
  if (f.sales || f.top)
    rows.push(...(f.top || f.sales.top).map((p) => [p.name, p.units + ' units sold']));
  if (f.low) rows.push(...f.low.map((p) => [p.name, p.stock + ' remaining']));
  if (f.restocked) rows.push(...f.restocked.map((p) => [p.id, p.quantity + ' units requested']));
  return rows;
}
export async function buildReport(title, rows, format, chart = []) {
  if (format === 'CSV') {
    const cell = (v) =>
      '"' +
      String(v)
        .replace(/^[=+@-]/, "'$&")
        .replaceAll('"', '""') +
      '"';
    return Buffer.from(
      [['Metric', 'Value'], ...rows].map((row) => row.map(cell).join(',')).join('\r\n'),
    );
  }
  const doc = new PDFDocument({ margin: 48, size: 'A4' }),
    chunks = [];
  const end = new Promise((resolve, reject) => {
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('error', reject);
    doc.on('end', () => resolve(Buffer.concat(chunks)));
  });
  doc.fontSize(12).fillColor('#bc4f26').text('INTENTFLOW   /   OPERATIONS');
  doc.moveDown().fontSize(24).fillColor('#202624').text(title);
  doc
    .moveDown()
    .fontSize(10)
    .text('Generated ' + new Date().toISOString());
  doc.moveDown();
  if (chart.length) {
    const values = chart.slice(0, 8),
      max = Math.max(1, ...values.map((v) => v.value));
    for (const { label, value } of values) {
      doc
        .fontSize(9)
        .fillColor('#333b34')
        .text(label + '   ' + value);
      const y = doc.y + 3;
      doc.rect(48, y, Math.max(1, (250 * value) / max), 5).fill('#d97343');
      doc.y = y + 13;
    }
    doc.moveDown();
  }
  for (const [k, v] of rows) {
    doc
      .font('Helvetica-Bold')
      .fontSize(10)
      .fillColor('#242c25')
      .text(String(k), { continued: true })
      .font('Helvetica')
      .text('     ' + v);
    doc.moveDown(0.4);
  }
  doc.end();
  return await end;
}
