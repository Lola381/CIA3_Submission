import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';

const typeColors = { Fire: '#ff956f', Water: '#78b9e8', Grass: '#8acb9a', Electric: '#f3ca59', Psychic: '#cb9ad4', Normal: '#b7b5a9' };
function PokemonCard({ pokemon, selected, onClick }) {
  return <button className={`pokemon-card ${selected ? 'selected' : ''}`} onClick={onClick}>
    <span className="card-number">#{String(pokemon.id).padStart(3, '0')}</span>
    <img src={pokemon.image} alt={pokemon.name} />
    <strong>{pokemon.name}</strong><span className="type" style={{ background: typeColors[pokemon.type] || '#aaa' }}>{pokemon.type}</span>
  </button>;
}
function Home() { return <section className="hero"><div className="hero-copy"><span className="eyebrow">A tiny Pokémon adventure</span><h1>Pick a team.<br/><em>Make a memory.</em></h1><p>Choose a few favorites and let PokéPal pick a playful matchup. No encyclopedias, just good company.</p><Link className="primary" to="/team">Build my team <span>↗</span></Link></div><div className="hero-art"><div className="sun"></div><span className="spark spark-one">✳</span><span className="spark spark-two">✦</span><img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png" alt="Pikachu"/><span className="art-note">your next<br/>little adventure</span></div><div className="hero-foot"><span>01 — PICK YOUR PALS</span><span>MADE FOR FUN, ALWAYS</span></div></section>; }
function Team() {
  const [pokemon, setPokemon] = useState([]), [selected, setSelected] = useState([]), [error, setError] = useState('');
  useEffect(() => { fetch('/api/pokemon').then(r => { if (!r.ok) throw new Error('Could not load Pokémon'); return r.json(); }).then(setPokemon).catch(() => setError('The Pokémon team is taking a nap. Please refresh.')); }, []);
  function toggle(id) { setSelected(s => s.includes(id) ? s.filter(x => x !== id) : s.length < 3 ? [...s, id] : s); }
  return <section className="page"><div className="page-heading"><div><span className="eyebrow">STEP 01 / YOUR PICKS</span><h1>Choose your <em>pals.</em></h1></div><p>Pick up to three Pokémon for your team.<br/>The rest can come along next time.</p></div><div className="team-grid">{pokemon.map(p => <PokemonCard key={p.id} pokemon={p} selected={selected.includes(p.id)} onClick={() => toggle(p.id)}/>)}</div>{error && <p>{error}</p>}<div className="page-bottom"><span>{selected.length} / 3 chosen</span><Link className={`primary ${selected.length === 0 ? 'disabled' : ''}`} onClick={e => { if (!selected.length) e.preventDefault(); }} to={`/play?team=${selected.join(',')}`}>See what happens <span>↗</span></Link></div></section>;
}
function Play() {
  const [team, setTeam] = useState([]), [opponent, setOpponent] = useState(null), [loading, setLoading] = useState(true);
  const ids = new URLSearchParams(window.location.search).get('team') || '';
  useEffect(() => { fetch(`/api/battle?team=${encodeURIComponent(ids)}`).then(r => r.json()).then(data => { setTeam(data.team); setOpponent(data.opponent); }).finally(() => setLoading(false)); }, [ids]);
  if (loading) return <section className="page"><h1>Finding your <em>matchup…</em></h1></section>;
  return <section className="page play-page"><span className="eyebrow">A FRIENDLY LITTLE MATCHUP</span><h1>Your team meets <em>{opponent?.name}!</em></h1><p className="subtitle">No winners or losers here. Just a chance to meet another Pokémon.</p><div className="battle-stage"><div className="team-side"><span>YOUR PALS</span><div className="battle-pals">{team.map(p => <img key={p.id} src={p.image} alt={p.name} title={p.name}/>)}</div></div><div className="versus">✦</div><div className="opponent-side"><span>NEW FRIEND</span><img src={opponent?.image} alt={opponent?.name}/><strong>{opponent?.name}</strong><small>{opponent?.type} type</small></div></div><p className="battle-note">“Every great adventure starts with a hello.”</p><div className="actions"><Link className="secondary" to="/team">Change my team</Link><Link className="primary" to="/">Back home <span>↗</span></Link></div></section>;
}
export default function App() { return <div className="shell"><header><Link className="brand" to="/"><span className="brand-mark">✳</span> poképal<span className="brand-dot">.</span></Link><nav><NavLink to="/" end>Home</NavLink><NavLink to="/team">Pick a team</NavLink></nav><span className="header-note">A LITTLE ADVENTURE CLUB</span></header><main><Routes><Route path="/" element={<Home/>}/><Route path="/team" element={<Team/>}/><Route path="/play" element={<Play/>}/></Routes></main><footer><span>POKÉPAL © 2025</span><span>MADE WITH A LITTLE WONDER <b>✳</b></span></footer></div>; }

