import {createUser} from "../lib/db.js";
const {ADMIN_EMAIL,ADMIN_PASSWORD}=process.env;
if(!ADMIN_EMAIL||!ADMIN_PASSWORD){console.error("Set ADMIN_EMAIL and a unique ADMIN_PASSWORD (10+ characters) in .env.");process.exit(1)}
try{const u=createUser({email:ADMIN_EMAIL,name:"Store administrator",password:ADMIN_PASSWORD,role:"admin"});console.log("Administrator created:",u.email)}catch(e){console.error(e.message);process.exit(1)}
