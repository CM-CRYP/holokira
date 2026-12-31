import {readWorkbook} from './workbook'
import {Club,Compare,Promo,Desk,Assistant,Market,Archive,Reviews} from './Club'
import {launch,tilt,deal,messagePrefix,restoreCart} from './shop'
import {guides} from './seo'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Boxes,
  Check,
  CircleDollarSign,
  Copy,
  Download,
  Edit3,
  Eye,
  FileText,
  Globe2,
  Heart, House,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Minus,
  Moon,
  PackageCheck,
  Palette,
  Plus,
  Save,
  Search,
  Send,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  Users,
  Bell,
  RotateCcw,
} from 'lucide-react'
import Papa from 'papaparse'
import { starterSite } from './data'
import { publicRoutes, pageMeta, productData, collectionCards, isCollection, compact } from './seo.js'
import {
  supabase, deleteRemoteCard,
  fetchCards,
  fetchSiteSettings,
  saveSiteSettings,
  fetchCustomerNotes,
  fetchJapanRequests,
  fetchPrivateJapanRequest,
  fetchReservations,
  fetchSellRequests,
  fetchStockAlerts,
  getBackendConfig,
  getAdminSession,
  onAdminAuthStateChange,
  signInAdmin,
  signOutAdmin,
  createJapanProposal,
  createJapanRequest,
  createStockAlert,
  deleteJapanProposal,
  saveCustomerNote,
  submitReservation,
  submitSellRequest as submitRemoteSellRequest,
  syncCards,
  transitionRemoteReservation,
  updateJapanRequest,
  updateRemoteReservation,
  updateRemoteSellRequest,
  updateStockAlert,
  uploadCardImage,
} from './api'
import { publicSettings, validateSettings, validCustomer, validCart, safeDecode, reservationReceipt } from './domain.js'
import './App.css'

const adminTabs = [
  ['overview', "Vue d'ensemble", LayoutDashboard],
  ['content', 'Contenu', Edit3],
  ['products', 'Produits', Boxes],
  ['orders', 'Réservations', PackageCheck],
  ['customers', 'Clients', Users],
  ['japanRequests', 'Recherche Japon', Search],
  ['stockAlerts', 'Alertes stock', Bell],
  ['sellRequests', 'Demandes', FileText],
  ['appearance', 'Apparence', Palette],
  ['settings', 'Paramètres', Settings],
]

const cardStatuses = {
  available: 'Disponible',
  reserved: 'Réservée',
  sold: 'Vendue',
}

const seoRoutes = publicRoutes

const typeColors = {
  Feu: '#db2a2a',
  Plante: '#2f9d5a',
  Electrique: '#d9a927',
  Normal: '#8b8f98',
  Eau: '#2e73c9',
  Psy: '#8a5ed8',
  Combat: '#a95f3d',
}

const labels = {
  fr: {
    home: 'Accueil',
    shop: 'Boutique',
    highlights: 'Pépites',
    sell: 'Vendre',
    cards: 'Toutes les cartes',
    japanSourcing: 'Recherche Japon',
    arrivals: 'Arrivages',
    about: 'À propos',
    contact: 'Contact',
    legal: 'Mentions légales',
    japanese: 'Japonaises',
    vintageJapanese: 'Anciennes JP',
    graded: 'Gradées',
    orders: 'Réservations',
    admin: 'Admin',
    all: 'Tous',
    allFeminine: 'Toutes',
    sort: 'Tri',
    sortFeatured: 'Pépites',
    sortNewest: 'Nouveautés',
    sortPriceAsc: 'Prix croissant',
    sortPriceDesc: 'Prix décroissant',
    sortRarity: 'Rareté',
    buy: 'Je réserve',
    add: 'Ajouter',
    addToCart: 'Ajouter aux réservations',
    cart: 'Réservations',
    checkout: 'Envoyer ma demande',
    remove: 'Retirer',
    subtotal: 'Sous-total',
    shipping: 'Livraison',
    free: 'Offerte',
    total: 'Total',
    rarity: 'Rareté',
    condition: 'État',
    language: 'Langue',
    grade: 'Grade',
    stock: 'Stock',
    lowStock: 'Stock bas',
    sales: 'Montant réservé',
    status: 'Statut',
    customer: 'Client',
    date: 'Date',
    items: 'Articles',
    reset: 'Réinitialiser',
    save: 'Enregistrer',
    productAdded: 'Carte ajoutée à tes réservations.',
    lowStockWarning: 'Cette carte est indisponible ou déjà réservée.',
    orderCreated: 'Réservation envoyée.',
    reservationError: 'La réservation n’a pas pu être enregistrée. Réessaie dans un instant.',
    reservationSuccessTitle: 'Réservation reçue',
    reservationSuccessIntro: 'Ta demande est enregistrée. Garde cette référence pour nos échanges.',
    continueShopping: 'Continuer la visite',
    viewReservations: 'Voir mes réservations',
    shareCard: 'Copier le lien',
    linkCopied: 'Lien copié.',
    enterShop: 'Entrer dans la boutique',
    discoverCards: 'Voir les cartes',
    emptyOrders: 'Aucune réservation pour le moment.',
    loginTitle: 'Accès admin',
    loginIntro: 'Connecte-toi avec ton compte administrateur Supabase.',
    loginError: 'Connexion impossible.',
    logout: 'Déconnexion',
    customerInfo: 'Informations client',
    fullName: 'Nom complet',
    email: 'E-mail',
    phone: 'Téléphone',
    address: 'Adresse',
    city: 'Ville',
    postalCode: 'Code postal',
    country: 'Pays',
    sellerMessage: 'Message pour le vendeur',
    reserved: 'Réservée',
    sold: 'Vendue',
    available: 'Disponible',
    reservedUntil: 'Réservée jusqu’au',
    release: 'Remettre en vente',
    privateNote: 'Note privée',
    reply: 'Répondre',
    copyEmail: 'Copier e-mail',
    darkMode: 'Mode sombre',
    lightMode: 'Mode clair',
    reservationPending: 'Nouvelle réservation',
    paymentPending: 'Réservée',
    sellRequests: 'Demandes clients',
    emptySellRequests: 'Aucune demande client pour le moment.',
    requestSent: 'Demande envoyée.',
    integrations: 'Intégrations',
    stripeStatus: 'Envoi e-mail',
    databaseStatus: 'Base de données',
    active: 'Actif',
    inactive: 'À configurer',
    adminTitle: 'Panel admin',
    adminSubtitle:
      'Contrôle le contenu, les produits, les réservations, la langue, les couleurs et les paramètres de la boutique.',
  },
  en: {
    home: 'Home',
    shop: 'Shop',
    highlights: 'Highlights',
    sell: 'Sell',
    cards: 'All cards',
    japanSourcing: 'Japan sourcing',
    arrivals: 'New arrivals',
    about: 'About',
    contact: 'Contact',
    legal: 'Legal',
    japanese: 'Japanese',
    vintageJapanese: 'Vintage JP',
    graded: 'Graded',
    orders: 'Orders',
    admin: 'Admin',
    all: 'All',
    allFeminine: 'All',
    sort: 'Sort',
    sortFeatured: 'Highlights',
    sortNewest: 'Newest',
    sortPriceAsc: 'Price low to high',
    sortPriceDesc: 'Price high to low',
    sortRarity: 'Rarity',
    buy: 'Reserve',
    add: 'Add',
    addToCart: 'Add to reservations',
    cart: 'Reservations',
    checkout: 'Send request',
    remove: 'Remove',
    subtotal: 'Subtotal',
    shipping: 'Shipping',
    free: 'Free',
    total: 'Total',
    rarity: 'Rarity',
    condition: 'Condition',
    language: 'Language',
    grade: 'Grade',
    stock: 'Stock',
    lowStock: 'Low stock',
    sales: 'Reserved value',
    status: 'Status',
    customer: 'Customer',
    date: 'Date',
    items: 'Items',
    reset: 'Reset',
    save: 'Save',
    productAdded: 'Card added to your reservations.',
    lowStockWarning: 'This card is unavailable or already reserved.',
    orderCreated: 'Reservation sent.',
    reservationError: 'The reservation could not be saved. Please try again in a moment.',
    reservationSuccessTitle: 'Reservation received',
    reservationSuccessIntro: 'Your request is saved. Keep this reference for our conversation.',
    continueShopping: 'Continue browsing',
    viewReservations: 'View reservations',
    shareCard: 'Copy link',
    linkCopied: 'Link copied.',
    enterShop: 'Enter the shop',
    discoverCards: 'View cards',
    emptyOrders: 'No reservations yet.',
    loginTitle: 'Admin access',
    loginIntro: 'Sign in with your Supabase administrator account.',
    loginError: 'Unable to sign in.',
    logout: 'Log out',
    customerInfo: 'Customer details',
    fullName: 'Full name',
    email: 'Email',
    phone: 'Phone',
    address: 'Address',
    city: 'City',
    postalCode: 'Postal code',
    country: 'Country',
    sellerMessage: 'Message for the seller',
    reserved: 'Reserved',
    sold: 'Sold',
    available: 'Available',
    reservedUntil: 'Reserved until',
    release: 'Release',
    privateNote: 'Private note',
    reply: 'Reply',
    copyEmail: 'Copy email',
    darkMode: 'Dark mode',
    lightMode: 'Light mode',
    reservationPending: 'New reservation',
    paymentPending: 'Reserved',
    sellRequests: 'Customer requests',
    emptySellRequests: 'No customer requests yet.',
    requestSent: 'Request sent.',
    integrations: 'Integrations',
    stripeStatus: 'Email delivery',
    databaseStatus: 'Database',
    active: 'Active',
    inactive: 'To configure',
    adminTitle: 'Admin panel',
    adminSubtitle:
      'Control content, products, reservations, language, colors, and shop settings.',
  },
}

const reservationStatusOptions = ['Nouvelle', 'Contactée', 'Confirmée', 'Terminée', 'Annulée', 'Expirée']
const defaultCheckout = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  country: 'France',
  message: '',
}

const defaultSellRequest = {
  fullName: '',
  email: '',
  phone: '',
  cardList: '',
  condition: '',
  expectedPrice: '',
}

const defaultJapanRequest = {
  fullName: '',
  email: '',
  phone: '',
  cardList: '',
  condition: '',
  expectedPrice: '100',
}

function loadLocal(key, fallback) {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

function saveLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return { saved: true }
  } catch (error) {
    console.warn(`Local save failed for ${key}`, error)
    return { saved: false, error }
  }
}

function mergeSite(saved) {
  if (!saved || saved.dataVersion !== starterSite.dataVersion) return starterSite
  return {
    ...starterSite,
    ...saved,
    language: ['fr', 'en'].includes(saved.language) ? saved.language : starterSite.language,
    colorMode: ['light', 'dark'].includes(saved.colorMode) ? saved.colorMode : starterSite.colorMode,
    theme: { ...starterSite.theme, ...saved.theme },
    copy: {
      fr: { ...starterSite.copy.fr, ...saved.copy?.fr },
      en: { ...starterSite.copy.en, ...saved.copy?.en },
    },
  }
}

function formatMoney(value) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(Number(value) || 0)
}

function normalizeStatus(status) {
  const replacements = {
    Payee: 'Payée',
    Preparee: 'Préparée',
    Expediee: 'Expédiée',
    Archivee: 'Archivée',
    'Paiement à activer': 'Nouvelle réservation',
    'Payée': 'Confirmée',
    'Préparée': 'Contactée',
    'Expédiée': 'Confirmée',
    'Nouvelle réservation': 'Nouvelle',
    'Archivée': 'Annulée',
  }
  return replacements[status] ?? status
}

function normalizeSearchText(value) {
  return `${value || ''}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function withoutPrivateCardNotes(cards) {
  return (Array.isArray(cards) ? cards.filter((card) => card && typeof card === 'object') : []).map(({ privateNote: _privateNote, ...card }) => card)
}

function savePublicCards(cards) {
  return saveLocal('kc-cards', withoutPrivateCardNotes(cards))
}

function getCardSearchText(card) {
  return normalizeSearchText([
    card.name, card.passport?.year,card.passport?.edition,card.passport?.artist,card.passport?.number,card.passport?.rarity,
    card.set,
    card.description,
    card.rarity,
    card.type,
    card.condition,
    card.language,
    card.grade,
    card.tags,
    card.badge,
  ].join(' '))
}

function includesAny(value, needles) {
  const text = normalizeSearchText(value)
  return needles.some((needle) => text.includes(normalizeSearchText(needle)))
}

function getCollectionSignals(card) {
  const haystack = getCardSearchText(card)
  const grade = `${card.grade || ''}`.toLowerCase()
  return {
    japanese: Boolean(card.isJapanese || /jp|japonais|japanese/i.test(`${card.language || ''}`)),
    graded: Boolean(card.isGraded || (grade && grade !== 'raw')),
    vintage: Boolean(card.isVintage || /base set|fossil|jungle|neo|premium file|expansion sheet|vending|old back|carddass|topsun|southern islands|gym|rocket|e-series|ex era|delta species|delta|archive|vault|vintage|ancienne/i.test(haystack)),
    promo: Boolean(card.isPromo || /promo|quick starter|coro|s-p|illustration grand prix/i.test(haystack)),
    favorite: Boolean(card.featured && isReservable(card)),
  }
}

function getCardBadgeSignals(card) {
  const haystack = getCardSearchText(card)
  const signals = getCollectionSignals(card)
  return {
    ...signals,
    nonGlossy: Boolean(/non[-\s]?glossy|quick starter gift/i.test(haystack)),
    vending: Boolean(/vending|expansion sheet/i.test(haystack)),
    dracaufeu: Boolean(/dracaufeu|charizard|lizardon/i.test(haystack)),
  }
}

function getConditionBadge(condition) {
  const value = `${condition || ''}`.trim()
  const normalized = value.toLowerCase()
  const known = ['near mint', 'mint', 'excellent+', 'excellent', 'light played', 'good+', 'good', 'played']
  const match = known.find((item) => normalized === item || normalized.includes(item))
  if (!match) return ''
  if (match === 'near mint') return 'Near Mint'
  if (match === 'light played') return 'Light Played'
  return match.replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function inferCardType(card) {
  const haystack = getCardSearchText(card)
  if (includesAny(haystack, ['dracaufeu', 'charizard', 'lizardon', 'ho-oh', 'houou', 'salameche', 'salamèche', 'reptincel'])) return 'Feu'
  if (includesAny(haystack, ['bulbizarre', 'bulbasaur', 'florizarre', 'herbizarre'])) return 'Plante'
  if (includesAny(haystack, ['magneti', 'magnéti', 'magnemite', 'pikachu', 'voltali'])) return 'Electrique'
  if (includesAny(haystack, ['tortank', 'carapuce', 'aquali'])) return 'Eau'
  if (includesAny(haystack, ['mentali', 'mew', 'noctali'])) return 'Psy'
  if (includesAny(haystack, ['rapasdepic', 'piafabec', 'spearow', 'fearow', 'max revive', 'trainer'])) return 'Normal'
  return ''
}

function normalizeTags(value) {
  return [...new Set(`${value || ''}`
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean))]
}

function getSmartTags(card, signals) {
  const tags = normalizeTags(card.tags)
  const condition = getConditionBadge(card.condition)
  const additions = [
    signals.japanese ? 'Japonais' : '',
    signals.vintage ? 'Vintage JP' : '',
    card.passport?.exclusive ? 'Exclusivité' : '',
    /\bPSA\s*10\b/i.test([card.name,card.grade].join(' ')) ? 'PSA 10' : '',
    /\brare\b|^(SAR|SR|UR|AR|HR|RRR?)$/i.test(card.passport?.rarity||card.rarity) ? 'Rare' : '',
    signals.promo ? 'Promo' : '',
    Date.now()>=Date.parse(card.addedAt) && Date.now()-Date.parse(card.addedAt)<14*86400000?'Nouveauté':'',
    signals.vending ? 'Vending' : '',
    signals.nonGlossy ? 'Non-glossy' : '',
    signals.dracaufeu ? 'Dracaufeu' : '',
    condition,
    card.set,
  ].filter(Boolean)
  return [...new Set([...tags, ...additions])].join(', ')
}

function buildSmartDescription(card, signals) {
  const name = `${card.name || 'Carte Pokémon'}`.trim()
  const set = `${card.set || ''}`.trim()
  const condition = `${card.condition || ''}`.trim()
  const origin = [
    signals.japanese ? 'version japonaise' : '',
    signals.vintage ? 'vintage' : '',
    signals.promo ? 'promo' : '',
    signals.vending ? 'Expansion Sheet / Vending Series' : '',
    signals.nonGlossy ? 'non-glossy' : '',
  ].filter(Boolean).join(', ')

  return [
    `Carte Pokémon ${name}${set ? ` - ${set}` : ''}.`,
    [origin, condition ? `état ${condition}` : 'état à compléter'].filter(Boolean).join(', '),
    'Photos réelles disponibles sur la fiche. Réservation sans paiement direct, validation avec le vendeur avant finalisation.',
  ].join('\n')
}

function autocompleteCardDraft(card) {
  const haystack = getCardSearchText(card)
  const signals = getCardBadgeSignals(card)
  const japanese = signals.japanese || includesAny(haystack, ['japonais', 'japanese', 'expansion sheet', 'vending', 'quick starter', 'coro', 's-p'])
  const promo = signals.promo || includesAny(haystack, ['promo', 'quick starter', 'coro', 's-p', 'illustration grand prix'])
  const vintage = signals.vintage || includesAny(haystack, ['vending', 'expansion sheet', 'old back', 'quick starter gift', 'neo', 'fossil', 'jungle'])
  const inferredType = inferCardType(card)
  const currentType = `${card.type || ''}`.trim()
  const nextType = currentType && currentType !== 'Feu' ? currentType : (inferredType || currentType || 'Normal')
  const nextSignals = { ...signals, japanese, promo, vintage }
  const nextDescription = `${card.description || ''}`.trim() || buildSmartDescription(card, nextSignals)

  return {
    ...card,
    type: nextType,
    color: card.color || typeColors[nextType] || '#db2a2a',
    language: card.language || (japanese ? 'Japonais' : 'FR'),
    rarity: card.rarity || (promo ? 'Promo' : 'À compléter'),
    grade: card.grade || 'Raw',
    isJapanese: Boolean(card.isJapanese || japanese),
    isVintage: Boolean(card.isVintage || vintage),
    isPromo: Boolean(card.isPromo || promo),
    description: nextDescription,
    tags: getSmartTags({ ...card, type: nextType, description: nextDescription }, nextSignals),
  }
}

function getInventorySeo(cards) {
  const availableCards = cards.filter((card) => getCardStatus(card) !== 'sold')
  const vintageCards = availableCards.filter((card) => getCollectionSignals(card).vintage)
  const setNames = [...new Set(availableCards.map((card) => card.set).filter(Boolean))].slice(0, 6)
  const cardNames = availableCards.map((card) => card.name).filter(Boolean).slice(0, 6)
  const vintageSets = [...new Set(vintageCards.map((card) => card.set).filter(Boolean))].slice(0, 5)
  const keywords = [
    'cartes Pokemon japonaises vintage',
    'cartes Pokemon anciennes japonaises',
    'Pokemon Expansion Sheet',
    'Pokemon Fossil japonais',
    'Pokemon Neo Premium File',
    'cartes Pokemon reservation France',
    ...setNames,
    ...cardNames,
  ].filter(Boolean)

  return {
    vintageSets,
    cardNames,
    keywords: [...new Set(keywords)].join(', '),
  }
}

function getPageSeo({ view, selected, site, t, cards }) {
  const copy = site.copy[site.language]
  const inventory = getInventorySeo(cards)
  const isFr = site.language === 'fr'
  const pageTitles = {
    home: isFr ? 'Cartes Pok\u00e9mon japonaises vintage et rares' : 'Vintage Japanese and rare Pokemon cards',
    shop: isFr ? 'Boutique de cartes Pok\u00e9mon japonaises vintage' : 'Vintage Japanese Pokemon card shop',
    arrivals: isFr ? 'Arrivages cartes Pok\u00e9mon japonaises' : 'Japanese Pokemon card arrivals',
    cards: t.cards,
    japanSourcing: isFr ? 'Recherche de cartes Pokémon sur mesure au Japon' : 'Custom Pokemon card sourcing in Japan',
    highlights: copy.highlightsTitle,
    japanese: copy.japaneseTitle,
    vintageJapanese: copy.vintageJapaneseTitle,
    graded: copy.gradedTitle,
    sell: copy.sellTitle,
    about: copy.aboutTitle,
    contact: copy.contactTitle,
    legal: copy.legalTitle,
    orders: t.orders,
    seoVintage: isFr ? 'Cartes Pokémon japonaises vintage' : 'Vintage Japanese Pokemon cards',
    seoPromo: isFr ? 'Cartes Pokémon promo japonaises' : 'Japanese Pokemon promo cards',
    seoVending: isFr ? 'Cartes Pokémon Vending Series' : 'Pokemon Vending Series cards',
    seoDracaufeu: isFr ? 'Cartes Pokémon Dracaufeu japonaises' : 'Japanese Charizard Pokemon cards',
    seoPikachu: isFr ? 'Cartes Pokémon Pikachu japonaises' : 'Japanese Pikachu Pokemon cards',
    seoMew: isFr ? 'Cartes Pokémon Mew japonaises' : 'Japanese Mew Pokemon cards',
    seoStarters: isFr ? 'Cartes Pokémon starters japonais' : 'Japanese starter Pokemon cards',
  }

  const collectionDescriptions = {
    japanSourcing: isFr
      ? 'Confiez à HoloKira la recherche d’une carte Pokémon précise directement au Japon, pour les demandes à partir de 100 €. Proposition détaillée avant toute validation.'
      : 'Ask HoloKira to source a specific Pokemon card directly from Japan for requests starting at €100. You receive a detailed proposal before approval.',
    seoVintage: isFr
      ? 'Sélection de cartes Pokémon japonaises vintage : Expansion Sheet, Vending Series, anciennes promos et pièces japonaises recherchées, avec photos réelles et réservation sans paiement direct.'
      : 'Selection of vintage Japanese Pokemon cards, including Expansion Sheet, Vending Series, old promos and collectible Japanese pieces with real photos and no direct checkout.',
    seoPromo: isFr
      ? 'Cartes Pokémon promo japonaises disponibles à la réservation : promos CoroCoro, Quick Starter Gift, Illustration Grand Prix et autres éditions spéciales.'
      : 'Japanese Pokemon promo cards available for reservation: CoroCoro, Quick Starter Gift, Illustration Grand Prix and other special releases.',
    seoVending: isFr
      ? 'Cartes Pokémon Expansion Sheet et Vending Series japonaises, sélectionnées avec photos réelles, état visible et réservation simple.'
      : 'Japanese Pokemon Expansion Sheet and Vending Series cards, selected with real photos, clear condition and simple reservation.',
    seoDracaufeu: isFr
      ? 'Cartes Pokémon Dracaufeu et Charizard japonaises : promos, anciennes éditions et cartes de collection à réserver sans paiement direct.'
      : 'Japanese Dracaufeu and Charizard Pokemon cards: promos, vintage releases and collectible cards available for reservation.',
    seoPikachu: isFr
      ? 'Cartes Pokémon Pikachu japonaises présentes au catalogue HoloKira, avec photos réelles, état indiqué et réservation sans paiement direct.'
      : 'Japanese Pikachu Pokemon cards currently listed by HoloKira with real photos and clear condition details.',
    seoMew: isFr
      ? 'Cartes Pokémon Mew japonaises présentes au catalogue HoloKira, avec informations factuelles issues de chaque fiche.'
      : 'Japanese Mew Pokemon cards currently listed by HoloKira with factual product information.',
    seoStarters: isFr
      ? 'Cartes japonaises Bulbizarre, Salamèche, Carapuce et leurs évolutions disponibles dans le catalogue HoloKira.'
      : 'Japanese Bulbasaur, Charmander, Squirtle and evolution cards currently listed by HoloKira.',
  }

  if (view === 'cardDetail' && selected) {
    const signals = getCollectionSignals(selected)
    return {
      title: `${selected.name} ${selected.set} | ${site.brandName}`,
      description: selected.description || `${selected.name} ${selected.set}, carte Pok\u00e9mon ${signals.japanese ? 'japonaise' : selected.language} ${signals.vintage ? 'vintage' : ''}, \u00e9tat ${selected.condition}, grade ${selected.grade}. R\u00e9servation sans paiement direct depuis la France.`,
      keywords: `${selected.name}, ${selected.set}, ${selected.rarity}, ${selected.condition}, ${selected.language}, ${inventory.keywords}`,
    }
  }

  const vintageSets = inventory.vintageSets.length ? inventory.vintageSets.join(', ') : 'Expansion Sheet, Fossil, Neo, Vending'
  const cardExamples = inventory.cardNames.length ? inventory.cardNames.join(', ') : 'Salam\u00e8che, Mew, Aligatueur, Mentali'
  const description = isFr
    ? `HoloKira s\u00e9lectionne des cartes Pok\u00e9mon japonaises vintage et rares : ${vintageSets}. Photos r\u00e9elles, \u00e9tat d\u00e9taill\u00e9, r\u00e9servation sans paiement direct et exp\u00e9dition suivie depuis la France. Exemples du stock : ${cardExamples}.`
    : `HoloKira curates vintage and rare Japanese Pokemon cards: ${vintageSets}. Real photos, clear condition notes, reservation without direct payment, tracked shipping from France. Current examples: ${cardExamples}.`

  return {
    title: `${pageTitles[view] || site.brandName} | ${site.brandName}`,
    description: collectionDescriptions[view] || description,
    keywords: inventory.keywords,
  }
}

function slugify(value) {
  return `${value || ''}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function getCardPath(card) {
  if (!card) return '/#shop'
  const slug = slugify(`${card.name}-${card.set}`) || 'carte'
  return `/carte/${encodeURIComponent(card.id)}/${slug}`
}

function getViewPath(viewName) {
  if (seoRoutes[viewName]) return seoRoutes[viewName]
  return viewName === 'home' ? '/' : `/#${viewName}`
}

function readPathTarget() {
  if (window.location.pathname === '/') return null
  const seoView = Object.entries(seoRoutes).find(([, path]) => path === window.location.pathname)?.[0]
  if (seoView) return { view: seoView }
  const japanMatch = window.location.pathname.match(/^\/recherche-japon\/([^/]+)/)
  if (japanMatch) return { view: 'japanProposal', token: safeDecode(japanMatch[1]) }
  const match = window.location.pathname.match(/^\/carte\/([^/]+)/)
  if (!match) return window.location.pathname === '/' ? null : { view: 'notFound' }
  return { view: 'cardDetail', cardId: safeDecode(match[1]) }
}

function readHashTarget() {
  const hash = window.location.hash.replace(/^#/, '')
  if (!hash) return { view: 'home' }
  if (hash.startsWith('card/')) {
    return { view: 'cardDetail', cardId: safeDecode(hash.slice(5)) }
  }
  return { view: hash }
}

function getCardStatus(card) {
  if (card.status === 'available' && Number(card.stock) <= 0) return 'reserved'
  if (card.status) return card.status
  if (card.sold) return 'sold'
  if (card.reserved || Number(card.stock) === 0) return 'reserved'
  return 'available'
}

function getCardStatusLabel(card, t) {
  const status = getCardStatus(card)
  if (status === 'sold') return t.sold
  if (status === 'reserved') return t.reserved
  return t.available
}

function isReservable(card) {
  return getCardStatus(card) === 'available' && Number(card.stock) > 0
}

function getCardImages(card) {
  const images = Array.isArray(card.imageUrls) ? card.imageUrls : []
  return [...images, card.imageUrl].filter(Boolean).filter((image, index, list) => list.indexOf(image) === index)
}

function formatDateTime(value) {
  if (!value) return ''
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value))
}

function addHours(date, hours) {
  return new Date(date.getTime() + Number(hours || 48) * 60 * 60 * 1000).toISOString()
}

function setMetaTag(selector, attributes) {
  let tag = document.head.querySelector(selector)
  if (!tag) {
    tag = document.createElement('meta')
    document.head.appendChild(tag)
  }
  Object.entries(attributes).forEach(([key, value]) => tag.setAttribute(key, value))
}

function setLinkTag(rel, href) {
  let tag = document.head.querySelector(`link[rel="${rel}"]`)
  if (!tag) {
    tag = document.createElement('link')
    tag.setAttribute('rel', rel)
    document.head.appendChild(tag)
  }
  tag.setAttribute('href', href)
}

function setStructuredData(data) {
  const id = 'holokira-structured-data'
  let script = document.getElementById(id)
  if (!script) {
    script = document.createElement('script')
    script.type = 'application/ld+json'
    script.id = id
    document.head.appendChild(script)
  }
  script.textContent = JSON.stringify(data)
}

function getCardBadges(card) {
  const status = getCardStatus(card)
  const signals = getCardBadgeSignals(card)
  const condition = getConditionBadge(card.condition)
  const badges = [
    status === 'reserved' ? 'Réservée' : '',
    status === 'sold' ? 'Vendue' : '',
    signals.promo ? 'Promo' : '',
    signals.vintage && signals.japanese ? 'Vintage JP' : '',
    signals.nonGlossy ? 'Non-glossy' : '',
    signals.vending ? 'Vending' : '',
    signals.graded ? 'Gradée' : '',
    condition,
    card.badge,
    card.featured ? 'Coup de cœur' : '',
  ]
    .map((badge) => `${badge || ''}`.trim())
    .filter(Boolean)

  return badges.filter((badge, index, list) => (
    list.findIndex((item) => item.toLocaleLowerCase('fr') === badge.toLocaleLowerCase('fr')) === index
  ))
}

function Showcase({cards,openCardPage}) {
  const [index,set]=useState(0)
  const [paused,pause]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [hover,hold]=useState(false)
  const slides=cards.filter(isReservable).sort((a,b)=>Number(b.featured)-Number(a.featured)||b.price-a.price).slice(0,6)
  const n=slides.length
  useEffect(()=>{
    if(paused||hover||n<2)return
    const id=setInterval(()=>set(i=>(i+1)%n),6500)
    return ()=>clearInterval(id)
  },[paused,hover,n])
  if(!n)return <div>Prochaine sélection en préparation</div>
  const c=slides[index%n]
  return <section className="hk-stage" aria-label="Pièces d’exception" onMouseEnter={()=>hold(true)} onMouseLeave={()=>hold(false)} onFocus={e=>{if(e.target.tagName==='A')pause(true)}}>
    <div><span>HOLOKIRA　/　SÉLECTION</span><button onClick={()=>pause(!paused)}>{paused?'Lecture':'Pause'}</button></div>
    <AppLink key={c.id} href={getCardPath(c)} onClick={()=>openCardPage(c)}>
      <img src={getCardImages(c)[0]} alt={c.name} fetchPriority="high"/>
      <strong>{c.name}</strong><span>{c.set} · {formatMoney(c.price)}</span>
    </AppLink>
    <div><button aria-label="Carte précédente" onClick={()=>set((index+n-1)%n)}><ArrowLeft/></button>
      {slides.map((s,i)=><button key={s.id} aria-label={s.name} aria-pressed={i===index%n} onClick={()=>set(i)}>{String(i+1).padStart(2,'0')}</button>)}
      <button aria-label="Carte suivante" onClick={()=>set((index+1)%n)}><ArrowRight/></button></div>
  </section>
}

function Film({card,onSelect}) {
  const [pos,set]=useState(0)
  const touch=useRef(null)
  const photos=getCardImages(card),n=photos.length,i=pos%n||0
  function move(d){set((i+d+n)%n)}
  return <div className="hk-film" onPointerMove={tilt} onPointerLeave={tilt} onPointerCancel={tilt} onPointerUp={tilt} onTouchStart={e=>{touch.current=e.touches[0].clientX}} onTouchEnd={e=>{
    const d=e.changedTouches[0].clientX-touch.current
    if(n>1&&Math.abs(d)>48)move(d>0?-1:1)
  }}>
    <AppLink href={getCardPath(card)} onClick={()=>onSelect(card)} aria-label={card.name}>
      {i===0?<CardArt card={card}/>:<img className="hk-frame" src={photos[i]} alt={card.name+' · '+(i+1)}/>}
    </AppLink>
    {n>1&&<><button aria-label="Photo précédente" onClick={()=>move(-1)}><ArrowLeft size={17}/></button><small>{i+1} / {n}</small><button aria-label="Photo suivante" onClick={()=>move(1)}><ArrowRight size={17}/></button></>}
  </div>
}

function Inspect({src,name,move}){
 const [scale,set]=useState(1), ref=useRef(),drag=useRef()
 function zoom(z){
   const el=ref.current,x=(el.scrollLeft+el.clientWidth/2)/scale,y=(el.scrollTop+el.clientHeight/2)/scale
   set(z)
   requestAnimationFrame(()=>el.scrollTo(x*z-el.clientWidth/2,y*z-el.clientHeight/2))
 }
 return <><div className="hk-inspect" ref={ref} tabIndex={0} style={{touchAction:scale>1?'none':'pan-y'}}
 onPointerDown={e=>{const el=e.currentTarget;el.setPointerCapture(e.pointerId);drag.current=[e.clientX,e.clientY,el.scrollLeft,el.scrollTop]}}
 onPointerMove={e=>{if(!drag.current||scale===1)return
 const [x,y,a,b]=drag.current;e.currentTarget.scrollTo(a+x-e.clientX,b+y-e.clientY)}}
 onPointerCancel={()=>{drag.current=null}}
 onPointerUp={e=>{const d=e.clientX-(drag.current?.[0]??e.clientX);drag.current=null;if(scale===1&&Math.abs(d)>48)move(d<0?1:-1)}}>
 <img draggable={false} style={{width:scale*100+'%',height:scale*100+'%'}} src={src} alt={name}/></div>
 <div className="hk-scale">{[1,2,3,4].map(z=><button key={z} aria-pressed={scale===z} onClick={()=>zoom(z)}>{z}×</button>)}</div></>
}

function record(k,i=''){
 if(!supabase||loadLocal('hk-consent',false)!==true)return
 const day=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'})
 let id=loadLocal('hk-visitor',{})
 if(id?.day!==day){id={day,key:crypto.randomUUID()};saveLocal('hk-visitor',id)}
 supabase.rpc('hk_record',{v:id.key,k,i}).then(()=>{},()=>{})
}
function savedList(key){const a=loadLocal(key,[]);return Array.isArray(a)?a:[]}
function Consent({view,selected}){
 const selectedId=selected?.id
 const [consent,agree]=useState(()=>loadLocal('hk-consent',null))
 useEffect(()=>{if(consent){record('visit');if(view==='cardDetail'&&selectedId)record('view',selectedId)}},[consent,view,selectedId])
 return ( <div className="hk-privacy"><span>Mesure facultative des visites, des vues et des ajouts aux favoris avec un identifiant renouvelé chaque jour.</span>
 {[true,false].map(v=><button key={String(v)} aria-pressed={consent===v} onClick={()=>{saveLocal('hk-consent',v);agree(v);if(!v){try{localStorage.removeItem('hk-visitor')}catch{/* Storage blocked */}}}}>{v?'Accepter':'Refuser'}</button>)}</div>)
}
function Cabinet({cards,openCardPage,navigate,view,count,selected,ready}){
 const selectedId=selected?.id
 const [tab,set]=useState(''),[query,search]=useState(''),[watch,change]=useState(()=>savedList('hk-watch').filter(w=>typeof w?.q==='string'&&Array.isArray(w.ids)))

 const [rev,update]=useState(0)
 const box=useRef()
 useEffect(()=>{const sync=()=>update(x=>x+1);window.addEventListener('holokira:favorites',sync);return()=>window.removeEventListener('holokira:favorites',sync)},[])
 useEffect(()=>{if(tab)box.current.showModal();else box.current.close()},[tab])

 useEffect(()=>{
   if(view!=='cardDetail'||!selectedId||!ready)return
   saveLocal('hk-seen',[selectedId,...savedList('hk-seen').filter(id=>id!==selectedId)].slice(0,20))

 },[view,selectedId,ready])
 const matches=q=>cards.filter(c=>isReservable(c)&&normalizeSearchText(q).split(' ').every(t=>getCardSearchText(c).includes(t)))
 const arrivals=ready?[...new Set(watch.flatMap(w=>matches(w.q).filter(c=>!w.ids.includes(c.id))))]:[]
 function save(next){change(next);saveLocal('hk-watch',next)}
 useEffect(()=>{
   if(!ready||!cards.length)return
   const live=new Set(cards.filter(isReservable).map(c=>c.id))
   if(!watch.some(w=>w.ids.some(id=>!live.has(id))))return
   const frame=requestAnimationFrame(()=>save(watch.map(w=>({...w,ids:w.ids.filter(id=>live.has(id))}))))
   return ()=>cancelAnimationFrame(frame)
 },[cards,ready,watch])
 const fav=savedList('kc-favorites')
 const list=tab==='Alertes'?arrivals:(tab==='Souhaits'?fav:savedList('hk-seen')).map(id=>cards.find(c=>c.id===id)).filter(Boolean)
 function cart(){navigate('shop');requestAnimationFrame(()=>document.getElementById('shop-cart')?.scrollIntoView())}
 return <>
 <nav className="hk-dock" aria-label="Espace collectionneur">
 <button onClick={()=>navigate('home')}><House/>Accueil</button><button onClick={()=>navigate('shop')}><Search/>Boutique</button>
 <button onClick={()=>set('Souhaits')}><Heart/>Souhaits {fav.length||''}</button>
 <button onClick={()=>set('Alertes')}><Bell/>Alertes {arrivals.length||''}</button>
 <button onClick={cart}><ShoppingBag/>Panier {count||''}</button>
 </nav>
 <div className="hk-shelf"><button className="kc-link" onClick={()=>launch()}>Mon compte</button><button onClick={()=>set('Souhaits')}><Heart size={16}/> Mes souhaits ({fav.length})</button>
 <button onClick={()=>set('Historique')}>Vues récemment</button><button onClick={()=>set('Alertes')}><Bell size={16}/> {arrivals.length?arrivals.length+' nouveautés':'Mes alertes'}</button></div>
 <dialog ref={box} className="hk-box" onClose={()=>set('')}>
 <button className="hk-close" onClick={()=>set('')}>Fermer ×</button><h2>Ma collection</h2>
 <div className="hk-tabs">{['Souhaits','Historique','Alertes'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>set(t)}>{t}</button>)}</div>
 <p>Enregistré sur ce navigateur.</p>
 {tab==='Alertes'&&<><p>Les nouvelles disponibilités apparaissent ici au retour sur le site et pendant ta visite.</p>
 <form onSubmit={e=>{e.preventDefault();const q=query.trim();if(q&&!watch.some(w=>w.q===q)){save([...watch,{q,ids:matches(q).map(c=>c.id)}]);search('')}}}>
 <input required maxLength={70} placeholder="Pokémon, extension, numéro…" aria-label="Recherche à suivre" value={query} onChange={e=>search(e.target.value)}/><button disabled={!ready||!query.trim()}>Suivre</button></form>
 {watch.map(w=><button key={w.q} onClick={()=>save(watch.filter(o=>o!==w))}>{w.q} ×</button>)}
 {arrivals.length>0&&<button onClick={()=>save(watch.map(w=>({...w,ids:matches(w.q).map(c=>c.id)})))}>Tout marquer comme vu</button>}</>}
 {tab==='Historique'&&<button onClick={()=>{saveLocal('hk-seen',[]);update(rev+1)}}>Effacer l’historique</button>}
 {!list.length&&<p>{tab==='Souhaits'?'Touche le cœur sur une fiche pour la retrouver ici.':tab==='Alertes'?'Aucune nouvelle correspondance.':'Aucune fiche consultée.'}</p>}
 {list.map(c=><div className="hk-entry" key={c.id}><button onClick={()=>{set('');openCardPage(c)}}><img src={c.thumbnailUrls?.[0]||c.imageUrl} alt=""/>{c.name} · {isReservable(c)?formatMoney(c.price):'Indisponible'}</button><FavoriteButton cardId={c.id} compact/></div>)}
 </dialog>

 </>
}
function Offer({card}){
 const [msg,set]=useState('')
 async function send(e){
   e.preventDefault()
   const form=e.currentTarget
   set('Envoi…')
   try{
     const {error}=await supabase.from('hk_offers').insert({card_id:card.id,email:form.elements.email.value.trim(),amount:Number(form.elements.amount.value)})
     if(error)throw error
     form.reset();set('Offre enregistrée. Le vendeur pourra te répondre par e-mail.')
   }catch{set('Envoi impossible. Vérifie ton adresse et la disponibilité.')}
 }
 return <details className="hk-offer"><summary>Faire une offre</summary>
 <form onSubmit={send}><p>Proposition sans engagement. La carte reste disponible jusqu’à réservation.</p>
 <label>Ton e-mail<input name="email" type="email" required maxLength={254}/></label>
 <label>Offre en euros<input name="amount" type="number" step=".01" min=".01" max={card.price} required/></label>
 <button disabled={msg==='Envoi…'}>Transmettre au vendeur</button><span role="status">{msg}</span></form></details>
}
const fields={year:'Année de sortie',edition:'Extension originale',artist:'Illustrateur',number:'Numéro officiel',rarity:'Rareté',detail:'État détaillé',history:'Histoire de la carte'}
function passport(c) {
  const p = c.passport || {}
  const source = [c.name, c.description].join(' ')
  const years = [...new Set(source.match(/\b(?:199[0-9]|20[012][0-9])\b/g) || [])]
  const refs = [...new Set(Array.from(source.matchAll(/\b(\d{1,4})\s*\/\s*(\d{2,4}|[A-Z0-9]+-P|PLAY|P)\b|\b((?:ADV|PCG|DP|XY|SM|BW|L|S|SV)-P|PLAY)\s+(\d{1,3})\b/gi),
    m => m[3] ? m[4].padStart(3,'0')+'/'+m[3].toUpperCase() : m[1]+'/'+m[2].toUpperCase()))]
  return {...p,year:p.year||years.join(' · '),edition:p.edition||c.set,number:p.number||refs.join(' · '),rarity:p.rarity||c.rarity,detail:p.detail||[c.condition,c.flaws].filter(Boolean).join(' · ')}
}

function Passport({card}) {
  const p = passport(card)
  const photos = getCardImages(card)
  const [picked, pick] = useState('')
  const current = [picked,p.front,photos[0]].find(src => photos.includes(src))
  const index = photos.indexOf(current)
  const lot = /^(lots? |duo |.* et .* – (Top Sun|McDonald’s 2004))|^Noctali V et Mew|^Latias et Latios/i.test(card.name)
  const product = /porte-clés|bloc-notes|boosters|duo pack/i.test(card.name)
  const title = card.name.split(' – ')[0]
  const ref = p.number || ''
  const rows = [
    [product?'Collection':lot?'Séries':'Édition originale',p.edition],
    [ref.startsWith('Pokédex')?'Repère Pokédex':product?'Référence':lot?'Numéros et repères':'Numéro officiel',ref],
    [lot?'Illustrations':'Illustration',p.artist],
    [product?'Format':lot?'Composition':'Rareté et finition',p.rarity],
    ['Langue',card.language],
    ['État de cet exemplaire',p.detail]
  ].filter(([,v])=>v && !/^(?:non renseignée?|à documenter|-)$/i.test(v))
  const serial = card.id.replace(/^vinted-/,'')
  const move = offset => pick(photos[(index+offset+photos.length)%photos.length])
  const caption = (src,i) => src===p.front?'Recto':src===p.back?'Verso':'Vue '+(i+1)
  return <section className="hk-pass" aria-label="Passeport numérique">
    <header className="pass-head">
      <h2><Sparkles size={17} aria-hidden="true"/>Passeport numérique</h2>
      <span>HOLOKIRA <i/> {p.year || 'COLLECTION'}</span>
    </header>
    <div className="pass-layout">
      {current && <div className="pass-album">
        <a href={current} target="_blank" rel="noreferrer" aria-label="Ouvrir la photo originale">
          <img key={current} loading="lazy" decoding="async" src={current} alt={title+' · '+caption(current,index)}/>
        </a>
        <div className="pass-controls">
          {photos.length>1&&<button type="button" aria-label="Vue précédente du passeport" onClick={()=>move(-1)}><ArrowLeft size={18}/></button>}
          <span aria-live="polite">{caption(current,index)} · {index+1}/{photos.length}</span>
          {photos.length>1&&<button type="button" aria-label="Vue suivante du passeport" onClick={()=>move(1)}><ArrowRight size={18}/></button>}
        </div>
      </div>}
      <div className="pass-content">
        <div className="pass-id">HK / {serial}</div>
        <h3>{title}</h3>
        <dl>{rows.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        {p.history&&<div className="pass-story">
          <h4>{product?'Origine de la collection':lot?'Dans ce lot':'L’histoire de la carte'}</h4>
          <p>{p.history}</p>
        </div>}
      </div>
    </div>
    {photos.length>1&&<div className="hk-proof" aria-label="Toutes les vues">
      {photos.map((src,i)=><button type="button" key={src} aria-pressed={src===current} onClick={()=>pick(src)}>
        <img loading="lazy" src={i===0?card.thumbnailUrls?.[0]||src:src} alt=""/>{caption(src,i)}
      </button>)}
    </div>}
  </section>
}

function Workshop({cards,orders,refresh,clock}){
 const [db,set]=useState(null),[msg,say]=useState(''),[id,pick]=useState(''),[q,search]=useState(''),[busy,lock]=useState(false)
 async function load(){
   const tables=['hk_costs','hk_shipping','hk_offers','hk_stats']
   const results=await Promise.all(tables.map(async t=>{
     const rows=[]
     for(let start=0;;start+=500){
       const query=supabase.from(t).select('*').order(t==='hk_stats'?'day':t==='hk_offers'?'created_at':t==='hk_costs'?'card_id':'order_id',{ascending:false})
       if(t==='hk_stats')query.order('kind').order('item')
       if(t==='hk_offers')query.order('id')
       const {data,error}=await query.range(start,start+499)
       if(error)throw error
       rows.push(...data)
       if(data.length<500)return {data:rows}
     }
   }))
   if(results.some(r=>r.error))throw Error()
   const [costs,shipping,offers,stats]=results.map(r=>r.data)
   set({costs:Object.fromEntries(costs.map(r=>[r.card_id,Number(r.cost)])),shipping:Object.fromEntries(shipping.map(r=>[r.order_id,r])),offers,stats})
 }
 useEffect(()=>{void Promise.resolve().then(load).catch(()=>say('Chargement impossible. Actualise la page.'))},[])
 async function run(action){
  lock(true);say('Enregistrement…')
  try{await action();await load();say('Enregistré')}
  catch{say('Vérifie les données et actualise avant de réessayer.')}
  finally{lock(false)}
 }
 async function write(table,row){
  const {error}=await supabase.from(table).upsert(row)
  if(error)throw error
 }
 if(!db)return <p>{msg||'Chargement…'}</p>
 const {costs,shipping,offers,stats}=db
 const done=orders.filter(o=>o.status==='Terminée')
 const revenue=done.reduce((a,o)=>a+o.total,0)
 const missing=done.filter(o=>!o.lines.length||o.lines.some(l=>costs[l.id]==null))
 const profit=revenue-done.reduce((a,o)=>a+Number(shipping[o.id]?.expenses||0)+o.lines.reduce((s,l)=>s+l.qty*(costs[l.id]||0),0),0)
 const stale=cards.filter(isReservable).map(c=>[c,Math.floor((clock-Date.parse(c.addedAt))/86400000)]).filter(([,n])=>n>=60).sort((a,b)=>b[1]-a[1])
 const lookup=key=>cards.find(c=>c.id===key)?.name||key
 const hits=cards.filter(c=>getCardSearchText(c).includes(normalizeSearchText(q)))
 const card=hits.find(c=>c.id===id)||hits[0]
 const p=card?passport(card):{}
 function rank(kind){
  const counts={}
  for(const s of stats.filter(s=>s.kind===kind))counts[s.item]=(counts[s.item]||0)+Number(s.n)
  return Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([key,n])=><p key={key}>{lookup(key)} · <b>{n}</b></p>)
 }
 const days=stats.filter(r=>r.kind==='visit')
 return <section className="admin-panel hk-admin">
 <h2>Pilotage de la boutique</h2><output role="status">{msg}</output>
 <div className="hk-kpis"><div>CA · ventes terminées<b>{formatMoney(revenue)}</b></div><div>Bénéfice après frais saisis<b>{missing.length?missing.length+' vente(s) à compléter':formatMoney(profit)}</b></div>
 <div>En stock depuis 60 jours<b>{stale.length}</b></div><div>Offres à traiter<b>{offers.filter(o=>o.stage==='Nouvelle').length}</b></div></div>
 <p>Hors taxes et frais non saisis. Calcul avec le coût unitaire actuellement renseigné et le total remisé des réservations terminées.</p>
 <details open><summary>Audience sur 30 jours</summary><p>Visiteurs ayant accepté la mesure. Une vue et un ajout maximum par navigateur, carte et jour. Heure de Paris.</p>
 <div className="hk-kpis"><div><b>Visiteurs par jour</b>{days.map(r=><p key={r.day}>{r.day} · {r.n}</p>)}{!days.length&&'En attente des premières visites'}</div><div><b>Les plus consultées</b>{rank('view')}</div><div><b>Ajouts aux favoris</b>{rank('heart')}</div></div></details>
 <details><summary>Stock dormant · {stale.length}</summary>{stale.map(([c,n])=><p key={c.id}>{c.name} · {n} jours · {formatMoney(c.price)}</p>)}</details>
 <details open><summary>Prix d’achat, marge et passeport</summary>
 <input aria-label="Filtrer les fiches" placeholder="Rechercher une carte" value={q} onChange={e=>search(e.target.value)}/>
 <select aria-label="Fiche" value={card?.id||''} onChange={e=>pick(e.target.value)}>{hits.map(c=><option key={c.id} value={c.id}>{c.name} · {costs[c.id]==null?'Coût à compléter':'Marge '+formatMoney(c.price-costs[c.id])}</option>)}</select>
 {card?<div key={card.id}><form onSubmit={e=>{e.preventDefault();const cost=Number(e.currentTarget.elements.cost.value);run(()=>write('hk_costs',{card_id:card.id,cost}))}}>
 <label>Achat unitaire privé (€)<input type="number" name="cost" required min="0" step=".01" defaultValue={costs[card.id]??''}/></label>
 <p>Vente {formatMoney(card.price)} · Marge avant remise {costs[card.id]==null?'à calculer':formatMoney(card.price-costs[card.id])}</p>
 <button disabled={busy}>Enregistrer le coût</button></form>
 <form onSubmit={e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));if(data.front&&data.front===data.back){say('Choisis deux vues différentes.');return}
 run(async()=>{await write('hk_passports',{...data,exclusive:!!data.exclusive,card_id:card.id});await refresh()})}}>
 {Object.entries(fields).map(([k,v])=><label key={k}>{v}<textarea name={k} defaultValue={card.passport?.[k]||''} placeholder={p[k]||v}/></label>)}
 {['front','back'].map(k=><label key={k}>{k==='front'?'Recto':'Verso'}<select name={k} defaultValue={p[k]||''}><option value="">Non confirmé</option>{getCardImages(card).map((src,i)=><option value={src} key={src}>Vue {i+1}</option>)}</select></label>)}
 <label><input name="exclusive" type="checkbox" defaultChecked={p.exclusive}/> Exclusivité</label>
 <button disabled={busy}>Publier le passeport</button></form><Passport key={card.id} card={card}/></div>:'Aucun résultat'}</details>
 <details><summary>Offres reçues · {offers.length}</summary>{offers.map(o=><div key={o.id}><p>{lookup(o.card_id)} · {formatMoney(o.amount)} · {formatDateTime(o.created_at)} · <a href={'mailto:'+encodeURIComponent(o.email)}>{o.email}</a></p>
 <form onSubmit={e=>{e.preventDefault();const counter=Number(e.target.elements.price.value);run(()=>write('hk_offers',{...o,counter,stage:'En discussion'}))}}><input aria-label="Contre-offre" name="price" type="number" step=".01" min=".01" defaultValue={o.counter||''} required/><button disabled={busy}>Enregistrer la contre-offre</button></form>
 <select aria-label="État de l’offre" value={o.stage} disabled={busy} onChange={e=>{const stage=e.target.value;run(()=>write('hk_offers',{...o,stage}))}}>{['Nouvelle','En discussion','Acceptée','Refusée'].map(x=><option key={x}>{x}</option>)}</select></div>)}<p>Les membres voient le suivi dans leur compte. Pour les invités, réponds par e-mail. Réponds au client pour confirmer le prix et la vente.</p></details>
 <details><summary>Commandes et expéditions · {orders.length}</summary>{orders.map(o=><form key={o.id} onSubmit={e=>{e.preventDefault();const row=Object.fromEntries(new FormData(e.currentTarget));run(()=>write('hk_shipping',{...row,order_id:o.id}))}}>
 <strong>{o.id} · {o.customer} · {o.status} · {formatMoney(o.total)}</strong>
 <select name="stage" aria-label="Expédition" defaultValue={shipping[o.id]?.stage}>{['En attente','À préparer','Expédiée','Livrée','Retour','Annulée'].map(s=><option key={s}>{s}</option>)}</select>
 <input name="carrier" placeholder="Transporteur" defaultValue={shipping[o.id]?.carrier}/><input name="tracking" placeholder="Numéro de suivi" defaultValue={shipping[o.id]?.tracking}/>
 <label>Frais à ta charge (€)<input required type="number" min="0" step=".01" name="expenses" defaultValue={shipping[o.id]?.expenses??0}/></label><button disabled={busy}>Enregistrer l’expédition</button></form>)}</details>
 </section>
}

function CardArt({ card, large = false, priority = false }) {
  const original = getCardImages(card)[0]
  const primaryImage = large ? original : card.thumbnailUrls?.[0] || original
  const hasPhoto = Boolean(primaryImage)

  return (
    <div
      className={[
        'card-art',
        large ? 'card-art-large' : '',
        hasPhoto ? 'card-art-photo' : 'card-art-placeholder',
      ].filter(Boolean).join(' ')}
      style={{ '--card-accent': card.color }}
    >
      {primaryImage && <img src={primaryImage} onError={event => {
        if (original && event.currentTarget.getAttribute('src') !== original) event.currentTarget.src = original
      }} alt={card.name} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" />}
      <div className="card-art-top">
        <span>{card.language}</span>
        <strong>{card.grade}</strong>
      </div>
      {!hasPhoto && (
        <div className="card-orbit">
          <Sparkles size={large ? 42 : 30} strokeWidth={1.7} />
        </div>
      )}
      <div className="card-art-name">{card.name.split(' ')[0]}</div>
      {!hasPhoto && (
        <div className="card-art-lines">
          <i />
          <i />
          <i />
        </div>
      )}
    </div>
  )
}

function FavoriteButton({ cardId, compact = false }) {
  const readFavorites = () => { const saved = loadLocal('kc-favorites', []); return Array.isArray(saved) ? saved : [] }
  const [isFavorite, setIsFavorite] = useState(() => readFavorites().includes(cardId))

  useEffect(() => {
    const sync = () => setIsFavorite(readFavorites().includes(cardId))
    sync()
    window.addEventListener('holokira:favorites', sync)
    return () => window.removeEventListener('holokira:favorites', sync)
  }, [cardId])

  function toggle(event) {
    event?.stopPropagation()
    const current = readFavorites()
    const next = current.includes(cardId)
      ? current.filter((id) => id !== cardId)
      : [...current, cardId]
    if(next.includes(cardId))record('heart',cardId)
    saveLocal('kc-favorites', next)
    window.dispatchEvent(new CustomEvent('holokira:favorites'))
  }

  return (
    <button
      className={`favorite-button ${compact ? 'compact' : ''} ${isFavorite ? 'active' : ''}`}
      type="button"
      onClick={toggle}
      title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
      aria-pressed={isFavorite}
    >
      <Heart size={17} fill={isFavorite ? 'currentColor' : 'none'} />
      {!compact && <span>{isFavorite ? 'Dans mes favoris' : 'Ajouter aux favoris'}</span>}
    </button>
  )
}

function AppLink({ href, onClick, type: _type, className = '', children, ...props }) {
  return <a {...props} href={href} className={`app-link ${className}`} onClick={(event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onClick?.(event)
  }}>{children}</a>
}

function Header({ view, setView, cartCount, site, setLanguage, toggleColorMode }) {
  const t = labels[site.language]
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef(null)
  function showCart() {
    setMenuOpen(false)
    setView('shop')
    requestAnimationFrame(() => {
      const cart = document.getElementById('shop-cart')
      cart?.focus({ preventScroll: true })
      cart?.scrollIntoView({ block: 'start' })
    })
  }
  const nav = [
    ['home', t.home],
    ['shop', t.shop],
    ['arrivals', t.arrivals],
    ['highlights', t.highlights],
    ['graded', t.graded],
    ['vintageJapanese', t.vintageJapanese],
    ['cards', t.cards],
    ['japanSourcing', t.japanSourcing],
    ['sell', t.sell],
  ]

  return (
    <header className="topbar" onKeyDown={event => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false)
        menuButton.current?.focus()
      }
    }}>
      <AppLink href={getViewPath('home')} className="brand" type="button" onClick={() => { setMenuOpen(false); setView('home') }}>
        <span className="brand-mark"><svg width="32" height="32" viewBox="0 0 36 36" aria-hidden="true"><path stroke="currentColor" strokeWidth="2.8" fill="none" d="M7 7v22M17 7v22M7 18h10l10-11M17 18l11 11"/><path fill="currentColor" d="M28 13l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z"/></svg></span>
        <span>{site.brandName}</span>
      </AppLink>
      <button ref={menuButton} type="button" className="hk-menu" aria-expanded={menuOpen} aria-controls="hk-nav" onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? (site.language === 'fr' ? 'Fermer' : 'Close') : 'Menu'}
      </button>
      <nav id="hk-nav" data-open={menuOpen} className="nav-tabs"  aria-label={site.language === 'fr' ? 'Navigation principale' : 'Main navigation'}>
        {nav.map(([id, label]) => (
          <AppLink href={getViewPath(id)}
            className={view === id ? 'active' : ''}
            aria-current={view === id ? 'page' : undefined}
            key={id}
            type="button"
            onClick={() => { setMenuOpen(false); setView(id) }}
          >
            {label}
          </AppLink>
        ))}
      </nav>
      <div className="top-actions">
        <label className="language-switch">
          <Globe2 size={16} />
          <select aria-label={t.language} value={site.language} onChange={(event) => setLanguage(event.target.value)}>
            <option value="fr">FR</option>
            <option value="en">EN</option>
          </select>
        </label>
        <button className="theme-toggle" aria-label={site.colorMode === 'light' ? t.darkMode : t.lightMode} type="button"  onClick={toggleColorMode}>
          {site.colorMode === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          <span>{site.colorMode === 'light' ? t.darkMode : t.lightMode}</span>
        </button>
        <AppLink href={getViewPath('shop')} className="cart-pill" aria-label={`${t.cart} (${cartCount})`} type="button" onClick={showCart}>
          <ShoppingBag size={18} />
          <span>{cartCount}</span>
        </AppLink>
      </div>
    </header>
  )
}

function HomeView({ cards, openCardPage, setView, site, t }) {
  const copy = site.copy[site.language]
  const featuredCards = collectionCards('highlights', cards).slice(0, 3)
  const showcase = [...featuredCards, ...cards.filter(card => isReservable(card) && !featuredCards.includes(card))]
  const previewCards = showcase.slice(0, 3)
  const inventory = getInventorySeo(cards)
  const vintageCards = cards.filter((card) => getCollectionSignals(card).vintage).slice(0, 4)

  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-copy">
          <span>日本　 /　 {copy.homeEyebrow}</span>
          <h1>{copy.homeTitle}</h1>
          <p>{copy.homeIntro}</p>
          <div className="home-actions">
            <AppLink href={getViewPath('shop')} className="checkout" type="button" onClick={() => setView('shop')}>
              <ShoppingBag size={18} />
              {t.enterShop}
            </AppLink>
            <AppLink href={getViewPath('cards')} className="secondary-button" type="button" onClick={() => setView('cards')}>
              <Sparkles size={17} />
              {t.discoverCards}
            </AppLink>
          </div>
        </div>
        <Showcase cards={showcase} openCardPage={openCardPage} site={site} />
      </section>
      <Reviews/><section className="home-focus">
        <div>
          <span>{site.language === 'fr' ? 'Sp\u00e9cialit\u00e9 HoloKira' : 'HoloKira specialty'}</span>
          <h2>{site.language === 'fr' ? 'Cartes Pok\u00e9mon japonaises vintage, photos r\u00e9elles' : 'Vintage Japanese Pokemon cards, real photos'}</h2>
          <p>
            {site.language === 'fr'
              ? `Le stock se concentre sur les pi\u00e8ces japonaises anciennes et recherch\u00e9es : ${inventory.vintageSets.join(', ') || 'Expansion Sheet, Fossil, Neo, Vending'}. Chaque carte est pr\u00e9sent\u00e9e avec ses photos, son \u00e9tat et ses d\u00e9fauts visibles.`
              : `The stock focuses on older and collectible Japanese cards: ${inventory.vintageSets.join(', ') || 'Expansion Sheet, Fossil, Neo, Vending'}. Every card is shown with real photos, condition and visible flaws.`}
          </p>
          <AppLink href={getViewPath('vintageJapanese')} className="secondary-button" type="button" onClick={() => setView('vintageJapanese')}>
            {t.vintageJapanese}
          </AppLink>
        </div>
        <div className="focus-card-list">
          {vintageCards.map((card) => (
            <AppLink href={getCardPath(card)} type="button" key={card.id} onClick={() => openCardPage(card)}>
              <CardArt card={card} />
              <strong>{card.name}</strong>
              <span>{card.set}</span>
            </AppLink>
          ))}
        </div>
      </section>
      <section className="home-strip">
        {previewCards.map((card) => (
          <AppLink href={getCardPath(card)} className="home-card-link" type="button" key={card.id} onClick={() => openCardPage(card)}>
            <CardArt card={card} />
            <span className="home-card-copy">
              <strong>{card.name}</strong>
              <small>{card.set}</small>
            </span>
            <b>{formatMoney(card.price)}</b>
          </AppLink>
        ))}
      </section>
      <TrustSection site={site} />
      <ReservationGuide site={site} />
    </main>
  )
}

function ProductCard({ card, selected, onSelect, onAdd, onShare, t }) {
  const reservable = isReservable(card)
  const status = getCardStatus(card)
  const unavailable = !reservable
  const badges = getCardBadges(card)

  return (
    <article className={`${selected ? 'product-card selected' : 'product-card'} ${unavailable ? 'reserved' : ''}`}>
      <Film card={card} onSelect={onSelect}/><Compare card={card}/>
      <AppLink href={getCardPath(card)} className="product-open" type="button" onClick={() => onSelect(card)}>
        <span className="badge-row" aria-hidden={badges.length === 0}>
          {badges.map((badge) => <span className="card-badge" key={badge}>{badge}</span>)}
        </span>
        <div className="product-info">
          <div>
            <h3>{card.name}</h3>
            <p>{card.set}</p>
          </div>
          <strong>{formatMoney(card.price)}</strong>
        </div>
        <div className="product-meta">
          {card.rarity && <span>{card.rarity}</span>}
          <span>{card.condition}</span>
          <span className={unavailable ? 'reserved-badge' : ''}>
            {unavailable ? getCardStatusLabel(card, t) : `${t.stock} ${card.stock}`}
          </span>
          {status === 'reserved' && card.reservedUntil && (
            <span>{t.reservedUntil} {formatDateTime(card.reservedUntil)}</span>
          )}
          {card.negotiable && <span>Prix négociable</span>}
          {getCardImages(card).length > 1 && <span>{getCardImages(card).length} photos</span>}
        </div>
      </AppLink>
      <div className="product-actions">
        <button
          className="reserve-card-button"
          type="button"
          onClick={() => onAdd(card.id)}
          disabled={!reservable}
        >
          <ShoppingBag size={17} />
          {reservable ? t.buy : getCardStatusLabel(card, t)}
        </button>
        <button
          className="icon-action"
          type="button"
          onClick={() => onShare(card)}
          title={t.shareCard}
        >
          <Copy size={17} />
        </button>
        <FavoriteButton cardId={card.id} compact />
      </div>
    </article>
  )
}

function Filters({
  setFilter, setSetFilter, resultCount,
  query,
  setQuery,
  type,
  setType,
  rarity,
  setRarity,
  status,
  setStatus,
  sort,
  setSort,
  language,
  setLanguageFilter,
  grade,
  setGradeFilter,
  collectionTag,
  setCollectionTag,
  minPrice,
  setMinPrice,
  maxPrice,
  setMaxPrice,
  stockOnly,
  setStockOnly,
  cards,
  site,
  t,
}) {
  const types = [t.all, ...new Set(cards.map((card) => card.type).filter(Boolean))]
  const rarities = [t.allFeminine, ...new Set(cards.map((card) => card.rarity).filter(Boolean))]
  const languages = [t.all, ...new Set(cards.map((card) => card.language).filter(Boolean))]
  const grades = [t.all, ...new Set(cards.map((card) => card.grade).filter(Boolean))]
  const isFr = site.language === 'fr'
  const [expanded, setExpanded] = useState(false)
  const sets = [...new Set(cards.map(card => card.set).filter(Boolean))].sort((a,b) => a.localeCompare(b, site.language))
  const all = value => [labels.fr.all, labels.en.all, labels.fr.allFeminine, labels.en.allFeminine].includes(value)
  const count = [type, rarity, language, grade, status].filter(value => !all(value)).length +
    [setFilter, minPrice, maxPrice, stockOnly].filter(Boolean).length
  function reset() {
    setQuery('')
    setSetFilter('')
    setType(t.all)
    setRarity(t.allFeminine)
    setLanguageFilter(t.all)
    setGradeFilter(t.all)
    setStatus(t.all)
    setSort('featured')
    setCollectionTag('all')
    setMinPrice('')
    setMaxPrice('')
    setStockOnly(false)
  }
  const collectionOptions = [
    ['all', t.all],
    ['japanese', isFr ? 'Japonais' : 'Japanese'],
    ['graded', isFr ? 'Gradée' : 'Graded'],
    ['vintage', 'Vintage'],
    ['promo', 'Promo'],
    ['favorite', isFr ? 'Coup de cœur' : 'Favorite'],
  ]
  const statuses = [
    [t.all, t.all],
    ['available', t.available],
    ['reserved', t.reserved],
    ['sold', t.sold],
  ]
  const sorts = [
    ['featured', t.sortFeatured],
    ['newest', t.sortNewest],
    ['priceAsc', t.sortPriceAsc],
    ['priceDesc', t.sortPriceDesc],
    ['rarity', t.sortRarity],
  ]

  return (
    <section className="hk-tools" aria-label={isFr ? 'Filtres du catalogue' : 'Catalog filters'}>
      <div className="hk-search">
      <label className="searchbox">
        <Search size={18} />
        <input
          aria-label={isFr ? 'Rechercher une carte' : 'Search cards'} value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={isFr?'Pokémon, année, extension, numéro…':'Pokémon, year, set, number…'}
        />
      </label>
      <label>
        <BarChart3 size={17} />
        <select aria-label={isFr ? 'Trier par' : 'Sort by'} value={sort} onChange={(event) => setSort(event.target.value)}>
          {sorts.map(([value, label]) => (
            <option value={value} key={value}>{label}</option>
          ))}
        </select>
      </label>
      <button type="button" aria-expanded={expanded} aria-controls="hk-advanced" onClick={() => setExpanded(!expanded)}>
        <SlidersHorizontal size={17} /> {isFr ? 'Filtres' : 'Filters'}{count > 0 && ' (' + count + ')'}
      </button>
      </div>
      <div className="hk-chips">
        {collectionOptions.map(([key, text]) => <button type="button" key={key} aria-pressed={collectionTag === key}
          onClick={() => setCollectionTag(collectionTag === key ? 'all' : key)}>{text}</button>)}
      </div>
      <div id="hk-advanced" hidden={!expanded}>
      <div className="filters">
        <label><select aria-label={isFr ? 'Série' : 'Set'} value={setFilter} onChange={event => setSetFilter(event.target.value)}>
          <option value="">{isFr ? 'Toutes les séries' : 'All sets'}</option>
          {sets.map(set => <option key={set}>{set}</option>)}
        </select></label>
        {types.length > 1 && (<label>
        <SlidersHorizontal size={17} />
        <select aria-label={isFr ? 'Type' : 'Type'} value={type} onChange={(event) => setType(event.target.value)}>
          {types.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>)}

      <label>
        <Sparkles size={17} />
        <select aria-label={isFr ? 'Rareté' : 'Rarity'} value={rarity} onChange={(event) => setRarity(event.target.value)}>
          {rarities.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>
      <label>
        <PackageCheck size={17} />
        <select aria-label={isFr ? 'Disponibilité' : 'Availability'} value={status} onChange={(event) => setStatus(event.target.value)}>
          {statuses.map(([value, label]) => (
            <option value={value} key={value}>{label}</option>
          ))}
        </select>
      </label>

      <label>
        <Globe2 size={17} />
        <select aria-label={isFr ? 'Langue des cartes' : 'Card language'} value={language} onChange={(event) => setLanguageFilter(event.target.value)}>
          {languages.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>
      <label>
        <PackageCheck size={17} />
        <select aria-label={isFr ? 'Grade' : 'Grade'} value={grade} onChange={(event) => setGradeFilter(event.target.value)}>
          {grades.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>

      <label>
        <CircleDollarSign size={17} />
        <input
          type="number"
          min="0"
          step="1"
          aria-label={isFr ? 'Prix minimum (€)' : 'Minimum price (€)'} value={minPrice}
          onChange={(event) => setMinPrice(event.target.value)}
          placeholder={isFr ? 'Prix min' : 'Min price'}
        />
      </label>
      <label>
        <CircleDollarSign size={17} />
        <input
          type="number"
          min="0"
          step="1"
          aria-label={isFr ? 'Prix maximum (€)' : 'Maximum price (€)'} value={maxPrice}
          onChange={(event) => setMaxPrice(event.target.value)}
          placeholder={isFr ? 'Prix max' : 'Max price'}
        />
      </label>
      <label className="toggle-filter">
        <input
          type="checkbox"
          checked={stockOnly}
          onChange={(event) => setStockOnly(event.target.checked)}
        />
        <span>{isFr ? 'Stock disponible' : 'In stock'}</span>
      </label>
      </div>
      </div>
      <div className="hk-summary">
        <strong role="status">{resultCount} {isFr ? (resultCount === 1 ? 'article' : 'articles') : (resultCount === 1 ? 'item' : 'items')}</strong>
        {(query || count > 0 || collectionTag !== 'all' || sort !== 'featured') && <button type="button" onClick={reset}>{isFr ? 'Tout effacer' : 'Reset all'}</button>}
      </div>
    </section>
  )
}

function DetailPanel({ card, onAdd, t }) {
  if (!card) return null
  const reservable = isReservable(card)

  return (
    <aside className="detail-panel">
      <CardArt card={card} large />
      <div className="detail-copy">
        <h2>{card.name}</h2>
        <p>{card.set}</p>
      </div>
      <dl className="spec-grid">
        <div>
          <dt>{t.rarity}</dt>
          <dd>{card.rarity}</dd>
        </div>
        <div>
          <dt>{t.condition}</dt>
          <dd>{card.condition}</dd>
        </div>
        <div>
          <dt>{t.language}</dt>
          <dd>{card.language}</dd>
        </div>
        <div>
          <dt>{t.grade}</dt>
          <dd>{card.grade}</dd>
        </div>
      </dl>
      {card.flaws && (
        <p className="card-flaws">
          <strong>Défauts visibles</strong>
          {card.flaws}
        </p>
      )}
      <div className="buy-row">
        <strong>{formatMoney(card.price)}</strong>
        <button type="button" onClick={() => onAdd(card.id)} disabled={!reservable}>
          <ShoppingBag size={18} />
          {reservable ? t.buy : getCardStatusLabel(card, t)}
        </button>
      </div>
      {getCardStatus(card) === 'reserved' && card.reservedUntil && (
        <p className="panel-note">{t.reservedUntil} {formatDateTime(card.reservedUntil)}</p>
      )}
    </aside>
  )
}

function CartPanel({
  cart,
  cards,
  updateQty,
  removeItem,
  checkout,
  checkoutDraft,
  setCheckoutDraft,
  sending,
  site,
  t,
}) {
  const lines = cart
    .map((item) => ({ ...item, card: cards.find((card) => card.id === item.id) }))
    .filter((item) => item.card)
  const discount=deal(lines,checkoutDraft.rate)
  const promoWins=discount.promoWins
  const maxMessage=2000-messagePrefix(checkoutDraft.delivery).length
  const subtotal = lines.reduce((sum, item) => sum + item.card.price * item.qty, 0)

  return (
    <aside id="shop-cart" tabIndex={-1} className="cart-panel">
      <div className="panel-title">
        <h2>{t.cart}</h2>
        <span>{lines.length} ligne(s)</span>
      </div>
      {cart.length>20&&<p role="alert">Maximum 20 références par réservation. Retire quelques articles.</p>}
      {cart.filter(item=>!cards.some(c=>c.id===item.id)).map(item=><p key={item.id} role="alert">Référence absente du catalogue · {item.id} <button type="button" onClick={()=>removeItem(item.id)}>Retirer</button></p>)}
      <div className="cart-lines">
        {lines.length === 0 ? (
          <p className="empty">{site.copy[site.language].emptyCart}</p>
        ) : (
          lines.map((item) => (
            <div className="cart-line" key={item.id}>
              <div>
                <strong>{item.card.name}</strong>
                <span>{formatMoney(item.card.price)}</span>
                {(!isReservable(item.card)||item.qty>item.card.stock)&&<small role="alert">Stock disponible · {isReservable(item.card)?item.card.stock:0}. Ajuste la quantité ou retire la carte.</small>}
              </div>
              <div className="qty">
                <button type="button" aria-label={`${t.remove} ${item.card.name}`} onClick={() => updateQty(item.id, item.qty - 1)}>
                  <Minus size={14} />
                </button>
                <span>{item.qty}</span>
                <button type="button" aria-label={`${t.add} ${item.card.name}`} disabled={!isReservable(item.card) || item.qty >= Math.min(20,item.card.stock)} onClick={() => updateQty(item.id, item.qty + 1)}>
                  <Plus size={14} />
                </button>
                <button type="button" onClick={() => removeItem(item.id)} title={t.remove}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      {lines.length>0&&<Promo draft={checkoutDraft} set={setCheckoutDraft}/>}<div className="totals">
        <span>{t.subtotal} <b>{formatMoney(subtotal)}</b></span>
        <small>−5 % dès 3 articles · −10 % dès 5, hors livraison</small>
        {discount.rate>0&&<span>{promoWins?'Code promo':'Remise lot'} ({discount.rate} %) <b>−{formatMoney(subtotal-discount.total)}</b></span>}
        <strong>{t.total} {formatMoney(discount.total)}</strong>
      </div>
      {lines.length > 0 && (
        <form className="checkout-form" onSubmit={checkout}>
          <div>
            <h3>{site.copy[site.language].checkoutTitle}</h3>
            <p>{site.copy[site.language].checkoutIntro}</p>
          </div>
          <Field label={t.fullName}>
            <TextInput
              required minLength={2} maxLength={120} autoComplete="name"
              value={checkoutDraft.fullName}
              onChange={(value) => setCheckoutDraft({ ...checkoutDraft, fullName: value })}
            />
          </Field>
          <Field label={t.email}>
            <TextInput
              type="email"
              required maxLength={254} autoComplete="email"
              value={checkoutDraft.email}
              onChange={(value) => setCheckoutDraft({ ...checkoutDraft, email: value })}
            />
          </Field>
          <Field label={t.phone}>
            <TextInput
              type="tel" maxLength={40} autoComplete="tel"
              value={checkoutDraft.phone}
              onChange={(value) => setCheckoutDraft({ ...checkoutDraft, phone: value })}
            />
          </Field>
          <Field label={t.sellerMessage}>
            <textarea
              required maxLength={maxMessage}
              value={checkoutDraft.message}
              placeholder={site.copy[site.language].reservationMessagePlaceholder}
              onChange={(event) => setCheckoutDraft({ ...checkoutDraft, message: event.target.value })}
            />
          </Field>
          {checkoutDraft.message.length>maxMessage&&<p role="alert">Raccourcis ton message de {checkoutDraft.message.length-maxMessage} caractère(s) pour inclure la livraison.</p>}
          {checkoutDraft.inputCode?.trim()&&!checkoutDraft.coupon&&<small>Vérifie le code ou efface-le avant de réserver.</small>}
          <p className="payment-note">
            <strong>{site.copy[site.language].paymentMode}</strong>
            {site.copy[site.language].paymentNote}
          </p>
          <button
            className="checkout"
            type="submit"
            disabled={
              sending || !validCart(cart, cards) ||
              !checkoutDraft.fullName ||
              !checkoutDraft.email ||
              !checkoutDraft.message.trim() || checkoutDraft.message.length>maxMessage
            }
          >
            <Send size={18} />
            {t.checkout}
          </button>
        </form>
      )}
      <p className="panel-note">{site.language === 'fr' ? 'Montant des cartes hors livraison. Les frais d’envoi sont confirmés par le vendeur.' : 'Card subtotal excludes shipping. Delivery costs are confirmed by the seller.'} {site.copy[site.language].footerNote}</p>
    </aside>
  )
}

function ShopView(props) {
  const copy = props.site.copy[props.site.language]
  return (
    <main className="shop-layout">
      <section className="catalog">
        <div className="hero-copy">
          <div>
            <h1>{copy.heroTitle}</h1>
            <p>{copy.heroSubtitle}</p>
          </div>
          <div className="hero-actions">
            <button type="button" onClick={() => props.setView('highlights')}>
              <Sparkles size={18} />
              {props.t.highlights}
            </button>
            <button className="secondary-button" type="button" onClick={() => props.setView('vintageJapanese')}>
              {props.t.vintageJapanese}
            </button>
          </div>
        </div>
        <Filters resultCount={props.filteredCards.length} {...props.filters} cards={props.cards} site={props.site} t={props.t} />
        <div className="product-grid">
          {props.filteredCards.length === 0 && <p className="empty-state">{props.cards.length === 0 ? (props.site.language === 'fr' ? 'Le catalogue se prépare. Les cartes seront ajoutées prochainement.' : 'The catalog is coming soon. Cards will be added shortly.') : (props.site.language === 'fr' ? 'Aucune carte ne correspond à ces filtres.' : 'No cards match these filters.')}</p>}
          {props.filteredCards.map((card) => (
            <ProductCard
              key={card.id}
              card={card}
              selected={props.selected?.id === card.id}
              onSelect={props.openCardPage}
              onAdd={props.addToCart}
              onShare={props.copyCardLink}
              t={props.t}
            />
          ))}
        </div>
        <TrustSection site={props.site} />
        <ReservationGuide site={props.site} />
      </section>
      <section className="side-stack">
        <DetailPanel card={props.selected} onAdd={props.addToCart} t={props.t} />
        <CartPanel
          cart={props.cart}
          cards={props.cards}
          updateQty={props.updateQty}
          removeItem={props.removeItem}
          checkout={props.checkout}
          sending={props.sending}
          checkoutDraft={props.checkoutDraft}
          setCheckoutDraft={props.setCheckoutDraft}
          site={props.site}
          t={props.t}
        />
      </section>
    </main>
  )
}

function CardsView({ cards, openCardPage, addToCart, copyCardLink, site, t }) {
  const [inventoryQuery, setInventoryQuery] = useState('')
  const [inventoryStatus, setInventoryStatus] = useState('all')
  const [inventoryCollection, setInventoryCollection] = useState('all')
  const [inventorySort, setInventorySort] = useState('newest')
  const [inventoryLanguage, setInventoryLanguage] = useState('')
  const [inventoryCondition, setInventoryCondition] = useState('')
  const [inventoryBudget, setInventoryBudget] = useState('')
  const isFr = site.language === 'fr'

  const visibleCards = useMemo(() => {
    const terms = normalizeSearchText(inventoryQuery).split(' ').filter(Boolean)
    const filtered = cards.filter((card) => {
      const haystack = getCardSearchText(card)
      const signals = getCardBadgeSignals(card)
      const matchesQuery = terms.every((term) => haystack.includes(term))
      const matchesStatus = inventoryStatus === 'all' || getCardStatus(card) === inventoryStatus
      const matchesCollection = inventoryCollection === 'all' || Boolean(signals[inventoryCollection])
      return matchesQuery && matchesStatus && matchesCollection
        && (!inventoryLanguage || card.language === inventoryLanguage)
        && (!inventoryCondition || card.condition === inventoryCondition)
        && (inventoryBudget === '' || Number(card.price) <= Number(inventoryBudget))
    })

    return [...filtered].sort((a, b) => {
      if (inventorySort === 'priceAsc') return Number(a.price) - Number(b.price)
      if (inventorySort === 'priceDesc') return Number(b.price) - Number(a.price)
      if (inventorySort === 'name') return `${a.name}`.localeCompare(`${b.name}`, site.language)
      return new Date(b.addedAt || 0) - new Date(a.addedAt || 0)
    })
  }, [cards, inventoryCollection, inventoryQuery, inventorySort, inventoryStatus, inventoryLanguage, inventoryCondition, inventoryBudget, site.language])

  const resetInventoryFilters = () => {
    setInventoryQuery('')
    setInventoryStatus('all')
    setInventoryCollection('all')
    setInventorySort('newest')
    setInventoryLanguage('')
    setInventoryCondition('')
    setInventoryBudget('')
  }

  return (
    <main className="simple-page cards-page">
      <div className="page-heading">
        <h1>{t.cards}</h1>
        <p>{site.copy[site.language].cardsIntro}</p>
      </div>
      <section className="inventory-toolbar" aria-label={isFr ? 'Recherche et filtres des cartes' : 'Card search and filters'}>
        <label className="inventory-search">
          <Search size={18} />
          <input
            aria-label={isFr ? 'Rechercher une carte' : 'Search cards'} value={inventoryQuery}
            onChange={(event) => setInventoryQuery(event.target.value)}
            placeholder={isFr ? 'Nom, Pokémon, série ou numéro...' : 'Name, Pokemon, set or number...'}
          />
        </label>
        <label>
          <PackageCheck size={17} />
          <select aria-label={isFr ? 'Disponibilité' : 'Availability'} value={inventoryStatus} onChange={(event) => setInventoryStatus(event.target.value)}>
            <option value="all">{isFr ? 'Toutes les disponibilités' : 'All availability'}</option>
            <option value="available">{t.available}</option>
            <option value="reserved">{t.reserved}</option>
            <option value="sold">{t.sold}</option>
          </select>
        </label>
        <label>
          <Sparkles size={17} />
          <select aria-label={isFr ? 'Collection' : 'Collection'} value={inventoryCollection} onChange={(event) => setInventoryCollection(event.target.value)}>
            <option value="all">{isFr ? 'Toutes les collections' : 'All collections'}</option>
            <option value="japanese">{isFr ? 'Japonaises' : 'Japanese'}</option>
            <option value="vintage">Vintage</option>
            <option value="promo">Promo</option>
            <option value="vending">Vending</option>
            <option value="graded">{isFr ? 'Gradées' : 'Graded'}</option>
          </select>
        </label>
        <label>
          <BarChart3 size={17} />
          <select aria-label={isFr ? 'Trier par' : 'Sort by'} value={inventorySort} onChange={(event) => setInventorySort(event.target.value)}>
            <option value="newest">{isFr ? 'Plus récentes' : 'Newest'}</option>
            <option value="name">A-Z</option>
            <option value="priceAsc">{t.sortPriceAsc}</option>
            <option value="priceDesc">{t.sortPriceDesc}</option>
          </select>
        </label>
      </section>
      <div className="inventory-extra-filters">
        <label>{t.language}<select value={inventoryLanguage} onChange={(e) => setInventoryLanguage(e.target.value)}><option value="">{isFr ? 'Toutes les langues' : 'All languages'}</option>{[...new Set(cards.map(c => c.language).filter(Boolean))].sort().map(value => <option key={value}>{value}</option>)}</select></label>
        <label>{t.condition}<select value={inventoryCondition} onChange={(e) => setInventoryCondition(e.target.value)}><option value="">{isFr ? 'Tous les états' : 'All conditions'}</option>{[...new Set(cards.map(c => c.condition).filter(Boolean))].sort().map(value => <option key={value}>{value}</option>)}</select></label>
        <label>{isFr ? 'Budget maximum (€)' : 'Maximum budget (€)'}<input type="number" min="0" step="1" placeholder={isFr ? 'Sans limite' : 'No limit'} value={inventoryBudget} onChange={(e) => setInventoryBudget(e.target.value)} /></label>
      </div>
      <div className="inventory-summary" role="status" aria-live="polite">
        <span>{visibleCards.length} {isFr ? 'carte(s)' : 'card(s)'}</span>
        {(inventoryLanguage || inventoryCondition || inventoryBudget !== '' || inventoryQuery || inventoryStatus !== 'all' || inventoryCollection !== 'all' || inventorySort !== 'newest') && (
          <button type="button" onClick={resetInventoryFilters}>{isFr ? 'Réinitialiser' : 'Reset'}</button>
        )}
      </div>
      <div className="inventory-list">
        {visibleCards.map((card) => {
          const badges = getCardBadges(card)

          return (
            <article
              className={!isReservable(card) ? 'inventory-card reserved' : 'inventory-card'}
              key={card.id}
            >
              <div className="inventory-open"><Film card={card} onSelect={openCardPage}/></div>
              <div className="inventory-copy">
                {badges.length > 0 && (
                  <span className="inventory-badges">
                    {badges.slice(0, 3).map((badge) => <span className="card-badge" key={badge}>{badge}</span>)}
                  </span>
                )}
                <AppLink href={getCardPath(card)} className="inventory-title" onClick={() => openCardPage(card)}>{card.name}</AppLink>
                <small>{card.set || (isFr ? 'Série à compléter' : 'Set to complete')}</small>
              </div>
              <div className="inventory-card-footer">
                <span>
                  <strong>{formatMoney(card.price)}</strong>
                  <small>{isReservable(card) ? `${card.stock} ${isFr ? 'en stock' : 'in stock'}` : getCardStatusLabel(card, t)}</small>
                </span>
                <button
                  className="inventory-add"
                  type="button"
                  disabled={!isReservable(card)}
                  onClick={() => addToCart(card.id)}
                  title={t.addToCart}
                >
                  <Plus size={17} />
                </button>
                <button className="inventory-share" type="button" onClick={() => copyCardLink(card)} title={t.shareCard}>
                  <Copy size={16} />
                </button>
              </div>
            </article>
          )
        })}
      </div>
      {!visibleCards.length && (
        <div className="empty-state inventory-empty">
          <Search size={26} />
          <strong>{cards.length ? (isFr ? 'Aucune carte trouvée' : 'No cards found') : (isFr ? 'Le catalogue se prépare' : 'The catalog is coming soon')}</strong>
          <p>{cards.length ? (isFr ? 'Essaie un nom plus court ou réinitialise les filtres.' : 'Try a shorter name or reset the filters.') : (isFr ? 'Les prochaines cartes seront affichées ici.' : 'Upcoming cards will appear here.')}</p>
          {cards.length > 0 && <button className="secondary-button" type="button" onClick={resetInventoryFilters}>{isFr ? 'Afficher toutes les cartes' : 'Show all cards'}</button>}
        </div>
      )}
    </main>
  )
}

function CardDetailPage({ card, cards, addToCart, setView, site, t, copyCardLink, onStockAlert, onOpenCard }) {
  const [alertEmail, setAlertEmail] = useState('')
  const [alertMessage, setAlertMessage] = useState('')
  if (!card) {
    return (
      <main className="simple-page">
        <div className="empty-state">
          <PackageCheck size={28} />
          <strong>Carte introuvable</strong>
          <p>Retourne à la boutique pour choisir une carte disponible.</p>
          <button className="checkout" type="button" onClick={() => setView('shop')}>
            Boutique
          </button>
        </div>
      </main>
    )
  }

  const reservable = isReservable(card)
  const badges = getCardBadges(card)
  const images = getCardImages(card)
  const signals = getCollectionSignals(card)
  const similarCards = (cards || [])
    .filter((candidate) => candidate.id !== card.id && isReservable(candidate))
    .map((candidate) => {
      const candidateSignals = getCollectionSignals(candidate)
      const score = Number(candidate.set === card.set) * 4
        + Number(card.passport?.edition && candidate.passport?.edition===card.passport.edition || false)*5
        + Number(candidate.name.split(' ')[0]===card.name.split(' ')[0] && !/^lot/i.test(card.name))*7
        + Number(candidate.type === card.type) * 2
        + Number(candidateSignals.japanese === signals.japanese)
        + Number(candidateSignals.vintage === signals.vintage)
        + Number(candidateSignals.promo === signals.promo)
      return { candidate, score }
    })
    .filter((entry) => entry.score > 1)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((entry) => entry.candidate)

  async function submitAlert(event) {
    event.preventDefault()
    let result
    try { result = await onStockAlert(card.id, alertEmail) } catch { result = { saved: false } }
    if (result?.saved) {
      setAlertEmail('')
      setAlertMessage('Demande enregistrée. Le vendeur pourra te contacter au retour en stock.')
    } else {
      setAlertMessage(result?.error?.message || 'Impossible d’enregistrer la demande.')
    }
  }

  return (
    <main className="card-detail-page">
      <nav className="card-breadcrumbs" aria-label="Fil d’Ariane">
        <AppLink href="/" onClick={() => setView('home')}>Accueil</AppLink>
        <span aria-hidden="true"> / </span>
        <AppLink href="/boutique" onClick={() => setView('shop')}>Boutique</AppLink>
        <span aria-hidden="true"> / </span><span aria-current="page">{card.name}</span>
      </nav>
      <section className="card-detail-hero">
        <CardPhotoGallery key={card.id} card={card} images={images} />
        <div className="card-detail-copy">
          <AppLink href="/boutique" className="text-button" onClick={() => setView('shop')}>
            ← Retour boutique
          </AppLink>
          {badges.length > 0 && (
            <span className="badge-row">
              {badges.map((badge) => <span className="card-badge" key={badge}>{badge}</span>)}
            </span>
          )}
          <span className="status">{getCardStatusLabel(card, t)}</span>
          <h1>{card.name}</h1>
          <p>{card.set}</p>
          <strong>{formatMoney(card.price)}</strong>
          {reservable && <Offer key={card.id} card={card}/>}
          <div className="card-detail-actions">
            <button className="checkout" type="button" onClick={() => addToCart(card.id)} disabled={!reservable}>
              <ShoppingBag size={18} />
              {reservable ? t.buy : getCardStatusLabel(card, t)}
            </button>
            <button className="secondary-button" type="button" onClick={() => copyCardLink(card)}>
              <Copy size={17} />
              {t.shareCard}
            </button>
            <FavoriteButton cardId={card.id} />
          </div>
          <div className="detail-purchase-notes"><span>{card.condition} · {card.language} · {images.length} photo(s)</span><p>Aucun paiement immédiat. Frais d’envoi et moyen de paiement confirmés avec le vendeur.</p><a href={`mailto:${site.contactEmail}?subject=${encodeURIComponent(`Question sur ${card.name}`)}`}>Poser une question sur cette carte</a></div>
          {!reservable && (
            <form className="stock-alert-form" onSubmit={submitAlert}>
              <label>
                <span>Me prévenir si disponible</span>
                <input
                  type="email"
                  value={alertEmail}
                  onChange={(event) => setAlertEmail(event.target.value)}
                  placeholder="ton@email.fr"
                  required
                />
              </label>
              <button className="secondary-button" type="submit"><Bell size={16} /> M’inscrire</button>
              {alertMessage && <small>{alertMessage}</small>}
            </form>
          )}
        </div>
      </section>
      <Passport key={card.id} card={card}/><Market key={"market"+card.id} card={card}/>
      <section className="card-detail-grid pass-description">
        <article>
          <h2>Descriptif</h2>
          <p style={{whiteSpace:'pre-line', overflowWrap:'anywhere'}}>{card.description || 'Contacte le vendeur pour obtenir des précisions sur cette carte.'}</p>
          <div className="condition-notice"><strong>État · {passport(card).detail}</strong><p>{card.flaws || 'Défauts non précisés. Consulte les photos et demande des précisions avant de réserver.'}</p></div>
          <p>{site.copy[site.language].paymentNote}</p>
        </article>
      </section>
      <section className="trust-grid legacy-detail-trust" aria-hidden="true">
        <article>
          <Check size={18} />
          <strong>Authenticité vérifiée</strong>
          <p>Chaque carte est contrôlée avant publication, avec grade, langue et état indiqués clairement.</p>
        </article>
        <article>
          <Eye size={18} />
          <strong>État transparent</strong>
          <p>Les défauts visibles sont indiqués sur la fiche pour éviter les mauvaises surprises.</p>
        </article>
        <article>
          <PackageCheck size={18} />
          <strong>Expédition protégée</strong>
          <p>Envoi suivi depuis la France avec protection rigide adaptée aux cartes de collection.</p>
        </article>
      </section>
      <TrustSection site={site} />
      {similarCards.length > 0 && (
        <section className="similar-cards">
          <div className="panel-title"><h2>Cartes similaires</h2><span>{similarCards.length} suggestion(s)</span></div>
          <div className="product-grid collection-grid">
            {similarCards.map((candidate) => (
              <ProductCard
                key={candidate.id}
                card={candidate}
                selected={false}
                onSelect={onOpenCard}
                onAdd={addToCart}
                onShare={copyCardLink}
                t={t}
              />
            ))}
          </div>
        </section>
      )}
      <ReservationGuide site={site} />
    </main>
  )
}

function ReservationSuccessPage({ reservation, setView, site, t }) {
  if (!reservation) {
    return (
      <main className="simple-page">
        <div className="empty-state">
          <PackageCheck size={28} />
          <strong>{t.orders}</strong>
          <p>{site.copy[site.language].emptyOrders}</p>
          <button className="checkout" type="button" onClick={() => setView('shop')}>
            {t.continueShopping}
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="simple-page">
      <section className="confirmation-panel">
        <PackageCheck size={34} />
        <span>{reservation.id}</span>
        <h1>{t.reservationSuccessTitle}</h1>
        <p>{t.reservationSuccessIntro}</p>
        <dl className="spec-grid">
          <div>
            <dt>{t.total}</dt>
            <dd>{formatMoney(reservation.total)}</dd>
          </div>
          <div>
            <dt>{t.items}</dt>
            <dd>{reservation.items}</dd>
          </div>
          <div>
            <dt>{t.reservedUntil}</dt>
            <dd>{formatDateTime(reservation.reservedUntil)}</dd>
          </div>
        </dl>
        <div className="confirmation-actions">
          <button className="checkout" type="button" onClick={() => setView('shop')}>
            {t.continueShopping}
          </button>
          <button className="secondary-button" type="button" onClick={() => setView('orders')}>
            {t.viewReservations}
          </button>
        </div>
      </section>
    </main>
  )
}

function CollectionPage({ title, intro, cards, openCardPage, addToCart, copyCardLink, site, t }) {
  return (
    <main className="simple-page">
      <div className="page-heading">
        <h1>{title}</h1>
        <p>{intro}</p>
      </div>
      <div className="product-grid collection-grid">
        {cards.length === 0 && <p className="empty-state">{site.language === "fr" ? "Aucune carte disponible dans cette sélection." : "No cards available in this selection."}</p>}
        {cards.map((card) => (
          <ProductCard
            key={card.id}
            card={card}
            selected={false}
            onSelect={openCardPage}
            onAdd={addToCart}
            onShare={copyCardLink}
            t={t}
          />
        ))}
      </div>
      {cards.length === 0 && <div className="empty-state"><PackageCheck size={28} /><p>{site.language === 'fr' ? 'Aucune carte dans cette collection pour le moment.' : 'No cards in this collection yet.'}</p></div>}
    </main>
  )
}

function CardPhotoGallery({ card, images }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [zoomOpen, setZoomOpen] = useState(false)
  const activeImage = images[activeIndex] || images[0]
  const galleryRef = useRef(null)
  useEffect(() => {
    if (!zoomOpen) return
    const previousFocus = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    galleryRef.current?.querySelector('.zoom-close')?.focus()
    const keydown = (event) => {
      if (event.key === 'Escape') setZoomOpen(false)
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault()
        setActiveIndex(current => (current + (event.key === 'ArrowRight' ? 1 : -1) + images.length) % images.length)
      }
      if (event.key === 'Tab') {
        const buttons = [...galleryRef.current.querySelectorAll('.zoom-modal button')]
        const first = buttons[0], last = buttons[buttons.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', keydown)
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', keydown); previousFocus?.focus() }
  }, [zoomOpen, images.length])

  if (images.length === 0) {
    return <CardArt card={card} large />
  }

  function selectImage(index) {
    setActiveIndex(index)
  }

  function move(direction) {
    setActiveIndex((current) => (current + direction + images.length) % images.length)
  }

  return (
    <section ref={galleryRef} className="photo-gallery" aria-label="Photos de la carte">
      <button className="photo-main" type="button" onClick={() => setZoomOpen(true)}>
        <img src={activeImage} fetchPriority="high" decoding="async" alt={`${card.name} - photo ${activeIndex + 1}`} />
        <span>Zoomer · {activeIndex + 1} / {images.length}</span>
      </button>
      {images.length > 1 && (
        <div className="photo-thumbs" aria-label="Choisir une photo">
          {images.map((image, index) => (
            <button
              aria-pressed={index === activeIndex}
              className={index === activeIndex ? 'active' : ''}
              key={image}
              type="button"
              onClick={() => selectImage(index)}
            >
              <img src={card.thumbnailUrls?.[index] || image} fetchPriority="low" alt={`${card.name} miniature ${index + 1}`} loading="lazy" decoding="async" />
              <span>{index === 0 ? 'Principale' : `Photo ${index + 1}`}</span>
            </button>
          ))}
        </div>
      )}
      {zoomOpen && (
        <div className="zoom-modal" role="dialog" aria-modal="true" aria-label="Zoom photo carte">
          <button className="zoom-close" type="button" onClick={() => setZoomOpen(false)}>Fermer</button>
          {images.length > 1 && (
            <button className="zoom-nav previous" type="button" onClick={() => move(-1)} aria-label="Photo précédente">
              <ArrowLeft size={22} />
            </button>
          )}
          <Inspect key={activeImage} src={activeImage} name={card.name} move={move}/>
          {images.length > 1 && (
            <button className="zoom-nav next" type="button" onClick={() => move(1)} aria-label="Photo suivante">
              <ArrowRight size={22} />
            </button>
          )}
          <span className="zoom-count">{activeIndex + 1} / {images.length}</span>
        </div>
      )}
    </section>
  )
}

function TrustSection({ site }) {
  const isFr = site.language === 'fr'
  const items = isFr
    ? [
        ['Comment fonctionne la réservation', 'Tu ajoutes les cartes souhaitées, tu envoies ta demande, puis elles passent en réservé pendant le délai indiqué.'],
        ['Paiement après validation vendeur', 'Aucun paiement en ligne. Le vendeur vérifie le stock, l’état et les détails avant de te recontacter.'],
        ['Expédition protégée', 'Envoi suivi depuis la France, protection rigide et emballage adapté aux cartes de collection.'],
        ['État des cartes transparent', 'Langue, grade, rareté et défauts visibles sont indiqués sur chaque fiche carte.'],
      ]
    : [
        ['How reservation works', 'Add the cards you want, submit your request, then the cards are marked as reserved for the displayed period.'],
        ['Payment after seller approval', 'No online payment. The seller checks stock, condition, and details before contacting you.'],
        ['Protected shipping', 'Tracked shipping from France with rigid protection for collectible cards.'],
        ['Transparent card condition', 'Language, grade, rarity, and visible flaws are listed on each card page.'],
      ]

  return (
    <section className="trust-panel">
      <div className="panel-title">
        <h2>{isFr ? 'Réserver en confiance' : 'Reserve with confidence'}</h2>
        <span>{site.copy[site.language].paymentMode}</span>
      </div>
      {(site.copy[site.language].sellerPresentation || site.copy[site.language].deliveryDetails || site.copy[site.language].paymentDetails) && <div className="seller-details">{[["Le vendeur", site.copy[site.language].sellerPresentation], ["Livraison", site.copy[site.language].deliveryDetails], ["Paiement", site.copy[site.language].paymentDetails]].filter(([, text]) => text).map(([title, text]) => <article key={title}><h3>{title}</h3><p>{text}</p></article>)}</div>}
      <div className="trust-grid">
        {items.map(([title, text]) => (
          <article key={title}>
            <Check size={18} />
            <strong>{title}</strong>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

function ReservationGuide({ site }) {
  const isFr = site.language === 'fr'
  const items = isFr
    ? [
        ['Délai de réponse', 'Réponse généralement sous 24 à 48 h après ta demande.'],
        ['Paiement après validation', 'Aucun paiement direct sur le site. Le moyen de paiement est confirmé avec le vendeur.'],
        ['Expédition', 'Envoi suivi depuis la France avec protection rigide adaptée aux cartes.'],
        ['Assurance', 'Assurance possible selon la valeur et le transporteur choisi.'],
        ['Remise en main propre', 'Possible uniquement après accord avec le vendeur.'],
      ]
    : [
        ['Response time', 'Usually within 24 to 48 hours after your request.'],
        ['Payment after approval', 'No direct website payment. Payment method is confirmed with the seller.'],
        ['Shipping', 'Tracked shipping from France with rigid card protection.'],
        ['Insurance', 'Insurance available depending on value and selected carrier.'],
        ['Local pickup', 'Available only after seller approval.'],
      ]

  return (
    <section className="reservation-guide">
      <div className="panel-title">
        <h2>{isFr ? 'Réservation claire' : 'Clear reservation'}</h2>
        <span>{site.copy[site.language].paymentMode}</span>
      </div>
      <div className="guide-grid">
        {items.map(([title, text]) => (
          <article key={title}>
            <PackageCheck size={18} />
            <strong>{title}</strong>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

function OrdersView({ orders, site, t }) {
  const isFr = site.language === 'fr'
  return (
    <main className="simple-page">
      <div className="page-heading">
        <h1>{t.orders}</h1>
        <p>{isFr ? 'Reçus des demandes envoyées depuis cet appareil. Le vendeur confirme leur statut actuel par e-mail.' : 'Receipts for requests sent from this device. The seller confirms their current status by email.'}</p>
      </div>
      {!orders.length && <div className="empty-state"><PackageCheck size={28} /><p>{t.emptyOrders}</p></div>}
      <div className="receipt-list">{orders.map((order) => <article className="info-card" key={order.id}>
        <h2>{order.id}</h2><p>{order.date} · {formatMoney(order.total)}</p>
        <ul>{order.lines.map((line) => <li key={line.id}>{line.qty} × {line.name}</li>)}</ul>
        <a href={`mailto:${site.contactEmail}?subject=${encodeURIComponent(order.id)}`}>{isFr ? 'Contacter le vendeur' : 'Contact the seller'}</a>
      </article>)}</div>
    </main>
  )
}

function SellRequestForm({ draft, setDraft, submitRequest, site, t, sending }) {
  return (
    <form className="sell-form" onSubmit={submitRequest}>
      <h2>{site.copy[site.language].sellTitle}</h2>
      <div className="settings-grid">
        <Field label={t.fullName}>
          <TextInput required minLength={2} maxLength={120} autoComplete="name" value={draft.fullName} onChange={(value) => setDraft({ ...draft, fullName: value })} />
        </Field>
        <Field label={t.email}>
          <TextInput required maxLength={254} autoComplete="email" type="email" value={draft.email} onChange={(value) => setDraft({ ...draft, email: value })} />
        </Field>
        <Field label={t.phone}>
          <TextInput type="tel" maxLength={40} autoComplete="tel" value={draft.phone} onChange={(value) => setDraft({ ...draft, phone: value })} />
        </Field>
      </div>
      <Field label={site.language === 'fr' ? 'Cartes proposées' : 'Cards offered'}>
        <textarea
          required minLength={3} maxLength={5000}
          value={draft.cardList}
          onChange={(event) => setDraft({ ...draft, cardList: event.target.value })}
          placeholder={site.language === 'fr' ? 'Dracaufeu, Noctali, cartes gradées, langue, état...' : 'Charizard, Umbreon, graded cards, language, condition...'}
        />
      </Field>
      <div className="form-pair">
        <Field label={site.language === 'fr' ? 'État général' : 'Overall condition'}>
          <TextInput value={draft.condition} onChange={(value) => setDraft({ ...draft, condition: value })} />
        </Field>
        <Field label={site.language === 'fr' ? 'Prix souhaité' : 'Asking price'}>
          <TextInput value={draft.expectedPrice} onChange={(value) => setDraft({ ...draft, expectedPrice: value })} />
        </Field>
      </div>
      <button
        className="checkout"
        type="submit"
        disabled={sending || !draft.fullName || !draft.email || !draft.cardList}
      >
        <FileText size={18} />
        {site.language === 'fr' ? 'Envoyer la demande' : 'Send request'}
      </button>
    </form>
  )
}

function InfoPage({ type, site, t, sellDraft, setSellDraft, submitSellRequest, sending }) {
  const copy = site.copy[site.language]
  const pageMap = {
    sell: {
      title: copy.sellTitle,
      intro: copy.sellIntro,
      points: [copy.sellStepOne, copy.sellStepTwo, copy.sellStepThree],
    },
    about: {
      title: copy.aboutTitle,
      intro: copy.aboutIntro,
      points: [copy.trustTitle, copy.trustIntro, copy.footerNote],
    },
    contact: {
      title: copy.contactTitle,
      intro: copy.contactIntro,
      points: [site.contactEmail, copy.footerNote, copy.privacy],
    },
    legal: {
      title: copy.legalTitle,
      intro: copy.legalIntro,
      points: [copy.legalNotice, copy.terms, copy.privacy, copy.returns],
    },
  }
  const page = pageMap[type]

  return (
    <main className="simple-page info-page">
      <div className="page-heading">
        <h1>{page.title}</h1>
        <p>{page.intro}</p>
      </div>
      <section className="info-grid">
        {page.points.map((point, index) => (
          <article className="info-card" key={point}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <p>{type === 'contact' && index === 0 ? <a href={`mailto:${site.contactEmail}`}>{point}</a> : point}</p>
          </article>
        ))}
      </section>
      {type === 'sell' && (
        <SellRequestForm
          draft={sellDraft}
          setDraft={setSellDraft}
          submitRequest={submitSellRequest}
          sending={sending}
          site={site}
          t={t}
        />
      )}
    </main>
  )
}

function JapanSourcingPage({ draft, setDraft, submitRequest, site, t, sending }) {
  const isFr = site.language === 'fr'
  const steps = isFr
    ? [
        ['Décris ta recherche', 'Indique la carte, la série, la langue, l’état minimum et les détails importants.'],
        ['Recherche au Japon', 'HoloKira vérifie les pistes disponibles et prépare une proposition adaptée à ton budget.'],
        ['Tu décides', 'Prix, état et photos sont confirmés avant ton accord. La demande ne vaut pas achat.'],
      ]
    : [
        ['Describe your search', 'Tell us the card, set, language, minimum condition and important details.'],
        ['Sourcing in Japan', 'HoloKira checks available options and prepares a proposal for your budget.'],
        ['You decide', 'Price, condition and photos are confirmed before approval. The request is not a purchase.'],
      ]

  return (
    <main className="simple-page japan-sourcing-page">
      <section className="japan-sourcing-hero">
        <div>
          <span>{isFr ? 'Service personnalisé' : 'Personal sourcing service'}</span>
          <h1>{isFr ? 'Recherche sur mesure au Japon' : 'Custom card sourcing in Japan'}</h1>
          <p>{isFr
            ? 'Tu cherches une carte Pokémon japonaise précise qui n’est pas en stock ? Confie-moi la recherche directement au Japon.'
            : 'Looking for a specific Japanese Pokemon card that is not in stock? Let me source it directly in Japan.'}</p>
        </div>
        <aside>
          <small>{isFr ? 'Budget minimum par demande' : 'Minimum budget per request'}</small>
          <strong>100 €</strong>
          <span>{isFr ? 'Proposition avant toute validation' : 'Proposal before any approval'}</span>
        </aside>
      </section>
      <section className="sourcing-steps">
        {steps.map(([title, text], index) => (
          <article key={title}>
            <span>0{index + 1}</span>
            <strong>{title}</strong>
            <p>{text}</p>
          </article>
        ))}
      </section>
      <form className="sell-form sourcing-form" onSubmit={submitRequest}>
        <div className="panel-title">
          <h2>{isFr ? 'Déposer une recherche' : 'Submit a search'}</h2>
          <span>{isFr ? 'Suis les propositions grâce à ton lien privé.' : 'Follow proposals using your private link.'}</span>
        </div>
        <div className="settings-grid">
          <Field label={t.fullName}>
            <TextInput required minLength={2} maxLength={120} autoComplete="name" value={draft.fullName} onChange={(value) => setDraft({ ...draft, fullName: value })} />
          </Field>
          <Field label={t.email}>
            <TextInput required maxLength={254} autoComplete="email" type="email" value={draft.email} onChange={(value) => setDraft({ ...draft, email: value })} />
          </Field>
          <Field label={t.phone}>
            <TextInput type="tel" maxLength={40} autoComplete="tel" value={draft.phone} onChange={(value) => setDraft({ ...draft, phone: value })} />
          </Field>
        </div>
        <Field label={isFr ? 'Carte(s) recherchée(s)' : 'Card(s) wanted'}>
          <textarea
            required
            minLength={3} maxLength={5000}
          value={draft.cardList}
            onChange={(event) => setDraft({ ...draft, cardList: event.target.value })}
            placeholder={isFr ? 'Exemple : Dracaufeu japonais 143/S-P, Excellent minimum...' : 'Example: Japanese Charizard 143/S-P, Excellent or better...'}
          />
        </Field>
        <div className="form-pair">
          <Field label="Référence et extension"><TextInput value={draft.refCode||''} onChange={refCode=>setDraft({...draft,refCode})} placeholder="ex. 207/BW-P"/></Field>
          <Field label="Certification souhaitée"><select value={draft.cert||''} onChange={e=>setDraft({...draft,cert:e.target.value})}>{['','Non gradée','PSA 9 ou mieux','PSA 10','CGC','BGS'].map(x=><option key={x} value={x}>{x||'Indifférent'}</option>)}</select></Field>
          <Field label="Délai souhaité"><input type="date" value={draft.until||''} onChange={e=>setDraft({...draft,until:e.target.value})}/></Field>
          <Field label={isFr ? 'État et critères souhaités' : 'Condition and criteria'}>
            <TextInput value={draft.condition} onChange={(value) => setDraft({ ...draft, condition: value })} placeholder={isFr ? 'État, édition, gradée ou raw...' : 'Condition, edition, graded or raw...'} />
          </Field>
          <Field label="Photo de référence · lien facultatif"><input type="url" pattern="https://.+" placeholder="https://…" maxLength={500} value={draft.photo||''} onChange={e=>setDraft({...draft,photo:e.target.value})}/></Field>
          <Field label={isFr ? 'Budget maximum (€)' : 'Maximum budget (€)'}>
            <TextInput type="number" min="100" step="1" value={draft.expectedPrice} onChange={(value) => setDraft({ ...draft, expectedPrice: value })} />
          </Field>
        </div>
        <p className="sourcing-note">{isFr
          ? 'Budget minimum : 100 €. L’envoi de ce formulaire est gratuit et ne t’engage pas à acheter.'
          : 'Minimum budget: €100. Submitting this form is free and does not commit you to a purchase.'}</p>
        <button className="checkout" type="submit" disabled={sending || !draft.fullName || !draft.email || !draft.cardList || Number(draft.expectedPrice) < 100}>
          <Send size={18} />
          {isFr ? 'Envoyer ma recherche' : 'Send my request'}
        </button>
      </form>
    </main>
  )
}

function SiteFooter({ site, setView, t }) {
  return (
    <footer className="site-footer">
      <div>
        <strong>{site.brandName}</strong>
        <span>{site.copy[site.language].footerNote}</span>
      </div>
      <nav className="footer-collections" aria-label="Collections Pokémon">
        <AppLink href={getViewPath('japanSourcing')} type="button" onClick={() => setView('japanSourcing')}>{t.japanSourcing}</AppLink>
        <AppLink href={getViewPath('seoVintage')} type="button" onClick={() => setView('seoVintage')}>Vintage JP</AppLink>
        <AppLink href={getViewPath('seoPromo')} type="button" onClick={() => setView('seoPromo')}>Promos JP</AppLink>
        <AppLink href={getViewPath('seoVending')} type="button" onClick={() => setView('seoVending')}>Vending Series</AppLink>
        <AppLink href={getViewPath('seoDracaufeu')} type="button" onClick={() => setView('seoDracaufeu')}>Dracaufeu</AppLink>
        <AppLink href={getViewPath('seoPikachu')} type="button" onClick={() => setView('seoPikachu')}>Pikachu</AppLink>
        {Object.entries(guides).map(([k,g])=><AppLink key={k} href={g[0]} onClick={()=>setView(k)}>{g[1]}</AppLink>)}
        <AppLink href={getViewPath('seoMew')} type="button" onClick={() => setView('seoMew')}>Mew</AppLink>
        <AppLink href={getViewPath('seoStarters')} type="button" onClick={() => setView('seoStarters')}>Starters</AppLink>
      </nav>
      <nav aria-label="Navigation secondaire">
        <AppLink href={getViewPath('about')} type="button" onClick={() => setView('about')}>{t.about}</AppLink>
        <AppLink href={getViewPath('contact')} type="button" onClick={() => setView('contact')}>{t.contact}</AppLink>
        <AppLink href={getViewPath('legal')} type="button" onClick={() => setView('legal')}>{t.legal}</AppLink>
        <AppLink href={getViewPath('admin')} type="button" onClick={() => setView('admin')}>{t.admin}</AppLink>
      </nav>
      <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
    </footer>
  )
}

function StatCard({ icon: Icon, label, value, tone }) {
  return (
    <div className="stat-card">
      <span className={tone}>
        <Icon size={20} />
      </span>
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  )
}

function Field({ label, children, className = '' }) {
  return (
    <div className={`field ${className}`.trim()}>
      <label>{label}{children}</label>
    </div>
  )
}

function TextInput({ value, onChange, type = 'text', step, min, placeholder, ...props }) {
  return (
    <input
      {...props}
      type={type}
      step={step}
      min={min}
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
    />
  )
}

function imageFileToWebpBlob(file, maxSide = 1600, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve(null)
      return
    }

    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Image impossible à lire.'))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error('Format image non reconnu.'))
      image.onload = () => {
        const ratio = Math.min(1, maxSide / Math.max(image.width, image.height))
        const width = Math.max(1, Math.round(image.width * ratio))
        const height = Math.max(1, Math.round(image.height * ratio))
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const context = canvas.getContext('2d')
        context.drawImage(image, 0, 0, width, height)
        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('Compression image impossible.'))
            return
          }
          resolve(blob)
        }, 'image/webp', quality)
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Image impossible à préparer.'))
    reader.onload = () => resolve(reader.result)
    reader.readAsDataURL(blob)
  })
}

function isInlineImage(image) {
  return typeof image === 'string' && image.startsWith('data:image/')
}

async function inlineImageToStoredUrl(image, name) {
  const response = await fetch(image)
  const blob = await response.blob()
  const uploadResult = await uploadCardImage(blob, name)
  if (uploadResult.url) return uploadResult.url
  if (uploadResult.storageEnabled === false) return image
  throw new Error(uploadResult.error?.message || 'Upload Supabase impossible. Vérifie le bucket card-images.')
}

async function prepareCardsForSave(cards) {
  const preparedCards = []
  for (const card of cards) {
    const images = getCardImages(card)
    const preparedImages = []
    for (let index = 0; index < images.length; index += 1) {
      const image = images[index]
      preparedImages.push(
        isInlineImage(image)
          ? await inlineImageToStoredUrl(image, `${card.name || 'carte'}-${index + 1}`)
          : image,
      )
    }
    preparedCards.push({
      ...card,
      imageUrl: preparedImages[0] || '',
      imageUrls: preparedImages,
    })
  }
  return preparedCards
}

function ImageUploader({ value, onChange, thumbnailValue = [], onThumbnailChange, onBusyChange, name, folder = 'cards' }) {
  const [error, setError] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState('')
  const [draggedIndex, setDraggedIndex] = useState(null)
  const images = Array.isArray(value) ? value : [value].filter(Boolean)
  const thumbnails = images.map((image, index) => thumbnailValue?.[index] || image)

  async function uploadImage(event) {
    const files = [...(event.target.files || [])]
    event.target.value = ''
    if (files.length === 0) return
    if (isUploading) return
    if (files.some((file) => !file.type.startsWith('image/'))) {
      setError('Choisis un fichier image.')
      return
    }
    try {
      setError('')
      setIsUploading(true)
      onBusyChange?.(true)
      const uploadedImages = []
      const uploadedThumbnails = []
      for (const file of files) {
        setUploadProgress(`${uploadedImages.length + 1} / ${files.length}`)
        const blob = await imageFileToWebpBlob(file)
        const thumbnailBlob = await imageFileToWebpBlob(file, 480, 0.72)
        const uploadResult = await uploadCardImage(blob, `${name || 'carte'}-${file.name}`, folder)
        const thumbnailResult = await uploadCardImage(thumbnailBlob, `thumb-${name || 'carte'}-${file.name}`, folder)
        if (uploadResult.url) {
          uploadedImages.push(uploadResult.url)
          uploadedThumbnails.push(thumbnailResult.url || uploadResult.url)
        } else if (uploadResult.storageEnabled === false) {
          uploadedImages.push(await blobToDataUrl(blob))
          uploadedThumbnails.push(await blobToDataUrl(thumbnailBlob))
        } else {
          throw new Error(uploadResult.error?.message || 'Upload Supabase impossible. Vérifie le bucket card-images.')
        }
      }
      onChange([...images, ...uploadedImages])
      onThumbnailChange?.([...thumbnails, ...uploadedThumbnails])
    } catch (uploadError) {
      setError(uploadError.message)
    } finally {
      setIsUploading(false)
      onBusyChange?.(false)
      setUploadProgress('')
    }
  }

  function removeImage(indexToRemove) {
    onChange(images.filter((_, index) => index !== indexToRemove))
    onThumbnailChange?.(thumbnails.filter((_, index) => index !== indexToRemove))
  }

  function moveImage(fromIndex, direction) {
    if (isUploading) return
    const toIndex = fromIndex + direction
    if (toIndex < 0 || toIndex >= images.length) return
    const nextImages = [...images]
    const [movedImage] = nextImages.splice(fromIndex, 1)
    nextImages.splice(toIndex, 0, movedImage)
    onChange(nextImages)
    if (onThumbnailChange) {
      const nextThumbnails = [...thumbnails]
      const [movedThumbnail] = nextThumbnails.splice(fromIndex, 1)
      nextThumbnails.splice(toIndex, 0, movedThumbnail)
      onThumbnailChange(nextThumbnails)
    }
  }

  return (
    <div className="image-uploader">
      <div className={images.length > 0 ? 'image-uploader-preview has-images' : 'image-uploader-preview'}>
        {images.length > 0 ? (
          images.map((image, index) => (
            <figure key={image} draggable={!isUploading}
              onDragStart={() => setDraggedIndex(index)}
              onDragEnd={() => setDraggedIndex(null)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => { event.preventDefault(); if (draggedIndex !== null) moveImage(draggedIndex, index - draggedIndex); setDraggedIndex(null) }}>
              <img src={image} alt={`${name || 'Carte'} ${index + 1}`} draggable={false} loading="lazy" decoding="async" />
              <figcaption>{index === 0 ? 'Principale' : `Photo ${index + 1}`}</figcaption>
              <div className="image-order-actions">
                <button type="button" onClick={() => moveImage(index, -1)} disabled={isUploading || index === 0} aria-label={`Déplacer la photo ${index + 1} avant`} title="Déplacer avant">
                  <ArrowLeft size={13} />
                </button>
                <button type="button" onClick={() => moveImage(index, 1)} disabled={isUploading || index === images.length - 1} aria-label={`Déplacer la photo ${index + 1} après`} title="Déplacer après">
                  <ArrowRight size={13} />
                </button>
                <button type="button" disabled={isUploading || index === 0} onClick={() => moveImage(index, -index)} title="Utiliser comme couverture">Couverture</button>
                <button type="button" disabled={isUploading} onClick={() => removeImage(index)} aria-label={`Retirer la photo ${index + 1}`} title="Retirer cette photo">
                  <Trash2 size={13} />
                </button>
              </div>
            </figure>
          ))
        ) : (
          <span>Aucune image</span>
        )}
      </div>
      <div className="image-uploader-actions">
        <label className="file-button">
          <Upload size={15} />
          {isUploading ? `Envoi des photos ${uploadProgress}…` : 'Importer une ou plusieurs photos'}
          <input type="file" accept="image/*" multiple onChange={uploadImage} disabled={isUploading} />
        </label>
        {images.length > 0 && (
          <button type="button" disabled={isUploading} onClick={() => { if (window.confirm('Retirer toutes les photos de cette fiche ? Les fichiers stockés seront conservés.')) { onChange([]); onThumbnailChange?.([]) } }}>
            <Trash2 size={14} />
            Tout retirer
          </button>
        )}
      </div>
      <small>Glisse les photos pour les ranger, ou utilise les flèches. La première est la couverture sur tout le site. Clique sur « Sauvegarder les produits » pour publier tes modifications.</small>
      {error && <small className="form-error">{error}</small>}
    </div>
  )
}

function CardClassificationEditor({ card, onChange }) {
  const options = [
    ['isJapanese', 'Carte japonaise'],
    ['isVintage', 'Carte ancienne / vintage'],
    ['isGraded', 'Carte gradée'],
    ['isPromo', 'Promo'],
  ]

  return (
    <div className="checkbox-grid">
      {options.map(([field, label]) => (
        <label className="check-field" key={field}>
          <input
            type="checkbox"
            checked={Boolean(card[field])}
            onChange={(event) => onChange(field, event.target.checked)}
          />
          <span>{label}</span>
        </label>
      ))}
    </div>
  )
}

function OrderTable({ clock, orders, updateOrderStatus, updateOrderNote, releaseReservation, t }) {
  const [copyMessage, setCopyMessage] = useState('')
  async function copyEmail(email) {
    try { await navigator.clipboard.writeText(email); setCopyMessage('Adresse e-mail copiée.') }
    catch { setCopyMessage('Copie impossible. Utilise le lien pour répondre par e-mail.') }
  }
  if (orders.length === 0) {
    return (
      <div className="empty-state">
        <PackageCheck size={28} />
        <strong>{t.orders}</strong>
        <p>{t.emptyOrders}</p>
      </div>
    )
  }

  return (
    <div className="table-wrap">
      {copyMessage && <p role="status">{copyMessage}</p>}
      <table>
        <thead>
          <tr>
            <th>{t.orders}</th>
            <th>{t.customer}</th>
            <th>{t.date}</th>
            <th>{t.items}</th>
            <th>{t.total}</th>
            <th>{t.sellerMessage}</th>
            <th>Expiration</th>
            <th>{t.status}</th>
            {updateOrderStatus && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>{order.id}</td>
              <td>
                <strong>{order.customer}</strong>
                <span>{order.email}</span>
                {order.phone && <span>{order.phone}</span>}
              </td>
              <td>{order.date}</td>
              <td>
                {order.lines?.length ? (
                  <span className="reservation-lines">
                    {order.lines.map((line) => `${line.qty} x ${line.name}`).join(', ')}
                  </span>
                ) : (
                  order.items
                )}
              </td>
              <td>{formatMoney(order.total)}</td>
              <td>
                <span className="reservation-message">{order.message || order.paymentNote || '-'}</span>
                {order.notificationNote && <small>{order.notificationNote}</small>}
              </td>
              <td>{['Terminée', 'Annulée', 'Expirée'].includes(normalizeStatus(order.status)) ? 'Clôturée' : order.reservedUntil ? <><time dateTime={order.reservedUntil}>{formatDateTime(order.reservedUntil)}</time>{new Date(order.reservedUntil).getTime() <= clock + 86400000 && <strong className="deadline-warning">À vérifier : échéance proche ou dépassée</strong>}</> : '-'}</td>
              <td>
                {updateOrderStatus ? (
                  <select
                    disabled={order.status === 'Terminée'}
                    value={normalizeStatus(order.status)}
                    onChange={(event) => updateOrderStatus(order.id, event.target.value)}
                  >
                    {reservationStatusOptions.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                ) : (
                  <span className="status">{normalizeStatus(order.status)}</span>
                )}
              </td>
              {updateOrderStatus && (
                <td>
                  <div className="admin-row-actions">
                    <button type="button" onClick={() => copyEmail(order.email)}>
                      <Copy size={14} />
                      {t.copyEmail}
                    </button>
                    <a href={`mailto:${order.email}?subject=Votre réservation ${order.id}`}>
                      <Mail size={14} />
                      {t.reply}
                    </a>
                    <button type="button" disabled={['Terminée', 'Annulée', 'Expirée'].includes(order.status)} onClick={() => { if (window.confirm('Annuler cette réservation et remettre les exemplaires en stock ?')) releaseReservation(order.id) }}>
                      <PackageCheck size={14} />
                      {t.release}
                    </button>
                  </div>
                  <Field label={t.privateNote}>
                    <textarea
                      key={`${order.id}-${order.privateNote || ''}`}
                      defaultValue={order.privateNote || ''}
                      onBlur={(event) => { if (event.target.value !== (order.privateNote || '')) updateOrderNote(order.id, event.target.value) }}
                    />
                  </Field>
                  {order.history?.length > 0 && (
                    <details className="reservation-history">
                      <summary>Historique ({order.history.length})</summary>
                      {order.history.map((event) => (
                        <p key={event.id}>
                          <time>{formatDateTime(event.createdAt)}</time>
                          <span>{event.oldStatus ? `${event.oldStatus} → ` : ''}{event.newStatus || event.type}</span>
                          {event.note && <small>{event.note}</small>}
                        </p>
                      ))}
                    </details>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function SellRequestsTable({ sellRequests, updateSellRequestStatus, t }) {
  if (sellRequests.length === 0) {
    return (
      <div className="empty-state">
        <FileText size={28} />
        <strong>{t.sellRequests}</strong>
        <p>{t.emptySellRequests}</p>
      </div>
    )
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Demande</th>
            <th>{t.customer}</th>
            <th>Cartes</th>
            <th>Prix souhaité</th>
            <th>{t.status}</th>
          </tr>
        </thead>
        <tbody>
          {sellRequests.map((request) => (
            <tr key={request.id}>
              <td>{request.id}</td>
              <td>
                <strong>{request.fullName}</strong>
                <span>{request.email}</span>
              </td>
              <td>{request.cardList}</td>
              <td>{request.expectedPrice || '-'}</td>
              <td>
                <select
                  value={request.status}
                  onChange={(event) => updateSellRequestStatus(request.id, event.target.value)}
                >
                  <option>Nouvelle</option>
                  <option>Estimation envoyée</option>
                  <option>Acceptée</option>
                  <option>Refusée</option>
                  <option>Archivée</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function CustomerProfiles({ orders, sellRequests, japanRequests, customerNotes, onSaveNote }) {
  const [draftNotes, setDraftNotes] = useState({})
  const profiles = useMemo(() => {
    const byEmail = new Map()
    const add = (email, name, kind, item) => {
      const key = `${email || ''}`.trim().toLowerCase()
      if (!key) return
      const current = byEmail.get(key) || { email: key, name: name || key, reservations: [], sellRequests: [], japanRequests: [] }
      current.name = current.name || name || key
      current[kind].push(item)
      byEmail.set(key, current)
    }
    orders.forEach((item) => add(item.email, item.customer, 'reservations', item))
    sellRequests.forEach((item) => add(item.email, item.fullName, 'sellRequests', item))
    japanRequests.forEach((item) => add(item.customerEmail, item.customerName, 'japanRequests', item))
    return [...byEmail.values()].sort((a, b) => a.name.localeCompare(b.name))
  }, [japanRequests, orders, sellRequests])
  const noteMap = new Map(customerNotes.map((item) => [item.email, item.note]))

  if (!profiles.length) return <div className="empty-state"><Users size={28} /><strong>Aucun client</strong></div>
  return (
    <div className="customer-profile-grid">
      {profiles.map((profile) => {
        const note = draftNotes[profile.email] ?? noteMap.get(profile.email) ?? ''
        const reservedTotal = profile.reservations.reduce((sum, item) => sum + Number(item.total || 0), 0)
        return (
          <article className="customer-profile" key={profile.email}>
            <div><strong>{profile.name}</strong><a href={`mailto:${profile.email}`}>{profile.email}</a></div>
            <div className="customer-metrics">
              <span>{profile.reservations.length} réservation(s)</span>
              <span>{formatMoney(reservedTotal)}</span>
              <span>{profile.japanRequests.length} recherche(s) Japon</span>
              <span>{profile.sellRequests.length} rachat(s)</span>
            </div>
            <details>
              <summary>Voir toutes les demandes</summary>
              {[...profile.reservations, ...profile.japanRequests, ...profile.sellRequests].map((item) => (
                <p key={item.id}><b>{item.id}</b> · {item.status} · {item.cardList || item.lines?.map((line) => line.name).join(', ')}</p>
              ))}
            </details>
            <Field label="Notes vendeur">
              <textarea value={note} onChange={(event) => setDraftNotes((current) => ({ ...current, [profile.email]: event.target.value }))} />
            </Field>
            <button type="button" className="secondary-button" onClick={() => onSaveNote(profile.email, note)}><Save size={15} /> Sauvegarder la note</button>
          </article>
        )
      })}
    </div>
  )
}

function JapanRequestsManager({ requests, onUpdate, onAddProposal, onDeleteProposal }) {
  const [drafts, setDrafts] = useState({})
  const statuses = ['Nouvelle', 'En recherche', 'Proposition envoyée', 'Acceptée', 'Refusée']
  const getDraft = (id) => drafts[id] || { title: '', description: '', price: '', imageUrls: [], thumbnailUrls: [] }
  const setDraft = (id, patch) => setDrafts((current) => ({ ...current, [id]: { ...getDraft(id), ...patch } }))

  async function submitProposal(event, requestId) {
    event.preventDefault()
    const draft = getDraft(requestId)
    if (!draft.title || Number(draft.price) <= 0) return
    const extra=['Port','Import','Service'].map(k=>[k,Number(draft[k]||0)])
    const saved = await onAddProposal(requestId,{...draft,price:Math.round((Number(draft.price)+extra.reduce((n,x)=>n+x[1],0))*100)/100,description:[draft.description,'Carte '+formatMoney(draft.price),...extra.filter(x=>x[1]).map(([k,n])=>k+' '+formatMoney(n))].filter(Boolean).join(' · ')})
    if (saved) setDrafts((current) => ({ ...current, [requestId]: { title: '', description: '', price: '', imageUrls: [], thumbnailUrls: [] } }))
  }

  if (!requests.length) return <div className="empty-state"><Search size={28} /><strong>Aucune recherche Japon</strong></div>
  return (
    <div className="japan-admin-list">
      {requests.map((request) => {
        const draft = getDraft(request.id)
        const privateUrl = `${window.location.origin}/recherche-japon/${request.token}`
        return (
          <article className="japan-admin-card" key={request.id}>
            <header>
              <div><strong>{request.id} · {request.customerName}</strong><a href={`mailto:${request.customerEmail}`}>{request.customerEmail}</a></div>
              <select value={request.status} onChange={(event) => onUpdate(request.id, { status: event.target.value })}>
                {statuses.map((status) => <option key={status}>{status}</option>)}
              </select>
            </header>
            <div className="japan-request-summary">
              <p><b>Recherche :</b> {request.cardList}</p><p><b>Critères :</b> {request.criteria || '-'}</p><strong>{formatMoney(request.budget)}</strong>
            </div>
            <button type="button" className="secondary-button" onClick={() => navigator.clipboard?.writeText(privateUrl)}><Copy size={15} /> Copier le lien privé</button>
            <Field label="Notes internes (invisibles pour le client)">
              <textarea defaultValue={request.internalNote} onBlur={(event) => onUpdate(request.id, { internalNote: event.target.value })} />
            </Field>
            <div className="proposal-list">
              {request.proposals.map((proposal) => (
                <article key={proposal.id}>
                  {proposal.imageUrls[0] && <img src={proposal.imageUrls[0]} alt={proposal.title} loading="lazy" />}
                  <div><strong>{proposal.title}</strong><span>{formatMoney(proposal.price)}</span><p>{proposal.description}</p></div>
                  <button type="button" className="danger-button" onClick={() => onDeleteProposal(proposal.id)}><Trash2 size={14} /></button>
                </article>
              ))}
            </div>
            <form className="proposal-form" onSubmit={(event) => submitProposal(event, request.id)}>
              <Field label="Titre de la proposition"><TextInput value={draft.title} onChange={(value) => setDraft(request.id, { title: value })} /></Field>
              {['Port','Import','Service'].map(k=><Field key={k} label={k+' estimé (€)'}><TextInput type="number" min="0" step="0.01" value={draft[k]||''} onChange={value=>setDraft(request.id,{[k]:value})}/></Field>)}
              <Field label="Carte seule (€) · frais ajoutés au total"><TextInput type="number" min="0" step="0.01" value={draft.price} onChange={(value) => setDraft(request.id, { price: value })} /></Field>
              <Field label="Description"><textarea value={draft.description} onChange={(event) => setDraft(request.id, { description: event.target.value })} /></Field>
              <Field label="Photos de la proposition">
                <ImageUploader value={draft.imageUrls} thumbnailValue={draft.thumbnailUrls} folder="proposals" name={draft.title || request.id} onChange={(value) => setDraft(request.id, { imageUrls: value })} onThumbnailChange={(value) => setDraft(request.id, { thumbnailUrls: value })} />
              </Field>
              <button type="submit" className="checkout"><Plus size={16} /> Ajouter la proposition</button>
            </form>
          </article>
        )
      })}
    </div>
  )
}

function StockAlertsTable({ alerts, onMarkNotified }) {
  if (!alerts.length) return <div className="empty-state"><Bell size={28} /><strong>Aucune alerte de stock</strong></div>
  return (
    <div className="table-wrap"><table><thead><tr><th>Carte</th><th>Client</th><th>Date</th><th>Statut</th><th>Action</th></tr></thead><tbody>
      {alerts.map((alert) => <tr key={alert.id}><td><strong>{alert.cardName}</strong><span>{alert.cardSet}</span></td><td><a href={`mailto:${alert.email}`}>{alert.email}</a></td><td>{formatDateTime(alert.createdAt)}</td><td>{alert.active ? 'À prévenir' : 'Prévenu'}</td><td><button type="button" onClick={() => onMarkNotified(alert)} disabled={!alert.active}><Bell size={14} /> Marquer prévenu</button></td></tr>)}
    </tbody></table></div>
  )
}

function JapanProposalPage({ token, setView, site }) {
  const [request, setRequest] = useState(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    let active = true
    fetchPrivateJapanRequest(token).then((result) => { if (active) setRequest(result) }).catch(() => { if (active) setRequest(null) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token])
  if (loading) return <main className="simple-page"><div className="empty-state"><Search size={28} /><strong>Chargement de la proposition…</strong></div></main>
  if (!request) return <main className="simple-page"><div className="empty-state"><strong>Lien privé introuvable ou expiré</strong><button type="button" onClick={() => setView('japanSourcing')}>Recherche Japon</button></div></main>
  return (
    <main className="simple-page private-proposal-page">
      <div className="page-heading"><span>Lien privé · {request.id}</span><h1>Ta recherche au Japon</h1><p>{request.cardList}</p></div>
      <section className="private-request-status"><span>Statut</span><strong>{request.status}</strong><p>Budget indiqué : {formatMoney(request.budget)}</p>{request.criteria && <p>{request.criteria}</p>}</section>
      <section className="private-proposal-grid">
        {(request.proposals || []).map((proposal) => <article key={proposal.id}>
          {proposal.imageUrls?.map(url=><a key={url} href={url} target="_blank" rel="noreferrer"><img src={url} alt={proposal.title} loading="lazy" decoding="async"/></a>)}
          <div><h2>{proposal.title}</h2><strong>{formatMoney(proposal.price)}</strong><p>{proposal.description}</p></div>
        </article>)}
      </section>
      {!(request.proposals || []).length && <div className="empty-state"><Search size={26} /><strong>La recherche est en cours</strong><p>Les propositions apparaîtront ici avec leurs photos et leur prix.</p></div>}
      <p className="sourcing-note">Ce lien est personnel. Une proposition ne déclenche aucun paiement automatique. Contact : {site.contactEmail}</p>
    </main>
  )
}

function ProductEditor({ cards, persistCards, removeCardById, reloadCards, t }) {
  const [editingId, setEditingId] = useState(null)
  const [showPreview, setShowPreview] = useState(false)
  const [edits, setDraftCards] = useState(null)
  const [deletedIds, setDeletedIds] = useState([])
  const hasUnsavedChanges = edits !== null
  const draftCards = edits ?? cards
  const [saveMessage, setSaveMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [uploadCount, setUploadCount] = useState(0)
  const photoBusy = (busy) => setUploadCount((count) => Math.max(0, count + (busy ? 1 : -1)))
  useEffect(() => {
    if (!hasUnsavedChanges && !uploadCount) return
    const warn = (event) => { event.preventDefault(); event.returnValue = '' }
    const guard = (event) => {
      if (!event.target.closest('.topbar button, .topbar a, .site-footer button, .site-footer a, .admin-sidebar button')) return
    if (uploadCount || !window.confirm('Des modifications ne sont pas enregistrées. Quitter et les abandonner ?')) {
        event.preventDefault(); event.stopPropagation()
      }
    }
    window.addEventListener('beforeunload', warn)
    document.addEventListener('click', guard, true)
    return () => { window.removeEventListener('beforeunload', warn); document.removeEventListener('click', guard, true) }
  }, [hasUnsavedChanges, uploadCount])
  const [productQuery, setProductQuery] = useState('')
  const [productStatus, setProductStatus] = useState('all')
  const [productCategory, setProductCategory] = useState('all')
  const [productSort, setProductSort] = useState('newest')
  const [productQuality, setProductQuality] = useState('all')
  const [selectedProductIds, setSelectedProductIds] = useState([])
  const [bulkStatus, setBulkStatus] = useState('')
  const [bulkCategory, setBulkCategory] = useState('')
  const [bulkPrice, setBulkPrice] = useState('')
  const [draft, setDraft] = useState(()=>({
    name: '',
    set: '',
    rarity: '',
    type: '',
    condition: '',
    language: 'Japonais',
    grade: 'Raw',
    price: '',
    stock: '1',
    color: '#e84842',
    status: 'available',
    imageUrl: '',
    imageUrls: [],
    thumbnailUrls: [],
    description: '',
    flaws: '',
    privateNote: '',
    badge: '',
    tags: '',
    addedAt: new Date().toISOString().slice(0, 10),
    featured: false,
    isJapanese: false,
    isVintage: false,
    isGraded: false,
    isPromo: false,
    reserved: false,
    negotiable: false,
  }))

  const visibleDraftCards = useMemo(() => {
    const normalized = productQuery.toLowerCase().trim()
    return [...draftCards]
      .filter((card) => {
        const signals = getCollectionSignals(card)
        const matchQuery = !normalized || getCardSearchText(card).includes(normalized)
        const matchStatus = productStatus === 'all' || getCardStatus(card) === productStatus
        const matchCategory = productCategory === 'all' || Boolean(signals[productCategory])
        const matchQuality = productQuality === 'all' ||
          (productQuality === 'photo' && getCardImages(card).length === 0) ||
          (productQuality === 'description' && !card.description?.trim()) ||
          (productQuality === 'stock' && Number(card.stock) <= 0)
        return matchQuery && matchStatus && matchCategory && matchQuality
      })
      .sort((a, b) => {
        if (productSort === 'priceDesc') return Number(b.price) - Number(a.price)
        if (productSort === 'priceAsc') return Number(a.price) - Number(b.price)
        if (productSort === 'name') return `${a.name}`.localeCompare(`${b.name}`)
        return new Date(b.addedAt || 0) - new Date(a.addedAt || 0)
      })
  }, [draftCards, productCategory, productQuality, productQuery, productSort, productStatus])

  function markEdited(nextCards) {
    setDraftCards(previous => typeof nextCards === 'function' ? nextCards(previous ?? cards) : nextCards)
    setSaveMessage('')
  }

  function updateCard(id, field, value) {
    const numeric = ['price', 'stock'].includes(field)
    markEdited((currentCards) => currentCards.map((card) => {
      if (card.id !== id) return card
      if (field === 'reserved') {
        return {...card,reserved:value,status:value?'reserved':'available',reservedUntil:value?card.reservedUntil:''}
      }
      if (field === 'imageUrls') {
        return { ...card, imageUrls: value, imageUrl: value[0] || '' }
      }
      return { ...card, [field]: numeric ? Number(value) : value }
    }))
  }

  function addCard(event) {
    event.preventDefault()
    if (!draft.name.trim()) return
    const preparedDraft = autocompleteCardDraft({
      ...draft,
      set: draft.set.trim() || 'À compléter',
    })
    const nextCard = {
      ...preparedDraft,
      id: `kc-${crypto.randomUUID()}`,
      price: Number(preparedDraft.price),
      stock: Number(preparedDraft.stock),
      imageUrl: getCardImages(preparedDraft)[0] || '',
      imageUrls: getCardImages(preparedDraft),
      thumbnailUrls: preparedDraft.thumbnailUrls || [],
      status: preparedDraft.status || 'available',
      reserved: preparedDraft.status === 'reserved',
      featured: Boolean(preparedDraft.featured),
    }
    markEdited([nextCard, ...draftCards])
    setDraft((current) => ({
      ...current,
      name: '',
      set: '',
      rarity: '',
      type: '',
      condition: '',
      language: 'Japonais',
      price: '',
      stock: '1',
      imageUrl: '',
      imageUrls: [],
      thumbnailUrls: [],
      description: '',
      flaws: '',
      privateNote: '',
      tags: '',
      badge: '',
      negotiable: false,
    }))
  }

  function removeCard(id) {
    markEdited(draftCards.filter((card) => card.id !== id))
    if (cards.some((card) => card.id === id)) {
      setDeletedIds((current) => [...new Set([...current, id])])
    }
  }

  async function saveProducts() {
    if (isSaving || uploadCount) return
    if(draftCards.some(c=>!c.name?.trim()||!Number.isInteger(Number(c.stock))||Number(c.stock)<0||!Number.isFinite(Number(c.price))||Number(c.price)<0)){
      setSaveMessage('Vérifie les noms, prix et quantités avant la sauvegarde.');return
    }
    setIsSaving(true)
    setSaveMessage('')

    let cardsToSave = draftCards
    try {
      cardsToSave = await prepareCardsForSave(draftCards)
    } catch (error) {
      setIsSaving(false)
      setSaveMessage(`Photos non sauvegardées : ${error.message}`)
      return
    }

    setDraftCards(cardsToSave)

    const result = await persistCards(cardsToSave)
    if (result?.saved === false) {
      setIsSaving(false)
      setSaveMessage(`Sauvegarde impossible : ${result.error?.message || 'vérifie Supabase puis réessaie.'}`)
      return
    }

    const failedIds = []
    for (const id of deletedIds) {
      const deletion = await removeCardById(id)
      if (!deletion?.deleted) failedIds.push(id)
    }
    if (failedIds.length) {
      setDeletedIds(failedIds)
      setIsSaving(false)
      setSaveMessage('Produits enregistrés, mais certaines suppressions ont été refusées. Les cartes liées à une réservation doivent être conservées.')
      return
    }
    setDraftCards(null)

    setIsSaving(false)
    setDeletedIds([])
    setSaveMessage('Produits sauvegardés.')
  }

  async function cancelProductChanges() {
    if (hasUnsavedChanges && !window.confirm('Abandonner les modifications et recharger le catalogue ?')) return
    try { await reloadCards() } catch (error) { setSaveMessage(`Actualisation impossible : ${error.message}`); return }
    setDraftCards(null)
    setDeletedIds([])
    setSelectedProductIds([])
    setSaveMessage('')
  }

  function duplicateCard(card) {
    const copy = {
      ...card,
      id: `kc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: `${card.name} (copie)`,
      status: 'available',
      reserved: false,
      reservedUntil: '',
      addedAt: new Date().toISOString().slice(0, 10),
    }
    markEdited([copy, ...draftCards])
    setProductQuery(copy.name)
  }

  function toggleSelectedProduct(id) {
    setSelectedProductIds((current) => current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id])
  }

  function applyBulkChanges() {
    if (selectedProductIds.length === 0) return
    const selected = new Set(selectedProductIds)
    markEdited(draftCards.map((card) => {
      if (!selected.has(card.id)) return card
      const next = { ...card }
      if (bulkStatus) {
        next.status = bulkStatus
        next.reserved = bulkStatus === 'reserved'
        if (bulkStatus === 'available') next.reservedUntil = ''
      }
      if (bulkCategory) next[bulkCategory] = true
      if (bulkPrice !== '') next.price = Math.max(0, Number(bulkPrice) || 0)
      return next
    }))
  }

  function deleteSelectedProducts() {
    if (selectedProductIds.length === 0) return
    if (!window.confirm(`Supprimer ${selectedProductIds.length} fiche(s) sélectionnée(s) ?`)) return
    const selected = new Set(selectedProductIds)
    const persistedIds = cards.filter((card) => selected.has(card.id)).map((card) => card.id)
    markEdited(draftCards.filter((card) => !selected.has(card.id)))
    setDeletedIds((current) => [...new Set([...current, ...persistedIds])])
    setSelectedProductIds([])
  }

  function downloadCatalogBackup() {
    const blob = new Blob([JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), cards: draftCards }, null, 2)], {
      type: 'application/json',
    })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `holokira-catalogue-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  async function restoreCatalogBackup(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      const restored = Array.isArray(parsed) ? parsed : parsed.cards
      if (!Array.isArray(restored) || restored.some((card) => !card.id || !card.name)) {
        throw new Error('Fichier de sauvegarde invalide.')
      }
      const restoredIds = new Set(restored.map((card) => card.id))
      setDeletedIds(cards.filter((card) => !restoredIds.has(card.id)).map((card) => card.id))
      markEdited(restored)
      setSaveMessage(`${restored.length} fiche(s) restaurée(s). Clique sur Sauvegarder les produits.`)
    } catch (error) {
      setSaveMessage(error.message)
    }
  }

  async function importCsv(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    let source=file
    if(/\.xlsx$/i.test(file.name)){
      try{const rows=await readWorkbook(file)
        if(!rows.length)throw Error()
        const width=rows[0].length
        source=Papa.unparse(rows.map(row=>Array.from({length:width},(_,i)=>row[i]??'')))
      }catch{setSaveMessage('Classeur illisible. Utilise la feuille 1 avec une colonne nom, ou exporte en CSV.');return}
    }
    Papa.parse(source, {
      header: true,
      skipEmptyLines: true,
      complete: ({ data, errors }) => {
        if (errors.length) {
          setSaveMessage(`CSV invalide : ${errors[0].message}`)
          return
        }
        const normalizeKey = (value) => slugify(value).replace(/-/g, '')
        const imported = data.map((row, index) => {
          const normalized = Object.fromEntries(Object.entries(row).map(([key, value]) => [normalizeKey(key), `${value ?? ''}`.trim()]))
          const name = normalized.nom || normalized.name
          if (!name) return null
          return autocompleteCardDraft({
            id: normalized.id || `csv-${Date.now()}-${index}`,
            name,
            set: normalized.set || normalized.serie || '',
            rarity: normalized.rarete || normalized.rarity || '',
            type: normalized.type || '',
            condition: normalized.etat || normalized.condition || '',
            language: normalized.langue || normalized.language || 'Japonais',
            grade: normalized.grade || 'Raw',
            price: Number((normalized.prix || normalized.price || '0').replace(',', '.')),
            stock: Number(normalized.stock || 1),
            status: normalized.statut || normalized.status || 'available',
            description: normalized.description || '',
            flaws: normalized.defauts || normalized.flaws || '',
            tags: normalized.tags || '',
            badge: normalized.badge || '',
            imageUrl: '',
            imageUrls: [],
            thumbnailUrls: [],
            addedAt: normalized.dateajout || new Date().toISOString().slice(0, 10),
            isJapanese: /^(oui|true|1)$/i.test(normalized.japonais || ''),
            isVintage: /^(oui|true|1)$/i.test(normalized.vintage || ''),
            isGraded: /^(oui|true|1)$/i.test(normalized.gradee || ''),
            isPromo: /^(oui|true|1)$/i.test(normalized.promo || ''),
            featured: false,
            negotiable: /^(oui|true|1)$/i.test(normalized.negociable || ''),
            reserved: false,
            color: '#db2a2a',
          })
        }).filter(Boolean)
        if (!imported.length) {
          setSaveMessage('Aucune ligne exploitable dans le CSV. La colonne nom est obligatoire.')
          return
        }
        if(imported.some(c=>!Number.isInteger(c.stock)||c.stock<0||!Number.isFinite(c.price)||c.price<0)){
          setSaveMessage('Import annulé. Vérifie les colonnes prix et stock.');return
        }
        const ids=[...imported,...draftCards].map(c=>c.id)
        if(new Set(ids).size!==ids.length){setSaveMessage('Identifiant en double. Vérifie la colonne id.');return}
        markEdited([...imported, ...draftCards])
        setSaveMessage(`${imported.length} fiche(s) importée(s). Ajoute les photos puis sauvegarde.`)
      },
    })
  }

  return (
    <section className="admin-panel" inert={isSaving} aria-busy={isSaving}>
      <div className="panel-title admin-panel-title">
        <h2>Produits</h2>
        <span>Modifie toutes les informations visibles sur les cartes.</span>
      </div>
      <div className="admin-save-bar">
        <span role="status" aria-live="polite">{saveMessage || (hasUnsavedChanges ? 'Modifications non sauvegardées' : 'Tous les produits sont sauvegardés')}</span>
        <div>
          <button type="button" onClick={cancelProductChanges} disabled={!hasUnsavedChanges || isSaving || uploadCount > 0}>
            Annuler
          </button>
          <button className="checkout" type="button" onClick={saveProducts} disabled={!hasUnsavedChanges || isSaving || uploadCount > 0}>
            <Save size={16} />
            {uploadCount ? 'Envoi des photos…' : isSaving ? 'Sauvegarde...' : 'Sauvegarder les produits'}
          </button>
        </div>
      </div>
      <div className="catalog-health" role="status">{draftCards.length} cartes · {draftCards.filter(c => !getCardImages(c).length).length} sans photo · {draftCards.filter(c => !c.description?.trim()).length} descriptions à compléter · {draftCards.filter(c => !c.flaws?.trim()).length} états détaillés à préciser</div>
      <div className="catalog-admin-tools">
        <label className="file-button">
          <Upload size={16} />
          Importer Excel ou CSV
          <input type="file" accept=".xlsx,.csv,text/csv" onChange={importCsv} />
        </label>
        <button type="button" onClick={downloadCatalogBackup}>
          <Download size={16} />
          Sauvegarder le catalogue
        </button>
        <label className="file-button">
          <RotateCcw size={16} />
          Restaurer une sauvegarde
          <input type="file" accept=".json,application/json" onChange={restoreCatalogBackup} />
        </label>
        <small>CSV : colonnes recommandées nom, set, prix, état, stock, langue, rareté, promo, vintage.</small>
      </div>
      <form className="admin-form wide-form" onSubmit={addCard}>
        <Field label="Nom">
          <TextInput value={draft.name} onChange={(value) => setDraft({ ...draft, name: value })} />
        </Field>
        <Field label="Set">
          <TextInput value={draft.set} onChange={(value) => setDraft({ ...draft, set: value })} />
        </Field>
        <Field label="Rareté">
          <TextInput value={draft.rarity} onChange={(value) => setDraft({ ...draft, rarity: value })} />
        </Field>
        <Field label="Type">
          <TextInput value={draft.type} onChange={(value) => setDraft({ ...draft, type: value })} />
        </Field>
        <Field label="État">
          <TextInput value={draft.condition} onChange={(value) => setDraft({ ...draft, condition: value })} />
        </Field>
        <Field label="Langue">
          <TextInput value={draft.language} onChange={(value) => setDraft({ ...draft, language: value })} />
        </Field>
        <Field label="Grade">
          <TextInput value={draft.grade} onChange={(value) => setDraft({ ...draft, grade: value })} />
        </Field>
        <Field label="Prix">
          <TextInput type="number" step="0.01" value={draft.price} onChange={(value) => setDraft({ ...draft, price: value })} />
        </Field>
        <Field label="Stock">
          <TextInput type="number" min="0" value={draft.stock} onChange={(value) => setDraft({ ...draft, stock: value })} />
        </Field>
        <Field label="Couleur">
          <input type="color" value={draft.color} onChange={(event) => setDraft({ ...draft, color: event.target.value })} />
        </Field>
        <Field label="Badge">
          <select value={draft.badge} onChange={(event) => setDraft({ ...draft, badge: event.target.value })}>
            <option value="">Aucun</option>
            <option>Nouveau</option>
            <option>Coup de cœur</option>
          </select>
        </Field>
        <Field label="Tags">
          <TextInput value={draft.tags} onChange={(value) => setDraft({ ...draft, tags: value })} />
        </Field>
        <Field label="Date d’ajout">
          <TextInput type="date" value={draft.addedAt} onChange={(value) => setDraft({ ...draft, addedAt: value })} />
        </Field>
        <Field label="Descriptif public" className="field-wide field-tall">
          <textarea
            value={draft.description}
            placeholder="Exemple : Carte japonaise en très bel état, idéale pour collection Salamèche..."
            onChange={(event) => setDraft({ ...draft, description: event.target.value })}
          />
        </Field>
        <Assistant cards={draftCards} draft={draft} update={setDraft}/>
        <Field label="Image">
          <ImageUploader
            value={getCardImages(draft)}
            thumbnailValue={draft.thumbnailUrls}
            onBusyChange={photoBusy}
            name={draft.name}
            onChange={(value) => setDraft((current) => ({ ...current, imageUrls: value, imageUrl: value[0] || '' }))}
            onThumbnailChange={(value) => setDraft((current) => ({ ...current, thumbnailUrls: value }))}
          />
        </Field>
        <Field label="Coup de cœur">
          <input
            type="checkbox"
            checked={Boolean(draft.featured)}
            onChange={(event) => setDraft({ ...draft, featured: event.target.checked })}
          />
        </Field>
        <Field label="Prix négociable">
          <input
            type="checkbox"
            checked={Boolean(draft.negotiable)}
            onChange={(event) => setDraft({ ...draft, negotiable: event.target.checked })}
          />
        </Field>
        <Field label="Classement" className="field-wide">
          <CardClassificationEditor
            card={draft}
            onChange={(field, value) => setDraft({ ...draft, [field]: value })}
          />
        </Field>
        <div className="smart-import-actions field-wide">
          <button type="button" className="secondary-button" onClick={() => setDraft(autocompleteCardDraft(draft))}>
            <Sparkles size={17} />
            Préparer la fiche
          </button>
          <span>Génère description, tags, badges et classement à partir du nom, set, prix, état et photos.</span>
        </div>
        <button type="submit">
          <Plus size={18} />
          {t.add}
        </button>
      </form>
      <div className="admin-toolbar product-admin-toolbar">
        <label>Fiches à vérifier
          <select aria-label="Fiches à vérifier" value={productQuality} onChange={(event) => setProductQuality(event.target.value)}>
            <option value="all">Toutes les fiches</option>
            <option value="photo">Sans photo</option>
            <option value="description">Sans description</option>
            <option value="stock">Stock épuisé</option>
          </select>
        </label>
        <label className="searchbox">
          <Search size={18} />
          <input
            value={productQuery}
            onChange={(event) => setProductQuery(event.target.value)}
            placeholder="Rechercher nom, set, rareté, tag..."
          />
        </label>
        <label>
          <PackageCheck size={17} />
          <select value={productStatus} onChange={(event) => setProductStatus(event.target.value)}>
            <option value="all">Tous les statuts</option>
            {Object.entries(cardStatuses).map(([value, label]) => (
              <option value={value} key={value}>{label}</option>
            ))}
          </select>
        </label>
        <label>
          <Boxes size={17} />
          <select value={productCategory} onChange={(event) => setProductCategory(event.target.value)}>
            <option value="all">Toutes les catégories</option>
            <option value="japanese">Japonaises</option>
            <option value="graded">Gradées</option>
            <option value="vintage">Anciennes / vintage</option>
            <option value="promo">Promo</option>
            <option value="favorite">Coup de cœur</option>
          </select>
        </label>
        <label>
          <SlidersHorizontal size={17} />
          <select value={productSort} onChange={(event) => setProductSort(event.target.value)}>
            <option value="newest">Plus récentes</option>
            <option value="name">Nom A-Z</option>
            <option value="priceDesc">Prix décroissant</option>
            <option value="priceAsc">Prix croissant</option>
          </select>
        </label>
      </div>
      <div className="admin-product-strip" aria-label="Aperçu rapide des produits">
        {visibleDraftCards.slice(0, 12).map((card) => (
          <button type="button" key={card.id} onClick={() => setProductQuery(card.name)}>
            <CardArt card={card} />
            <span>{card.name}</span>
          </button>
        ))}
      </div>
      <div className="bulk-product-actions">
        <label className="check-field">
          <input
            type="checkbox"
            checked={visibleDraftCards.length > 0 && visibleDraftCards.every((card) => selectedProductIds.includes(card.id))}
            onChange={(event) => setSelectedProductIds(event.target.checked ? visibleDraftCards.map((card) => card.id) : [])}
          />
          {selectedProductIds.length} sélectionnée(s)
        </label>
        <select value={bulkStatus} onChange={(event) => setBulkStatus(event.target.value)}>
          <option value="">Statut inchangé</option>
          {Object.entries(cardStatuses).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
        </select>
        <select value={bulkCategory} onChange={(event) => setBulkCategory(event.target.value)}>
          <option value="">Catégorie inchangée</option>
          <option value="isJapanese">Japonaise</option>
          <option value="isVintage">Vintage</option>
          <option value="isGraded">Gradée</option>
          <option value="isPromo">Promo</option>
        </select>
        <input type="number" min="0" step="0.01" value={bulkPrice} onChange={(event) => setBulkPrice(event.target.value)} placeholder="Nouveau prix" />
        <button type="button" onClick={applyBulkChanges} disabled={!selectedProductIds.length}>Appliquer</button>
        <button className="danger-button" type="button" onClick={deleteSelectedProducts} disabled={!selectedProductIds.length}>
          <Trash2 size={15} /> Supprimer
        </button>
      </div>
      <div className="product-editor-list">
        {visibleDraftCards.length === 0 && <div className="empty-state"><p>Aucune fiche ne correspond à ces filtres.</p><button className="secondary-button" type="button" onClick={() => { setProductQuery(''); setProductQuality('all'); setProductStatus('all'); setProductCategory('all') }}>Réinitialiser les filtres</button></div>}
        {visibleDraftCards.map((card) => (
          <article className={`editable-product card-edit-item${editingId === card.id ? ' is-editing' : ''}${selectedProductIds.includes(card.id) ? ' selected' : ''}`} key={card.id}>
            <div className="editable-product-preview">
              <label className="check-field">
                <input type="checkbox" checked={selectedProductIds.includes(card.id)} onChange={() => toggleSelectedProduct(card.id)} />
                Sélectionner
              </label>
              <CardArt card={card} />
              <h3>{card.name}</h3>
              <p>{formatMoney(card.price)} · Stock : {card.stock}</p>
              <span>{cardStatuses[getCardStatus(card)]}</span>
              <button type="button" className="checkout" disabled={uploadCount > 0 || isSaving} aria-expanded={editingId === card.id} onClick={() => { setEditingId(editingId === card.id ? null : card.id); setShowPreview(false) }}>
                <Edit3 size={16} /> {editingId === card.id ? 'Replier la fiche' : 'Modifier la fiche'}
              </button>
              <button type="button" className="secondary-button" onClick={() => duplicateCard(card)}>
                <Copy size={15} /> Dupliquer
              </button>
            </div>
            {editingId === card.id && <div className="card-edit-detail">
              <div className="card-edit-heading">
                <div><h3>Édition · {card.name}</h3><p>Les changements sont publiés uniquement après sauvegarde.</p></div>
                <button type="button" className="secondary-button" aria-pressed={showPreview} onClick={() => setShowPreview(!showPreview)}>{showPreview ? 'Revenir aux champs' : 'Aperçu de la carte'}</button>
              </div>
              {showPreview && <section className="card-edit-preview" aria-label="Aperçu public de la carte">
                <CardArt card={card} large />
                <div><h2>{card.name}</h2><p>{card.set}</p><strong>{formatMoney(card.price)}</strong><p>{card.condition} · {card.language} · {card.grade}</p><p>{card.description || 'Aucune description pour le moment.'}</p>{card.flaws && <p><strong>Défauts visibles : </strong>{card.flaws}</p>}<p>{cardStatuses[getCardStatus(card)]} · {card.stock} exemplaire(s)</p></div>
              </section>}
            <div className="editable-grid" hidden={showPreview}>
              {[
                ['name', 'Nom'],
                ['set', 'Set'],
                ['rarity', 'Rareté'],
                ['type', 'Type'],
                ['condition', 'État'],
                ['language', 'Langue'],
                ['grade', 'Grade'],
                ['tags', 'Tags'],
                ['addedAt', 'Date d’ajout'],
              ].map(([field, label]) => (
                <Field label={label} key={field}>
                  <TextInput
                    type={field === 'addedAt' ? 'date' : 'text'}
                    value={card[field] || ''}
                    onChange={(value) => updateCard(card.id, field, value)}
                  />
                </Field>
              ))}
              <Field label="Descriptif public" className="field-wide field-tall">
                <textarea
                  value={card.description || ''}
                  placeholder="Texte visible sur la fiche carte."
                  onChange={(event) => updateCard(card.id, 'description', event.target.value)}
                />
              </Field>
              <Field label="Défauts visibles" className="field-wide field-tall">
                <textarea
                  value={card.flaws || ''}
                  placeholder="Rayure, coin blanc, centrage, défaut du boîtier..."
                  onChange={(event) => updateCard(card.id, 'flaws', event.target.value)}
                />
              </Field>
              <Field label="Note privée" className="field-wide field-tall">
                <textarea
                  value={card.privateNote || ''}
                  placeholder="Visible uniquement dans ton admin."
                  onChange={(event) => updateCard(card.id, 'privateNote', event.target.value)}
                />
              </Field>
              <Field label="Image">
                <ImageUploader
                  value={getCardImages(card)}
                  thumbnailValue={card.thumbnailUrls}
                  onBusyChange={photoBusy}
                  name={card.name}
                  onChange={(value) => updateCard(card.id, 'imageUrls', value)}
                  onThumbnailChange={(value) => updateCard(card.id, 'thumbnailUrls', value)}
                />
              </Field>
              <Field label="Badge">
                <select value={card.badge || ''} onChange={(event) => updateCard(card.id, 'badge', event.target.value)}>
                  <option value="">Aucun</option>
                  <option>Nouveau</option>
                  <option>Coup de cœur</option>
                </select>
              </Field>
              <Field label="Coup de cœur">
                <input
                  type="checkbox"
                  checked={Boolean(card.featured)}
                  onChange={(event) => updateCard(card.id, 'featured', event.target.checked)}
                />
              </Field>
              <Field label="Classement" className="field-wide">
                <CardClassificationEditor
                  card={card}
                  onChange={(field, value) => updateCard(card.id, field, value)}
                />
              </Field>
              <Field label="Prix négociable">
                <input
                  type="checkbox"
                  checked={Boolean(card.negotiable)}
                  onChange={(event) => updateCard(card.id, 'negotiable', event.target.checked)}
                />
              </Field>
              <Field label="Statut">
                <select value={card.status||getCardStatus(card)} onChange={(event) => {
                  const status = event.target.value
                  markEdited(draftCards.map((item) =>
                    item.id === card.id
                      ? {
                          ...item,
                          status,
                          reserved: status === 'reserved',
                          reservedUntil: status === 'available' ? '' : item.reservedUntil,
                        }
                      : item,
                  ))
                }}>
                  {Object.entries(cardStatuses).map(([value, label]) => (
                    <option value={value} key={value}>{label}</option>
                  ))}
                </select>
              </Field>
              <Field label="Prix">
                <TextInput type="number" step="0.01" value={card.price} onChange={(value) => updateCard(card.id, 'price', value)} />
              </Field>
              <Field label="Stock">
                <TextInput type="number" min="0" value={card.stock} onChange={(value) => updateCard(card.id, 'stock', value)} />
              </Field>
              <Field label="Réservée">
                <input
                  type="checkbox"
                  checked={card.status==='reserved'} disabled={card.status==='sold'}
                  onChange={(event) => updateCard(card.id, 'reserved', event.target.checked)}
                />
              </Field>
              <Field label="Couleur">
                <input type="color" value={card.color} onChange={(event) => updateCard(card.id, 'color', event.target.value)} />
              </Field>
              <div className="smart-import-actions field-wide compact">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => markEdited(draftCards.map((item) => (item.id === card.id ? autocompleteCardDraft(item) : item)))}
                >
                  <Sparkles size={16} />
                  Optimiser cette fiche
                </button>
                <span>Complète automatiquement les tags, le descriptif et le classement sans toucher aux photos.</span>
              </div>
            </div>
            <div className="card-edit-footer"><span role="status">{saveMessage || (hasUnsavedChanges ? 'Modifications à enregistrer' : 'Fiche enregistrée')}</span><button className="checkout" type="button" disabled={!hasUnsavedChanges || isSaving || uploadCount > 0} onClick={saveProducts}><Save size={16} />{uploadCount ? 'Envoi des photos…' : isSaving ? 'Sauvegarde…' : 'Sauvegarder les produits modifiés'}</button></div>
            <button className="danger-button product-delete-button" type="button" onClick={() => { if (window.confirm(`Supprimer la fiche « ${card.name} » lors de la prochaine sauvegarde ?`)) removeCard(card.id) }}>
              <Trash2 size={16} />
              Supprimer
            </button>
            </div>}
          </article>
        ))}
      </div>
    </section>
  )
}

function ContentEditor({ site, setSite }) {
  function updateCopy(language, field, value) {
    const next = {
      ...site,
      copy: {
        ...site.copy,
        [language]: {
          ...site.copy[language],
          [field]: value,
        },
      },
    }
    setSite(next)
  }

  return (
    <section className="admin-panel">
      <div className="panel-title admin-panel-title">
        <h2>Contenu du site</h2>
        <span>Change les textes français et anglais sans toucher au code.</span>
      </div>
      <div className="translation-grid">
        {['fr', 'en'].map((language) => (
          <div className="translation-card" key={language}>
            <h3>{language === 'fr' ? 'Français' : 'English'}</h3>
            {Object.entries(site.copy[language]).map(([field, value]) => (
              <Field label={field} key={field}>
                <textarea value={value} onChange={(event) => updateCopy(language, field, event.target.value)} />
              </Field>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}

function AppearanceEditor({ site, setSite }) {
  function updateTheme(field, value) {
    const next = { ...site, theme: { ...site.theme, [field]: value } }
    setSite(next)
  }

  return (
    <section className="admin-panel">
      <div className="panel-title admin-panel-title">
        <h2>Apparence</h2>
        <span>Modifie le nom, le symbole et les couleurs principales.</span>
      </div>
      <div className="settings-grid">
        <Field label="Nom de la boutique">
          <TextInput value={site.brandName} onChange={(value) => {
            const next = { ...site, brandName: value }
            setSite(next)
          }} />
        </Field>
        <Field label="Symbole">
          <TextInput value={site.brandMark} onChange={(value) => {
            const next = { ...site, brandMark: value }
            setSite(next)
          }} />
        </Field>
        <Field label="Rouge principal">
          <input type="color" value={site.theme.red} onChange={(event) => updateTheme('red', event.target.value)} />
        </Field>
        <Field label="Encre">
          <input type="color" value={site.theme.ink} onChange={(event) => updateTheme('ink', event.target.value)} />
        </Field>
        <Field label="Papier">
          <input type="color" value={site.theme.paper} onChange={(event) => updateTheme('paper', event.target.value)} />
        </Field>
      </div>
    </section>
  )
}

function SettingsEditor({ site, setSite }) {
  function updateSite(field, value) {
    const numeric = ['lowStockLimit', 'reservationHours'].includes(field)
    const next = { ...site, [field]: numeric ? Number(value) : value }
    setSite(next)
  }

  return (
    <section className="admin-panel">
      <div className="panel-title admin-panel-title">
        <h2>Paramètres</h2>
        <span>Configure la langue par défaut, le contact et la livraison.</span>
      </div>
      <div className="settings-grid">
        <Field label="Langue du site">
          <select value={site.language} onChange={(event) => updateSite('language', event.target.value)}>
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>
        </Field>
        <Field label="E-mail de contact">
          <TextInput value={site.contactEmail} onChange={(value) => updateSite('contactEmail', value)} />
        </Field>
        {[['sellerPresentation', 'Présentation du vendeur'], ['deliveryDetails', 'Livraison : destinations, frais et délais'], ['paymentDetails', 'Moyens de paiement acceptés']].map(([field, label]) => <Field key={field} label={label}><textarea rows={3} value={site.copy[site.language][field] || ''} placeholder="Renseigne uniquement tes conditions réelles" onChange={e => setSite({ ...site, copy: { ...site.copy, [site.language]: { ...site.copy[site.language], [field]: e.target.value } } })} /></Field>)}
        <Field label="Alerte stock bas">
          <TextInput type="number" min="0" value={site.lowStockLimit} onChange={(value) => updateSite('lowStockLimit', value)} />
        </Field>
        <Field label="Durée réservation (heures)">
          <TextInput type="number" min="1" value={site.reservationHours} onChange={(value) => updateSite('reservationHours', value)} />
        </Field>
      </div>
    </section>
  )
}

function AdminLogin({ site, t, loginAdmin }) {
  const [email, setEmail] = useState(site.contactEmail)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function submitLogin(event) {
    event.preventDefault()
    if (isLoading) return
    setIsLoading(true)
    setError('')
    try {
      const result = await signInAdmin({ email: email.trim(), password })
      if (result.session) await loginAdmin()
      else setError(t.loginError)
    } catch {
      setError(site.language === 'fr' ? 'Connexion impossible. Vérifie ta connexion et réessaie.' : 'Unable to connect. Check your connection and try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="simple-page login-page">
      <form className="login-card" onSubmit={submitLogin}>
        <Lock size={34} />
        <h1>{t.loginTitle}</h1>
        <p>{t.loginIntro}</p>
        <Field label={t.email}>
          <TextInput required autoComplete="username" type="email" value={email} onChange={setEmail} />
        </Field>
        <Field label={site.language === 'fr' ? 'Mot de passe' : 'Password'}>
          <TextInput required autoComplete="current-password" type="password" value={password} onChange={setPassword} />
        </Field>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="checkout" type="submit" disabled={!email || !password || isLoading}>
          <Lock size={18} />
          {isLoading ? (site.language === 'fr' ? 'Connexion…' : 'Signing in…') : (site.language === 'fr' ? 'Se connecter' : 'Sign in')}
        </button>
      </form>
    </main>
  )
}

function AdminView({
  cards,
  orders,
  sellRequests,
  japanRequests,
  customerNotes,
  stockAlerts,
  persistCards,
  removeCardById,
  site,
  setSite,
  t,
  logoutAdmin,
  backendConfig,
  refreshAdminData,
}) {
  const [activeTab, setActiveTab] = useState('overview')
  const [settingsDraft, setSettingsDraft] = useState(site)
  const [settingsSaving, setSettingsSaving] = useState(false)
  const [adminMessage, setAdminMessage] = useState('')
  const settingsChanged = JSON.stringify(publicSettings(settingsDraft)) !== JSON.stringify(publicSettings(site))
  async function publishSettings() {
    const validation = validateSettings(settingsDraft)
    if (validation) { setAdminMessage(validation); return }
    setSettingsSaving(true)
    try {
      const result = await saveSiteSettings(settingsDraft)
      if (!result.saved) throw result.error || new Error('Enregistrement impossible.')
      setSite(settingsDraft)
      saveLocal('kc-site', settingsDraft)
      setAdminMessage('Paramètres enregistrés pour tous les visiteurs.')
    } catch (error) { setAdminMessage(`Enregistrement impossible : ${error.message}`) }
    finally { setSettingsSaving(false) }
  }
  async function performAdminAction(action) {
    try {
      const result = await action()
      if (!result?.saved && !result?.deleted) throw result?.error || new Error('Action refusée.')
      await refreshAdminData()
      setAdminMessage('Modification enregistrée.')
      return true
    } catch (error) { setAdminMessage(`Modification non enregistrée : ${error.message}`); return false }
  }

  const [orderQuery, setOrderQuery] = useState('')
  const [orderStatusFilter, setOrderStatusFilter] = useState('Tous')
  const [orderGroup, setOrderGroup] = useState('all')
  const [clock, setClock] = useState(Date.now)
  useEffect(() => { const timer = setInterval(() => setClock(Date.now()), 60000); return () => clearInterval(timer) }, [])
  const orderMatchesGroup = (order, group) => {
    const status = normalizeStatus(order.status)
    const active = ['Nouvelle', 'Contactée', 'Confirmée'].includes(status)
    if (group === 'new') return status === 'Nouvelle'
    if (group === 'active') return active
    if (group === 'due') return active && Boolean(order.reservedUntil) && new Date(order.reservedUntil).getTime() <= clock + 86400000
    if (group === 'done') return status === 'Terminée'
    return true
  }
  const orderGroups = [['all', 'Toutes'], ['new', 'À traiter'], ['active', 'En cours'], ['due', 'Échéance ≤ 24 h'], ['done', 'Ventes terminées']]
  const stock = cards.reduce((sum, card) => sum + Number(card.stock), 0)
  const stockValue = cards.reduce(
    (sum, card) => sum + Number(card.price || 0) * Number(card.stock || 0),
    0,
  )
  const lowStock = cards.filter((card) => Number(card.stock) <= Number(site.lowStockLimit)).length
  const filteredOrders = (() => {
    const normalized = orderQuery.toLowerCase().trim()
    return orders.filter((order) => {
      const text = [
        order.id,
        order.customer,
        order.email,
        order.phone,
        order.message,
        order.privateNote,
        ...(order.lines || []).map((line) => `${line.name} ${line.set} ${line.rarity}`),
      ].join(' ').toLowerCase()
      const matchQuery = text.includes(normalized)
      const matchStatus = orderStatusFilter === 'Tous' || normalizeStatus(order.status) === orderStatusFilter
      return matchQuery && matchStatus && orderMatchesGroup(order, orderGroup)
    })
  })()

  async function updateOrderStatus(id, status) {
    const order = orders.find((item) => item.id === id)
    return performAdminAction(() => transitionRemoteReservation(id, status, order?.privateNote || ''))
  }

  async function updateOrderNote(id, privateNote) {
    return performAdminAction(() => updateRemoteReservation(id, { privateNote }))
  }

  async function releaseReservation(id) { return updateOrderStatus(id, 'Annulée') }
  async function handleCustomerNote(email, note) { return performAdminAction(() => saveCustomerNote(email, note)) }
  async function handleJapanUpdate(id, patch) { return performAdminAction(() => updateJapanRequest(id, patch)) }
  async function handleAddProposal(requestId, proposal) {
    return performAdminAction(async () => {
      const result = await createJapanProposal(requestId, proposal)
      if (result.saved) await updateJapanRequest(requestId, { status: 'Proposition envoyée' })
      return result
    })
  }
  async function handleDeleteProposal(id) { return performAdminAction(() => deleteJapanProposal(id)) }
  async function handleStockAlert(alert) { return performAdminAction(() => updateStockAlert(alert.id, { active: false, notifiedAt: new Date().toISOString() })) }
  async function updateSellRequestStatus(id, status) { return performAdminAction(() => updateRemoteSellRequest(id, { status })) }

  return (
    <main className="admin-page">
      <div className="page-heading admin-heading">
        <div>
          <h1>{t.adminTitle}</h1>
          <p>{t.adminSubtitle}</p>
        </div>
        <button type="button" onClick={logoutAdmin}>
          <LogOut size={16} />
          {t.logout}
        </button>
      </div>
      <section className="admin-shell">
        <nav className="admin-sidebar" aria-label="Navigation admin">
          {adminTabs.map(([id, label, Icon]) => (
            <button
              className={activeTab === id ? 'active' : ''}
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
            >
              <Icon size={17} />
              {label}
            </button>
          ))}
        </nav>
        <div className="admin-workspace">
          {adminMessage && <p className="service-notice" role="status">{adminMessage}</p>}
          {['content', 'appearance', 'settings'].includes(activeTab) && <div className="settings-save-bar">
            <span>{settingsChanged ? 'Modifications non enregistrées' : 'Paramètres enregistrés'}</span>
            <button type="button" className="checkout" disabled={settingsSaving || !settingsChanged} onClick={publishSettings}><Save size={16} />{settingsSaving ? 'Enregistrement…' : 'Enregistrer les paramètres'}</button>
            <button type="button" disabled={settingsSaving || !settingsChanged} onClick={() => setSettingsDraft(site)}>Annuler</button>
          </div>}
          {activeTab === 'overview' && (
            <>
              <section className="stats">
                <button className="secondary-button" type="button" onClick={() => { setOrderGroup('new'); setOrderStatusFilter('Tous'); setOrderQuery(''); setActiveTab('orders') }}>{orders.filter((order) => orderMatchesGroup(order, 'new')).length} réservation(s) à traiter</button>
                <StatCard
                  icon={CircleDollarSign}
                  label={site.language === 'fr' ? 'Valeur du stock' : 'Stock value'}
                  value={formatMoney(stockValue)}
                  tone="red"
                />
                <StatCard icon={Boxes} label={t.stock} value={stock} tone="ink" />
                <StatCard icon={PackageCheck} label={t.orders} value={orders.length} tone="blue" />
                <StatCard icon={FileText} label={t.sellRequests} value={sellRequests.length} tone="gold" />
                <StatCard icon={BarChart3} label={t.lowStock} value={lowStock} tone="ink" />
              </section>
              <Desk cards={cards}/><Workshop clock={clock} cards={cards} orders={orders} refresh={refreshAdminData}/>
              <section className="admin-panel recent-reservations">
                <div className="panel-title admin-panel-title"><h2>Réservations récentes</h2><span>Les cinq dernières demandes reçues.</span></div>
                {orders.slice(0, 5).map((order) => <div key={order.id}><strong>{order.id} · {order.customer}</strong><span>{formatMoney(order.total)} · {normalizeStatus(order.status)}</span></div>)}
              </section>
              <section className="admin-panel preview-panel">
                <div>
                  <h2>Aperçu boutique</h2>
                  <p>{site.copy[site.language].heroTitle}</p>
                </div>
                <Eye size={28} />
              </section>
              <section className="admin-panel integration-panel">
                <div className="panel-title admin-panel-title">
                  <h2>{t.integrations}</h2>
                  <span>État des connexions nécessaires pour la production.</span>
                </div>
                <div className="integration-grid">
                  <div>
                    <strong>{t.stripeStatus}</strong>
                    <span className={backendConfig.emailEnabled ? 'ok' : 'pending'}>
                      {backendConfig.emailEnabled ? t.active : t.inactive}
                    </span>
                  </div>
                  <div>
                    <strong>{t.databaseStatus}</strong>
                    <span className={backendConfig.databaseEnabled ? 'ok' : 'pending'}>
                      {backendConfig.databaseEnabled ? t.active : t.inactive}
                    </span>
                  </div>
                </div>
              </section>
            </>
          )}
          {activeTab === 'content' && <ContentEditor site={settingsDraft} setSite={setSettingsDraft} />}
          {activeTab === 'products' && (
            <ProductEditor
              cards={cards}
              persistCards={persistCards}
              removeCardById={removeCardById}
              reloadCards={refreshAdminData}
              t={t}
            />
          )}
          {activeTab === 'orders' && (
            <section className="admin-panel">
              <div className="panel-title admin-panel-title">
                <h2>Réservations</h2>
                <span>Lis les messages clients et change le statut des réservations.</span>
              </div>
              <div className="admin-toolbar">
                <div className="order-group-filters" aria-label="Suivi des réservations">{orderGroups.map(([id, label]) => <button className="secondary-button" type="button" key={id} aria-pressed={orderGroup === id} onClick={() => { setOrderGroup(id); setOrderStatusFilter('Tous') }}>{label} · {orders.filter((order) => orderMatchesGroup(order, id)).length}</button>)}</div>
                <label className="searchbox">
                  <Search size={18} />
                  <input
                    value={orderQuery}
                    onChange={(event) => setOrderQuery(event.target.value)}
                    placeholder="Rechercher client, carte, message..."
                  />
                </label>
                <label>
                  <PackageCheck size={17} />
                  <select
                    value={orderStatusFilter}
                    onChange={(event) => setOrderStatusFilter(event.target.value)}
                  >
                    <option>Tous</option>
                    {reservationStatusOptions.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </label>
              </div>
              <OrderTable clock={clock}
                orders={filteredOrders}
                updateOrderStatus={updateOrderStatus}
                updateOrderNote={updateOrderNote}
                releaseReservation={releaseReservation}
                t={t}
              />
            </section>
          )}
          {activeTab === 'customers' && (
            <section className="admin-panel"><div className="panel-title admin-panel-title"><h2>Fiches clients</h2><span>Toutes les demandes et tes notes vendeur au même endroit.</span></div><CustomerProfiles orders={orders} sellRequests={sellRequests} japanRequests={japanRequests} customerNotes={customerNotes} onSaveNote={handleCustomerNote} /></section>
          )}
          {activeTab === 'japanRequests' && (
            <section className="admin-panel"><div className="panel-title admin-panel-title"><h2>Recherche Japon</h2><span>Suivi, propositions illustrées et liens privés clients.</span></div><JapanRequestsManager requests={japanRequests} onUpdate={handleJapanUpdate} onAddProposal={handleAddProposal} onDeleteProposal={handleDeleteProposal} /></section>
          )}
          {activeTab === 'stockAlerts' && (
            <section className="admin-panel"><div className="panel-title admin-panel-title"><h2>Alertes de disponibilité</h2><span>Clients à prévenir lorsqu’une carte revient en stock.</span></div><StockAlertsTable alerts={stockAlerts} onMarkNotified={handleStockAlert} /></section>
          )}
          {activeTab === 'sellRequests' && (
            <section className="admin-panel">
              <div className="panel-title admin-panel-title">
                <h2>{t.sellRequests}</h2>
                <span>Demandes de rachat et recherches personnalisées au Japon.</span>
              </div>
              <SellRequestsTable
                sellRequests={sellRequests}
                updateSellRequestStatus={updateSellRequestStatus}
                t={t}
              />
            </section>
          )}
          {activeTab === 'appearance' && <AppearanceEditor site={settingsDraft} setSite={setSettingsDraft} />}
          {activeTab === 'settings' && <SettingsEditor site={settingsDraft} setSite={setSettingsDraft} />}
        </div>
      </section>
    </main>
  )
}

function Toast({ toast }) {
  if (!toast) return null
  return (
    <div className="toast" role="status">
      <Check size={18} />
      {toast}
    </div>
  )
}

function App() {
  const [cards, setCards] = useState(() => withoutPrivateCardNotes(loadLocal('kc-cards', [])).filter(c=>typeof c.name==='string'&&typeof c.id==='string'))
  const [orders, setOrders] = useState([])
  const [receipts, setReceipts] = useState(() => {
    const saved = loadLocal('hk-receipts', [])
    return Array.isArray(saved) ? saved.filter((receipt) => receipt && typeof receipt.id === 'string').map(reservationReceipt) : []
  })
  const [catalogState, setCatalogState] = useState('loading')
  const [sending, setSending] = useState(false)
  const submitLock = useRef(false)
  const adminSessionVersion = useRef(0)
  const [sellRequests, setSellRequests] = useState([])
  const [japanRequests, setJapanRequests] = useState([])
  const [customerNotes, setCustomerNotes] = useState([])
  const [stockAlerts, setStockAlerts] = useState([])
  const [japanPrivateToken, setJapanPrivateToken] = useState('')
  const [site, setSite] = useState(() => mergeSite(loadLocal('kc-site', starterSite)))
  const [cart, setCart] = useState(()=>restoreCart(loadLocal('kc-cart',[])))
  const [checkoutDraft, setCheckoutDraft] = useState(defaultCheckout)
  const [sellDraft, setSellDraft] = useState(defaultSellRequest)
  const [japanDraft, setJapanDraft] = useState(defaultJapanRequest)
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false)
  const [backendConfig, setBackendConfig] = useState({
    emailEnabled: false,
    databaseEnabled: false,
  })
  const [lastReservation, setLastReservation] = useState(() => receipts[0] || null)
  const [selected, setSelected] = useState(() => cards[0])
  const [view, setView] = useState(() => (readPathTarget() || readHashTarget()).view)
  const [query, setQuery] = useState('')
  const [type, setType] = useState(labels[site.language].all)
  const [rarity, setRarity] = useState(labels[site.language].allFeminine)
  const [statusFilter, setStatusFilter] = useState(labels[site.language].all)
  const [setFilter, setSetFilter] = useState('')
  const [sortOrder, setSortOrder] = useState('featured')
  const [languageFilter, setLanguageFilter] = useState(labels[site.language].all)
  const [gradeFilter, setGradeFilter] = useState(labels[site.language].all)
  const [collectionTag, setCollectionTag] = useState('all')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [stockOnly, setStockOnly] = useState(false)
  const [toast, setToast] = useState('')
  const t = labels[site.language]

  useEffect(() => {
    if (catalogState !== 'ready') return
    if (view === 'cardDetail' && !selected) return
    const origin = window.location.origin
    const pageSeo = site.language === 'fr' ? pageMeta(view, view === 'cardDetail' ? selected : null, origin) : getPageSeo({ view, selected, site, t, cards })
    const canonical = view === 'cardDetail' && selected
      ? `${origin}${getCardPath(selected)}`
      : view === 'japanProposal'
        ? `${origin}/recherche-japon`
        : `${origin}${getViewPath(view)}`
    const title = pageSeo.title
    const description = compact(pageSeo.description)
    const shareImage = view === 'cardDetail' && selected && getCardImages(selected)[0]
      ? getCardImages(selected)[0]
      : `${origin}/og-image.svg`

    document.documentElement.lang = site.language
    document.title = title
    setMetaTag('meta[name="description"]', { name: 'description', content: description })
    setMetaTag('meta[name="keywords"]', { name: 'keywords', content: pageSeo.keywords || '' })
    setMetaTag('meta[property="og:title"]', { property: 'og:title', content: title })
    setMetaTag('meta[property="og:description"]', { property: 'og:description', content: description })
    setMetaTag('meta[property="og:type"]', { property: 'og:type', content: view === 'cardDetail' ? 'product' : 'website' })
    setMetaTag('meta[property="og:url"]', { property: 'og:url', content: canonical })
    setMetaTag('meta[property="og:image"]', { property: 'og:image', content: shareImage })
    setMetaTag('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' })
    setMetaTag('meta[name="twitter:image"]', { name: 'twitter:image', content: shareImage })
    setMetaTag('meta[name="robots"]', { name: 'robots', content: ['japanProposal', 'admin', 'orders', 'reservationSuccess', 'notFound'].includes(view) ? 'noindex,nofollow' : 'index,follow' })
    setLinkTag('canonical', canonical)

    const shown = collectionCards(view, cards)
    const structuredData = view === 'cardDetail' && selected
      ? [productData(selected, origin), {'@context':'https://schema.org', '@type':'BreadcrumbList', itemListElement: [
          {'@type':'ListItem', position:1, name:site.brandName, item:origin+'/'},
          {'@type':'ListItem', position:2, name:'Boutique', item:origin+'/boutique'},
          {'@type':'ListItem', position:3, name:selected.name, item:canonical},
        ]}]
      : [{'@context':'https://schema.org', '@type':'Organization', name:site.brandName, url:origin, email:site.contactEmail},
          ...(shown.length && (view === 'home' || isCollection(view)) ? [{'@context':'https://schema.org', '@type':'ItemList', itemListElement:shown.map((card,index) => ({'@type':'ListItem', position:index+1, name:card.name, url:origin+getCardPath(card)}))}] : [])]
    if (isCollection(view) && shown.length === 0) setMetaTag('meta[name="robots"]', {name:'robots',content:'noindex,follow'})
    setMetaTag('meta[name="twitter:title"]', {name:'twitter:title',content:title})
    setMetaTag('meta[name="twitter:description"]', {name:'twitter:description',content:description})

    setStructuredData(structuredData)
  }, [cards, catalogState, selected, site, t, view])

  useEffect(() => {
    let active = true
    // Older versions persisted all customer records on the administrator's device.
    try { localStorage.removeItem('kc-orders'); localStorage.removeItem('kc-sell-requests') } catch { /* storage may be unavailable */ }
    async function loadRemoteData() {
      try {
        const config = await getBackendConfig()
        if (!active) return
        setBackendConfig(config)
        if (!config.databaseEnabled) { setCatalogState('unavailable'); return }
        const [remoteCards, remoteSite] = await Promise.all([fetchCards(), fetchSiteSettings()])
        if (!active) return
        if (!Array.isArray(remoteCards)) throw new Error('catalog')
        setCards(remoteCards)
        savePublicCards(remoteCards)
        setCatalogState('ready')
        if (remoteSite) {
          const preferences = loadLocal('hk-preferences', {}) || {}
          setSite(mergeSite({ ...remoteSite, dataVersion: starterSite.dataVersion,
            language: ['fr', 'en'].includes(preferences.language) ? preferences.language : (remoteSite.language || starterSite.language),
            colorMode: ['light', 'dark'].includes(preferences.colorMode) ? preferences.colorMode : (remoteSite.colorMode || starterSite.colorMode) }))
        }
        const version = adminSessionVersion.current
        const session = await getAdminSession()
        if (active && session && version === adminSessionVersion.current) {
          setIsAdminUnlocked(true)
          try { await refreshAdminData() } catch { setToast('Certaines données admin ne sont pas accessibles. Vérifie la mise à jour de la base.') }
        }
      } catch {
        if (active) setCatalogState('error')
      }
    }
    loadRemoteData()
    return () => { active = false }
  }, [])

  useEffect(() => {
    // Never replace an administrator's unsaved product edits.
    if (isAdminUnlocked || !backendConfig.databaseEnabled) return
    let active = true
    let refreshing = false
    async function refreshCatalog() {
      if (document.visibilityState !== 'visible' || refreshing) return
      refreshing = true
      try {
        const remoteCards = await fetchCards()
        if (!active || !Array.isArray(remoteCards)) return
        setCards(remoteCards)
        savePublicCards(remoteCards)
        setCatalogState('ready')
      } catch { /* Keep the current catalogue during a temporary outage. */ }
      finally { refreshing = false }
    }
    window.addEventListener('focus', refreshCatalog)
    document.addEventListener('visibilitychange', refreshCatalog)
    return () => {
      active = false
      window.removeEventListener('focus', refreshCatalog)
      document.removeEventListener('visibilitychange', refreshCatalog)
    }
  }, [isAdminUnlocked, backendConfig.databaseEnabled])

  function clearAdminData() {
    adminSessionVersion.current += 1
    setIsAdminUnlocked(false)
    setOrders([])
    setSellRequests([])
    setJapanRequests([])
    setCustomerNotes([])
    setStockAlerts([])
    setSelected((card) => card ? withoutPrivateCardNotes([card])[0] : null)
    setCards((currentCards) => {
      const publicCards = withoutPrivateCardNotes(currentCards)
      savePublicCards(publicCards)
      return publicCards
    })
  }

  useEffect(() => onAdminAuthStateChange(clearAdminData), [])

  useEffect(() => {
    function applyHashTarget() {
      const target = readPathTarget() || readHashTarget()
      if (target.view === 'cardDetail') {
        const card = cards.find((item) => item.id === target.cardId)
        setSelected(card || null)
        setView('cardDetail')
        return
      }
      if (target.view === 'japanProposal') {
        setJapanPrivateToken(target.token)
        setView('japanProposal')
        return
      }
      const allowedViews = new Set([
        'notFound',
        'home',
        'shop',
        'arrivals',
        'highlights',
        'japanese',
        'graded',
        'vintageJapanese',
        'japanSourcing',
        'sell',
        'cards',
        'about',
        'contact',
        'legal',
        'orders',
        'reservationSuccess',
        'admin',
        'seoVintage',
        'seoPromo',
        'seoVending',
        'seoDracaufeu',
        'seoPikachu',
        'seoMew',
        ...Object.keys(guides),
        'seoStarters',
      ])
      setView(allowedViews.has(target.view) ? target.view : 'notFound')
    }

    applyHashTarget()
    window.addEventListener('hashchange', applyHashTarget)
    window.addEventListener('popstate', applyHashTarget)
    return () => {
      window.removeEventListener('hashchange', applyHashTarget)
      window.removeEventListener('popstate', applyHashTarget)
    }
  }, [cards])

  async function persistCards(next) {
    if (!isAdminUnlocked || !backendConfig.databaseEnabled) return { saved: false, error: { message: 'Connexion administrateur requise.' } }
    const version = adminSessionVersion.current
    try {
      const result = await syncCards(next, cards)
      if (version !== adminSessionVersion.current) return { saved: false, error: { message: 'Session terminée. Reconnecte-toi pour vérifier le résultat.' } }
      if (!result.saved) return result
      const savedCards = result.cards || next
      setCards(savedCards)
      setSelected((current) => current ? savedCards.find((card) => card.id === current.id) || null : null)
      savePublicCards(savedCards)
      return { saved: true, cards: savedCards }
    } catch (error) { return { saved: false, error } }
  }

  async function removeCardById(id) {
    if (!isAdminUnlocked || !backendConfig.databaseEnabled) return { deleted: false }
    try {
      const result = await deleteRemoteCard(id)
      if (result.deleted) setCards((current) => {
        const next = current.filter((card) => card.id !== id)
        savePublicCards(next)
        return next
      })
      return result
    } catch (error) { return { deleted: false, error } }
  }

  const filteredCards = useMemo(() => {
    const terms = normalizeSearchText(query).split(' ').filter(Boolean)
    const min = minPrice === '' ? null : Number(minPrice)
    const max = maxPrice === '' ? null : Number(maxPrice)
    const filtered = cards.filter((card) => {
      const signals = getCollectionSignals(card)
      if (setFilter && card.set !== setFilter) return false
      const text = getCardSearchText(card)
      const matchQuery = terms.every(term => text.includes(term))
      const matchType = [labels.fr.all, labels.en.all].includes(type) || card.type === type
      const matchRarity =
        [labels.fr.allFeminine, labels.en.allFeminine].includes(rarity) || card.rarity === rarity
      const matchStatus =
        [labels.fr.all, labels.en.all].includes(statusFilter) || getCardStatus(card) === statusFilter
      const matchLanguage =
        [labels.fr.all, labels.en.all].includes(languageFilter) || card.language === languageFilter
      const matchGrade =
        [labels.fr.all, labels.en.all].includes(gradeFilter) || card.grade === gradeFilter
      const matchCollection = collectionTag === 'all' || Boolean(signals[collectionTag])
      const matchMin = min === null || Number(card.price) >= min
      const matchMax = max === null || Number(card.price) <= max
      const matchStock = !stockOnly || isReservable(card)
      return (
        matchQuery &&
        matchType &&
        matchRarity &&
        matchStatus &&
        matchLanguage &&
        matchGrade &&
        matchCollection &&
        matchMin &&
        matchMax &&
        matchStock
      )
    })
    return [...filtered].sort((a, b) => {
      if (sortOrder === 'priceAsc') return Number(a.price) - Number(b.price)
      if (sortOrder === 'priceDesc') return Number(b.price) - Number(a.price)
      if (sortOrder === 'newest') return new Date(b.addedAt || 0) - new Date(a.addedAt || 0)
      if (sortOrder === 'rarity') return `${a.rarity} ${a.name}`.localeCompare(`${b.rarity} ${b.name}`)
      return Number(Boolean(b.featured || b.badge)) - Number(Boolean(a.featured || a.badge))
    })
  }, [
    cards,
    collectionTag,
    gradeFilter,
    languageFilter,
    maxPrice,
    minPrice,
    query,
    rarity,
    sortOrder,
    setFilter,
    statusFilter,
    stockOnly,
    type,
  ])

  const japaneseCards = useMemo(
    () => cards.filter((card) => getCollectionSignals(card).japanese),
    [cards],
  )
  const highlightCards = useMemo(
    () => collectionCards('highlights', cards),
    [cards],
  )
  const vintageJapaneseCards = useMemo(
    () => cards.filter((card) => {
      const signals = getCollectionSignals(card)
      return signals.japanese && signals.vintage
    }),
    [cards],
  )
  const gradedCards = useMemo(
    () => cards.filter((card) => getCollectionSignals(card).graded),
    [cards],
  )
  const arrivalCards = useMemo(
    () => [...cards].sort((a, b) => new Date(b.addedAt || 0) - new Date(a.addedAt || 0)).slice(0, 24),
    [cards],
  )
  const seoVintageCards = useMemo(
    () => cards.filter((card) => {
      const signals = getCardBadgeSignals(card)
      return signals.japanese && signals.vintage
    }),
    [cards],
  )
  const seoPromoCards = useMemo(
    () => cards.filter((card) => {
      const signals = getCardBadgeSignals(card)
      return signals.japanese && signals.promo
    }),
    [cards],
  )
  const seoVendingCards = useMemo(
    () => cards.filter((card) => getCardBadgeSignals(card).vending),
    [cards],
  )
  const seoDracaufeuCards = useMemo(
    () => cards.filter((card) => getCardBadgeSignals(card).dracaufeu),
    [cards],
  )
  const seoPikachuCards = useMemo(
    () => cards.filter((card) => normalizeSearchText(card.name).includes('pikachu')),
    [cards],
  )
  const seoMewCards = useMemo(
    () => cards.filter((card) => normalizeSearchText(card.name).split(/\s+/).includes('mew')),
    [cards],
  )
  const seoStartersCards = useMemo(() => {
    const names = ['bulbizarre', 'herbizarre', 'florizarre', 'salameche', 'reptincel', 'dracaufeu', 'carapuce', 'carabaffe', 'tortank', 'bulbasaur', 'ivysaur', 'venusaur', 'charmander', 'charmeleon', 'charizard', 'squirtle', 'wartortle', 'blastoise']
    return cards.filter((card) => names.some((name) => normalizeSearchText(card.name).includes(name)))
  }, [cards])

  function flash(message) {
    setToast(message)
    window.clearTimeout(window.kcToast)
    window.kcToast = window.setTimeout(() => setToast(''), 2600)
  }

  function setLanguage(language) {
    const next = { ...site, language }
    setSite(next)
    setType(labels[language].all)
    setRarity(labels[language].allFeminine)
    setStatusFilter(labels[language].all)
    setLanguageFilter(labels[language].all)
    setGradeFilter(labels[language].all)
    saveLocal('hk-preferences', { language, colorMode: next.colorMode })
  }

  function toggleColorMode() {
    const next = {
      ...site,
      colorMode: site.colorMode === 'light' ? 'dark' : 'light',
    }
    setSite(next)
    saveLocal('hk-preferences', { language: next.language, colorMode: next.colorMode })
  }

  function addToCart(id) {
    const card = cards.find((item) => item.id === id)
    const existing = cart.find((item) => item.id === id)
    if (!card || !isReservable(card) || existing?.qty >= Math.min(20,card.stock)) {
      flash(t.lowStockWarning)
      return
    }
    if (!existing && cart.length >= 20) { flash("Maximum 20 références par réservation."); return }
    const next = existing
      ? cart.map((item) => (item.id === id ? { ...item, qty: item.qty + 1 } : item))
      : [...cart, { id, qty: 1 }]
    setCart(next)
    saveLocal('kc-cart', next)
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.querySelectorAll('.cart-pill,.hk-dock button:last-child').forEach(el=>el.animate([{transform:'scale(1)'},{transform:'translateY(-5px) scale(1.16)',color:'var(--red)'},{transform:'scale(1)'}],{duration:480}))
    flash(t.productAdded)
  }

  function navigate(viewName) {
    setView(viewName)
    window.history.pushState(null, '', getViewPath(viewName))
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }

  function openCardPage(card) {
    setSelected(card)
    setView('cardDetail')
    window.history.pushState(null, '', getCardPath(card))
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }

  async function copyCardLink(card) {
    const url = `${window.location.origin}${getCardPath(card)}`
    try {
      if (!navigator.clipboard) throw new Error('clipboard')
      await navigator.clipboard.writeText(url)
      flash(t.linkCopied)
    } catch { flash(site.language === 'fr' ? 'Copie le lien dans la barre d’adresse.' : 'Copy the link from the address bar.') }
  }

  async function refreshAdminData() {
    const version = adminSessionVersion.current
    const [remoteCards, remoteReservations, remoteSellRequests, remoteJapanRequests, remoteCustomerNotes, remoteStockAlerts] = await Promise.all([
      fetchCards({ includePrivateNotes: true }),
      fetchReservations(),
      fetchSellRequests(),
      fetchJapanRequests(),
      fetchCustomerNotes(),
      fetchStockAlerts(),
    ])
    if (version !== adminSessionVersion.current) return
    if (Array.isArray(remoteCards)) {
      setCards(remoteCards)
      setSelected((current) => remoteCards.find((card) => card.id === current?.id) || remoteCards[0] || null)
      savePublicCards(remoteCards)
    }
    if (Array.isArray(remoteReservations)) setOrders(remoteReservations)
    if (Array.isArray(remoteSellRequests)) setSellRequests(remoteSellRequests)
    setJapanRequests(remoteJapanRequests || [])
    setCustomerNotes(remoteCustomerNotes || [])
    setStockAlerts(remoteStockAlerts || [])
  }

  async function unlockAdmin() {
    setIsAdminUnlocked(true)
    await refreshAdminData()
  }

  async function logoutAdmin() {
    clearAdminData()
    try { await signOutAdmin() } catch { flash('Déconnexion distante impossible. Réessaie.') }
  }

  function updateQty(id, qty) {
    const card = cards.find((item) => item.id === id)
    const next = cart
      .map((item) =>
        item.id === id ? { ...item, qty: Math.max(0, Math.min(20, qty, card?.stock ?? 0)) } : item,
      )
      .filter((item) => item.qty > 0)
    setCart(next)
    saveLocal('kc-cart', next)
  }

  function removeItem(id) {
    const next = cart.filter((item) => item.id !== id)
    setCart(next)
    saveLocal('kc-cart', next)
  }

  async function submitSellRequest(event) {
    event.preventDefault()
    if (submitLock.current) return
    if (!validCustomer(sellDraft) || sellDraft.cardList.trim().length < 3) { flash(site.language === 'fr' ? 'Vérifie tes coordonnées et la liste des cartes.' : 'Check your contact details and card list.'); return }
    submitLock.current = true
    setSending(true)
    try {
      const request = {
        ...sellDraft,
        id: `RACHAT-${crypto.randomUUID()}`,
        status: 'Nouvelle',
        date: new Date().toISOString().slice(0, 10),
      }
      const result = await submitRemoteSellRequest(request)
      if (!result.databaseSaved) {
        flash(result.message)
        return
      }
      if (isAdminUnlocked) setSellRequests((current) => [request, ...current])
      setSellDraft(defaultSellRequest)
      flash(t.requestSent)
    } catch { flash(t.reservationError) } finally { submitLock.current = false; setSending(false) }
  }

  async function submitJapanRequest(event) {
    event.preventDefault()
    if (submitLock.current) return
    if (!validCustomer(japanDraft) || japanDraft.cardList.trim().length < 3 || !Number.isFinite(Number(japanDraft.expectedPrice))) { flash(site.language === 'fr' ? 'Vérifie tes coordonnées, ta recherche et ton budget.' : 'Check your contact details, request and budget.'); return }
    submitLock.current = true
    setSending(true)
    try {
      if (Number(japanDraft.expectedPrice) < 100) {
        flash(site.language === 'fr' ? 'Le budget minimum est de 100 €.' : 'The minimum budget is €100.')
        return
      }
      const result = await createJapanRequest({...japanDraft,condition:[japanDraft.photo&&'Photo de référence '+japanDraft.photo,japanDraft.refCode,japanDraft.cert,japanDraft.until && 'Échéance '+japanDraft.until,japanDraft.condition].filter(Boolean).join(' · ')})
      if (!result.saved || !result.token) {
        flash(result.error?.message || 'Impossible d’enregistrer la recherche.')
        return
      }
      setJapanDraft(defaultJapanRequest)
      setJapanPrivateToken(result.token)
      setView('japanProposal')
      window.history.pushState(null, '', `/recherche-japon/${result.token}`)
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
      flash(site.language === 'fr' ? 'Recherche envoyée. Conserve ce lien privé.' : 'Request sent. Keep this private link.')
    } catch { flash(t.reservationError) } finally { submitLock.current = false; setSending(false) }
  }

  async function registerStockAlert(cardId, email) {
    const result = await createStockAlert(cardId, email)
    if (result.saved) flash(site.language === 'fr' ? 'Alerte de disponibilité enregistrée.' : 'Availability alert saved.')
    return result
  }

  async function checkout(event) {
    event.preventDefault()
    if (submitLock.current) return
    if (!validCustomer(checkoutDraft) || !checkoutDraft.message.trim() || checkoutDraft.message.length + messagePrefix(checkoutDraft.delivery).length > 2000) { flash(site.language === 'fr' ? 'Vérifie tes coordonnées et ton message.' : 'Check your contact details and message.'); return }
    if (checkoutDraft.inputCode?.trim() && !checkoutDraft.coupon) { flash('Vérifie le code promo ou efface-le avant de réserver.'); return }
    if (catalogState !== 'ready' || !validCart(cart, cards)) { flash(t.lowStockWarning); return }
    submitLock.current = true
    setSending(true)
    try {
      const lines = cart
        .map((item) => ({ ...item, card: cards.find((card) => card.id === item.id) }))
        .filter((item) => item.card)
      if (!lines.length) return

      const subtotal = deal(lines,checkoutDraft.rate).total
      const cartItems = lines.map((item) => ({
        id: item.card.id,
        name: item.card.name,
        set: item.card.set,
        rarity: item.card.rarity,
        type: item.card.type,
        condition: item.card.condition,
        language: item.card.language,
        grade: item.card.grade,
        color: item.card.color,
        price: item.card.price,
        qty: item.qty,
      }))
      const draftOrderId = `RESA-${crypto.randomUUID()}`
      const order = {
        id: draftOrderId,
        customer: checkoutDraft.fullName,
        email: checkoutDraft.email,
        phone: checkoutDraft.phone,
        message: messagePrefix(checkoutDraft.delivery)+checkoutDraft.message,
        coupon:checkoutDraft.coupon,
        lines: cartItems,
        total: subtotal,
        items: lines.reduce((sum, item) => sum + item.qty, 0),
        status: 'Nouvelle',
        reservedUntil: addHours(new Date(), site.reservationHours),
        paymentProvider: 'reservation',
        paymentNote: site.copy[site.language].paymentNote,
        date: new Date().toISOString().slice(0, 10),
      }
      const reservationResult = await submitReservation({
        reservation: order,
        sellerEmail: site.contactEmail,
        siteName: site.brandName,
      })
      if (!reservationResult.databaseSaved) {
        flash(reservationResult.message || t.reservationError)
        return
      }
      const nextOrder = {
        ...order,
        ...reservationResult.receipt,
        emailSent: Boolean(reservationResult.emailSent),
        notificationNote: '',
      }
      let nextCards = cards.map((card) => {
        const line = lines.find((item) => item.id === card.id)
        return line
          ? {
              ...card,
              status: card.stock > line.qty ? 'available' : 'reserved',
              reserved: card.stock <= line.qty,
              reservedUntil: card.stock > line.qty ? '' : nextOrder.reservedUntil,
              stock: Math.max(0, card.stock - line.qty),
            }
          : card
      })
      if (backendConfig.databaseEnabled && reservationResult.databaseSaved) {
        try {
          const remoteCards = await fetchCards()
          if (Array.isArray(remoteCards)) nextCards = remoteCards
        } catch { /* The reservation is confirmed even if refreshing the catalog fails. */ }
      }
      const receipt = reservationReceipt(nextOrder)
      const nextReceipts = [receipt, ...receipts].slice(0, 50)
      setCards(nextCards)
      savePublicCards(nextCards)
      if (isAdminUnlocked) refreshAdminData().catch(() => {})
      setReceipts(nextReceipts)
      setLastReservation(receipt)
      setCart([])
      setCheckoutDraft(defaultCheckout)
      saveLocal('hk-receipts', nextReceipts)
      saveLocal('kc-cart', [])
      flash(`${t.orderCreated} ${nextOrder.id}`)
      navigate('reservationSuccess')
    } catch { flash(t.reservationError) } finally { submitLock.current = false; setSending(false) }
  }

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)

  return (
    <div
      className="app-shell"
      data-theme={site.colorMode}
      style={{
        '--red': site.theme.red,
        '--ink': site.colorMode === 'dark' ? '#ded7cd' : site.theme.ink,
        '--paper': site.colorMode === 'dark' ? '#090b10' : site.theme.paper,
      }}
    >
      <Header
        view={view}
        setView={navigate}
        cartCount={cartCount}
        site={site}
        setLanguage={setLanguage}
        toggleColorMode={toggleColorMode}
      />
      {view!=='admin'&&<Club cards={cards} cart={cart}/>}
      {view!=='admin'&&<Cabinet cards={cards} openCardPage={openCardPage} navigate={navigate} view={view} count={cartCount} selected={selected} ready={catalogState==='ready'}/>}
      {catalogState !== 'ready' && view !== 'admin' && <div className="service-notice" role="status">{catalogState === 'loading' ? (site.language === 'fr' ? 'Chargement du catalogue…' : 'Loading the catalog…') : <>{site.language === 'fr' ? 'Les réservations sont momentanément indisponibles. Contacte-nous : ' : 'Reservations are temporarily unavailable. Contact us: '}<a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> <button type="button" onClick={() => window.location.reload()}>{site.language === 'fr' ? 'Réessayer' : 'Retry'}</button></>}</div>}
      {sending && <div className="service-notice" role="status">{site.language === 'fr' ? 'Envoi en cours…' : 'Sending…'}</div>}
      {view === 'notFound' && <main className="simple-page"><h1>{site.language === 'fr' ? 'Page introuvable' : 'Page not found'}</h1><button type="button" onClick={() => navigate('shop')}>{t.shop}</button></main>}
      {view === 'shop' && (
        <ShopView
          cards={cards}
          filteredCards={filteredCards}
          selected={selected}
          setSelected={setSelected}
          openCardPage={openCardPage}
          addToCart={addToCart}
          copyCardLink={copyCardLink}
          cart={cart}
          updateQty={updateQty}
          removeItem={removeItem}
          checkout={checkout}
          sending={sending}
          checkoutDraft={checkoutDraft}
          setCheckoutDraft={setCheckoutDraft}
          setView={navigate}
          filters={{
            setFilter, setSetFilter,
            query,
            setQuery,
            type,
            setType,
            rarity,
            setRarity,
            status: statusFilter,
            setStatus: setStatusFilter,
            sort: sortOrder,
            setSort: setSortOrder,
            language: languageFilter,
            setLanguageFilter,
            grade: gradeFilter,
            setGradeFilter,
            collectionTag,
            setCollectionTag,
            minPrice,
            setMinPrice,
            maxPrice,
            setMaxPrice,
            stockOnly,
            setStockOnly,
          }}
          site={site}
          t={t}
        />
      )}
      {view === 'home' && (
        <HomeView
          cards={cards}
          openCardPage={openCardPage}
          setView={navigate}
          site={site}
          t={t}
        />
      )}
      {view === 'cards' && (
        <CardsView
          cards={cards}
          openCardPage={openCardPage}
          addToCart={addToCart}
          copyCardLink={copyCardLink}
          site={site}
          t={t}
        />
      )}
      {view === 'arrivals' && (
        <CollectionPage
          title={site.language === 'fr' ? 'Arrivages et nouveautés' : 'New arrivals'}
          intro={site.language === 'fr'
            ? 'Les dernières cartes ajoutées à la vitrine, classées par date d’arrivée.'
            : 'Latest cards added to the showcase, sorted by arrival date.'}
          cards={arrivalCards}
          openCardPage={openCardPage}
          addToCart={addToCart}
          copyCardLink={copyCardLink}
          site={site}
          t={t}
        />
      )}
      {view === 'cardDetail' && (
        <CardDetailPage key={selected?.id}
          card={selected}
          cards={cards}
          addToCart={addToCart}
          setView={navigate}
          site={site}
          t={t}
          copyCardLink={copyCardLink}
          onStockAlert={registerStockAlert}
          onOpenCard={openCardPage}
        />
      )}
      {view === 'reservationSuccess' && (
        <ReservationSuccessPage
          reservation={lastReservation}
          setView={navigate}
          site={site}
          t={t}
        />
      )}
      {view === 'japanese' && (
        <CollectionPage
          title={site.copy[site.language].japaneseTitle}
          intro={site.copy[site.language].japaneseIntro}
          cards={japaneseCards}
          openCardPage={openCardPage}
          addToCart={addToCart}
          copyCardLink={copyCardLink}
          site={site}
          t={t}
        />
      )}
      {view === 'highlights' && (
        <CollectionPage
          title={site.copy[site.language].highlightsTitle}
          intro={site.language === 'fr' ? 'Les cartes disponibles sélectionnées par HoloKira.' : 'Available cards handpicked by HoloKira.'}
          cards={highlightCards}
          openCardPage={openCardPage}
          addToCart={addToCart}
          copyCardLink={copyCardLink}
          site={site}
          t={t}
        />
      )}
      {view === 'graded' && (
        <CollectionPage
          title={site.copy[site.language].gradedTitle}
          intro={site.copy[site.language].gradedIntro}
          cards={gradedCards}
          openCardPage={openCardPage}
          addToCart={addToCart}
          copyCardLink={copyCardLink}
          site={site}
          t={t}
        />
      )}
      {view === 'vintageJapanese' && (
        <CollectionPage
          title={site.copy[site.language].vintageJapaneseTitle}
          intro={site.copy[site.language].vintageJapaneseIntro}
          cards={vintageJapaneseCards.length ? vintageJapaneseCards : japaneseCards}
          openCardPage={openCardPage}
          addToCart={addToCart}
          copyCardLink={copyCardLink}
          site={site}
          t={t}
        />
      )}
      {view === 'seoVintage' && (
        <CollectionPage
          title="Cartes Pokémon japonaises vintage"
          intro="Sélection de cartes japonaises anciennes, Expansion Sheet, promos et pièces vintage avec photos réelles."
          cards={seoVintageCards}
          openCardPage={openCardPage}
          addToCart={addToCart}
          copyCardLink={copyCardLink}
          site={site}
          t={t}
        />
      )}
      {view === 'seoPromo' && (
        <CollectionPage
          title="Cartes Pokémon promo japonaises"
          intro="Promos japonaises, éditions spéciales, CoroCoro, Quick Starter Gift et cartes événementielles."
          cards={seoPromoCards}
          openCardPage={openCardPage}
          addToCart={addToCart}
          copyCardLink={copyCardLink}
          site={site}
          t={t}
        />
      )}
      {view === 'seoVending' && (
        <CollectionPage
          title="Cartes Pokémon Vending Series"
          intro="Cartes Expansion Sheet et Vending Series japonaises, appréciées pour leurs illustrations et leur format historique."
          cards={seoVendingCards}
          openCardPage={openCardPage}
          addToCart={addToCart}
          copyCardLink={copyCardLink}
          site={site}
          t={t}
        />
      )}
      {view === 'seoDracaufeu' && (
        <CollectionPage
          title="Cartes Pokémon Dracaufeu"
          intro="Dracaufeu, Charizard et Lizardon : promos japonaises, cartes modernes et pièces de collection."
          cards={seoDracaufeuCards}
          openCardPage={openCardPage}
          addToCart={addToCart}
          copyCardLink={copyCardLink}
          site={site}
          t={t}
        />
      )}
      {view === 'seoPikachu' && (
        <CollectionPage title="Cartes Pokémon Pikachu japonaises" intro="Les cartes Pikachu actuellement présentes au catalogue, avec photos réelles et état indiqué." cards={seoPikachuCards} openCardPage={openCardPage} addToCart={addToCart} copyCardLink={copyCardLink} site={site} t={t} />
      )}
      {guides[view]&&<>{view==='archive'&&<Archive cards={cards}/>}<CollectionPage title={guides[view][1]} intro="Photographies des exemplaires et passeports de collection." cards={collectionCards(view,cards)} openCardPage={openCardPage} addToCart={addToCart} copyCardLink={copyCardLink} site={site} t={t}/></>}
      {view === 'seoMew' && (
        <CollectionPage title="Cartes Pokémon Mew japonaises" intro="Les cartes Mew actuellement présentes au catalogue HoloKira." cards={seoMewCards} openCardPage={openCardPage} addToCart={addToCart} copyCardLink={copyCardLink} site={site} t={t} />
      )}
      {view === 'seoStarters' && (
        <CollectionPage title="Cartes Pokémon starters japonais" intro="Bulbizarre, Salamèche, Carapuce et leurs évolutions présents dans le catalogue." cards={seoStartersCards} openCardPage={openCardPage} addToCart={addToCart} copyCardLink={copyCardLink} site={site} t={t} />
      )}
      {view === 'sell' && (
        <InfoPage
          type="sell"
          site={site}
          t={t}
          sellDraft={sellDraft}
          setSellDraft={setSellDraft}
          submitSellRequest={submitSellRequest}
          sending={sending}
        />
      )}
      {view === 'japanSourcing' && (
        <JapanSourcingPage
          draft={japanDraft}
          setDraft={setJapanDraft}
          submitRequest={submitJapanRequest}
          sending={sending}
          site={site}
          t={t}
        />
      )}
      {view === 'japanProposal' && <JapanProposalPage key={japanPrivateToken} token={japanPrivateToken} setView={navigate} site={site} />}
      {view === 'about' && <InfoPage type="about" site={site} t={t} />}
      {view === 'contact' && <InfoPage type="contact" site={site} t={t} />}
      {view === 'legal' && <InfoPage type="legal" site={site} t={t} />}
      {view === 'orders' && <OrdersView orders={receipts} site={site} t={t} />}
      {view === 'admin' && !isAdminUnlocked && (
        <AdminLogin
          site={site}
          t={t}
          loginAdmin={unlockAdmin}
        />
      )}
      {view === 'admin' && isAdminUnlocked && (
        <AdminView
          cards={cards}
          orders={orders}
          sellRequests={sellRequests}
          japanRequests={japanRequests}
          customerNotes={customerNotes}
          stockAlerts={stockAlerts}
          persistCards={persistCards}
          removeCardById={removeCardById}
          site={site}
          setSite={setSite}
          t={t}
          logoutAdmin={logoutAdmin}
          backendConfig={backendConfig}
          refreshAdminData={refreshAdminData}
        />
      )}
      {view !== 'admin' && <Consent view={view} selected={selected}/>}
      {view !== 'admin' && <SiteFooter site={site} setView={navigate} t={t} />}
      <Toast toast={toast} />
    </div>
  )
}

export default App
