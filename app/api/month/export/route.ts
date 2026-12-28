import ExcelJS from 'exceljs';
import { ensureSchema, entriesForMonth, entriesForRange } from '@/lib/db';
import { error, userOr401, validDate, validMonth } from '@/lib/api';

export async function GET(request: Request) {
  if (!(await userOr401())) return error('Sign in required.', 401);
  const url = new URL(request.url); const month = url.searchParams.get('month'); const from = url.searchParams.get('from'); const to = url.searchParams.get('to');
  if ((!validMonth(month) && !(validDate(from) && validDate(to) && from <= to))) return error('Use a valid month or date range.');
  await ensureSchema(); const data = validDate(from) && validDate(to) ? await entriesForRange(from, to) : await entriesForMonth(month!);
  const book = new ExcelJS.Workbook(); const sheet = book.addWorksheet('महिना पाना');
  sheet.addRow([`महिना: ${month}`]); sheet.addRow(['मिति (Date)','विवरण (Description)','परिमाण (Quantity)','मूल्य (Amount)','बिक्री (Sale)','मोबाइल (Mobile Banking)','कैफियत (Remarks)']);
  data.forEach((r) => sheet.addRow([new Intl.DateTimeFormat('en', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${r.recordDate}T00:00:00Z`)),r.description,r.quantity,r.amountPaisa / 100,r.salePaisa / 100,r.mobilePaisa / 100,r.remarks]));
  sheet.getRow(2).font = { bold: true }; sheet.columns = [{ width: 18 },{ width: 32 },{ width: 18 },{ width: 16 },{ width: 16 },{ width: 24 },{ width: 28 }];
  const file = await book.xlsx.writeBuffer();
  return new Response(file, { headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': `attachment; filename="daily-register-${from || month}.xlsx"` } });
}
