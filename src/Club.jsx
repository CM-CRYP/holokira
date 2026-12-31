import {useEffect,useRef,useState} from 'react'
import {supabase as db} from './api'
import {cardPath} from './seo'
import './Club.css'
const eur=n=>Number(n).toLocaleString('fr-FR',{style:'currency',currency:'EUR'})
const emit=(type,detail)=>window.dispatchEvent(new CustomEvent('kira:'+type,{detail}))
const toggle=(a,id)=>a.includes(id)?a.filter(x=>x!==id):[...a,id]
export const launch=id=>emit('open',id)
export function Compare({card}){
 return <button className="kc-link" type="button" onClick={()=>emit('compare',card.id)}>⇄ Comparer</button>
}
export function tilt(e){
 const el=e.currentTarget
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 if(e.type!=='pointermove'){el.style.removeProperty('transform');el.style.removeProperty('--glow');return}
 const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
 el.style.transform='perspective(850px) rotateY('+((x-.5)*12)+'deg) rotateX('+((.5-y)*10)+'deg)'
 el.style.setProperty('--glow',x*100+'% '+y*100+'%')
}
function Member({user,cards,id,cart}){
 const [profile,set]=useState(null),[info,data]=useState({}),[msg,say]=useState(''),[busy,lock]=useState(false),[search,find]=useState('')
 useEffect(()=>{let on=true
 Promise.all([db.from('hk_club').select('*').eq('member',user.id).maybeSingle(),db.rpc('hk_account')]).then(([a,b])=>{
 if(!on)return
 if(a.error||b.error)return say('Impossible de charger le compte.')
 set(a.data||{member:user.id,album:[],wishes:[],wanted:'',alerts:false,reminder:false});data(b.data||{})
 });return()=>{on=false}},[user.id])
 async function save(change){
 lock(true)
 const row={...profile,...change,changed:new Date().toISOString()}
 row.basket=row.reminder?cart.map(x=>x.id):[]
 const {error}=await db.from('hk_club').upsert(row)
 if(!error)set(row)
 say(error?'Échec de la sauvegarde.':'Enregistré');lock(false)
 }
 const lookup=x=>cards.find(c=>c.id===x)
 const completed=(info.orders||[]).filter(o=>o.status==='Terminée')
 const focus=lookup(search||id)||cards[0]
 const p=profile
 return <><p>{user.email} <button onClick={async()=>{await db.auth.signOut();location.reload()}}>Déconnexion</button></p>
 <output>{msg}</output>
 {p&&<><h3>{p.album.length} dans mon album · {eur(p.album.reduce((sum,x)=>sum+Number(lookup(x)?.price||0),0))}</h3>
 <small>Somme des prix boutique connus. {completed.reduce((sum,o)=>sum+Math.floor(o.total),0)} Kira Points indicatifs · 1 par euro entier de commande terminée, sans valeur monétaire.</small>
 {focus&&<><select aria-label="Choisir une carte" value={focus.id} onChange={e=>find(e.target.value)}>{cards.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
 <button disabled={busy} onClick={()=>save({album:toggle(p.album,focus.id)})}>{p.album.includes(focus.id)?'Retirer de mon album':'Ajouter à mon album'}</button>
 <button disabled={busy} onClick={()=>save({wishes:toggle(p.wishes,focus.id)})}>{p.wishes.includes(focus.id)?'Retirer des souhaits':'♡ Je la cherche'}</button>
 <details><summary>À compléter dans cette édition · catalogue HoloKira</summary>
 {cards.filter(c=>(c.passport?.edition||c.set)===(focus.passport?.edition||focus.set)&&!p.album.includes(c.id)).map(c=><a key={c.id} href={cardPath(c)}>{c.name}</a>)}</details></>}
 {['album','wishes'].map(k=><details key={k}><summary>{k==='album'?'Mon album':'Mes souhaits synchronisés'} · {p[k].length}</summary>
 {p[k].map(lookup).filter(Boolean).map(c=><a key={c.id} href={cardPath(c)}>{c.name} · {eur(c.price)}</a>)}</details>)}
 <form onSubmit={e=>{e.preventDefault();const f=e.currentTarget.elements;save({wanted:f.wanted.value,alerts:f.alerts.checked,reminder:f.reminder.checked})}}>
 <textarea name="wanted" maxLength="1500" placeholder="Mes recherches · Pokémon, édition, numéro…" defaultValue={p.wanted}/>
 <label><input type="checkbox" name="alerts" defaultChecked={p.alerts}/> Je souhaite recevoir les alertes pour mes souhaits.</label>
 <label><input type="checkbox" name="reminder" defaultChecked={p.reminder}/> J’accepte un rappel pour mon panier enregistré.</label>
 <button disabled={busy}>Enregistrer mes préférences</button><small>Envois automatiques désactivés.</small></form>
 <h3>Mes réservations et expéditions</h3>
 {(info.orders||[]).map(o=><details key={o.id}><summary>{new Date(o.day).toLocaleDateString('fr')} · {o.status} · {eur(o.total)}</summary>
 <p>{o.id}</p>{o.items?.map(x=><p key={x}>{lookup(x)?.name||x}</p>)}<p>{[o.stage,o.carrier,o.tracking].filter(Boolean).join(' · ')}</p>
 {o.status==='Terminée'&&!o.reviewed&&<form onSubmit={async e=>{e.preventDefault();const f=e.currentTarget.elements
 const {error}=await db.from('hk_reviews').insert({order_id:o.id,stars:Number(f.stars.value),body:f.body.value.trim()})
 say(error?'Avis non enregistré.':'Merci, ton avis attend la modération.');if(!error)data({...info,orders:info.orders.map(x=>x.id===o.id?{...x,reviewed:true}:x)})}}>
 <select name="stars" aria-label="Note">{[5,4,3,2,1].map(n=><option key={n} value={n}>{n}/5</option>)}</select><textarea name="body" placeholder="Avis public, sans coordonnées" required minLength={2} maxLength={600}/><button>Déposer mon avis</button></form>}</details>)}
 {!info.orders?.length&&<p>Aucune réservation liée à ce compte.</p>}
 <h3>Offres et recherches au Japon</h3>
 {info.offers?.map((o,i)=><p key={i}>{lookup(o.card)?.name} · {eur(o.amount)} · {o.stage} {o.counter&&' · Contre-offre '+eur(o.counter)}</p>)}
 {info.japan?.map(j=><a key={j.token} href={'/recherche-japon/'+encodeURIComponent(j.token)}>{j.name} · {j.status}</a>)}
 {!info.offers?.length&&!info.japan?.length&&<p>Aucune demande pour le moment.</p>}</>}</>
}
function Login(){
 const [msg,say]=useState(''),[busy,lock]=useState(false)
 return <form onSubmit={async e=>{e.preventDefault();if(!db)return say('Service indisponible')
 const f=e.currentTarget.elements,signup=e.nativeEvent.submitter?.value==='new'
 lock(true)
 const {data,error}=await db.auth[signup?'signUp':'signInWithPassword']({email:f.email.value.trim(),password:f.password.value,...(signup?{options:{emailRedirectTo:location.origin}}:{})})
 lock(false);say(error?'Connexion ou inscription impossible. Vérifie les informations ou réessaie plus tard.':data.session?'Connecté':'Vérifie ta boîte mail pour confirmer ton compte.')
 }}>
 <p>Retrouve ton album, tes offres et le suivi de tes réservations effectuées en étant connecté.</p>
 <input type="email" name="email" placeholder="E-mail" autoComplete="email" required/><input name="password" type="password" placeholder="Mot de passe" required autoComplete="current-password"/>
 <button disabled={busy}>Connexion</button><button disabled={busy} value="new">Créer un compte</button><output>{msg}</output></form>
}
export function Club({cards,cart}){
 const ref=useRef(),[user,set]=useState(null),[ids,pick]=useState([]),[mode,show]=useState(''),[focus,select]=useState('')
 useEffect(()=>{
 const auth=db?.auth.onAuthStateChange((_,s)=>set(s?.user||null))
 function open(e){select(e.detail||'');show('club');ref.current.showModal()}
 function compare(e){pick(old=>[...old.filter(x=>x!==e.detail),e.detail].slice(-2));show('compare');ref.current.showModal()}
 window.addEventListener('kira:open',open);window.addEventListener('kira:compare',compare)
 return()=>{auth?.data.subscription.unsubscribe();window.removeEventListener('kira:open',open);window.removeEventListener('kira:compare',compare)}
 },[])
 return <dialog className="kc" ref={ref} onClose={()=>show('')}><button className="kc-x" onClick={()=>ref.current.close()}>Fermer ×</button>
 {mode==='compare'?<><h2>Face à face</h2><div className="kc-pair">{[0,1].map(i=>{
 const c=cards.find(x=>x.id===ids[i])
 return <div key={i}><select aria-label={'Carte '+(i+1)} value={ids[i]||''} onChange={e=>{const a=[...ids];a[i]=e.target.value;pick(a)}}><option value="" disabled>Choisir une carte</option>{cards.map(x=><option key={x.id} value={x.id} disabled={x.id===ids[1-i]}>{x.name}</option>)}</select>
 {c&&<><a href={cardPath(c)}><img alt={c.name} src={c.imageUrls?.[0]||c.imageUrl}/>{c.name}</a><h3>{eur(c.price)}</h3>
 {[c.passport?.edition||c.set,c.passport?.number,c.passport?.year,c.language,c.grade,c.condition,c.flaws,c.passport?.artist].filter(Boolean).map((v,j)=><p key={j}>{v}</p>)}</>}</div>})}</div></>:mode==='club'?<><h2>Club HoloKira</h2>{user?<Member key={user.id} user={user} cards={cards} id={focus} cart={cart}/>:<Login/>}</>:null}</dialog>
}
export function Promo({draft,set}){
 const [code,type]=useState(draft.coupon||''),[msg,say]=useState('')
 return <div className="kc"><label>Livraison souhaitée
 <select value={draft.delivery||''} onChange={e=>set({...draft,delivery:e.target.value})}><option value="">À convenir</option><option>Mondial Relay</option><option>Colissimo</option></select></label>
 <small>Disponibilité, point relais et frais à confirmer avec HoloKira après réservation.</small>
 <input placeholder="Code promo" maxLength={30} value={code} onChange={e=>{type(e.target.value.toUpperCase());say('');set({...draft,coupon:'',rate:0})}}/>
 <button type="button" disabled={!code.trim()} onClick={async()=>{const {data,error}=await db.rpc('hk_rate',{token:code});say(error?'Service indisponible':data?'Meilleure remise retenue, sans cumul.':'Code non valide');if(data)set(prev=>({...prev,coupon:code.trim(),rate:data}))}}>Vérifier le code</button><small>{msg}</small></div>
}
export function Market({card}){
 const [sales,put]=useState(null)
 useEffect(()=>{let on=true;db?.from('hk_sales').select('*').eq('card_id',card.id).order('day').then(r=>{if(on)put(r.data)});return()=>{on=false}},[card.id])
 const recent=sales?.filter(r=>Date.parse(r.day)>Date.now()-90*86400000)||[]
 const last=sales?.at(-1),max=Math.max(...recent.map(r=>Number(r.price)),Number(card.price),1)
 return <section className="kc kc-paper"><Compare card={card}/> <button onClick={()=>launch(card.id)}>Mon album</button>
 <details><summary>Ventes comparables · 90 jours ({recent.length})</summary>
 {last?<><p>Dernière vente saisie · {eur(last.price)} le {last.day} · {last.condition} · <a target="_blank" rel="noreferrer" href={last.source}>Source</a></p>
 <p>Écart avec le prix boutique · {eur(card.price-last.price)}</p>
 {recent.length>0&&<svg viewBox="0 0 300 92" role="img" aria-label="Ventes sur 90 jours et prix boutique en pointillés"><path d={'M0 '+(86-card.price/max*80)+' h300'} stroke="currentColor" strokeDasharray="4 4"/>{recent.map(r=><circle key={r.id} cx={295-(Date.now()-Date.parse(r.day))/86400000*3.2} cy={86-r.price/max*80} r="4" fill="var(--red)"/>)}</svg>}
 {recent.map(r=><a target="_blank" rel="noreferrer" href={r.source} key={r.id}>{r.day} · {r.condition} · {eur(r.price)}</a>)}</>:<p>{sales?'Aucune vente documentée pour cette référence.':'Données indisponibles.'}</p>}</details></section>
}
export function Reviews(){
 const [list,set]=useState([])
 useEffect(()=>{db?.rpc('hk_testimonials').then(r=>set(r.data||[]))},[])
 return list.length?<section className="kc kc-paper"><h2>Avis après achat vérifié</h2>{list.map((r,i)=><p key={i}>{'★'.repeat(r.stars)} · {r.body}</p>)}</section>:null
}
export function Desk({cards}){
 const [data,set]=useState({}),[msg,say]=useState('')
 async function load(){
 const rows=await Promise.all(['hk_reviews','hk_codes','hk_sales'].map(t=>db.from(t).select('*')))
 if(rows.some(r=>r.error))return say('Données indisponibles')
 set({reviews:rows[0].data,codes:rows[1].data,sales:rows[2].data})
 }
 useEffect(()=>{if(db)load()},[])
 async function run(q){const {error}=await q;say(error?'Enregistrement refusé. Vérifie les valeurs et les doublons.':'Enregistré');if(!error)load()}
 function send(t,e){e.preventDefault();const f=Object.fromEntries(new FormData(e.target));if(f.code)f.code=f.code.trim().toUpperCase();run(db.from(t).insert(f))}
 return <section className="kc kc-paper"><h3>Club · Gestion commerciale</h3><output>{msg}</output>
 <details><summary>Codes promotionnels</summary><form onSubmit={e=>send('hk_codes',e)}><input placeholder="Code" name="code" minLength={3} maxLength={30} required/><input type="number" placeholder="Remise en %" name="rate" min="1" max="99" required/><button>Activer ce code</button></form>
 {data.codes?.map(r=><p key={r.code}>{r.code} · {r.rate} % <button onClick={()=>run(db.from('hk_codes').update({active:!r.active}).eq('code',r.code))}>{r.active?'Désactiver':'Réactiver'}</button></p>)}</details>
 <details><summary>Ventes comparables · {data.sales?.length}</summary><form onSubmit={e=>send('hk_sales',e)}>
 <select name="card_id">{cards.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
 <input name="price" type="number" min=".01" step=".01" required placeholder="Vente constatée en euros"/><input type="date" name="day" required/><input required name="condition" placeholder="État et grade équivalents"/><input name="source" placeholder="Lien public de la vente conclue" required type="url" pattern="https://.+"/><button>Publier cette vente documentée</button></form>
 {data.sales?.map(r=><p key={r.id}>{cards.find(c=>c.id===r.card_id)?.name} · {r.day} · {eur(r.price)} <button onClick={()=>{if(confirm('Retirer ce relevé ?'))run(db.from('hk_sales').delete().eq('id',r.id))}}>Retirer</button></p>)}</details>
 <details><summary>Modérer les avis · {data.reviews?.length}</summary>{data.reviews?.map(r=><p key={r.order_id}>{r.stars}/5 · {r.body} <button onClick={()=>run(db.from('hk_reviews').update({published:!r.published}).eq('order_id',r.order_id))}>{r.published?'Masquer':'Publier'}</button></p>)}</details></section>
}
export function Archive({cards}){
 const [key,set]=useState('artist'),[value,choose]=useState(''),[page,go]=useState(0)
 const fields=[...new Set(cards.map(c=>c.passport?.[key]).filter(Boolean))].sort()
 const list=cards.filter(c=>!value||c.passport?.[key]===value)
 const backs=cards.filter(c=>c.passport?.front&&!c.passport.back)
 return <section className="kc kc-paper"><h2>Explorer les passeports</h2>
 <p>Les repères de rareté varient selon le jeu, le pays et la série. Sur les cartes Pokémon classiques, le cercle désigne une commune, le losange une peu commune et l’étoile une rare. Une finition holographique décrit le reflet de la carte. Le grade évalue son état. Pour les promotions, vérifie aussi la distribution et le numéro imprimé.</p>
 <select aria-label="Explorer par" value={key} onChange={e=>{set(e.target.value);choose('')}}><option value="artist">Illustrateur</option><option value="edition">Édition</option><option value="rarity">Rareté</option></select>
 <select aria-label="Filtrer les passeports" value={value} onChange={e=>choose(e.target.value)}><option value="">Toutes les références</option>{fields.map(x=><option key={x}>{x}</option>)}</select>
 {value&&list.map(c=><article key={c.id}><a href={cardPath(c)}>{c.name} · {c.passport.number}</a><p>{c.passport.history}</p></article>)}
 {backs.length>0&&<details><summary>Planches photo · versos à identifier ({backs.length})</summary>
 {Array.from({length:Math.ceil(backs.length/8)},(_,i)=><button key={i} aria-pressed={i===page} onClick={()=>go(i)}>Planche {i+1}</button>)}
 <Sheet cards={backs.slice(page*8,page*8+8)}/></details>}</section>
}
function Sheet({cards}){
 const [open,set]=useState(false),ref=useRef()
 useEffect(()=>{const el=ref.current.closest('details'),fn=()=>set(el.open);fn();el.addEventListener('toggle',fn);return()=>el.removeEventListener('toggle',fn)},[])
 return <div ref={ref}>{open&&cards.map(c=><div key={c.id} className="kc-strip"><b>{c.id.slice(-5)} {c.name}</b>{c.imageUrls.map((url,i)=><a key={url} target="_blank" rel="noreferrer" href={url}><img src={c.thumbnailUrls?.[i]||url} alt={String(i+1)}/>{i+1}</a>)}</div>)}</div>
}
async function pixels(src){
 const img=new Image()
 img.crossOrigin='anonymous';img.src=src;await img.decode()
 const can=document.createElement('canvas');can.width=can.height=16
 const ctx=can.getContext('2d');ctx.drawImage(img,0,0,16,16)
 return ctx.getImageData(0,0,16,16).data
}
export function Assistant({draft,cards,update}){
 const [hits,put]=useState([]),[status,say]=useState(''),[q,find]=useState('')
 const source=draft.imageUrls?.[0]
 async function scan(){
 say('Comparaison en cours…');put([])
 try{
 const a=await pixels(source),rows=[]
 for(let i=0;i<cards.length;i+=5)await Promise.all(cards.slice(i,i+5).map(async c=>{
 try{const b=await pixels(c.thumbnailUrls?.[0]||c.imageUrls?.[0]);const d=b.reduce((s,v,j)=>s+Math.abs(v-a[j]),0)/768;rows.push({c,d})}catch{/* image unavailable */}
 }))
 put(rows.sort((a,b)=>a.d-b.d).slice(0,3).map(r=>r.c))
 say(rows.length?'Ressemblances à vérifier sur '+rows.length+' photos':'Aucune photo lisible')
 }catch{say('Photo illisible. Recherche par référence disponible.')}
 }
 const norm=s=>String(s||'').trim().toLowerCase()
 const similar=cards.filter(c=>draft.name&&norm(c.name)===norm(draft.name)&&c.id!==draft.id)
 const matches=q?cards.filter(c=>norm([c.name,c.passport?.number,c.set].join(' ')).includes(norm(q))).slice(0,6):hits
 const title=[draft.name,draft.set,draft.language,draft.grade].filter(Boolean).join(' · ')
 return <div className="kc">{similar.length>0&&<b>Doublon possible · {similar.map(c=>c.id).join(', ')}</b>}
 <button type="button" disabled={!source||status.includes('cours')} onClick={scan}>Comparer la première photo au stock</button><small>{status}</small>
 <input placeholder="Pokémon ou numéro officiel" value={q} onChange={e=>find(e.target.value)}/>
 {matches.map(c=><button type="button" key={c.id} onClick={()=>update(p=>({...p,name:c.name,set:c.set,language:c.language,rarity:c.rarity,type:c.type,description:[c.name,c.passport?.number,c.set].filter(Boolean).join(' · ')}))}>{c.name} · {c.passport?.number} · prix repère {eur(c.price)} · Reprendre la référence</button>)}
 <details><summary>Textes pour Vinted et eBay</summary>{['Vinted','eBay'].map(k=><label key={k}>{k}<textarea rows={5} readOnly value={[k==='eBay'?title.slice(0,80):draft.name,draft.description,draft.condition,draft.flaws,'Voir les photos de l’exemplaire.'].filter(Boolean).join('\n')}/></label>)}</details></div>
}
