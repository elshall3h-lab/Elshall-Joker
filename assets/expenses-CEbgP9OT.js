import{In as e,It as t,Kt as n,Lt as r,Pn as i,Qt as a,Yt as o,zn as s}from"./index-BRTAC82h.js";function c(e,n=!1){return t(e,`SELECT c.id, c.name, c.account_id, c.is_salary, c.is_active, c.sort_order, a.name AS account_name, a.code AS account_code
       FROM expense_categories c
       LEFT JOIN accounts a ON a.id = c.account_id
      ${n?`WHERE c.is_active = 1`:``}
      ORDER BY c.sort_order, c.id`).map(e=>({...e,is_salary:Number(e.is_salary),is_active:Number(e.is_active),sort_order:Number(e.sort_order)}))}function l(e,t){let r=String(t||``).trim();if(!r)throw new i(`اكتب اسم النوع`);let a=n(e,`SELECT id FROM expense_categories WHERE name = ?`,[r]);if(a)return Number(a.id);let s=Number(o(e,`SELECT id FROM accounts WHERE code = '5107'`)||0);return Number(u(e,{name:r,accountId:s||null}))}function u(t,i){return a(t,()=>{let a=String(i.name||``).trim();e(a.length>1,`اكتب اسم نوع المصروف`);let s=n(t,`SELECT id FROM expense_categories WHERE name = ? AND id <> ?`,[a,i.id??0]);if(e(!s,`النوع موجود بالفعل`),i.id)return t.run(`UPDATE expense_categories SET name = ?, account_id = ?, is_salary = ?, is_active = ?, updated_at = datetime('now') WHERE id = ?`,[a,i.accountId??null,+!!i.isSalary,i.isActive===!1?0:1,i.id]),r(t,i.userId??null,`update`,`expense_category`,i.id,a),i.id;let c=Number(o(t,`SELECT COALESCE(MAX(sort_order),0) + 1 FROM expense_categories`)||1);t.run(`INSERT INTO expense_categories(name, account_id, is_salary, is_active, sort_order) VALUES (?,?,?,?,?)`,[a,i.accountId??null,+!!i.isSalary,i.isActive===!1?0:1,c]);let l=Number(o(t,`SELECT last_insert_rowid() AS id`));return r(t,i.userId??null,`create`,`expense_category`,l,a),l})}function d(e,n,r){a(e,()=>{let i=t(e,`SELECT id, sort_order FROM expense_categories ORDER BY sort_order, id`),a=i.findIndex(e=>Number(e.id)===n),o=a+r;if(a<0||o<0||o>=i.length)return;let s=Number(i[a].id),c=Number(i[o].id);e.run(`UPDATE expense_categories SET sort_order = ? WHERE id = ?`,[o+1,s]),e.run(`UPDATE expense_categories SET sort_order = ? WHERE id = ?`,[a+1,c])})}function f(e,n=!1){return t(e,`SELECT id, name, phone, is_active FROM employees ${n?`WHERE is_active = 1`:``} ORDER BY name`).map(e=>({...e,is_active:Number(e.is_active)}))}function p(t,i){return a(t,()=>{let a=String(i.name||``).trim();e(a.length>1,`اكتب اسم الموظف`);let s=n(t,`SELECT id FROM employees WHERE name = ? AND id <> ?`,[a,i.id??0]);if(e(!s,`الموظف موجود بالفعل`),i.id)return t.run(`UPDATE employees SET name = ?, phone = ?, is_active = ?, updated_at = datetime('now') WHERE id = ?`,[a,i.phone??null,i.isActive===!1?0:1,i.id]),r(t,i.userId??null,`update`,`employee`,i.id,a),i.id;t.run(`INSERT INTO employees(name, phone, is_active) VALUES (?,?,?)`,[a,i.phone??null,i.isActive===!1?0:1]);let c=Number(o(t,`SELECT last_insert_rowid() AS id`));return r(t,i.userId??null,`create`,`employee`,c,a),c})}function m(t,r){let i=String(r||``).trim();e(i.length>1,`اكتب اسم الموظف`);let a=n(t,`SELECT id FROM employees WHERE name = ?`,[i]);return a?Number(a.id):p(t,{name:i})}function h(e,n=``,r=200){let i=`%${String(n||``).trim()}%`;return t(e,`SELECT p.id, p.doc_no, p.doc_date, p.amount, p.status, p.notes, p.reference,
            c.name AS category_name, a.name AS account_name,
            (SELECT COALESCE(SUM(l.amount),0) FROM expense_salary_lines l WHERE l.payment_id = p.id) AS salary_total,
            (SELECT COUNT(*) FROM expense_salary_lines l WHERE l.payment_id = p.id) AS salary_count,
            (SELECT COUNT(*) FROM doc_photos ph WHERE ph.doc_type = 'expense' AND ph.doc_id = p.id) AS photo_count
       FROM payments p
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
       JOIN accounts a ON a.id = p.account_id
      WHERE p.supplier_id IS NULL AND p.invoice_id IS NULL
        AND (? = '%%' OR p.doc_no LIKE ? OR COALESCE(c.name,'') LIKE ? OR COALESCE(p.notes,'') LIKE ?)
      ORDER BY p.doc_date DESC, p.id DESC LIMIT ?`,[i,i,i,i,r]).map(e=>({...e,amount:s(Number(e.amount)),salary_total:s(Number(e.salary_total)),salary_count:Number(e.salary_count),photo_count:Number(e.photo_count)}))}function g(e,n){return t(e,`SELECT p.id, p.doc_no, p.doc_date, p.amount, p.status, p.notes,
            c.name AS category_name, a.name AS account_name
       FROM payments p
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
       JOIN accounts a ON a.id = p.account_id
      WHERE p.supplier_id IS NULL AND p.invoice_id IS NULL
        AND p.doc_date = ?
      ORDER BY p.id`,[String(n)]).map(e=>({...e,amount:s(Number(e.amount))}))}function _(e,n){return t(e,`SELECT l.id, l.employee_id, e.name AS employee_name, l.amount
       FROM expense_salary_lines l JOIN employees e ON e.id = l.employee_id
      WHERE l.payment_id = ? ORDER BY l.id`,[n]).map(e=>({...e,amount:s(Number(e.amount))}))}function v(e,n){let r=t(e,`SELECT COALESCE(c.name, 'بدون نوع') AS name, COUNT(*) AS count, COALESCE(SUM(p.amount),0) AS total
       FROM payments p
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
      WHERE p.status = 'posted' AND p.supplier_id IS NULL AND p.invoice_id IS NULL
        AND p.doc_date BETWEEN ? AND ?
      GROUP BY COALESCE(c.name, 'بدون نوع')
      ORDER BY total DESC`,[n.from,n.to]).map(e=>({name:String(e.name),count:Number(e.count),total:s(Number(e.total))}));return{rows:r,total:s(r.reduce((e,t)=>e+t.total,0))}}function y(e,n){let r=t(e,`SELECT e.id, e.name, COUNT(l.id) AS lines, COALESCE(SUM(l.amount),0) AS total
       FROM expense_salary_lines l
       JOIN payments p ON p.id = l.payment_id
       JOIN employees e ON e.id = l.employee_id
      WHERE p.status = 'posted' AND p.doc_date BETWEEN ? AND ?
      GROUP BY e.id, e.name
      ORDER BY total DESC, e.name`,[n.from,n.to]).map(e=>({id:Number(e.id),name:String(e.name),lines:Number(e.lines),total:s(Number(e.total))}));return{rows:r,total:s(r.reduce((e,t)=>e+t.total,0))}}function b(e,n){return t(e,`SELECT je.entry_date AS date, je.entry_no AS doc, COALESCE(NULLIF(jl.description,''), je.description) AS description,
            COALESCE(c.name, '') AS category_name, jl.debit AS debit, jl.credit AS credit
       FROM journal_lines jl
       JOIN journal_entries je ON je.id = jl.entry_id
       JOIN accounts a ON a.id = jl.account_id
       LEFT JOIN payments p ON je.source_type = 'payment' AND p.id = je.source_id
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
      WHERE je.status = 'posted' AND a.code IN ('1101','1102') AND je.entry_date BETWEEN ? AND ?
      ORDER BY je.entry_date, je.id, jl.line_no`,[n.from,n.to]).map(e=>({date:String(e.date),doc:String(e.doc),description:String(e.description||``),category:String(e.category_name||``),debit:s(Number(e.debit)),credit:s(Number(e.credit))}))}function x(e,t){let r=n(e,`SELECT p.*, c.name AS category_name, a.name AS account_name
       FROM payments p
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
       JOIN accounts a ON a.id = p.account_id
      WHERE p.id = ? AND p.supplier_id IS NULL AND p.invoice_id IS NULL`,[t]);if(!r)throw new i(`السند غير موجود`);return{...r,amount:s(Number(r.amount)),lines:_(e,t)}}export{x as a,f as c,d,p as f,y as i,c as l,b as n,v as o,u as p,m as r,g as s,l as t,h as u};