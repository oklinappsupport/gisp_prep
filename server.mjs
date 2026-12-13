import {createAppServer} from './server-app.mjs';
const port=Number(process.env.PORT||4173);
createAppServer().listen(port,process.env.HOST||'0.0.0.0',()=>console.log(`GISPrep Lab: http://localhost:${port} (LAN access enabled; server profiles ready)`));
