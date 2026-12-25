import {searchInventory,compareInventory,draftEnquiry,propertyIds,priorities} from './operations';

const searchSchema = {type:'object',additionalProperties:false,properties:{
  transactionType:{type:'string',enum:['rent','sale'],description:'Rent or buy'},
  location:{type:'string',maxLength:100,description:'City or neighborhood from visitor request'},
  minPrice:{type:'number',minimum:0},maxPrice:{type:'number',minimum:0},
  minBedrooms:{type:'integer',minimum:0},maxBedrooms:{type:'integer',minimum:0},
  renovated:{type:'boolean'},limit:{type:'integer',minimum:1,maximum:20}
}};
const compareSchema = {type:'object',additionalProperties:false,required:['propertyIds'],properties:{
  propertyIds:{type:'array',minItems:2,maxItems:5,items:{type:'string',enum:propertyIds},description:'Distinct IDs returned by search'},
  priorities:{type:'array',maxItems:6,items:{type:'string',enum:priorities},description:'Visitor priorities'}
}};
const previewSchema = {type:'object',additionalProperties:false,required:['propertyId'],properties:{
  propertyId:{type:'string',enum:propertyIds,description:'Property selected by the visitor or explicitly requested top-ranked ID'}
}};
type Registry={register:(definition:Record<string,unknown>)=>unknown};
export function registerReadActions(actions: Registry){
  actions.register({name:'search_properties',description:'Read the actual synthetic property inventory using the supplied criteria. Use first for discovery; prices are monthly EUR for rentals. Returns IDs and facts, does not change anything.',effect:'read',inputSchema:searchSchema,execute:searchInventory});
  actions.register({name:'compare_properties',description:'Rank 2–5 distinct property IDs previously returned by search, with requested priorities, transparent scores and tradeoffs. Read-only. Does not select, book or contact anyone.',effect:'read',inputSchema:compareSchema,execute:(arg:{propertyIds:string[],priorities?:Parameters<typeof compareInventory>[1]})=>compareInventory(arg.propertyIds,arg.priorities)});
}
export function registerActions(actions:Registry){
  registerReadActions(actions);
  actions.register({name:'prepare_enquiry_preview',description:'Only when asked, prepare a review-only enquiry for an explicitly selected or requested top-ranked synthetic listing. Requires visitor confirmation before creating the preview; never sends or collects contact data.',effect:'irreversible',inputSchema:previewSchema,execute:async({propertyId}:{propertyId:string})=>{
    const result=await draftEnquiry(propertyId);
    if(result.ok && typeof window!=='undefined') window.dispatchEvent(new CustomEvent('freespirits-enquiry-preview',{detail:result.draft}));
    return result;
  }});
}
