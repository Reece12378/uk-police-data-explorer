import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import {
  Activity, ArrowDownRight, ArrowUpRight, CalendarDays, CheckCircle2,
  ChevronDown, CircleHelp, Database, ExternalLink, Filter, Info,
  LoaderCircle, MapPin, Menu, RefreshCw, Search, Shield, SlidersHorizontal,
  X
} from 'lucide-react';
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip,
  XAxis, YAxis, BarChart, Bar
} from 'recharts';

const API = 'https://data.police.uk/api';
const EXAMPLE = { lat: '52.629729', lng: '-1.131592', label: 'Leicester city-centre example' };

async function getJson(url, signal) {
  const response = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  if (!response.ok) {
    if (response.status === 429) throw new Error('The Police API is receiving too many requests. Please wait a moment and try again.');
    if (response.status === 404) throw new Error('The requested data could not be found. Try another date or location.');
    throw new Error(`The Police API returned an error (${response.status}). Please try again.`);
  }
  return response.json();
}

const nice = (value = '') => value.replaceAll('-', ' ').replace(/\b\w/g, c => c.toUpperCase());

export default function App() {
  const [forces, setForces] = useState([]);
  const [categories, setCategories] = useState([]);
  const [dates, setDates] = useState([]);
  const [force, setForce] = useState('');
  const [category, setCategory] = useState('all-crime');
  const [date, setDate] = useState('');
  const [lat, setLat] = useState(EXAMPLE.lat);
  const [lng, setLng] = useState(EXAMPLE.lng);
  const [crimes, setCrimes] = useState([]);
  const [forceInfo, setForceInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [mobileFilters, setMobileFilters] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const controller = new AbortController();
    async function initialise() {
      try {
        const [forceData, categoryData, dateData] = await Promise.all([
          getJson(`${API}/forces`, controller.signal),
          getJson(`${API}/crime-categories`, controller.signal),
          getJson(`${API}/crimes-street-dates`, controller.signal)
        ]);
        setForces(forceData);
        setCategories(categoryData);
        setDates(dateData);
        if (dateData?.length) setDate(dateData[0].date);
      } catch (e) {
        if (e.name !== 'AbortError') setError(e.message);
      } finally {
        setInitialLoading(false);
      }
    }
    initialise();
    return () => controller.abort();
  }, []);

  const searchCrimes = useCallback(async (event) => {
    event?.preventDefault();
    const latitude = Number(lat), longitude = Number(lng);
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
        !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      setError('Enter a valid latitude (−90 to 90) and longitude (−180 to 180).');
      return;
    }
    if (!date) {
      setError('Choose a month for which data is available.');
      return;
    }
    setLoading(true);
    setError('');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);
    try {
      const endpoint = `${API}/crimes-street/${encodeURIComponent(category)}?date=${encodeURIComponent(date)}&lat=${latitude}&lng=${longitude}`;
      const data = await getJson(endpoint, controller.signal);
      setCrimes(Array.isArray(data) ? data : []);
      setHasSearched(true);
    } catch (e) {
      setError(e.name === 'AbortError'
        ? 'The request timed out. The API may be busy; please try again.'
        : e.message);
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  }, [lat, lng, date, category]);

  useEffect(() => {
    if (!force) { setForceInfo(null); return; }
    const controller = new AbortController();
    getJson(`${API}/forces/${encodeURIComponent(force)}`, controller.signal)
      .then(setForceInfo).catch(() => setForceInfo(null));
    return () => controller.abort();
  }, [force]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    crimes.forEach(crime => { counts[crime.category] = (counts[crime.category] || 0) + 1; });
    return Object.entries(counts)
      .map(([name, count]) => ({ name: nice(name), count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [crimes]);

  const monthlyTrend = useMemo(() => {
    const count = crimes.length;
    return [{ month: date || 'Selected month', count }];
  }, [crimes, date]);

  const resultLabel = date ? new Date(`${date}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : 'Selected month';

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="UK Police Data Explorer home">
          <span className="brand-mark"><Shield size={22} /></span>
          <span><strong>UK DATA EXPLORER</strong><small>PUBLIC INFORMATION PORTAL</small></span>
        </a>
        <nav className="top-links">
          <a href="#explore">Explore data</a>
          <a href="#about">About the data</a>
          <a href="https://data.police.uk/docs/" target="_blank" rel="noreferrer">API documentation <ExternalLink size={13}/></a>
        </nav>
        <div className="live-status"><span className="status-dot"/> Live API connection</div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span/> OPEN GOVERNMENT DATA</div>
            <h1>Understand your area.<br/><em>Explore the data.</em></h1>
            <p>Explore publicly available street-level crime data from police forces across England and Wales, using the official Police API.</p>
            <div className="hero-meta"><span><Database size={15}/> No account required</span><span><Activity size={15}/> Live data requests</span></div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one"/><div className="orbit orbit-two"/>
            <div className="art-center"><Shield size={54}/><span>PUBLIC<br/>DATA</span></div>
            <div className="art-chip chip-a"><MapPin size={16}/> LOCATION</div>
            <div className="art-chip chip-b"><Activity size={16}/> INSIGHTS</div>
            <div className="art-chip chip-c"><Database size={16}/> OPEN API</div>
          </div>
        </section>

        <section className="workspace" id="explore">
          <div className="section-heading">
            <div><div className="eyebrow dark">INTERACTIVE DATA TOOL</div><h2>Crime data explorer</h2><p>Choose a location and reporting month to retrieve records from the Police API.</p></div>
            <button className="mobile-filter-toggle" onClick={() => setMobileFilters(v => !v)}><SlidersHorizontal size={16}/> Filters</button>
          </div>

          <div className="explorer-grid">
            <aside className={`filter-panel ${mobileFilters ? 'show' : ''}`}>
              <div className="panel-title"><div><Filter size={17}/><strong>Search filters</strong></div><span className="live-tag">API powered</span></div>
              <form onSubmit={searchCrimes}>
                <label htmlFor="force">Police force information <span className="optional">OPTIONAL</span></label>
                <div className="select-wrap">
                  <select id="force" value={force} onChange={e => setForce(e.target.value)} disabled={initialLoading}>
                    <option value="">All / not specified</option>
                    {forces.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                  </select><ChevronDown size={16}/>
                </div>
                <p className="field-hint"><Info size={13}/> Selecting a force loads its public details. Crime results are searched by coordinates, category and month.</p>
                {forceInfo && <div className="force-card"><strong>{forceInfo.name}</strong>{forceInfo.description && <p>{forceInfo.description}</p>}{forceInfo.url && <a href={forceInfo.url} target="_blank" rel="noreferrer">Force website <ExternalLink size={12}/></a>}</div>}

                <label htmlFor="category">Crime category</label>
                <div className="select-wrap">
                  <select id="category" value={category} onChange={e => setCategory(e.target.value)} disabled={initialLoading}>
                    <option value="all-crime">All crime categories</option>
                    {categories.filter(c => c.url !== 'all-crime').map(c => <option key={c.url} value={c.url}>{c.name}</option>)}
                  </select><ChevronDown size={16}/>
                </div>

                <label htmlFor="date">Reporting month</label>
                <div className="select-wrap">
                  <select id="date" value={date} onChange={e => setDate(e.target.value)} disabled={initialLoading}>
                    {dates.map(d => <option key={d.date} value={d.date}>{new Date(`${d.date}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</option>)}
                  </select><ChevronDown size={16}/>
                </div>
                <div className="field-divider"/>
                <div className="label-row"><label>Search location</label><span className="optional">WGS84</span></div>
                <div className="coord-grid">
                  <div><label htmlFor="lat" className="sub-label">Latitude</label><input id="lat" inputMode="decimal" value={lat} onChange={e => setLat(e.target.value)} placeholder="52.629729"/></div>
                  <div><label htmlFor="lng" className="sub-label">Longitude</label><input id="lng" inputMode="decimal" value={lng} onChange={e => setLng(e.target.value)} placeholder="-1.131592"/></div>
                </div>
                <p className="field-hint"><Info size={13}/> Enter coordinates for the centre of the area. The API searches within approximately one mile.</p>
                <button className="search-button" type="submit" disabled={loading || initialLoading}>
                  {loading ? <><LoaderCircle className="spin" size={17}/> Retrieving data...</> : <><Search size={17}/> Explore crime data</>}
                </button>
                <button className="reset-button" type="button" onClick={() => {setLat(EXAMPLE.lat);setLng(EXAMPLE.lng);setCategory('all-crime');setForce('');if(dates.length)setDate(dates[0].date);}}>Reset filters</button>
              </form>
              {initialLoading && <div className="loading-note"><LoaderCircle className="spin" size={15}/> Connecting to government API...</div>}
            </aside>

            <section className="results-panel">
              {error && <div className="error-banner" role="alert"><Info size={18}/><span>{error}</span><button onClick={() => setError('')} aria-label="Dismiss error"><X size={16}/></button></div>}
              <div className="results-topline">
                <div><div className="eyebrow dark">YOUR RESULTS</div><h3>{hasSearched ? 'Search results' : 'Explore an area'}</h3></div>
                {hasSearched && <button className="refresh-button" onClick={searchCrimes} disabled={loading}><RefreshCw size={14}/> Refresh</button>}
              </div>

              {!hasSearched && !loading ? (
                <div className="empty-state">
                  <div className="empty-icon"><MapPin size={28}/></div>
                  <h3>Your data will appear here</h3>
                  <p>Choose a reporting month and crime category, enter coordinates, then select <strong>Explore crime data</strong>.</p>
                  <div className="example-note"><Info size={15}/> Example coordinates are pre-filled to help you try the explorer.</div>
                </div>
              ) : loading ? (
                <div className="loading-state"><LoaderCircle className="spin" size={30}/><strong>Retrieving public data</strong><span>Contacting data.police.uk...</span></div>
              ) : (
                <>
                  <div className="result-context"><span><MapPin size={14}/> {Number(lat).toFixed(4)}, {Number(lng).toFixed(4)}</span><span><CalendarDays size={14}/> {resultLabel}</span><span><Activity size={14}/> {nice(category)}</span></div>
                  <div className="stat-grid">
                    <div className="stat-card primary-stat"><span>CRIME RECORDS</span><strong>{crimes.length.toLocaleString('en-GB')}</strong><small>Returned by the API</small><div className="stat-icon"><Activity size={20}/></div></div>
                    <div className="stat-card"><span>CATEGORIES FOUND</span><strong>{categoryCounts.length}</strong><small>In this result set</small><div className="stat-icon"><Database size={20}/></div></div>
                    <div className="stat-card"><span>REPORTING PERIOD</span><strong className="stat-date">{date || '—'}</strong><small>Selected data month</small><div className="stat-icon"><CalendarDays size={20}/></div></div>
                  </div>
                  <div className="data-card">
                    <div className="card-heading"><div><h4>Crime category breakdown</h4><p>Number of records returned in each category</p></div></div>
                    {categoryCounts.length ? <div className="chart-wrap"><ResponsiveContainer width="100%" height={260}><BarChart data={categoryCounts} layout="vertical" margin={{left: 8,right: 20,top: 4,bottom: 4}}><CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e8edf2"/><XAxis type="number" tickLine={false} axisLine={false} tick={{fontSize:11,fill:'#7c8a99'}} allowDecimals={false}/><YAxis type="category" dataKey="name" width={150} tickLine={false} axisLine={false} tick={{fontSize:11,fill:'#536579'}}/><Tooltip cursor={{fill:'#f2f6fa'}}/><Bar dataKey="count" name="Records" fill="#2672a8" radius={[0,5,5,0]} barSize={17}/></BarChart></ResponsiveContainer></div> : <div className="no-results">No crime records were returned for these filters.</div>}
                  </div>
                  <div className="data-card map-card">
                    <div className="card-heading"><div><h4>Approximate incident locations</h4><p>Location markers are anonymised by the data provider.</p></div><span className="map-count">{crimes.length} records</span></div>
                    <div className="map-frame">
                      <MapContainer center={[Number(lat),Number(lng)]} zoom={13} scrollWheelZoom={false} key={`${lat}-${lng}-${date}-${category}`}>
                        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
                        {crimes.filter(c => c.location?.latitude && c.location?.longitude).map(c => <CircleMarker key={c.persistent_id || c.id} center={[Number(c.location.latitude),Number(c.location.longitude)]} radius={6} pathOptions={{color:'#176a9d',fillColor:'#398fbd',fillOpacity:.65,weight:1}}><Popup><strong>{nice(c.category)}</strong><br/>{c.location.street?.name || 'Approximate location'}<br/><small>{c.month}</small></Popup></CircleMarker>)}
                      </MapContainer>
                    </div>
                  </div>
                  <div className="data-card table-card">
                    <div className="card-heading"><div><h4>Returned records</h4><p>Showing up to 100 records from the API response</p></div></div>
                    <div className="table-scroll"><table><thead><tr><th>Crime category</th><th>Approximate street</th><th>Month</th><th>Location type</th></tr></thead><tbody>
                      {crimes.slice(0,100).map(c => <tr key={c.persistent_id || c.id}><td><span className="category-pill">{nice(c.category)}</span></td><td>{c.location?.street?.name || 'Not available'}</td><td>{c.month}</td><td>{c.location_type || '—'}</td></tr>)}
                    </tbody></table>{!crimes.length && <div className="no-results">No records to display.</div>}</div>
                  </div>
                </>
              )}
            </section>
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="about-icon"><CircleHelp size={23}/></div>
          <div><div className="eyebrow dark">DATA NOTES</div><h3>Understand what you're viewing</h3>
            <p>This explorer displays records supplied through the UK Police API. Street-level locations are approximate and anonymised; they should not be interpreted as the exact location of an incident. Crime records are not a measure of personal risk and do not show every incident that may have occurred.</p>
            <div className="about-links"><a href="https://data.police.uk/about/" target="_blank" rel="noreferrer">How the data is collected <ExternalLink size={13}/></a><a href="https://data.police.uk/docs/" target="_blank" rel="noreferrer">Read API documentation <ExternalLink size={13}/></a></div>
          </div>
        </section>
      </main>

      <footer><div className="footer-brand"><Shield size={18}/> <strong>UK DATA EXPLORER</strong></div><span>Independent educational project · Not an official police service</span><span>Data source: <a href="https://data.police.uk/" target="_blank" rel="noreferrer">data.police.uk</a></span></footer>
    </div>
  );
}
