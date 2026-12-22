import{It as e,zn as t}from"./index-DC5bweyS.js";function n(n,r,i){let a=new Map,o=[...new Set(i.map(e=>Number(e)).filter(e=>e>0))];if(o.length===0)return a;let s=o.map(()=>`?`).join(`,`),c=e(n,`SELECT l.item_id, i.doc_date, l.unit_price, l.unit_id, l.factor,
            u.name AS unit_name,
            COALESCE(c.name, s.name, '') AS party
       FROM invoice_lines l
       JOIN invoices i ON i.id = l.invoice_id
       LEFT JOIN units u ON u.id = l.unit_id
       LEFT JOIN customers c ON c.id = i.customer_id
       LEFT JOIN suppliers s ON s.id = i.supplier_id
      WHERE i.doc_type = ? AND i.status = 'posted'
        AND l.item_id IN (${s})
      ORDER BY i.doc_date ASC, i.id ASC, l.line_no ASC`,[r,...o]);for(let e of c){let n=Number(e.factor)||1;a.set(Number(e.item_id),{itemId:Number(e.item_id),basePrice:t(Number(e.unit_price)/n),unitPrice:t(Number(e.unit_price)),unitId:Number(e.unit_id),unitName:String(e.unit_name||``),factor:n,date:String(e.doc_date),party:String(e.party||``)})}return a}function r(e,t){return n(e,`sales`,[t]).get(Number(t))||null}function i(e,t){return n(e,`purchase`,[t]).get(Number(t))||null}export{i as n,r,n as t};