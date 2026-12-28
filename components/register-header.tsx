export function RegisterHeader({ monthSheet = false }: { monthSheet?: boolean }) {
  return <div className="register-head register-head-payments">
    <div className="head-cell expense-head">खर्च (Expenses)</div>
    <div className="head-cell">मिति<br/>(Date)</div>
    <div className="head-cell">विवरण<br/>(Description)</div>
    <div className="head-cell">परिमाण<br/>(Quantity)</div>
    <div className="head-cell">मूल्य<br/>(Amount)</div>
    <div className="head-cell">नगद खर्च<br/>(Cash expense)</div>
    <div className="head-cell">मोबाइल खर्च<br/>(Mobile expense)</div>
    <div className="head-cell two-high">बिक्री<br/>(Total sale)</div>
    <div className="head-cell two-high">नगद बिक्री<br/>(Cash received)</div>
    <div className="head-cell two-high">मोबाइल<br/>(Mobile received)</div>
    <div className="head-cell two-high">नगद बाँकी<br/>({monthSheet ? 'Running cash balance' : 'Cash balance'})</div>
    <div className="head-cell two-high">{monthSheet ? 'मोबाइल खुद' : 'मोबाइल बाँकी'}<br/>({monthSheet ? 'Mobile net per entry' : 'Mobile balance'})</div>
    <div className="head-cell two-high">कैफियत<br/>(Remarks)</div>
    <div className="head-cell two-high"/>
  </div>;
}
