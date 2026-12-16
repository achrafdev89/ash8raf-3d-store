import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { randomBytes, scryptSync, timingSafeEqual, createHash } from "node:crypto";
import { migrate,discountFor,queueNotification } from "./features.js";
import { catalog, categories } from "./catalog.js";
const dbPath=resolve(process.env.STORE_DB_PATH || "./data/store.sqlite");
let singleton;
export function db(){
 if(singleton)return singleton;
 mkdirSync(dirname(dbPath),{recursive:true});
 const d=new DatabaseSync(dbPath); d.exec("PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;");
 d.exec(`
 CREATE TABLE IF NOT EXISTS products(id TEXT PRIMARY KEY,name TEXT NOT NULL,category TEXT NOT NULL,price INTEGER NOT NULL CHECK(price>=0),stock INTEGER NOT NULL CHECK(stock>=0),image TEXT NOT NULL,tag TEXT,material TEXT,colors TEXT NOT NULL,description TEXT,size TEXT,active INTEGER NOT NULL DEFAULT 1);
 CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,name TEXT NOT NULL,password TEXT NOT NULL,role TEXT NOT NULL DEFAULT 'customer');
 CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id TEXT REFERENCES users(id) ON DELETE CASCADE,expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,user_id TEXT REFERENCES users(id),email TEXT NOT NULL,name TEXT NOT NULL,address TEXT NOT NULL,items TEXT NOT NULL,subtotal INTEGER NOT NULL,shipping INTEGER NOT NULL,total INTEGER NOT NULL,status TEXT NOT NULL,created TEXT NOT NULL,tracking_hash TEXT NOT NULL UNIQUE);
 CREATE TABLE IF NOT EXISTS quotes(id TEXT PRIMARY KEY,email TEXT NOT NULL,name TEXT NOT NULL,details TEXT NOT NULL,material TEXT,qty INTEGER NOT NULL,status TEXT NOT NULL,created TEXT NOT NULL);
 `);
 migrate(d);
 const insert=d.prepare("INSERT OR IGNORE INTO products(id,name,category,price,stock,image,tag,material,colors,description,size) VALUES(?,?,?,?,?,?,?,?,?,?,?)");
 d.exec("BEGIN"); try {for(const p of catalog) insert.run(p.id,p.name,p.category,p.price,p.stock,p.image,p.tag,p.material,JSON.stringify(p.colors),p.description,p.size); d.exec("COMMIT");}catch(e){d.exec("ROLLBACK");throw e;}
 singleton=d;return d;
}
export const hash = str=>createHash("sha256").update(str).digest("hex");
export const token = ()=>randomBytes(24).toString("base64url");
export function passwordHash(password){const salt=randomBytes(16).toString("hex");return salt+":"+scryptSync(password,salt,64).toString("hex")}
export function verifyPassword(password,stored){try{const [salt,key]=stored.split(":");return timingSafeEqual(scryptSync(password,salt,64),Buffer.from(key,"hex"))}catch{return false}}
export const normalizeEmail = v=>String(v||"").trim().toLowerCase();
export function requireText(v,name,max=200,min=1){if(typeof v!=="string"||v.trim().length<min||v.length>max)throw new StoreError(`Invalid ${name}.`,400);return v.trim()}
export function validEmail(v){const email=normalizeEmail(v);if(email.length>254||!/^\S+@\S+\.\S+$/.test(email))throw new StoreError("Enter a valid email.",400);return email}
export class StoreError extends Error{constructor(message,status=400){super(message);this.status=status}}
export function productRow(p){return {...p,colors:JSON.parse(p.colors),active:Boolean(p.active)}}
export function createUser({email,name,password,role="customer"}){email=validEmail(email);name=requireText(name,"name",100);requireText(password,"password",128,10);const id=token();try{db().prepare("INSERT INTO users VALUES(?,?,?,?,?)").run(id,email,name,passwordHash(password),role)}catch(e){if(String(e.message).includes("UNIQUE"))throw new StoreError("An account already exists.",409);throw e}return {id,email,name,role}}
export function publicUser(u){return u ? {id:u.id,email:u.email,name:u.name,role:u.role}:null}
export function createSession(userId){const raw=token();db().prepare("DELETE FROM sessions WHERE expires < ?").run(Date.now());db().prepare("INSERT INTO sessions VALUES(?,?,?)").run(hash(raw),userId,Date.now()+1000*60*60*24*7);return raw}
export function sessionUser(raw){if(!raw)return null;return publicUser(db().prepare("SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE token=? AND expires>?").get(hash(raw),Date.now()))}
export function shippingCost(subtotal){return subtotal>=7500?0:695}
export function placeOrder(body,user){
 const name=requireText(body.name,"name",100),email=validEmail(body.email),address=requireText(body.address,"shipping address",500,10);
 if(!Array.isArray(body.items)||!body.items.length||body.items.length>40)throw new StoreError("Your cart is empty or too large.");
 const d=db(),items=[],counts={};let subtotal=0;
 d.exec("BEGIN IMMEDIATE");try{
 for(const line of body.items){const p=d.prepare("SELECT * FROM products WHERE id=? AND active=1").get(String(line.id||""));if(!p)throw new StoreError("A product is no longer available.",409);
 const qty=Number(line.qty), color=requireText(line.color,"finish",40),custom=String(line.custom||"").trim();if(!Number.isInteger(qty)||qty<1||qty>20||!JSON.parse(p.colors).includes(color)||custom.length>60)throw new StoreError("Invalid cart selection.");
 counts[p.id]=(counts[p.id]||0)+qty;if(counts[p.id]>p.stock)throw new StoreError(`Not enough stock for ${p.name}.`,409);
 items.push({id:p.id,name:p.name,price:p.price,qty,color,custom});subtotal+=p.price*qty;}
 for(const [id,qty] of Object.entries(counts))d.prepare("UPDATE products SET stock=stock-? WHERE id=?").run(qty,id);
 const id="A3D-"+randomBytes(5).toString("hex").toUpperCase(),tracking=token(),shipping=shippingCost(subtotal),{code,discount}=discountFor(d,body.code,subtotal),total=subtotal+shipping-discount;
 const method=["request","stripe","paypal"].includes(body.method)?body.method:"request";
 d.prepare("INSERT INTO orders VALUES(?,?,?,?,?,?,?,?,?,?,?,?)").run(id,user?.id||null,email,name,address,JSON.stringify(items),subtotal,shipping,total,"Requested",new Date().toISOString(),hash(tracking));d.prepare("INSERT INTO order_extras(order_id,discount,code,method) VALUES(?,?,?,?)").run(id,discount,code,method);queueNotification(d,{id,email},"Order request received","Your Ash8raf 3D request "+id+" has been received.");d.exec("COMMIT");return {id,tracking,total,discount,method,status:"Requested"};
 }catch(e){d.exec("ROLLBACK");throw e}
}
export function orderRow(o,admin=false){const extra=db().prepare("SELECT discount,code,method,payment,carrier,tracking_number FROM order_extras WHERE order_id=?").get(o.id)||{};return {...extra,id:o.id,items:JSON.parse(o.items),total:o.total,subtotal:o.subtotal,shipping:o.shipping,status:o.status,created:o.created,...(admin?{name:o.name,email:o.email,address:o.address}:{})}}
export function updateProduct(id,b){const name=requireText(b.name,"product name",100),category=requireText(b.category,"category",40),description=requireText(b.description,"description",1000),material=requireText(b.material,"material",80),size=requireText(b.size,"dimensions",80),price=Number(b.price),stock=Number(b.stock);
 if(!categories.includes(category)||!Number.isInteger(price)||price<0||price>1000000||!Number.isInteger(stock)||stock<0||stock>10000)throw new StoreError("Invalid category, price or stock.");
 const image=requireText(b.image,"image",150);if(!/^\/images\/[a-zA-Z0-9._-]+$/.test(image))throw new StoreError("Select a local catalog image.");
 if(!Array.isArray(b.colors)||!b.colors.length||b.colors.length>6||b.colors.some(c=>typeof c!=="string"||!c.trim()||c.length>30))throw new StoreError("Select at least one color.");
 db().prepare("INSERT INTO products VALUES(?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,category=excluded.category,price=excluded.price,stock=excluded.stock,image=excluded.image,tag=excluded.tag,material=excluded.material,colors=excluded.colors,description=excluded.description,size=excluded.size,active=excluded.active").run(id,name,category,price,stock,image,String(b.tag||"").slice(0,40),material,JSON.stringify(b.colors),description,size,b.active===false?0:1);return productRow(db().prepare("SELECT * FROM products WHERE id=?").get(id));}
