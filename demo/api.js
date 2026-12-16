// Isolated browser-only portfolio simulation. No fetch, credentials, email, payments or personal details.
import {catalog} from "../lib/catalog";
let products=catalog.map(p=>({...p})), user=null, orders=[],quotes=[],discounts=[{code:"WELCOME10",percent:10,active:1}], reviews=[],notifications=[];
const demoUser={name:"Demo Studio",email:"studio@example.test",role:"admin"};
const id=()=> "DEMO-"+Math.random().toString(36).slice(2,9).toUpperCase();
export async function api(path,b={}){
 const code=String(b.code||"").trim().toUpperCase();
 if(path==="products")return products.filter(p=>p.active!==false);
 if(path==="config")return {stripe:false,paypal:false};
 if(path==="me")return {user};
 if(path==="login"||path==="register"){user=demoUser;return {user}}
 if(path==="logout"){user=null;return {}}
 if(path==="reviews"&&!b.product)return reviews.filter(r=>r.approved);
 if(path==="reviews"){reviews.push({id:id(),product_id:b.product,name:"Demo reviewer",rating:Number(b.rating),comment:"Sample review — simulated",approved:false});return {}}
 if(path==="discount"){const d=discounts.find(d=>d.code===code&&d.active);if(!d)throw Error("Invalid demo discount code.");return {discount:Math.floor(Number(b.subtotal)*d.percent/100)}}
 if(path==="estimate"){const grams=Number(b.grams),hours=Number(b.hours),qty=Number(b.qty),rates={PLA:22,PETG:26,ASA:32,TPU:35};if(!rates[b.material]||grams<=0||grams>5000||hours<=0||hours>100||qty<1||qty>1000)throw Error("Enter valid estimate details.");const materials=Math.ceil(grams*rates[b.material]*1.12/10),machine=Math.ceil(hours*175),labor=350;return {materials,machine,labor,total:Math.ceil((materials+machine+labor)*1.3)*qty}}
 if(path==="orders"&&!b.items)return orders;
 if(path==="orders"){const items=b.items.map(i=>{const p=products.find(p=>p.id===i.id);if(!p)throw Error("Product unavailable.");return {name:p.name,color:i.color,qty:i.qty,price:p.price}});const subtotal=items.reduce((s,i)=>s+i.qty*i.price,0);const d=discounts.find(d=>d.code===code&&d.active),discount=d?Math.floor(subtotal*d.percent/100):0;const o={id:id(),tracking:id(),name:"Demo Customer",email:"customer@example.test",address:"Sample address",items,total:subtotal+(subtotal>=7500?0:695)-discount,status:"Requested",method:"request",payment:"Unpaid",created:new Date().toISOString()};orders.push(o);notifications.push({id:id(),subject:"Demo request",email:o.email,status:"Queued",message:"Simulated order request."});return o}
 if(path==="track"){const o=orders.find(o=>o.tracking===b.tracking);if(!o)throw Error("Demo request not found.");return o}
 if(path==="quotes"){quotes.push({id:id(),name:"Demo Customer",email:"customer@example.test",qty:Number(b.qty)||1,material:b.material,details:"Illustrative custom print request",status:"New"});return {}}
 if(path.startsWith("admin/")&&!user)throw Error("Open the demo studio account first.");
 if(path==="admin/overview"){const valid=orders.filter(o=>o.status!=="Cancelled"),requestedValue=valid.reduce((s,o)=>s+o.total,0),units={};for(const o of valid)for(const i of o.items)units[i.name]=(units[i.name]||0)+i.qty;return {products,orders,quotes,attachments:[],discounts,reviews,notifications,analytics:{requests:valid.length,requestedValue,sandboxPaid:0,average:valid.length?Math.round(requestedValue/valid.length):0,days:valid.length?[{date:new Date().toISOString().slice(0,10),total:requestedValue}]:[],units:Object.entries(units).map(([name,qty])=>({name,qty})),lowStock:products.filter(p=>p.stock<=5)}}}
 if(path==="admin/order"){const o=orders.find(o=>o.id===b.id);if(o)o.status=b.status;return {}}
 if(path==="admin/shipping"){const o=orders.find(o=>o.id===b.id);if(o){o.status="Shipped";o.carrier="Demo carrier";o.tracking_number="DEMO-TRACK"}return {}}
 if(path==="admin/quote"){const q=quotes.find(q=>q.id===b.id);if(q)q.status=b.status;return {}}
 if(path==="admin/products"){const p={...b,id:b.id||id()};const ix=products.findIndex(x=>x.id===p.id);if(ix<0)products.push(p);else products[ix]=p;return {}}
 if(path==="admin/discount"){const d={code,percent:Number(b.percent),active:b.active?1:0};discounts=discounts.filter(x=>x.code!==code);discounts.push(d);return {}}
 if(path==="admin/review"){const r=reviews.find(r=>r.id===b.id);if(r)r.approved=b.approved;return {}}
 if(path==="admin/notification")throw Error("Email delivery is disabled in this public demo.");
 if(path==="admin/hq"){const o=orders.find(o=>o.id===b.id);if(!o)throw Error("Demo request not found.");return {schema:"ash8raf-hq-brief/v1",orderId:o.id,goal:"Sample studio order: "+o.items.map(i=>i.qty+" × "+i.name+" ("+i.color+")").join("; ")+". Owner approval required.",suggestedSpecialists:["nova","max"]}}
 throw Error("This feature requires the local full-stack application.");
}
