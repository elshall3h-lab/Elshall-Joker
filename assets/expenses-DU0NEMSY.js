import{Gt as e,Kn as t,Un as n,Vn as r,Wt as i,en as a,on as o,rn as s}from"./index-Dmour-a3.js";function c(e,t=!1){return i(e,`SELECT c.id, c.name, c.account_id, c.is_salary, c.is_active, c.sort_order, a.name AS account_name, a.code AS account_code
       FROM expense_categories c
       LEFT JOIN accounts a ON a.id = c.account_id
      ${t?`WHERE c.is_active = 1`:``}
      ORDER BY c.sort_order, c.id`).map(e=>({...e,is_salary:Number(e.is_salary),is_active:Number(e.is_active),sort_order:Number(e.sort_order)}))}function l(e,t){let n=String(t||``).trim();if(!n)throw new r(`اكتب اسم النوع`);let i=a(e,`SELECT id FROM expense_categories WHERE name = ?`,[n]);if(i)return Number(i.id);let o=Number(s(e,`SELECT id FROM accounts WHERE code = '5107'`)||0);return Number(u(e,{name:n,accountId:o||null}))}function u(t,r){return o(t,()=>{let i=String(r.name||``).trim();n(i.length>1,`اكتب اسم نوع المصروف`);let o=a(t,`SELECT id FROM expense_categories WHERE name = ? AND id <> ?`,[i,r.id??0]);if(n(!o,`النوع موجود بالفعل`),r.id)return t.run(`UPDATE expense_categories SET name = ?, account_id = ?, is_salary = ?, is_active = ?, updated_at = datetime('now') WHERE id = ?`,[i,r.accountId??null,+!!r.isSalary,r.isActive===!1?0:1,r.id]),e(t,r.userId??null,`update`,`expense_category`,r.id,i),r.id;let c=Number(s(t,`SELECT COALESCE(MAX(sort_order),0) + 1 FROM expense_categories`)||1);t.run(`INSERT INTO expense_categories(name, account_id, is_salary, is_active, sort_order) VALUES (?,?,?,?,?)`,[i,r.accountId??null,+!!r.isSalary,r.isActive===!1?0:1,c]);let l=Number(s(t,`SELECT last_insert_rowid() AS id`));return e(t,r.userId??null,`create`,`expense_category`,l,i),l})}function d(e,t,n){o(e,()=>{let r=i(e,`SELECT id, sort_order FROM expense_categories ORDER BY sort_order, id`),a=r.findIndex(e=>Number(e.id)===t),o=a+n;if(a<0||o<0||o>=r.length)return;let s=Number(r[a].id),c=Number(r[o].id);e.run(`UPDATE expense_categories SET sort_order = ? WHERE id = ?`,[o+1,s]),e.run(`UPDATE expense_categories SET sort_order = ? WHERE id = ?`,[a+1,c])})}function f(e,t=!1){return i(e,`SELECT id, name, phone, is_active FROM employees ${t?`WHERE is_active = 1`:``} ORDER BY name`).map(e=>({...e,is_active:Number(e.is_active)}))}function p(t,r){return o(t,()=>{let i=String(r.name||``).trim();n(i.length>1,`اكتب اسم الموظف`);let o=a(t,`SELECT id FROM employees WHERE name = ? AND id <> ?`,[i,r.id??0]);if(n(!o,`الموظف موجود بالفعل`),r.id)return t.run(`UPDATE employees SET name = ?, phone = ?, is_active = ?, updated_at = datetime('now') WHERE id = ?`,[i,r.phone??null,r.isActive===!1?0:1,r.id]),e(t,r.userId??null,`update`,`employee`,r.id,i),r.id;t.run(`INSERT INTO employees(name, phone, is_active) VALUES (?,?,?)`,[i,r.phone??null,r.isActive===!1?0:1]);let c=Number(s(t,`SELECT last_insert_rowid() AS id`));return e(t,r.userId??null,`create`,`employee`,c,i),c})}function m(e,t){let r=String(t||``).trim();n(r.length>1,`اكتب اسم الموظف`);let i=a(e,`SELECT id FROM employees WHERE name = ?`,[r]);return i?Number(i.id):p(e,{name:r})}function h(e,n=``,r=200){let a=`%${String(n||``).trim()}%`;return i(e,`SELECT p.id, p.doc_no, p.doc_date, p.amount, p.status, p.notes, p.reference,
            c.name AS category_name, a.name AS account_name,
            (SELECT COALESCE(SUM(l.amount),0) FROM expense_salary_lines l WHERE l.payment_id = p.id) AS salary_total,
            (SELECT COUNT(*) FROM expense_salary_lines l WHERE l.payment_id = p.id) AS salary_count,
            (SELECT COUNT(*) FROM doc_photos ph WHERE ph.doc_type = 'expense' AND ph.doc_id = p.id) AS photo_count
       FROM payments p
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
       JOIN accounts a ON a.id = p.account_id
      WHERE p.supplier_id IS NULL AND p.customer_id IS NULL AND p.invoice_id IS NULL
        AND (? = '%%' OR p.doc_no LIKE ? OR COALESCE(c.name,'') LIKE ? OR COALESCE(p.notes,'') LIKE ?)
      ORDER BY p.doc_date DESC, p.id DESC LIMIT ?`,[a,a,a,a,r]).map(e=>({...e,amount:t(Number(e.amount)),salary_total:t(Number(e.salary_total)),salary_count:Number(e.salary_count),photo_count:Number(e.photo_count)}))}function g(e,n){return i(e,`SELECT p.id, p.doc_no, p.doc_date, p.amount, p.status, p.notes,
            c.name AS category_name, a.name AS account_name
       FROM payments p
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
       JOIN accounts a ON a.id = p.account_id
      WHERE p.supplier_id IS NULL AND p.customer_id IS NULL AND p.invoice_id IS NULL
        AND p.doc_date = ?
      ORDER BY p.id`,[String(n)]).map(e=>({...e,amount:t(Number(e.amount))}))}function _(e,n){return i(e,`SELECT l.id, l.employee_id, e.name AS employee_name, l.amount
       FROM expense_salary_lines l JOIN employees e ON e.id = l.employee_id
      WHERE l.payment_id = ? ORDER BY l.id`,[n]).map(e=>({...e,amount:t(Number(e.amount))}))}function v(e,n){let r=i(e,`SELECT COALESCE(c.name, 'بدون نوع') AS name, COUNT(*) AS count, COALESCE(SUM(p.amount),0) AS total
       FROM payments p
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
      WHERE p.status = 'posted' AND p.supplier_id IS NULL AND p.customer_id IS NULL AND p.invoice_id IS NULL
        AND p.doc_date BETWEEN ? AND ?
      GROUP BY COALESCE(c.name, 'بدون نوع')
      ORDER BY total DESC`,[n.from,n.to]).map(e=>({name:String(e.name),count:Number(e.count),total:t(Number(e.total))}));return{rows:r,total:t(r.reduce((e,t)=>e+t.total,0))}}function y(e,n){let r=i(e,`SELECT e.id, e.name, COUNT(l.id) AS lines, COALESCE(SUM(l.amount),0) AS total
       FROM expense_salary_lines l
       JOIN payments p ON p.id = l.payment_id
       JOIN employees e ON e.id = l.employee_id
      WHERE p.status = 'posted' AND p.doc_date BETWEEN ? AND ?
      GROUP BY e.id, e.name
      ORDER BY total DESC, e.name`,[n.from,n.to]).map(e=>({id:Number(e.id),name:String(e.name),lines:Number(e.lines),total:t(Number(e.total))}));return{rows:r,total:t(r.reduce((e,t)=>e+t.total,0))}}function b(e,n){return i(e,`SELECT je.entry_date AS date, je.entry_no AS doc, COALESCE(NULLIF(jl.description,''), je.description) AS description,
            COALESCE(c.name, '') AS category_name, jl.debit AS debit, jl.credit AS credit
       FROM journal_lines jl
       JOIN journal_entries je ON je.id = jl.entry_id
       JOIN accounts a ON a.id = jl.account_id
       LEFT JOIN payments p ON je.source_type = 'payment' AND p.id = je.source_id
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
      WHERE je.status = 'posted' AND a.code IN ('1101','1102') AND je.entry_date BETWEEN ? AND ?
      ORDER BY je.entry_date, je.id, jl.line_no`,[n.from,n.to]).map(e=>({date:String(e.date),doc:String(e.doc),description:String(e.description||``),category:String(e.category_name||``),debit:t(Number(e.debit)),credit:t(Number(e.credit))}))}function x(e,n){let i=a(e,`SELECT p.*, c.name AS category_name, a.name AS account_name
       FROM payments p
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
       JOIN accounts a ON a.id = p.account_id
      WHERE p.id = ? AND p.supplier_id IS NULL AND p.customer_id IS NULL AND p.invoice_id IS NULL`,[n]);if(!i)throw new r(`السند غير موجود`);return{...i,amount:t(Number(i.amount)),lines:_(e,n)}}export{x as a,f as c,d,p as f,y as i,c as l,b as n,v as o,u as p,m as r,g as s,l as t,h as u};