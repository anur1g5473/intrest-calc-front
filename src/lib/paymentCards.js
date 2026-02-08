const STORAGE_KEY = "ll_payment_cards";
const SELECTED_KEY = "ll_selected_card_id";

export const DEFAULT_CARDS = [
  {
    id: "card_sbi_5647",
    bank: "State Bank of India",
    brand: "Visa",
    cardholderName: "Primary User",
    last4: "5647",
    expiry: "09/29",
  },
  {
    id: "card_icici_7653",
    bank: "ICICI Bank",
    brand: "Mastercard",
    cardholderName: "Primary User",
    last4: "7653",
    expiry: "06/28",
  },
];

export function loadCards() {
  if (typeof window === "undefined") return DEFAULT_CARDS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CARDS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_CARDS;
  } catch {
    return DEFAULT_CARDS;
  }
}

export function saveCards(cards) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
}

export function getSelectedCardId() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(SELECTED_KEY);
}

export function saveSelectedCardId(cardId) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SELECTED_KEY, cardId);
}

export function getMaskedCard(card) {
  if (!card) return "************";
  return `************${card.last4}`;
}

export function getBrandLabel(card) {
  return card?.brand || "Card";
}
