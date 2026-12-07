import type { Product } from './types'

/** The member's own product from the scan + review activity. Never on the shelf. */
export const LEAD_IN_PRODUCT: Product = { id: 'cactus-cola', name: 'Cactus Cola', icon: '🥤', rating: 3.7 }

const p = (id: string, name: string, icon: string, rating: number): Product => ({ id, name, icon, rating })

/**
 * Mr. Winks' shelf. Ratings are unique and never end in .0 or .5,
 * so a shelf card can never tie another card or a member's half-step rating.
 */
export const PRODUCTS: readonly Product[] = [
  p('beef-jerky', 'Beef Jerky', '🥩', 1.2),
  p('tumbleweed-tea', 'Tumbleweed Tea', '🍵', 1.6),
  p('boot-polish', 'Boot Polish', '🥾', 1.8),
  p('salt-crackers', 'Salt Crackers', '🍘', 2.1),
  p('lamp-oil', 'Lamp Oil', '🪔', 2.3),
  p('canned-sardines', 'Canned Sardines', '🐟', 2.6),
  p('saddle-soap', 'Saddle Soap', '🧼', 2.7),
  p('prairie-beans', 'Prairie Beans', '🫘', 2.9),
  p('pickled-eggs', 'Pickled Eggs', '🥚', 3.1),
  p('frontier-coffee', 'Frontier Coffee', '☕', 3.2),
  p('wool-socks', 'Wool Socks', '🧦', 3.3),
  p('corn-bread-mix', 'Cornbread Mix', '🌽', 3.4),
  p('trail-mix', 'Trail Mix', '🥜', 3.6),
  p('sarsaparilla', 'Sarsaparilla', '🍺', 3.8),
  p('honey-jar', 'Honey Jar', '🍯', 3.9),
  p('peppermint-sticks', 'Peppermint Sticks', '🍬', 4.1),
  p('cowboy-hat', 'Cowboy Hat', '🤠', 4.2),
  p('apple-pie', 'Apple Pie', '🥧', 4.3),
  p('fiddle', 'Fiddle', '🎻', 4.4),
  p('desert-postcard', 'Desert Postcard', '🏜️', 4.6),
  p('cast-iron-skillet', 'Cast-Iron Skillet', '🍳', 4.7),
  p('lucky-clover', 'Lucky Clover', '🍀', 4.8),
  p('maple-candy', 'Maple Candy', '🍁', 2.4),
  p('fresh-bread', 'Fresh Bread', '🍞', 4.9),
]
