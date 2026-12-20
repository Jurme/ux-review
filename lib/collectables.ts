export type Collectable = {
  id: string
  number: string
  name: string
  rarity: "Legendary" | "Epic" | "Rare" | "Uncommon"
  src: string
}

export const COLLECTABLES: Collectable[] = [
  { id: "001", number: "#001", name: "Steve Jobs", rarity: "Legendary", src: "/collectables/001.webp" },
  { id: "002", number: "#002", name: "Hayao Miyazaki", rarity: "Epic", src: "/collectables/002.webp" },
  { id: "003", number: "#003", name: "Coco Chanel", rarity: "Rare", src: "/collectables/003.webp" },
  { id: "004", number: "#004", name: "Albert Einstein", rarity: "Uncommon", src: "/collectables/004.webp" },
  { id: "005", number: "#005", name: "Leonardo da Vinci", rarity: "Rare", src: "/collectables/005.webp" },
  { id: "006", number: "#006", name: "Margaret Hamilton", rarity: "Epic", src: "/collectables/006.webp" },
  { id: "007", number: "#007", name: "Walt Disney", rarity: "Legendary", src: "/collectables/007.webp" },
  { id: "008", number: "#008", name: "Jony Ive", rarity: "Uncommon", src: "/collectables/008.webp" },
  { id: "009", number: "#009", name: "Indra Nooyi", rarity: "Epic", src: "/collectables/009.webp" },
  { id: "010", number: "#010", name: "Alan Turing", rarity: "Rare", src: "/collectables/010.webp" },
  { id: "011", number: "#011", name: "Frida Kahlo", rarity: "Uncommon", src: "/collectables/011.webp" },
  { id: "012", number: "#012", name: "Piet Mondrian", rarity: "Rare", src: "/collectables/012.webp" },
  { id: "013", number: "#013", name: "Banksy", rarity: "Epic", src: "/collectables/013.webp" },
  { id: "014", number: "#014", name: "Hideo Kojima", rarity: "Legendary", src: "/collectables/014.webp" },
  { id: "015", number: "#015", name: "Mies van der Rohe", rarity: "Uncommon", src: "/collectables/015.webp" },
  { id: "016", number: "#016", name: "Marie Curie", rarity: "Rare", src: "/collectables/016.webp" },
  { id: "017", number: "#017", name: "Nelson Mandela", rarity: "Epic", src: "/collectables/017.webp" },
  { id: "018", number: "#018", name: "Ada Lovelace", rarity: "Uncommon", src: "/collectables/018.webp" },
  { id: "019", number: "#019", name: "Prince", rarity: "Legendary", src: "/collectables/019.webp" },
  { id: "020", number: "#020", name: "David Bowie", rarity: "Rare", src: "/collectables/020.webp" },
]

export const COLLECTABLE_IDS = new Set(COLLECTABLES.map((card) => card.id))

export function cardsEarned(reviewCount: number) {
  return Math.min(COLLECTABLES.length, Math.floor(Math.max(0, reviewCount) / 10))
}
