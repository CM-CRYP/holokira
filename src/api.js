import { createClient } from '@supabase/supabase-js'
import { publicSettings } from './domain.js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

function getCardImages(card) {
  const images = Array.isArray(card.imageUrls) ? card.imageUrls : []
  return [...images, card.imageUrl].filter(Boolean).filter((image, index, list) => list.indexOf(image) === index)
}

function toCardRow(card) {
  const images = getCardImages(card)
  const thumbnails = Array.isArray(card.thumbnailUrls) ? card.thumbnailUrls : []

  return {
    id: card.id,
    name: card.name,
    card_set: card.set || 'Set inconnu',
    rarity: card.rarity || 'Non renseignée',
    type: card.type || 'Non renseigné',
    condition: card.condition || 'Non renseigné',
    language: card.language || 'FR',
    grade: card.grade || 'Raw',
    price: Number(card.price) || 0,
    stock: Number(card.stock) || 0,
    status: card.status || (card.reserved ? 'reserved' : 'available'),
    reserved_until: card.reservedUntil || null,
    image_url: images[0] || null,
    image_urls: images,
    thumbnail_urls: thumbnails,
    description: card.description || null,
    flaws: card.flaws || null,
    negotiable: Boolean(card.negotiable),
    featured: Boolean(card.featured),
    is_japanese: Boolean(card.isJapanese),
    is_vintage: Boolean(card.isVintage),
    is_graded: Boolean(card.isGraded),
    is_promo: Boolean(card.isPromo),
    badge: card.badge || null,
    tags: card.tags || null,
    added_at: card.addedAt || null,
    color: card.color || '#db2a2a',
  }
}

function fromCardRow(row) {
  const imageUrls = Array.isArray(row.image_urls)
    ? row.image_urls
    : [row.image_url].filter(Boolean)

  return {
    id: row.id,
    updatedAt: row.updated_at,
    name: row.name,
    set: row.card_set,
    rarity: row.rarity,
    type: row.type,
    condition: row.condition,
    language: row.language,
    grade: row.grade,
    price: Number(row.price),
    stock: Number(row.stock),
    status: row.status,
    reserved: row.status === 'reserved',
    reservedUntil: row.reserved_until || '',
    imageUrl: imageUrls[0] || row.image_url || '',
    imageUrls,
    thumbnailUrls: Array.isArray(row.thumbnail_urls) ? row.thumbnail_urls : [],
    description: row.description || '',
    flaws: row.flaws || '',
    privateNote: '',
    negotiable: Boolean(row.negotiable),
    featured: Boolean(row.featured),
    isJapanese: Boolean(row.is_japanese),
    isVintage: Boolean(row.is_vintage),
    isGraded: Boolean(row.is_graded),
    isPromo: Boolean(row.is_promo),
    badge: row.badge || '',
    tags: row.tags || '',
    addedAt: row.added_at || row.created_at || '',
    color: row.color,
  }
}

function fromReservationRow(row) {
  return {
    id: row.id,
    customer: row.customer_name,
    email: row.customer_email,
    phone: row.customer_phone || '',
    message: row.customer_message,
    total: Number(row.total),
    items: Number(row.items_count),
    status: row.status,
    reservedUntil: row.reserved_until || '',
    privateNote: row.private_note || '',
    emailSent: Boolean(row.email_sent),
    date: row.created_at?.slice(0, 10) || '',
    history: (row.reservation_events || []).map((event) => ({
      id: event.id,
      type: event.event_type,
      oldStatus: event.old_status || '',
      newStatus: event.new_status || '',
      note: event.note || '',
      createdAt: event.created_at,
    })),
    lines: (row.reservation_items || []).map((item) => ({
      id: item.card_id,
      qty: Number(item.quantity),
      price: Number(item.unit_price),
      name: item.cards?.name || item.card_id,
      set: item.cards?.card_set || '',
      rarity: item.cards?.rarity || '',
      type: item.cards?.type || '',
      condition: item.cards?.condition || '',
      language: item.cards?.language || '',
      grade: item.cards?.grade || '',
      color: item.cards?.color || '#db2a2a',
    })),
  }
}

function toSellRequestRow(request) {
  return {
    id: request.id,
    full_name: request.fullName,
    email: request.email,
    phone: request.phone || null,
    card_list: request.cardList,
    condition: request.condition || null,
    expected_price: request.expectedPrice || null,
    status: 'Nouvelle',
  }
}

function fromSellRequestRow(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone || '',
    cardList: row.card_list,
    condition: row.condition || '',
    expectedPrice: row.expected_price || '',
    status: row.status,
    date: row.created_at?.slice(0, 10) || '',
  }
}

export async function getBackendConfig() {
  return {
    emailEnabled: false,
    databaseEnabled: Boolean(supabase),
  }
}

export async function getAdminSession() {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  if (!data.session) return null

  const { data: isAdmin, error } = await supabase.rpc('is_current_user_admin')
  if (error || isAdmin !== true) {
    return null
  }

  return data.session
}

export async function signInAdmin({ email, password }) {
  if (!supabase) {
    return { session: null, error: { message: 'Supabase is not configured.' } }
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error || !data.session) return { session: null, error }

  const { data: isAdmin, error: accessError } = await supabase.rpc('is_current_user_admin')
  if (accessError || isAdmin !== true) {
    await supabase.auth.signOut()
    return {
      session: null,
      error: {
        message: accessError
          ? 'Sécurité Supabase non installée. Relance le fichier supabase-schema.sql.'
          : "Ce compte n'est pas autorisé à ouvrir l'administration.",
      },
    }
  }

  return { session: data.session, error: null }
}

export async function signOutAdmin() {
  if (!supabase) return
  await supabase.auth.signOut()
}

export function onAdminAuthStateChange(callback) {
  if (!supabase) return () => {}

  let previousUser
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    if (!session || (previousUser && previousUser !== session.user.id)) callback(null)
    previousUser = session?.user?.id
  })

  return () => data.subscription.unsubscribe()
}

export async function fetchCards({ includePrivateNotes = false } = {}) {
  if (!supabase) return null
  await supabase.rpc('release_expired_reservations')
  const { data, error } = await supabase.from('cards').select('*').order('created_at')
  if (error) return null

  const {data: passports,error: passportError}=await supabase.from('hk_passports').select('*')
  if(passportError && includePrivateNotes)throw passportError
  const byId=new Map((passports||[]).map(p=>[p.card_id,p]))
  const cards = data.map(row=>({...fromCardRow(row),passport:byId.get(row.id)||null}))
  if (!includePrivateNotes || cards.length === 0) return cards

  const { data: notes, error: notesError } = await supabase
    .from('card_private_notes')
    .select('card_id, note')

  if (notesError) throw notesError

  const noteByCard = new Map(notes.map((row) => [row.card_id, row.note]))
  return cards.map((card) => ({ ...card, privateNote: noteByCard.get(card.id) || '' }))
}

export async function syncCards(cards, originalCards = []) {
  if (!supabase) return { saved: false }
  const original = new Map(originalCards.map((card) => [card.id, card]))
  const changed = cards.filter((card) => {
    const previous = original.get(card.id)
    return !previous || JSON.stringify(toCardRow(previous)) !== JSON.stringify(toCardRow(card)) || previous.privateNote !== card.privateNote
  })
  const { data, error } = await supabase.rpc('admin_save_cards', {
    cards_payload: changed.map((card) => ({
      ...toCardRow(card),
      expected_updated_at: original.get(card.id)?.updatedAt || null,
      private_note: card.privateNote || '',
    })),
  })
  return { saved: !error, error, cards: error ? undefined : (data || []).map((row) => ({ ...fromCardRow(row), passport: original.get(row.id)?.passport || null, privateNote: row.private_note || '' })) }
}

export async function fetchSiteSettings() {
  if (!supabase) return null
  const { data, error } = await supabase.rpc('get_public_site_settings')
  if (error) throw error
  return data
}

export async function saveSiteSettings(site) {
  if (!supabase) return { saved: false, error: { message: 'Connexion au serveur indisponible.' } }
  const { error } = await supabase.from('site_settings').upsert({
    id: 'default', payload: publicSettings(site), updated_at: new Date().toISOString(),
  })
  return { saved: !error, error }
}

export async function deleteRemoteCard(id) {
  if (!supabase) return { deleted: false }
  const { data, error } = await supabase.from('cards').delete().eq('id', id).select('id')
  return { deleted: !error && data?.length === 1, error: error || (!data?.length ? { message: 'Carte introuvable ou accès refusé.' } : null) }
}

export async function uploadCardImage(blob, fileName = 'card', folder = 'cards') {
  if (!supabase) return { url: '', storageEnabled: false }
  if (!blob) return { url: '', error: { message: 'Image vide.' } }

  const safeName = fileName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'card'

  const safeFolder = folder === 'proposals' ? 'proposals' : 'cards'
  const path = `${safeFolder}/${Date.now()}-${Math.random().toString(36).slice(2)}-${safeName}.webp`
  const { error } = await supabase.storage
    .from('card-images')
    .upload(path, blob, {
      contentType: 'image/webp',
      cacheControl: '31536000',
      upsert: false,
    })

  if (error) return { url: '', error, storageEnabled: true }

  const { data } = supabase.storage.from('card-images').getPublicUrl(path)
  return { url: data.publicUrl, path, storageEnabled: true }
}

export async function fetchReservations() {
  if (!supabase) return null
  await supabase.rpc('release_expired_reservations')
  const { data, error } = await supabase
    .from('reservations')
    .select('*, reservation_items(*, cards(*)), reservation_events(*)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(fromReservationRow)
}

export async function fetchSellRequests() {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('sell_requests')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(fromSellRequestRow)
}

export async function updateRemoteReservation(id, patch) {
  if (!supabase) return { saved: false }
  const row = {}
  if (patch.privateNote !== undefined) row.private_note = patch.privateNote
  const { data, error } = await supabase.from('reservations').update(row).eq('id', id).select('id')
  return { saved: !error && data?.length === 1, error: error || (!data?.length ? { message: 'Élément introuvable ou accès refusé.' } : null) }
}

export async function updateRemoteSellRequest(id, patch) {
  if (!supabase) return { saved: false }
  const row = {}
  if (patch.status !== undefined) row.status = patch.status
  const { data, error } = await supabase.from('sell_requests').update(row).eq('id', id).select('id')
  return { saved: !error && data?.length === 1, error: error || (!data?.length ? { message: 'Élément introuvable ou accès refusé.' } : null) }
}

export async function submitSellRequest(request) {
  if (!supabase) {
    return {
      databaseSaved: false,
      message: 'Demande non envoyée. Le service est temporairement indisponible ; contacte le vendeur par e-mail.',
    }
  }
  const { error } = await supabase.from('sell_requests').insert(toSellRequestRow(request))
  return {
    databaseSaved: !error,
    message: error ? `Erreur Supabase : ${error.message}` : 'Demande enregistrée dans Supabase.',
    error,
  }
}

export async function submitReservation({ reservation }) {
  if (!supabase) {
    return {
      databaseSaved: false,
      emailSent: false,
      message: 'Réservation non envoyée. Le service est temporairement indisponible ; contacte le vendeur par e-mail.',
    }
  }

  const reservationRow = {
    id: reservation.id,
    customer_name: reservation.customer,
    customer_email: reservation.email,
    customer_phone: reservation.phone || null,
    customer_message: reservation.message,
    coupon: reservation.coupon || null,
    total: Number(reservation.total) || 0,
    items_count: Number(reservation.items) || reservation.lines.length,
    status: reservation.status || 'Nouvelle',
    reserved_until: reservation.reservedUntil || null,
    private_note: reservation.privateNote || null,
    email_sent: false,
  }

  const itemRows = reservation.lines.map((line) => ({
    reservation_id: reservation.id,
    card_id: line.id,
    quantity: Number(line.qty) || 1,
    unit_price: Number(line.price) || 0,
  }))

  const { data: receipt, error: rpcError } = await supabase.rpc('create_reservation', {
    reservation_payload: reservationRow,
    reservation_items_payload: itemRows,
  })

  if (!rpcError) {
    return {
      databaseSaved: true,
      emailSent: false,
      message: 'Réservation enregistrée.',
      receipt,
    }
  }

  return {
    databaseSaved: false,
    emailSent: false,
    message: rpcError.code === 'PGRST202'
      ? 'Sécurité Supabase non installée. Relance le fichier supabase-schema.sql.'
      : `Erreur Supabase : ${rpcError.message}`,
    error: rpcError,
  }
}

export async function transitionRemoteReservation(id, status, privateNote) {
  if (!supabase) return { saved: false }
  const { error } = await supabase.rpc('admin_transition_reservation', {
    target_reservation_id: id,
    target_status: status,
    target_note: privateNote ?? null,
  })
  return { saved: !error, error }
}

export async function fetchCustomerNotes() {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('customer_notes')
    .select('*')
    .order('updated_at', { ascending: false })
  if (error) throw error
  return data.map((row) => ({
    email: row.customer_email,
    note: row.note || '',
    updatedAt: row.updated_at,
  }))
}

export async function saveCustomerNote(email, note) {
  if (!supabase) return { saved: false }
  const customerEmail = `${email || ''}`.trim().toLowerCase()
  const { error } = await supabase.from('customer_notes').upsert({
    customer_email: customerEmail,
    note: note || '',
    updated_at: new Date().toISOString(),
  })
  return { saved: !error, error }
}

function fromJapanRequestRow(row) {
  return {
    id: row.id,
    token: row.private_token,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone || '',
    cardList: row.card_list,
    criteria: row.criteria || '',
    budget: Number(row.budget),
    status: row.status,
    internalNote: row.internal_note || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    proposals: (row.japan_proposals || []).map((proposal) => ({
      id: proposal.id,
      title: proposal.title,
      description: proposal.description || '',
      price: Number(proposal.price),
      imageUrls: Array.isArray(proposal.image_urls) ? proposal.image_urls : [],
      createdAt: proposal.created_at,
    })),
  }
}

export async function createJapanRequest(request) {
  if (!supabase) return { saved: false, error: { message: 'Supabase non configuré.' } }
  const { data, error } = await supabase.rpc('create_japan_request', {
    request_payload: {
      customer_name: request.fullName,
      customer_email: request.email,
      customer_phone: request.phone || '',
      card_list: request.cardList,
      criteria: request.condition || '',
      budget: Number(request.expectedPrice),
    },
  })
  return { saved: !error, id: data?.id, token: data?.token, error }
}

export async function fetchJapanRequests() {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('japan_requests')
    .select('*, japan_proposals(*)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(fromJapanRequestRow)
}

export async function updateJapanRequest(id, patch) {
  if (!supabase) return { saved: false }
  const row = { updated_at: new Date().toISOString() }
  if (patch.status !== undefined) row.status = patch.status
  if (patch.internalNote !== undefined) row.internal_note = patch.internalNote
  const { data, error } = await supabase.from('japan_requests').update(row).eq('id', id).select('id')
  return { saved: !error && data?.length === 1, error: error || (!data?.length ? { message: 'Élément introuvable ou accès refusé.' } : null) }
}

export async function createJapanProposal(requestId, proposal) {
  if (!supabase) return { saved: false }
  const { error } = await supabase.from('japan_proposals').insert({
    request_id: requestId,
    title: proposal.title,
    description: proposal.description || '',
    price: Number(proposal.price),
    image_urls: proposal.imageUrls || [],
  })
  return { saved: !error, error }
}

export async function deleteJapanProposal(id) {
  if (!supabase) return { deleted: false }
  const { data, error } = await supabase.from('japan_proposals').delete().eq('id', id).select('id')
  return { deleted: !error && data?.length === 1, error }
}

export async function fetchPrivateJapanRequest(token) {
  if (!supabase || !token) return null
  const { data, error } = await supabase.rpc('get_japan_request_by_token', {
    request_token: token,
  })
  return error ? null : data
}

export async function createStockAlert(cardId, email) {
  if (!supabase) return { saved: false, error: { message: 'Supabase non configuré.' } }
  const { error } = await supabase.rpc('create_stock_alert', {
    target_card_id: cardId,
    target_email: email,
  })
  return { saved: !error, error }
}

export async function fetchStockAlerts() {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('stock_alerts')
    .select('*, cards(name, card_set)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map((row) => ({
    id: row.id,
    cardId: row.card_id,
    cardName: row.cards?.name || row.card_id,
    cardSet: row.cards?.card_set || '',
    email: row.customer_email,
    active: Boolean(row.active),
    createdAt: row.created_at,
    notifiedAt: row.notified_at || '',
  }))
}

export async function updateStockAlert(id, patch) {
  if (!supabase) return { saved: false }
  const row = {}
  if (patch.active !== undefined) row.active = patch.active
  if (patch.notifiedAt !== undefined) row.notified_at = patch.notifiedAt || null
  const { data, error } = await supabase.from('stock_alerts').update(row).eq('id', id).select('id')
  return { saved: !error && data?.length === 1, error: error || (!data?.length ? { message: 'Élément introuvable ou accès refusé.' } : null) }
}
