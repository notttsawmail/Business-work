import ExcelJS from 'exceljs';
import { ensureSchema, entriesForMonth, entriesForRange } from '@/lib/db';
import { error, userOr401, validDate, validMonth } from '@/lib/api';
import { addEntryToBalances } from '@/lib/balances';

export async function GET(request: Request) {
  if (!(await userOr401())) return error('Sign in required.', 401);
  const url = new URL(request.url); const month = url.searchParams.get('month'); const from = url.searchParams.get('from'); const to = url.searchParams.get('to');
  if ((!validMonth(month) && !(validDate(from) && validDate(to) && from <= to))) return error('Use a valid month or date range.');
  await ensureSchema(); const data = validDate(from) && validDate(to) ? await entriesForRange(from, to) : await entriesForMonth(month!);
  const book = new ExcelJS.Workbook(); const sheet = book.addWorksheet('महिना पाना');
  sheet.addRow([`महिना: ${from && to ? `${from} to ${to}` : month}`]);
  sheet.addRow(['मिति (Date)','विवरण (Description)','परिमाण (Quantity)','मूल्य (Amount)','नगद खर्च (Cash expense)','मोबाइल खर्च (Mobile expense)','बिक्री (Total sale)','नगद बिक्री (Cash received)','मोबाइल (Mobile received)','नगद बाँकी (Running cash balance)','मोबाइल खुद (Mobile net per entry)','कैफियत (Remarks)']);
  let balances = { cash: 0, mobile: 0 };
  const totals = { expense: 0, cashExpense: 0, mobileExpense: 0, sale: 0, mobile: 0 };
  data.forEach((r) => {
    balances = addEntryToBalances(balances, r);
    totals.expense += r.amountPaisa;
    totals.cashExpense += r.cashExpensePaisa;
    totals.mobileExpense += r.mobileExpensePaisa;
    totals.sale += r.salePaisa;
    totals.mobile += r.mobilePaisa;
    sheet.addRow([new Intl.DateTimeFormat('en', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${r.recordDate}T00:00:00Z`)),r.description,r.quantity,r.amountPaisa / 100,r.cashExpensePaisa / 100,r.mobileExpensePaisa / 100,r.salePaisa / 100,(r.salePaisa-r.mobilePaisa) / 100,r.mobilePaisa / 100,balances.cash / 100,(r.mobilePaisa-r.mobileExpensePaisa) / 100,r.remarks]);
  });
  const totalRow = sheet.addRow(['जम्मा (Total)', '', '', totals.expense / 100, totals.cashExpense / 100, totals.mobileExpense / 100, totals.sale / 100, (totals.sale - totals.mobile) / 100, totals.mobile / 100, balances.cash / 100, balances.mobile / 100, '']);
  totalRow.font = { bold: true };
  sheet.getRow(2).font = { bold: true }; sheet.columns = [{ width: 18 },{ width: 32 },{ width: 18 },...Array.from({length:8},()=>({width:24})),{ width: 28 }];
  const file = await book.xlsx.writeBuffer();
  return new Response(file, { headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': `attachment; filename="daily-register-${from || month}.xlsx"` } });
}
