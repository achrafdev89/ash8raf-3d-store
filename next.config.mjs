const headers=[{key:"X-Content-Type-Options",value:"nosniff"},{key:"X-Frame-Options",value:"DENY"},{key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},{key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=()"},{key:"Content-Security-Policy",value:"frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'"}];
const nextConfig = { poweredByHeader: false, outputFileTracingRoot: process.cwd(),async headers(){return [{source:"/:path*",headers}]} };
export default nextConfig;
