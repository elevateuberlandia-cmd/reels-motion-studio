import {serve} from './runtime.mjs';
const port=Number(process.env.PORT||8000);
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('PORT inválida');
const {server}=await serve(port);
console.log(`Prévia disponível na porta ${port}. Ctrl+C encerra.`);
process.once('SIGINT',()=>server.close(()=>process.exit(0)));
process.once('SIGTERM',()=>server.close(()=>process.exit(0)));
