import { demoPropertyProvider } from '../services/demoPropertyProvider';
import { compareProperties, type ComparisonPriority } from '../domain/comparison';
import { prepareEnquiryDraft } from '../domain/enquiry';
import type { PropertySearchCriteria } from '../domain/property';
import { demoProperties } from '../data/demo-properties';

export const priorities = ['price','space','renovated','metro_access','university_access','outdoor_space'] as const;
export const propertyIds = demoProperties.map(p => p.id);
export const initialCriteria: PropertySearchCriteria = {
  transactionType:'rent',location:'Thessaloniki',maxPrice:750,minBedrooms:2,renovated:true,limit:10
};
export const initialPriorities: ComparisonPriority[] = ['price','metro_access'];
const refused = (reason: string) => ({ok:false as const,reason});

export async function searchInventory(criteria: PropertySearchCriteria) {
  if (!criteria || typeof criteria !== 'object') return refused('Search criteria are required.');
  if (criteria.minPrice !== undefined && criteria.maxPrice !== undefined && criteria.minPrice > criteria.maxPrice) return refused('Minimum price exceeds maximum price.');
  if (criteria.minBedrooms !== undefined && criteria.maxBedrooms !== undefined && criteria.minBedrooms > criteria.maxBedrooms) return refused('Minimum bedrooms exceeds maximum bedrooms.');
  for(const field of ['minPrice','maxPrice','minBedrooms','maxBedrooms'] as const) {
    const n=criteria[field];
    if(n!==undefined && (!Number.isFinite(n)||n<0))return refused('Invalid numeric search criterion.');
  }
  if(criteria.location!==undefined && (typeof criteria.location !== 'string'||criteria.location.length>100))return refused('Invalid location.');
  const results=await demoPropertyProvider.search(criteria);
  return {ok:true as const,synthetic:true,total:results.length,results:results.map(p=>({...p,listingUrl:"#property-"+p.id}))};
}

export async function compareInventory(ids: string[], selected: ComparisonPriority[] = initialPriorities) {
  if (!Array.isArray(ids)||ids.length<2||ids.length>5||new Set(ids).size!==ids.length) return refused('Choose 2–5 distinct property IDs from search results.');
  if(!Array.isArray(selected)||selected.some(v=>!priorities.includes(v))) return refused('Unknown comparison priority.');
  const properties=await Promise.all(ids.map(id=>demoPropertyProvider.getById(id)));
  if(properties.some(p=>!p))return refused('Unknown property ID.');
  const comparison=compareProperties(properties.filter(p=>p!==null),selected);
  return {ok:true as const,synthetic:true,comparison};
}

export async function draftEnquiry(propertyId: string) {
  const property=await demoPropertyProvider.getById(propertyId);
  if(!property) return refused('Unknown property ID.');
  const {listingUrl:_url,...draft}=prepareEnquiryDraft(property,{});
  return {ok:true as const,synthetic:true,draft:{...draft,listingUrl:'#',requiresHumanConfirmation:true as const},sent:false,notice:'Local draft only. No advertiser, payment, personal data or network request.'};
}
