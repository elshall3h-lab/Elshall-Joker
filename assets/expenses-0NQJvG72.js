import{Gt as e,Hn as t,Kt as n,Wn as r,in as i,qn as a,sn as o,tn as s}from"./index-8JixUbuc.js";function c(t,n=!1){return e(t,`SELECT c.id, c.name, c.account_id, c.is_salary, c.is_active, c.sort_order, a.name AS account_name, a.code AS account_code
       FROM expense_categories c
       LEFT JOIN accounts a ON a.id = c.account_id
      ${n?`WHERE c.is_active = 1`:``}
      ORDER BY c.sort_order, c.id`).map(e=>({...e,is_salary:Number(e.is_salary),is_active:Number(e.is_active),sort_order:Number(e.sort_order)}))}function l(e,n){let r=String(n||``).trim();if(!r)throw new t(`اكتب اسم النوع`);let a=s(e,`SELECT id FROM expense_categories WHERE name = ?`,[r]);if(a)return Number(a.id);let o=Number(i(e,`SELECT id FROM accounts WHERE code = '5107'`)||0);return Number(u(e,{name:r,accountId:o||null}))}function u(e,t){return o(e,()=>{let a=String(t.name||``).trim();r(a.length>1,`اكتب اسم نوع المصروف`);let o=s(e,`SELECT id FROM expense_categories WHERE name = ? AND id <> ?`,[a,t.id??0]);if(r(!o,`النوع موجود بالفعل`),t.id)return e.run(`UPDATE expense_categories SET name = ?, account_id = ?, is_salary = ?, is_active = ?, updated_at = datetime('now') WHERE id = ?`,[a,t.accountId??null,+!!t.isSalary,t.isActive===!1?0:1,t.id]),n(e,t.userId??null,`update`,`expense_category`,t.id,a),t.id;let c=Number(i(e,`SELECT COALESCE(MAX(sort_order),0) + 1 FROM expense_categories`)||1);e.run(`INSERT INTO expense_categories(name, account_id, is_salary, is_active, sort_order) VALUES (?,?,?,?,?)`,[a,t.accountId??null,+!!t.isSalary,t.isActive===!1?0:1,c]);let l=Number(i(e,`SELECT last_insert_rowid() AS id`));return n(e,t.userId??null,`create`,`expense_category`,l,a),l})}function d(t,n,r){o(t,()=>{let i=e(t,`SELECT id, sort_order FROM expense_categories ORDER BY sort_order, id`),a=i.findIndex(e=>Number(e.id)===n),o=a+r;if(a<0||o<0||o>=i.length)return;let s=Number(i[a].id),c=Number(i[o].id);t.run(`UPDATE expense_categories SET sort_order = ? WHERE id = ?`,[o+1,s]),t.run(`UPDATE expense_categories SET sort_order = ? WHERE id = ?`,[a+1,c])})}function f(t,n=!1){return e(t,`SELECT id, name, phone, is_active FROM employees ${n?`WHERE is_active = 1`:``} ORDER BY name`).map(e=>({...e,is_active:Number(e.is_active)}))}function p(e,t){return o(e,()=>{let a=String(t.name||``).trim();r(a.length>1,`اكتب اسم الموظف`);let o=s(e,`SELECT id FROM employees WHERE name = ? AND id <> ?`,[a,t.id??0]);if(r(!o,`الموظف موجود بالفعل`),t.id)return e.run(`UPDATE employees SET name = ?, phone = ?, is_active = ?, updated_at = datetime('now') WHERE id = ?`,[a,t.phone??null,t.isActive===!1?0:1,t.id]),n(e,t.userId??null,`update`,`employee`,t.id,a),t.id;e.run(`INSERT INTO employees(name, phone, is_active) VALUES (?,?,?)`,[a,t.phone??null,t.isActive===!1?0:1]);let c=Number(i(e,`SELECT last_insert_rowid() AS id`));return n(e,t.userId??null,`create`,`employee`,c,a),c})}function m(e,t){let n=String(t||``).trim();r(n.length>1,`اكتب اسم الموظف`);let i=s(e,`SELECT id FROM employees WHERE name = ?`,[n]);return i?Number(i.id):p(e,{name:n})}function h(t,n=``,r=200){let i=`%${String(n||``).trim()}%`;return e(t,`SELECT p.id, p.doc_no, p.doc_date, p.amount, p.status, p.notes, p.reference,
            c.name AS category_name, a.name AS account_name,
            (SELECT COALESCE(SUM(l.amount),0) FROM expense_salary_lines l WHERE l.payment_id = p.id) AS salary_total,
            (SELECT COUNT(*) FROM expense_salary_lines l WHERE l.payment_id = p.id) AS salary_count,
            (SELECT COUNT(*) FROM doc_photos ph WHERE ph.doc_type = 'expense' AND ph.doc_id = p.id) AS photo_count
       FROM payments p
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
       JOIN accounts a ON a.id = p.account_id
      WHERE p.supplier_id IS NULL AND p.customer_id IS NULL AND p.invoice_id IS NULL
        AND (? = '%%' OR p.doc_no LIKE ? OR COALESCE(c.name,'') LIKE ? OR COALESCE(p.notes,'') LIKE ?)
      ORDER BY p.doc_date DESC, p.id DESC LIMIT ?`,[i,i,i,i,r]).map(e=>({...e,amount:a(Number(e.amount)),salary_total:a(Number(e.salary_total)),salary_count:Number(e.salary_count),photo_count:Number(e.photo_count)}))}function g(t,n){return e(t,`SELECT p.id, p.doc_no, p.doc_date, p.amount, p.status, p.notes,
            c.name AS category_name, a.name AS account_name
       FROM payments p
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
       JOIN accounts a ON a.id = p.account_id
      WHERE p.supplier_id IS NULL AND p.customer_id IS NULL AND p.invoice_id IS NULL
        AND p.doc_date = ?
      ORDER BY p.id`,[String(n)]).map(e=>({...e,amount:a(Number(e.amount))}))}function _(t,n){return e(t,`SELECT l.id, l.employee_id, e.name AS employee_name, l.amount
       FROM expense_salary_lines l JOIN employees e ON e.id = l.employee_id
      WHERE l.payment_id = ? ORDER BY l.id`,[n]).map(e=>({...e,amount:a(Number(e.amount))}))}function v(t,n){let r=e(t,`SELECT COALESCE(c.name, 'بدون نوع') AS name, COUNT(*) AS count, COALESCE(SUM(p.amount),0) AS total
       FROM payments p
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
      WHERE p.status = 'posted' AND p.supplier_id IS NULL AND p.customer_id IS NULL AND p.invoice_id IS NULL
        AND p.doc_date BETWEEN ? AND ?
      GROUP BY COALESCE(c.name, 'بدون نوع')
      ORDER BY total DESC`,[n.from,n.to]).map(e=>({name:String(e.name),count:Number(e.count),total:a(Number(e.total))}));return{rows:r,total:a(r.reduce((e,t)=>e+t.total,0))}}function y(t,n){let r=e(t,`SELECT e.id, e.name, COUNT(l.id) AS lines, COALESCE(SUM(l.amount),0) AS total
       FROM expense_salary_lines l
       JOIN payments p ON p.id = l.payment_id
       JOIN employees e ON e.id = l.employee_id
      WHERE p.status = 'posted' AND p.doc_date BETWEEN ? AND ?
      GROUP BY e.id, e.name
      ORDER BY total DESC, e.name`,[n.from,n.to]).map(e=>({id:Number(e.id),name:String(e.name),lines:Number(e.lines),total:a(Number(e.total))}));return{rows:r,total:a(r.reduce((e,t)=>e+t.total,0))}}function b(t,n){return e(t,`SELECT je.entry_date AS date, je.entry_no AS doc, COALESCE(NULLIF(jl.description,''), je.description) AS description,
            COALESCE(c.name, '') AS category_name, jl.debit AS debit, jl.credit AS credit
       FROM journal_lines jl
       JOIN journal_entries je ON je.id = jl.entry_id
       JOIN accounts a ON a.id = jl.account_id
       LEFT JOIN payments p ON je.source_type = 'payment' AND p.id = je.source_id
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
      WHERE je.status = 'posted' AND a.code IN ('1101','1102') AND je.entry_date BETWEEN ? AND ?
      ORDER BY je.entry_date, je.id, jl.line_no`,[n.from,n.to]).map(e=>({date:String(e.date),doc:String(e.doc),description:String(e.description||``),category:String(e.category_name||``),debit:a(Number(e.debit)),credit:a(Number(e.credit))}))}function x(e,n){let r=s(e,`SELECT p.*, c.name AS category_name, a.name AS account_name
       FROM payments p
       LEFT JOIN expense_categories c ON c.id = p.expense_category_id
       JOIN accounts a ON a.id = p.account_id
      WHERE p.id = ? AND p.supplier_id IS NULL AND p.customer_id IS NULL AND p.invoice_id IS NULL`,[n]);if(!r)throw new t(`السند غير موجود`);return{...r,amount:a(Number(r.amount)),lines:_(e,n)}}export{x as a,f as c,d,p as f,y as i,c as l,b as n,v as o,u as p,m as r,g as s,l as t,h as u};