import {cpSync,mkdirSync,rmSync} from 'node:fs';
mkdirSync('preview/_next',{recursive:true});
rmSync('preview/_next/static',{recursive:true,force:true});
cpSync('.next/static','preview/_next/static',{recursive:true});
cpSync('.next/server/app/index.html','preview/index.html');
console.log('Portable local preview rebuilt.');
