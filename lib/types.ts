export type RegisterEntry = {
  id: string;
  recordDate: string;
  description: string;
  quantity: string;
  amountPaisa: number;
  salePaisa: number;
  mobilePaisa: number;
  cashExpensePaisa: number;
  mobileExpensePaisa: number;
  remarks: string;
  createdAt: string;
};

export type RegisterFile = {
  id: string;
  recordDate: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
};

export type Totals = { expenses: number; sales: number; mobile: number; mobileToDate: number };
