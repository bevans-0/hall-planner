import type { TradingHallState } from '../types';
import { uid } from '../utils/hallHelpers';

export const STARTER_HALL_PRESET: TradingHallState = {
  hallName: 'Main Survival Trading Hall',
  bays: [
    {
      id: uid('bay'),
      name: 'Bay 1 · Core Enchanting (4-Swapper)',
      capacity: 4,
      slots: [
        {
          id: uid('vil'),
          professionId: 'librarian',
          nickname: 'Mending + Unbreaking',
          placed: true,
          cured: true,
          trades: [
            { id: uid('tr'), label: 'Mending', kind: 'enchantment', refId: 'mending', priceNote: '1 Em' },
            { id: uid('tr'), label: 'Unbreaking III', kind: 'enchantment', refId: 'unbreaking-3', priceNote: '1 Em' },
          ],
        },
        {
          id: uid('vil'),
          professionId: 'librarian',
          nickname: 'Efficiency V',
          placed: true,
          cured: true,
          trades: [
            { id: uid('tr'), label: 'Efficiency V', kind: 'enchantment', refId: 'efficiency-5', priceNote: '5 Em' },
          ],
        },
        {
          id: uid('vil'),
          professionId: 'librarian',
          nickname: 'Fortune III',
          placed: false,
          cured: false,
          trades: [
            { id: uid('tr'), label: 'Fortune III', kind: 'enchantment', refId: 'fortune-3', priceNote: '11–39 Em' },
          ],
        },
        {
          id: uid('vil'),
          professionId: 'librarian',
          nickname: 'Silk Touch',
          placed: false,
          cured: false,
          trades: [
            { id: uid('tr'), label: 'Silk Touch', kind: 'enchantment', refId: 'silk-touch', priceNote: '5–19 Em' },
          ],
        },
      ],
    },
    {
      id: uid('bay'),
      name: 'Bay 2 · Armor & Combat (4-Swapper)',
      capacity: 4,
      slots: [
        {
          id: uid('vil'),
          professionId: 'librarian',
          nickname: 'Protection IV',
          placed: true,
          cured: false,
          trades: [
            { id: uid('tr'), label: 'Protection IV', kind: 'enchantment', refId: 'protection-4', priceNote: '14–52 Em' },
          ],
        },
        {
          id: uid('vil'),
          professionId: 'librarian',
          nickname: 'Feather Falling IV',
          placed: false,
          cured: false,
          trades: [
            { id: uid('tr'), label: 'Feather Falling IV', kind: 'enchantment', refId: 'feather-falling-4', priceNote: '14–52 Em' },
          ],
        },
        {
          id: uid('vil'),
          professionId: 'librarian',
          nickname: 'Sharpness V',
          placed: false,
          cured: false,
          trades: [
            { id: uid('tr'), label: 'Sharpness V', kind: 'enchantment', refId: 'sharpness-5', priceNote: '17–64 Em' },
          ],
        },
        {
          id: uid('vil'),
          professionId: 'librarian',
          nickname: 'Looting III',
          placed: false,
          cured: false,
          trades: [
            { id: uid('tr'), label: 'Looting III', kind: 'enchantment', refId: 'looting-3', priceNote: '11–39 Em' },
          ],
        },
      ],
    },
    {
      id: uid('bay'),
      name: 'Bay 3 · Gear Smiths (3-Swapper)',
      capacity: 3,
      slots: [
        {
          id: uid('vil'),
          professionId: 'armorer',
          nickname: 'Diamond Armor',
          placed: true,
          cured: true,
          trades: [
            { id: uid('tr'), label: 'Diamond Helmet (Ench.)', kind: 'trade', refId: 'armorer-diamond-helmet', priceNote: '1 Em' },
            { id: uid('tr'), label: 'Diamond Chestplate (Ench.)', kind: 'trade', refId: 'armorer-diamond-chestplate', priceNote: '1 Em' },
          ],
        },
        {
          id: uid('vil'),
          professionId: 'toolsmith',
          nickname: 'Diamond Tools',
          placed: false,
          cured: false,
          trades: [
            { id: uid('tr'), label: 'Diamond Pickaxe (Ench.)', kind: 'trade', refId: 'toolsmith-diamond-pickaxe', priceNote: '13–27 Em' },
          ],
        },
        {
          id: uid('vil'),
          professionId: 'weaponsmith',
          nickname: 'Diamond Weapons',
          placed: false,
          cured: false,
          trades: [
            { id: uid('tr'), label: 'Diamond Sword (Ench.)', kind: 'trade', refId: 'weaponsmith-diamond-sword', priceNote: '13–27 Em' },
          ],
        },
      ],
    },
    {
      id: uid('bay'),
      name: 'Bay 4 · Emerald & Food (2-Swapper)',
      capacity: 2,
      slots: [
        {
          id: uid('vil'),
          professionId: 'fletcher',
          nickname: 'Stick Trader',
          placed: true,
          cured: true,
          trades: [
            { id: uid('tr'), label: 'Stick -> Emerald', kind: 'trade', refId: 'fletcher-stick', priceNote: '1 Stick -> 1 Em' },
          ],
        },
        {
          id: uid('vil'),
          professionId: 'farmer',
          nickname: 'Golden Carrots',
          placed: false,
          cured: false,
          trades: [
            { id: uid('tr'), label: 'Golden Carrot', kind: 'trade', refId: 'farmer-golden-carrot', priceNote: '3 Em -> 3 Carrots' },
          ],
        },
      ],
    },
    {
      id: uid('bay'),
      name: 'Bay 5 · Cleric Station (1-Slot)',
      capacity: 1,
      slots: [
        {
          id: uid('vil'),
          professionId: 'cleric',
          nickname: 'Ender Pearls & XP',
          placed: false,
          cured: false,
          trades: [
            { id: uid('tr'), label: 'Ender Pearl', kind: 'trade', refId: 'cleric-ender-pearl', priceNote: '5 Em -> 1 Pearl' },
            { id: uid('tr'), label: "Bottle o' Enchanting", kind: 'trade', refId: 'cleric-exp-bottle', priceNote: '3 Em -> 1 Bottle' },
          ],
        },
      ],
    },
  ],
};

export const BLANK_HALL_PRESET: TradingHallState = {
  hallName: 'New Trading Hall',
  bays: [],
};
