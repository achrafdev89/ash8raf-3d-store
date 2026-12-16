import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
const dir=mkdtempSync(join(tmpdir(),"ash-api-"));process.env.STORE_DB_PATH=join(dir,"db.sqlite");
const {handler}=await import("../lib/api.js");
const {db,createUser}=await import("../lib/db.js");
async function call(path,{body,cookie,origin}={}){
 const headers={"host":"localhost:3000",...(cookie?{cookie}:{}),...(origin?{origin}:{}),...(body!==undefined?{"content-type":"application/json"}:{})};
 const req=new Request("http://localhost:3000/api/"+path,{method:body===undefined?"GET":"POST",headers,...(body===undefined?{}:{body:JSON.stringify(body)})});
 const response=await handler(req,{params:{path:path.split("/")}});return {status:response.status,body:await response.json(),cookie:response.headers.get("set-cookie")?.split(";")[0]};
}
test("customer registration cannot escalate to administrator",async()=>{
 const registration=await call("register",{body:{name:"Test Customer",email:"customer@example.test",password:"long-test-password",role:"admin"}});
 assert.equal(registration.status,201);assert.equal(registration.body.user.role,"customer");
 assert.equal((await call("me",{cookie:registration.cookie})).body.user.role,"customer");
 assert.equal((await call("admin/overview",{cookie:registration.cookie})).status,403);
});
test("checkout, tracking, customer order history, custom quote, and admin cancellation",async()=>{
 const login=await call("login",{body:{email:"customer@example.test",password:"long-test-password"}});assert.equal(login.status,200);
 const before=(await call("products")).body.find(p=>p.id==="nova-lamp");
 const order=await call("orders",{cookie:login.cookie,body:{name:"Test Customer",email:"customer@example.test",address:"123 Fictional Street, Sample City",items:[{id:"nova-lamp",qty:1,color:"Crimson",price:1}]}});
 assert.equal(order.status,201);assert.equal(order.body.total,before.price+695);
 const track=await call("track",{body:{tracking:order.body.tracking}});assert.equal(track.status,200);assert.equal(track.body.id,order.body.id);assert.equal(track.body.email,undefined);
 assert.equal((await call("orders",{cookie:login.cookie})).body.length,1);
 assert.equal((await call("quotes",{body:{name:"Customer",email:"customer@example.test",details:"A fictional sample desk ornament",material:"PETG",qty:2}})).status,201);
 createUser({name:"Admin",email:"admin@example.test",password:"long-test-password",role:"admin"});
 const admin=await call("login",{body:{email:"admin@example.test",password:"long-test-password"}});
 const overview=await call("admin/overview",{cookie:admin.cookie});assert.equal(overview.status,200);assert.equal(overview.body.quotes.length,1);assert.equal(overview.body.orders.length,1);
 assert.equal((await call("admin/order",{cookie:admin.cookie,body:{id:order.body.id,status:"Cancelled"}})).status,200);
 assert.equal((await call("products")).body.find(p=>p.id===before.id).stock,before.stock);
 assert.equal((await call("admin/order",{cookie:admin.cookie,body:{id:order.body.id,status:"Cancelled"}})).status,200);
 assert.equal((await call("products")).body.find(p=>p.id===before.id).stock,before.stock);
 assert.equal((await call("logout",{cookie:admin.cookie,body:{}})).status,200);assert.equal((await call("admin/overview",{cookie:admin.cookie})).status,403);
});
test("cross-origin mutation rejected",async()=>{assert.equal((await call("register",{origin:"https://another-origin.invalid",body:{}})).status,403)});
test.after(()=>{db().close();rmSync(dir,{recursive:true,force:true})});
