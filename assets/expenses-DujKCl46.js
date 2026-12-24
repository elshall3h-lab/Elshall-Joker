import{$t as e,In as t,Lt as n,Pn as r,Rt as i,Xt as a,qt as o,zn as s}from"./index-DRjnUE4v.js";function c(e,t=!1){return n(e,`SELECT c.id, c.name, c.account_id, c.is_salary, c.is_active, c.sort_order, a.name AS account_name, a.code AS account_code
       FROM expense_categories c
       LEFT JOIN accounts a ON a.id = c.account_id
      ${t?`WHERE c.is_active = 1`:``}
      ORDER BY c.sort_order, c.id`).map(e=>({...e,is_salary:Number(e.is_salary),is_active:Number(e.is_active),sort_order:Number(e.sort_order)}))}function l(e,t){let n=String(t||``).trim();if(!n)throw new r(`اكتب اسم النوع`);let i=o(e,`SELECT id FROM expense_categories WHERE name = ?`,[n]);if(i)return Number(i.id);let s=Number(a(e,`SELECT id FROM accounts WHERE code = '5107'`)||0);return Number(u(e,{name:n,accountId:s||null}))}function u(n,r){return e(n,()=>{let e=String(r.name||``).trim();t(e.length>1,`اكتب اسم نوع المصروف`);let s=o(n,`SELECT id FROM expense_categories WHERE name = ? AND id <> ?`,[e,r.id??0]);if(t(!s,`النوع موجود بالفعل`),r.id)return n.run(`UPDATE expense_categories SET name = ?, account_id = ?, is_salary = ?, is_active = ?, updated_at = datetime('now') WHERE id = ?`,[e,r.accountId??null,+!!r.isSalary,r.isActive===!1?0:1,r.id]),i(n,r.userId??null,`update`,`expense_category`,r.id,e),r.id;let c=Number(a(n,`SELECT COALESCE(MAX(sort_order),0) + 1 FROM expense_categories`)||1);n.run(`INSERT INTO expense_categories(name, account_id, is_salary, is_active, sort_order) VALUES (?,?,?,?,?)`,[e,r.accountId??null,+!!r.isSalary,r.isActive===!1?0:1,c]);let l=Number(a(n,`SELECT last_insert_rowid() AS id`));return i(n,r.userId??null,`create`,`expense_category`,l,e),l})}function d(t,r,i){e(t,()=>{let e=n(t,`SELECT id, sort_order FROM expense_categories ORDER BY sort_order, id`),a=e.findIndex(e=>Number(e.id)===r),o=a+i;if(a<0||o<0||o>=e.length)return;let s=Number(e[a].id),c=Number(e[o].id);t.run(`UPDATE expense_categories SET sort_order = ? WHERE id = ?`,[o+1,s]),t.run(`UPDATE expense_categories SET sort_order = ? WHERE id = ?`,[a+1,c])})}function f(e,t=!1){return n(e,`SELECT id, name, phone, is_active FROM employees ${t?`WHERE is_active = 1`:``} ORDER BY name`).map(e=>({...e,is_active:Number(e.is_active)}))}function p(n,r){return e(n,()=>{let e=String(r.name||``).trim();t(e.length>1,`اكتب اسم الموظف`);let s=o(n,`SELECT id FROM employees WHERE name = ? AND id <> ?`,[e,r.id??0]);if(t(!s,`الموظف موجود بالفعل`),r.id)return n.run(`UPDATE employees SET name = ?, phone = ?, is_active = ?, updated_at = datetime('now') WHERE id = ?`,[e,r.phone??null,r.isActive===!1?0:1,r.id]),i(n,r.userId??null,`update`,`employee`,r.id,e),r.id;n.run(`INSERT INTO employees(name, phone, is_active) VALUES (?,?,?)`,[e,r.phone??null,r.isActive===!1?0:1]);let c=Number(a(n,`SELECT last_insert_rowid() AS id`));return i(n,r.userId??null,`create`,`employee`,c,e),c})}function m(e,n){let r=String(n||``).trim();t(r.length>1,`اكتب اسم الموظف`);let i=o(e,`SELECT id FROM employees WHERE name = ?`,[r]);return i?Number(i.id):p(e,{name:r})}function h(e,t=``,r=200){let i=`%${String(t||``).trim()}%`;return n(e,`SELECT p.id, p.doc_no, p.doc_date, p.amount, p.status, p.notes, p.reference,
            c.name AS category_name, a.name AS account_name,
            (SELECT COALESCE(SUM(l.amount),0) FROM expense_salary_lines l WHERE l.payment_id = p.id) AS salary_total,
            (SELECT COUNT(*) FROM expense_salary_lines l WHERE l.payment_id = p.id) AS salary_count,
            (SELECT COUNT(*) FROM doc_photos ph WHERE ph.doc_type = 'expense' AND ph.doc_id = p.id) AS photo_count
       FROM payments p
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
       JOIN accounts a ON a.id = p.account_id
      WHERE p.supplier_id IS NULL AND p.invoice_id IS NULL
        AND (? = '%%' OR p.doc_no LIKE ? OR COALESCE(c.name,'') LIKE ? OR COALESCE(p.notes,'') LIKE ?)
      ORDER BY p.doc_date DESC, p.id DESC LIMIT ?`,[i,i,i,i,r]).map(e=>({...e,amount:s(Number(e.amount)),salary_total:s(Number(e.salary_total)),salary_count:Number(e.salary_count),photo_count:Number(e.photo_count)}))}function g(e,t){return n(e,`SELECT p.id, p.doc_no, p.doc_date, p.amount, p.status, p.notes,
            c.name AS category_name, a.name AS account_name
       FROM payments p
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
       JOIN accounts a ON a.id = p.account_id
      WHERE p.supplier_id IS NULL AND p.invoice_id IS NULL
        AND p.doc_date = ?
      ORDER BY p.id`,[String(t)]).map(e=>({...e,amount:s(Number(e.amount))}))}function _(e,t){return n(e,`SELECT l.id, l.employee_id, e.name AS employee_name, l.amount
       FROM expense_salary_lines l JOIN employees e ON e.id = l.employee_id
      WHERE l.payment_id = ? ORDER BY l.id`,[t]).map(e=>({...e,amount:s(Number(e.amount))}))}function v(e,t){let r=n(e,`SELECT COALESCE(c.name, 'بدون نوع') AS name, COUNT(*) AS count, COALESCE(SUM(p.amount),0) AS total
       FROM payments p
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
      WHERE p.status = 'posted' AND p.supplier_id IS NULL AND p.invoice_id IS NULL
        AND p.doc_date BETWEEN ? AND ?
      GROUP BY COALESCE(c.name, 'بدون نوع')
      ORDER BY total DESC`,[t.from,t.to]).map(e=>({name:String(e.name),count:Number(e.count),total:s(Number(e.total))}));return{rows:r,total:s(r.reduce((e,t)=>e+t.total,0))}}function y(e,t){let r=n(e,`SELECT e.id, e.name, COUNT(l.id) AS lines, COALESCE(SUM(l.amount),0) AS total
       FROM expense_salary_lines l
       JOIN payments p ON p.id = l.payment_id
       JOIN employees e ON e.id = l.employee_id
      WHERE p.status = 'posted' AND p.doc_date BETWEEN ? AND ?
      GROUP BY e.id, e.name
      ORDER BY total DESC, e.name`,[t.from,t.to]).map(e=>({id:Number(e.id),name:String(e.name),lines:Number(e.lines),total:s(Number(e.total))}));return{rows:r,total:s(r.reduce((e,t)=>e+t.total,0))}}function b(e,t){return n(e,`SELECT je.entry_date AS date, je.entry_no AS doc, COALESCE(NULLIF(jl.description,''), je.description) AS description,
            COALESCE(c.name, '') AS category_name, jl.debit AS debit, jl.credit AS credit
       FROM journal_lines jl
       JOIN journal_entries je ON je.id = jl.entry_id
       JOIN accounts a ON a.id = jl.account_id
       LEFT JOIN payments p ON je.source_type = 'payment' AND p.id = je.source_id
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
      WHERE je.status = 'posted' AND a.code IN ('1101','1102') AND je.entry_date BETWEEN ? AND ?
      ORDER BY je.entry_date, je.id, jl.line_no`,[t.from,t.to]).map(e=>({date:String(e.date),doc:String(e.doc),description:String(e.description||``),category:String(e.category_name||``),debit:s(Number(e.debit)),credit:s(Number(e.credit))}))}function x(e,t){let n=o(e,`SELECT p.*, c.name AS category_name, a.name AS account_name
       FROM payments p
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
       JOIN accounts a ON a.id = p.account_id
      WHERE p.id = ? AND p.supplier_id IS NULL AND p.invoice_id IS NULL`,[t]);if(!n)throw new r(`السند غير موجود`);return{...n,amount:s(Number(n.amount)),lines:_(e,t)}}export{x as a,f as c,d,p as f,y as i,c as l,b as n,v as o,u as p,m as r,g as s,l as t,h as u};