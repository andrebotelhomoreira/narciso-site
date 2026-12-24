// Roda na Netlify depois de cada deploy. A regra toda está em scripts/lib/indexacao.mjs.
import {avisar} from "../../scripts/lib/indexacao.mjs";
export const onSuccess=async({utils})=>{
 const resultado=await avisar(process.cwd());
 console.log("Buscadores: "+resultado);
 utils?.status?.show?.({title:"Aviso aos buscadores",summary:resultado});
};
