import { useEffect, useMemo, useState } from 'react';
import type { PropertyComparison } from './domain/comparison';
import type { EnquiryDraft } from './domain/enquiry';
import type { PropertySummary } from './domain/property';
import { registerWebMCPTools } from './webmcp/registerTools';
import {searchInventory,compareInventory,draftEnquiry,initialCriteria,initialPriorities} from './agentic/operations';

const demoPrompt = 'Find renovated 2–3 bedroom apartments in Thessaloniki under €750/month, compare by price and metro access, and prepare an enquiry for me to review.';

export default function App() {
  const [results, setResults] = useState<PropertySummary[]>([]);
  const [comparison, setComparison] = useState<PropertyComparison | null>(null);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [enquiry, setEnquiry] = useState<EnquiryDraft | null>(null);
  const [activity, setActivity] = useState<string[]>(['Open Agentic Web edition loaded.']);
  const [budget,setBudget]=useState(750);
  const [bedrooms,setBedrooms]=useState(2);
  const [renovated,setRenovated]=useState(true);
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(false);
  const log=(message:string)=>setActivity(items=>[message,...items].slice(0,8));
  async function runLocalExample(){
    setError('');setLoading(true);setEnquiry(null);setComparison(null);
    try{
      const found=await searchInventory({...initialCriteria,maxPrice:budget,minBedrooms:bedrooms,renovated:renovated?true:undefined});
      if(!found.ok){setError(found.reason);return;}
      setResults(found.results);log('Local search returned '+found.total+' synthetic listings.');
      if(found.results.length>=2){const compared=await compareInventory(found.results.slice(0,5).map(p=>p.id),initialPriorities);if(compared.ok){setComparison(compared.comparison);log('Compared public demo listings by price and metro access.');}}
    }catch{setError('Local demo failed. Please try again.');}finally{setLoading(false);}
  }
  async function preview(id:string){
    const result=await draftEnquiry(id);if(result.ok){setEnquiry(result.draft);log('Prepared a local review-only enquiry; nothing sent.');}else setError(result.reason);
  }
  useEffect(()=>{
    const onPreview=(evt:Event)=>{setEnquiry((evt as CustomEvent<EnquiryDraft>).detail);setActivity(items=>['Agent prepared a preview after consent; no enquiry sent.',...items].slice(0,8));};
    window.addEventListener('freespirits-enquiry-preview',onPreview);
    if(!document.getElementById('agentic-runtime-entry')){const script=document.createElement('script');script.id='agentic-runtime-entry';script.type='module';script.src=new URL('site.js',document.baseURI).href;document.head.appendChild(script);}
    return ()=>window.removeEventListener('freespirits-enquiry-preview',onPreview);
  },[]);
  const webMCPAvailable = useMemo(() => typeof document !== 'undefined' && Boolean(document.modelContext), []);

  useEffect(() => {
    let cleanup: () => void = () => undefined;
    let active = true;

    registerWebMCPTools({
      onActivity: (message) => active && setActivity((items) => [message, ...items].slice(0, 8)),
      onSearchResults: (items) => active && setResults(items),
      onComparison: (value) => active && setComparison(value),
      onFavorite: (result) => active && setFavoriteCount(result.favoriteCount),
      onEnquiry: (draft) => active && setEnquiry(draft),
    }).then((dispose) => {
      if (!active) dispose();
      else cleanup = dispose;
    }).catch((error) => {
      const message = error instanceof Error ? error.message : 'Unknown WebMCP registration error.';
      setActivity((items) => [`WebMCP registration failed: ${message}`, ...items]);
    });

    return () => {
      active = false;
      cleanup();
    };
  }, []);

  return (
    <main className="shell">
      <header className="hero">
        <div>
          <p className="eyebrow">OPEN AGENTIC WEB · 2027 CHALLENGE EDITION</p>
          <h1>FreeSpirits Real Estate</h1>
          <p className="lead">Discover and compare synthetic Thessaloniki properties through a portable, browser-based agent network. You control the next step.</p>
        </div>
        <div className="header-badges">
          <div className={`status ${webMCPAvailable ? 'ready' : 'waiting'}`}>
            <span className="dot" />
            {webMCPAvailable ? 'WebMCP detected' : 'WebMCP optional · browser runtime available'}
          </div>
          <div className="status">★ {favoriteCount} favorites</div>
        </div>
      </header>

      <section className="prompt-card">
        <p className="label">Headline demo request</p>
        <blockquote>{demoPrompt}</blockquote>
        <p className="hint">Ask the browser agent below, or use the local example without an AI key. Every listing is synthetic and no enquiry can be sent.</p>
      </section>

      <section id="assistant" className="panel assistant" aria-labelledby="assistant-heading">
        <p className="label">Portable agents · visitor-controlled AI</p>
        <h2 id="assistant-heading">Ask the real estate guide</h2>
        <p className="hint">The guide and property analyst use your selected model. Your messages and synthetic listing data go only to the AI provider you choose. Do not enter personal information or credentials in chat. Nothing contacts a property owner.</p>
        <p id="assistant-status" role="status">Connecting the browser agent… You can use the local example below even without a key.</p>
        <div id="agent-app">
          <div data-ns-slot="header"></div>
          <div className="assistant-panels">
            <div data-ns-slot="chat"></div><div data-ns-slot="agents"></div>
          </div>
          <div data-ns-slot="settings"></div>
        </div>
      </section>

      <section className="panel local-demo" aria-labelledby="local-heading">
        <p className="label">Try it without an AI key</p><h2 id="local-heading">Explore the same property tools</h2>
        <form className="search-form" onSubmit={e=>{e.preventDefault();void runLocalExample();}}>
          <label>Maximum monthly rent (€)<input type="number" min="0" max="100000" required value={budget} onChange={e=>setBudget(Number(e.target.value))}/></label>
          <label>Minimum bedrooms<input type="number" min="0" max="10" required value={bedrooms} onChange={e=>setBedrooms(Number(e.target.value))}/></label>
          <label className="checkbox"><input type="checkbox" checked={renovated} onChange={e=>setRenovated(e.target.checked)}/> Renovated only</label>
          <button type="submit" className="primary-button" disabled={loading}>{loading?'Searching…':'Search & compare'}</button>
        </form>
        {error&&<p role="alert">{error}</p>}
      </section>

      <section className="grid">
        <div className="stack">
          <div className="panel">
            <div className="panel-heading">
              <div><p className="label">Agent-visible inventory</p><h2>Search results</h2></div>
              <span className="count">{results.length}</span>
            </div>

            {results.length === 0 ? (
              <div className="empty">Use Search & compare above to see the synthetic inventory.</div>
            ) : (
              <div className="cards">
                {results.map((property) => (
                  <article className="property-card" id={"property-"+property.id} key={property.id}>
                    <div className="property-topline"><span>{property.neighborhood}</span><strong>€{property.price}/mo</strong></div>
                    <h3>{property.title}</h3>
                    <p>{property.areaSqm} m² · {property.bedrooms} bedrooms · {property.renovated ? 'Renovated' : 'Not renovated'}</p>
                    <div className="chips">{property.features.slice(0, 3).map((feature) => <span key={feature}>{feature}</span>)}</div>
                    <footer><code>{property.id}</code> <button type="button" className="small-button" onClick={()=>void preview(property.id)}>Preview enquiry</button></footer>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="panel">
            <p className="label">Transparent decision support</p>
            <h2>Agent comparison</h2>
            {!comparison ? (
              <div className="empty">Search for at least two listings to see a deterministic, priority-aware ranking.</div>
            ) : (
              <div className="ranking">
                <div className="priority-line">Priorities: {comparison.priorities.join(' · ')}</div>
                {comparison.ranking.map((item, index) => (
                  <article className="rank-row" key={item.propertyId}>
                    <span className="rank-number">#{index + 1}</span>
                    <div className="rank-copy">
                      <strong>{item.title}</strong>
                      <small>{item.strengths.length ? `Strengths: ${item.strengths.join(', ')}` : 'Balanced profile'}{item.tradeoffs.length ? ` · Tradeoffs: ${item.tradeoffs.join(', ')}` : ''}</small>
                    </div>
                    <span className="score">{item.score}</span>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="panel enquiry-panel">
            <p className="label">Human-controlled next step</p>
            <h2>Enquiry review</h2>
            {!enquiry ? (
              <div className="empty">Select Preview enquiry on a property, or ask the agent to prepare one. Nothing is sent.</div>
            ) : (
              <div className="enquiry-card">
                <div className="confirmation-pill">Human confirmation required</div>
                <h3>{enquiry.propertyTitle}</h3>
                <p>{enquiry.message}</p>
                <div className="enquiry-meta">
                  {enquiry.name && <span>Name: {enquiry.name}</span>}
                  {enquiry.email && <span>Email: {enquiry.email}</span>}
                  {enquiry.phone && <span>Phone: {enquiry.phone}</span>}
                </div>
                <button type="button" disabled title="Challenge Edition intentionally does not auto-send enquiries">Review only — sending disabled in challenge demo</button><button type="button" className="small-button clear-preview" onClick={()=>setEnquiry(null)}>Discard preview</button>
              </div>
            )}
          </div>
        </div>

        <aside className="panel activity-panel">
          <p className="label">Human + agent collaboration</p>
          <h2>Activity</h2>
          <ol className="activity-list">{activity.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ol>
          <div className="tool-list">
            <p className="label">Existing WebMCP tools</p>
            <code>search_properties</code>
            <code>get_property_details</code>
            <code>compare_properties</code>
            <code>save_favorite</code>
            <code>prepare_enquiry</code>
          </div>
        </aside>
      </section>

      <footer className="page-footer">
        <span>Challenge-safe demo data · no production secrets</span>
        <span>Open Agentic Web browser runtime · existing WebMCP preserved</span>
      </footer>
    </main>
  );
}
