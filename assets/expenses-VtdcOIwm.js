import{Bn as e,Fn as t,Jt as n,Ln as r,Rt as i,Zt as a,en as o,zt as s}from"./index-BsNATJsZ.js";function c(e,t=!1){return i(e,`SELECT c.id, c.name, c.account_id, c.is_salary, c.is_active, c.sort_order, a.name AS account_name, a.code AS account_code
       FROM expense_categories c
       LEFT JOIN accounts a ON a.id = c.account_id
      ${t?`WHERE c.is_active = 1`:``}
      ORDER BY c.sort_order, c.id`).map(e=>({...e,is_salary:Number(e.is_salary),is_active:Number(e.is_active),sort_order:Number(e.sort_order)}))}function l(e,r){let i=String(r||``).trim();if(!i)throw new t(`اكتب اسم النوع`);let o=n(e,`SELECT id FROM expense_categories WHERE name = ?`,[i]);if(o)return Number(o.id);let s=Number(a(e,`SELECT id FROM accounts WHERE code = '5107'`)||0);return Number(u(e,{name:i,accountId:s||null}))}function u(e,t){return o(e,()=>{let i=String(t.name||``).trim();r(i.length>1,`اكتب اسم نوع المصروف`);let o=n(e,`SELECT id FROM expense_categories WHERE name = ? AND id <> ?`,[i,t.id??0]);if(r(!o,`النوع موجود بالفعل`),t.id)return e.run(`UPDATE expense_categories SET name = ?, account_id = ?, is_salary = ?, is_active = ?, updated_at = datetime('now') WHERE id = ?`,[i,t.accountId??null,+!!t.isSalary,t.isActive===!1?0:1,t.id]),s(e,t.userId??null,`update`,`expense_category`,t.id,i),t.id;let c=Number(a(e,`SELECT COALESCE(MAX(sort_order),0) + 1 FROM expense_categories`)||1);e.run(`INSERT INTO expense_categories(name, account_id, is_salary, is_active, sort_order) VALUES (?,?,?,?,?)`,[i,t.accountId??null,+!!t.isSalary,t.isActive===!1?0:1,c]);let l=Number(a(e,`SELECT last_insert_rowid() AS id`));return s(e,t.userId??null,`create`,`expense_category`,l,i),l})}function d(e,t,n){o(e,()=>{let r=i(e,`SELECT id, sort_order FROM expense_categories ORDER BY sort_order, id`),a=r.findIndex(e=>Number(e.id)===t),o=a+n;if(a<0||o<0||o>=r.length)return;let s=Number(r[a].id),c=Number(r[o].id);e.run(`UPDATE expense_categories SET sort_order = ? WHERE id = ?`,[o+1,s]),e.run(`UPDATE expense_categories SET sort_order = ? WHERE id = ?`,[a+1,c])})}function f(e,t=!1){return i(e,`SELECT id, name, phone, is_active FROM employees ${t?`WHERE is_active = 1`:``} ORDER BY name`).map(e=>({...e,is_active:Number(e.is_active)}))}function p(e,t){return o(e,()=>{let i=String(t.name||``).trim();r(i.length>1,`اكتب اسم الموظف`);let o=n(e,`SELECT id FROM employees WHERE name = ? AND id <> ?`,[i,t.id??0]);if(r(!o,`الموظف موجود بالفعل`),t.id)return e.run(`UPDATE employees SET name = ?, phone = ?, is_active = ?, updated_at = datetime('now') WHERE id = ?`,[i,t.phone??null,t.isActive===!1?0:1,t.id]),s(e,t.userId??null,`update`,`employee`,t.id,i),t.id;e.run(`INSERT INTO employees(name, phone, is_active) VALUES (?,?,?)`,[i,t.phone??null,t.isActive===!1?0:1]);let c=Number(a(e,`SELECT last_insert_rowid() AS id`));return s(e,t.userId??null,`create`,`employee`,c,i),c})}function m(e,t){let i=String(t||``).trim();r(i.length>1,`اكتب اسم الموظف`);let a=n(e,`SELECT id FROM employees WHERE name = ?`,[i]);return a?Number(a.id):p(e,{name:i})}function h(t,n=``,r=200){let a=`%${String(n||``).trim()}%`;return i(t,`SELECT p.id, p.doc_no, p.doc_date, p.amount, p.status, p.notes, p.reference,
            c.name AS category_name, a.name AS account_name,
            (SELECT COALESCE(SUM(l.amount),0) FROM expense_salary_lines l WHERE l.payment_id = p.id) AS salary_total,
            (SELECT COUNT(*) FROM expense_salary_lines l WHERE l.payment_id = p.id) AS salary_count,
            (SELECT COUNT(*) FROM doc_photos ph WHERE ph.doc_type = 'expense' AND ph.doc_id = p.id) AS photo_count
       FROM payments p
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
       JOIN accounts a ON a.id = p.account_id
      WHERE p.supplier_id IS NULL AND p.invoice_id IS NULL
        AND (? = '%%' OR p.doc_no LIKE ? OR COALESCE(c.name,'') LIKE ? OR COALESCE(p.notes,'') LIKE ?)
      ORDER BY p.doc_date DESC, p.id DESC LIMIT ?`,[a,a,a,a,r]).map(t=>({...t,amount:e(Number(t.amount)),salary_total:e(Number(t.salary_total)),salary_count:Number(t.salary_count),photo_count:Number(t.photo_count)}))}function g(t,n){return i(t,`SELECT p.id, p.doc_no, p.doc_date, p.amount, p.status, p.notes,
            c.name AS category_name, a.name AS account_name
       FROM payments p
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
       JOIN accounts a ON a.id = p.account_id
      WHERE p.supplier_id IS NULL AND p.invoice_id IS NULL
        AND p.doc_date = ?
      ORDER BY p.id`,[String(n)]).map(t=>({...t,amount:e(Number(t.amount))}))}function _(t,n){return i(t,`SELECT l.id, l.employee_id, e.name AS employee_name, l.amount
       FROM expense_salary_lines l JOIN employees e ON e.id = l.employee_id
      WHERE l.payment_id = ? ORDER BY l.id`,[n]).map(t=>({...t,amount:e(Number(t.amount))}))}function v(t,n){let r=i(t,`SELECT COALESCE(c.name, 'بدون نوع') AS name, COUNT(*) AS count, COALESCE(SUM(p.amount),0) AS total
       FROM payments p
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
      WHERE p.status = 'posted' AND p.supplier_id IS NULL AND p.invoice_id IS NULL
        AND p.doc_date BETWEEN ? AND ?
      GROUP BY COALESCE(c.name, 'بدون نوع')
      ORDER BY total DESC`,[n.from,n.to]).map(t=>({name:String(t.name),count:Number(t.count),total:e(Number(t.total))}));return{rows:r,total:e(r.reduce((e,t)=>e+t.total,0))}}function y(t,n){let r=i(t,`SELECT e.id, e.name, COUNT(l.id) AS lines, COALESCE(SUM(l.amount),0) AS total
       FROM expense_salary_lines l
       JOIN payments p ON p.id = l.payment_id
       JOIN employees e ON e.id = l.employee_id
      WHERE p.status = 'posted' AND p.doc_date BETWEEN ? AND ?
      GROUP BY e.id, e.name
      ORDER BY total DESC, e.name`,[n.from,n.to]).map(t=>({id:Number(t.id),name:String(t.name),lines:Number(t.lines),total:e(Number(t.total))}));return{rows:r,total:e(r.reduce((e,t)=>e+t.total,0))}}function b(t,n){return i(t,`SELECT je.entry_date AS date, je.entry_no AS doc, COALESCE(NULLIF(jl.description,''), je.description) AS description,
            COALESCE(c.name, '') AS category_name, jl.debit AS debit, jl.credit AS credit
       FROM journal_lines jl
       JOIN journal_entries je ON je.id = jl.entry_id
       JOIN accounts a ON a.id = jl.account_id
       LEFT JOIN payments p ON je.source_type = 'payment' AND p.id = je.source_id
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
      WHERE je.status = 'posted' AND a.code IN ('1101','1102') AND je.entry_date BETWEEN ? AND ?
      ORDER BY je.entry_date, je.id, jl.line_no`,[n.from,n.to]).map(t=>({date:String(t.date),doc:String(t.doc),description:String(t.description||``),category:String(t.category_name||``),debit:e(Number(t.debit)),credit:e(Number(t.credit))}))}function x(r,i){let a=n(r,`SELECT p.*, c.name AS category_name, a.name AS account_name
       FROM payments p
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
       JOIN accounts a ON a.id = p.account_id
      WHERE p.id = ? AND p.supplier_id IS NULL AND p.invoice_id IS NULL`,[i]);if(!a)throw new t(`السند غير موجود`);return{...a,amount:e(Number(a.amount)),lines:_(r,i)}}export{x as a,f as c,d,p as f,y as i,c as l,b as n,v as o,u as p,m as r,g as s,l as t,h as u};