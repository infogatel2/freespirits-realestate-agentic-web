import {boot} from './runtime/index.js';
const status=document.getElementById('assistant-status');
try{
  const base=new URL('./',import.meta.url).href;
  const {engine}=await boot('#agent-app',{originUrl:base,sandboxWorkerUrl:new URL('runtime/sandbox-worker.js',base).href});
  status.textContent=(engine.mockLLM || engine.publisherFundedLLM || (engine.byokKey && engine.byokKey!=='demo')) ? 'Agent connected to this demo.' : 'Connect an AI model in the settings below to use the browser agent, or try the local example without a key.';
}catch(error){
  if(status) status.textContent='Agent could not load; the local property demo still works.';
  console.error('Agent startup failed',error);
}
