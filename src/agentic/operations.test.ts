import {describe,it,expect} from 'vitest';
import {searchInventory,compareInventory,draftEnquiry,initialCriteria,initialPriorities} from './operations';
import {registerActions} from './site-actions';
import {registerActions as registerBridgeActions} from './bridge-actions';

describe('agentic property workflow',()=>{
  it('finds four synthetic rentals and ranks by requested criteria',async()=>{
    const found=await searchInventory(initialCriteria);
    expect(found.ok).toBe(true);
    if(!found.ok)return;
    expect(found.results.map(p=>p.id)).toEqual(['thess-001','thess-002','thess-003','thess-004']);
    expect(found.results.every(p=>p.price<=750&&p.renovated&&p.bedrooms>=2)).toBe(true);
    const ranked=await compareInventory(found.results.map(p=>p.id),initialPriorities);
    expect(ranked.ok).toBe(true);
    if(!ranked.ok)return;
    expect(ranked.comparison.ranking[0].propertyId).toBe('thess-002');
    const preview=await draftEnquiry(ranked.comparison.ranking[0].propertyId);
    expect(preview.ok).toBe(true);
    if(!preview.ok)return;
    expect(preview.sent).toBe(false);
    expect(preview.draft.requiresHumanConfirmation).toBe(true);
    expect(preview.draft.email).toBeUndefined();
    expect(preview.draft.phone).toBeUndefined();
    expect(preview.draft.listingUrl).toBe('#');
  });
  it('refuses invalid criteria, duplicate IDs and unknown property',async()=>{
    expect((await searchInventory({minPrice:800,maxPrice:600})).ok).toBe(false);
    expect((await compareInventory(['thess-001','thess-001'])).ok).toBe(false);
    expect((await compareInventory(['thess-001','no-such-listing'])).ok).toBe(false);
    expect((await draftEnquiry('no-such-listing')).ok).toBe(false);
  });
  it('requires review for preview and shares only public synthetic reads with peers',()=>{
    const local:Record<string,unknown>[]=[];const peer:Record<string,unknown>[]=[];
    registerActions({register:action=>local.push(action)});
    registerBridgeActions({register:action=>peer.push(action)});
    expect(local.find(a=>a.name==='prepare_enquiry_preview')?.effect).toBe('irreversible');
    expect(peer.map(a=>[a.name,a.effect,a.availability])).toEqual([['search_properties','read','bridge'],['compare_properties','read','bridge']]);
    expect(peer.some(a=>a.name==='prepare_enquiry_preview')).toBe(false);
  });
});
