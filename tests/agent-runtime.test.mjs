import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {AgentNetwork} from '../public/runtime/kernel.js';
import {ActionRegistry} from '../public/runtime/actions.js';
import {TraceBus} from '../public/runtime/trace.js';
import {runAgent} from '../public/runtime/runner.js';
import {registerActions} from '../public/site-actions.js';

const base='http://127.0.0.1:8080';
const config=JSON.parse(await readFile(new URL('../public/real_estate.network.json',import.meta.url)));
const manifest=JSON.parse(await readFile(new URL('../public/agent-manifest.json',import.meta.url)));
class ScriptedModel{
  constructor(steps){this.steps=steps;this.calls=[];}
  async chat(request){
    this.calls.push({tools:(request.tools??[]).map(t=>t.function.name),messages:[...(request.messages??[])]});
    const step=this.steps[this.calls.length-1];
    if(!step)throw Error('Script exhausted');
    if(step.tool){assert(this.calls.at(-1).tools.includes(step.tool),'Expected model tool '+step.tool);
      return {content:'',toolCalls:[{id:'call-'+this.calls.length,type:'function',function:{name:step.tool,arguments:JSON.stringify(step.arguments??{})}}]};}
    return {content:step.text,toolCalls:[]};
  }
}
function context(model,confirm){
  const network=new AgentNetwork(config,'real_estate');const registry=new ActionRegistry();
  registerActions({register:registry.register.bind(registry,{base,network:'real_estate'})});
  return {network,manifest,actions:registry,baseOrigin:base,displayOrigin:new URL(base).host,trace:new TraceBus(),isTop:true,frontMan:network.findFrontMan(),history:[],llm:model,confirmWebsiteActions:confirm};
}
const toolResults=(call)=>call.messages.filter(m=>m.role==='tool').map(m=>{try{return JSON.parse(m.content)}catch{return m.content}});
test('runtime delegates search and ranking, then reviews local-only enquiry',async()=>{
  const model=new ScriptedModel([
    {tool:'property_analyst',arguments:{request:'Find renovated rentals under 750 and compare by price and metro access.'}},
    {tool:'website_search_properties',arguments:{transactionType:'rent',location:'Thessaloniki',maxPrice:750,minBedrooms:2,renovated:true}},
    {tool:'website_compare_properties',arguments:{propertyIds:['thess-001','thess-002','thess-003','thess-004'],priorities:['price','metro_access']}},
    {text:'thess-002 ranks first; synthetic rental. Price 690 EUR.'},
    {tool:'website_prepare_enquiry_preview',arguments:{propertyId:'thess-002'}},
    {text:'Preview prepared locally; nothing sent.'}
  ]);
  let confirms=0;
  const ctx=context(model,async()=>{confirms++;return true});
  await runAgent(ctx,ctx.frontMan,'Find, compare, and preview the enquiry for the top ranked property.',null,[]);
  assert.equal(model.calls.length,6);
  assert.equal(confirms,1);
  assert(model.calls[1].tools.includes('website_search_properties'));
  assert(!model.calls[1].tools.includes('website_prepare_enquiry_preview'));
  assert(!model.calls[0].tools.includes('website_search_properties'));
  const search=toolResults(model.calls[2]).find(x=>x?.result?.results);
  assert.equal(search?.result?.results?.length,4);
  const comparison=toolResults(model.calls[3]).find(x=>x?.result?.comparison);
  assert.equal(comparison?.result?.comparison?.ranking?.[0]?.propertyId,'thess-002');
  const preview=toolResults(model.calls[5]).find(x=>x?.result?.draft);
  assert.equal(preview?.result?.sent,false);
  assert.equal(preview?.result?.draft?.requiresHumanConfirmation,true);
});
test('runtime denies preview when the visitor declines',async()=>{
  const model=new ScriptedModel([
    {tool:'website_prepare_enquiry_preview',arguments:{propertyId:'thess-002'}},
    {text:'You declined; nothing created.'}
  ]);
  let confirms=0;
  const ctx=context(model,async()=>{confirms++;return false});
  await runAgent(ctx,ctx.frontMan,'Prepare an enquiry preview for thess-002',null,[]);
  assert.equal(confirms,1);
  const receipts=toolResults(model.calls[1]);assert(receipts.some(x=>x?.status==='cancelled'));
  assert(receipts.every(x=>!x?.result?.draft));
});
