import {db,StoreError,requireText,token} from "./db.js";
import {createHash} from "node:crypto";
export function migrate(d){
 d.exec(`CREATE TABLE IF NOT EXISTS discounts(code TEXT PRIMARY KEY,percent INTEGER NOT NULL CHECK(percent BETWEEN 1 AND 90),active INTEGER DEFAULT 1);
 INSERT OR IGNORE INTO discounts VALUES('WELCOME10',10,1);
 CREATE TABLE IF NOT EXISTS order_extras(order_id TEXT PRIMARY KEY REFERENCES orders(id),discount INTEGER DEFAULT 0,code TEXT,method TEXT DEFAULT 'request',payment TEXT DEFAULT 'Unpaid',provider_id TEXT,checkout_url TEXT,carrier TEXT,tracking_number TEXT);
 CREATE TABLE IF NOT EXISTS reviews(id TEXT PRIMARY KEY,product_id TEXT REFERENCES products(id),user_id TEXT REFERENCES users(id),rating INTEGER CHECK(rating BETWEEN 1 AND 5),comment TEXT,created TEXT,approved INTEGER DEFAULT 0,UNIQUE(product_id,user_id));
 CREATE TABLE IF NOT EXISTS attachments(id TEXT PRIMARY KEY,quote_id TEXT REFERENCES quotes(id),name TEXT,bytes BLOB,digest TEXT);
 CREATE TABLE IF NOT EXISTS notifications(id TEXT PRIMARY KEY,order_id TEXT,email TEXT,subject TEXT,message TEXT,created TEXT,status TEXT DEFAULT 'Queued');
 `);
}
export function discountFor(d,code,subtotal){const clean=String(code||"").trim().toUpperCase();if(!clean)return {code:"",discount:0};const row=d.prepare("SELECT * FROM discounts WHERE code=? AND active=1").get(clean);if(!row)throw new StoreError("Discount code is not active.");return {code:clean,discount:Math.floor(subtotal*row.percent/100)}}
export function estimate(b){
 const grams=Number(b.grams),hours=Number(b.hours),qty=Number(b.qty),material=String(b.material);
 const rates={PLA:22,PETG:26,ASA:32,TPU:35};
 if(!Object.hasOwn(rates,material)||!Number.isFinite(grams)||grams<=0||grams>5000||!Number.isFinite(hours)||hours<=0||hours>100||!Number.isInteger(qty)||qty<1||qty>1000)throw new StoreError("Enter valid material, grams, print hours and quantity.");
 const materials=Math.ceil(grams*rates[material]*1.12/10),machine=Math.ceil(hours*175),labor=350;const unit=Math.ceil((materials+machine+labor)*1.3);
 return {materials,machine,labor,unit,total:unit*qty,qty,material};
}
export function validateAttachment(file){
 if(!file)return null;
 const name=requireText(file.name,"filename",120);if(!/^[a-zA-Z0-9 _.-]+\.(stl|3mf)$/i.test(name)||name.includes(".."))throw new StoreError("Only STL and 3MF filenames are supported.");
 if(typeof file.data!=="string"||file.data.length>7_000_000||!/^[A-Za-z0-9+/]+={0,2}$/.test(file.data))throw new StoreError("Invalid model data or file larger than 5 MB.");
 const bytes=Buffer.from(file.data,"base64");if(bytes.length<10||bytes.length>5*1024*1024)throw new StoreError("Model must be under 5 MB.");
 if(/\.stl$/i.test(name)){const binary=bytes.length>=84&&84+50*bytes.readUInt32LE(80)===bytes.length;const ascii=/^\s*solid\b/i.test(bytes.subarray(0,100).toString())&&/\bendsolid\b/i.test(bytes.subarray(-250).toString())&&bytes.includes(Buffer.from("facet"));if(!binary&&!ascii)throw new StoreError("Invalid STL header or structure.");}
 else if(bytes.readUInt32LE(0)!==0x04034b50||!bytes.includes(Buffer.from("[Content_Types].xml"))||!bytes.includes(Buffer.from(".model")))throw new StoreError("Invalid 3MF container.");
 return {id:token(),name,bytes,digest:createHash("sha256").update(bytes).digest("hex")};
}
export function queueNotification(d,o,subject,message){d.prepare("INSERT INTO notifications(id,order_id,email,subject,message,created) VALUES(?,?,?,?,?,?)").run(token(),o.id,o.email,subject,message,new Date().toISOString())}
export function analytics(d){
 const orders=d.prepare("SELECT o.*,COALESCE(e.payment,'Unpaid') payment FROM orders o LEFT JOIN order_extras e ON o.id=e.order_id").all();
 const valid=orders.filter(o=>o.status!=="Cancelled"),paid=valid.filter(o=>o.payment==="Sandbox paid"),products={};
 for(const o of valid)for(const i of JSON.parse(o.items)){products[i.name]=(products[i.name]||0)+i.qty}
 const days=Object.entries(valid.reduce((a,o)=>{const day=o.created.slice(0,10);a[day]=(a[day]||0)+o.total;return a},{})).sort().slice(-14).map(([date,total])=>({date,total}));
 return {requests:valid.length,sandboxPaid:paid.reduce((a,o)=>a+o.total,0),requestedValue:valid.reduce((a,o)=>a+o.total,0),average:valid.length?Math.round(valid.reduce((a,o)=>a+o.total,0)/valid.length):0,units:Object.entries(products).map(([name,qty])=>({name,qty})).sort((a,b)=>b.qty-a.qty),days,lowStock:d.prepare("SELECT name,stock FROM products WHERE active=1 AND stock<=5 ORDER BY stock").all()};
}
export function hqBrief(d,id){
 const o=d.prepare("SELECT * FROM orders WHERE id=?").get(id);if(!o)throw new StoreError("Order not found.",404);
 const items=JSON.parse(o.items);return {schema:"ash8raf-hq-brief/v1",orderId:o.id,goal:("Prepare a production plan for store order "+o.id+": "+items.map(i=>i.qty+" × "+i.name+" ("+i.color+")").join("; ")+". Review material, capacity, quality inspection, packaging and owner approval. No printing or external actions without approval.").slice(0,1800),suggestedSpecialists:["nova","max"],status:o.status};
}
