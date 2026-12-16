import {mkdtempSync,cpSync,readFileSync,writeFileSync,mkdirSync,rmSync,symlinkSync} from "node:fs";
import {resolve,join} from "node:path";
import {spawnSync} from "node:child_process";
const root=process.cwd(),work=mkdtempSync(join(root,".pages-build-")),base="/ash8raf-3d-store";
try{
 for(const dir of ["app","lib","public","demo"])cpSync(join(root,dir),join(work,dir),{recursive:true});
 rmSync(join(work,"app/api"),{recursive:true,force:true});for(const x of ["api.js","db.js","features.js","payments.js"])rmSync(join(work,"lib",x),{force:true});
 symlinkSync(join(root,"node_modules"),join(work,"node_modules"),"junction");
 cpSync(join(root,"package.json"),join(work,"package.json"));
 writeFileSync(join(work,"next.config.mjs"),`export default {output:"export",basePath:"${base}",assetPrefix:"${base}",trailingSlash:true,images:{unoptimized:true},outputFileTracingRoot:process.cwd()};`);
 const page=join(work,"app/page.js");let s=readFileSync(page,"utf8");
 s=s.replace(/async function api\(path,body\)\{[^\n]+\}/,'import {api} from "../demo/api";')
 .replaceAll('"/images/','"'+base+'/images/')
 .replace('Store v1.9 · Sample catalog & sandbox checkout','PUBLIC PORTFOLIO DEMO · No real orders, personal details or payments')
 .replaceAll('ash8raf-cart','ash8raf-pages-cart').replaceAll('ash8raf-saved','ash8raf-pages-saved')
 .replace('Describe the item you\'d like printed. Optionally attach an STL or 3MF model.','Try a simulated quote with sample data only. File uploads are available in the local full-stack application.')
 .replace(/<Input label="Model file[^>]+\/>/,'')
 .replace(/<Input name="name" label="Name" defaultValue=\{user\?\.name\} required\/>/g,'<Input name="name" label="Sample name" value="Demo Customer" readOnly/>')
 .replace(/<Input name="email" label="Email" type="email" defaultValue=\{user\?\.email\} required\/>/g,'<Input name="email" label="Sample email" value="customer@example.test" readOnly/>')
 .replace(/<Input label="Full name"[^>]+\/>/g,'<Input name="name" label="Sample name" value="Demo Customer" readOnly/>')
 .replace(/<Input label="Email" name="email"[^>]+\/>/g,'<Input name="email" label="Sample email" value="customer@example.test" readOnly/>')
 .replace(/<Input label="Password"[^>]+\/>/g,'<p>Demo account — no password or registration required.</p>')
 .replace('You have entered','You have entered')
 .replace('Sign in with your provisioned administrator account.','Open the sample studio account to explore the simulated dashboard.')
 .replace('Sign in to your account','Open the demo studio account')
 .replace('Checkout is sandbox-only. No real funds are collected.','Public interactive demo. No real checkout, emails or orders. Reload to reset sample data.')
 .replace('Your order request is saved. Keep this private tracking token to check its status.','Your sample request is saved in this browser session only. No data is sent to a server.')
 .replace('Your custom project request has been saved.','Sample request created for this session only.');
 // Checkout fields differ by version; prevent any collection by making all named address fields read-only sample values.
 s=s.replace(/<textarea name="address"[^>]*\/>/g,'<textarea name="address" value="Sample address, Phoenix AZ" readOnly/>')
 .replace(/<Input label="Shipping address"[^>]+\/>/g,'<Input label="Sample shipping address" name="address" value="Sample address, Phoenix AZ" readOnly/>');
 writeFileSync(page,s);
 const cat=join(work,"lib/catalog.js");writeFileSync(cat,readFileSync(cat,"utf8").replaceAll('"/images/','"'+base+'/images/'));
 const run=spawnSync(process.execPath,[join(root,"node_modules/next/dist/bin/next"),"build","--webpack"],{cwd:work,stdio:"inherit",env:{...process.env,NEXT_TELEMETRY_DISABLED:"1"}});if(run.status!==0)throw Error("Static build failed");
 for(const x of ["_next","images","index.html","index.txt","404.html","404","_not-found"])rmSync(join(root,"docs",x),{recursive:true,force:true});
 cpSync(join(work,"out"),join(root,"docs"),{recursive:true});writeFileSync(join(root,"docs/.nojekyll"),"");
}finally{rmSync(work,{recursive:true,force:true})}
