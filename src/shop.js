export const emit=(type,detail)=>window.dispatchEvent(new CustomEvent('kira:'+type,{detail}))
export const launch=id=>emit('open',id)

// Perform the same rounding as the reservation function, once per basket.
export function deal(lines, promotion = 0) {
  const count = lines.reduce((n, item) => n + item.qty, 0)
  const cents = lines.reduce((n, item) => n + Math.round(item.card.price * 100) * item.qty, 0)
  const lot = count >= 5 ? 10 : count >= 3 ? 5 : 0
  const rate = Math.max(lot, Number(promotion) || 0)
  return { rate, promoWins: rate > lot, total: Math.round(cents * (100 - rate) / 100) / 100 }
}

export function messagePrefix(delivery) {
  return delivery ? 'Livraison souhaitée · ' + delivery + '\n' : ''
}

export function restoreCart(saved) {
  const lines = new Map()
  if (Array.isArray(saved)) for (const row of saved) {
    if (typeof row?.id !== 'string' || !Number.isSafeInteger(row.qty) || row.qty < 1) continue
    lines.set(row.id, Math.min(20, (lines.get(row.id) || 0) + row.qty))
  }
  return Array.from(lines, ([id, qty]) => ({ id, qty }))
}
export function tilt(e){
 const el=e.currentTarget
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 if(e.type!=='pointermove'){el.style.removeProperty('transform');el.style.removeProperty('--glow');return}
 const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
 el.style.transform='perspective(850px) rotateY('+((x-.5)*12)+'deg) rotateX('+((.5-y)*10)+'deg)'
 el.style.setProperty('--glow',x*100+'% '+y*100+'%')
}
