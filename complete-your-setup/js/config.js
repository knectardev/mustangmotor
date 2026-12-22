/* Everything the business would want to change lives here. */
window.CONFIG = {
  /* PLACEHOLDER amounts. Parts in the setup : total dollars off. */
  tiers: { 1: 0, 2: 50, 3: 120, 4: 200, 5: 250 },

  /* Bikes in the demo. pack:false shows what happens when a bike has too few matching parts. */
  bikes: {
    flhx23: { make: 'Harley-Davidson', year: '2023', model: 'FLHX Street Glide', short: '2023 Street Glide', pack: true },
    rh23:   { make: 'Harley-Davidson', year: '2023', model: 'RH975 Nightster', short: '2023 Nightster', pack: false }
  },

  /* Slots = places on the bike. One product per slot. */
  slots: {
    seat:      { name: 'Seat',                 products: ['seat'] },
    backrest:  { name: 'Driver backrest',      products: ['backrest'] },
    passenger: { name: 'Passenger backrest',   products: ['wrap', 'sissy'] },
    lids:      { name: 'Saddlebag lid covers', products: ['lids'] },
    tplid:     { name: 'Tour-Pak lid cover',   products: ['tplid'] }
  },

  products: {
    seat:     { slot: 'seat', name: 'Seat', title: 'Super Touring One-Piece Seat', options: ['Type', 'Pattern', 'Thread'], hero: '26985.jpg',
                h: 'Start with the seat', why: 'One piece, two up. It sits the rider 1.75 in farther back than stock and has the backrest receiver built in.' },
    backrest: { slot: 'backrest', name: 'Driver backrest', title: 'Super Touring Driver Backrest', options: ['', 'Pattern', 'Thread'], hero: '26988.jpg',
                h: 'Add a driver backrest', why: 'Drops into the receiver already in your seat. Adjusts, and lifts out when you don\'t want it.' },
    wrap:     { slot: 'passenger', name: 'Arm-rest backrest', title: 'Extended Arm Wrap-Around Backrest', options: ['', 'Pattern', 'Thread'], hero: '31100.jpg',
                h: 'Give your passenger support', why: 'Your passenger gets a full backrest with arm rests on both sides.' },
    sissy:    { slot: 'passenger', name: 'Sissy bar pad', title: 'Sissy Bar Pad', options: ['', 'Pattern', 'Thread'], hero: '32361.jpg',
                h: 'Give your passenger support', why: 'A 12 in by 9 in pad for the sissy bar behind your passenger.' },
    lids:     { slot: 'lids', name: 'Saddlebag lid covers', title: 'Saddlebag Lid Covers, pair', options: ['', 'Pattern', 'Thread'], hero: '31096.jpg',
                h: 'Cover the saddlebag lids', why: 'Padded covers for both lids, stitched to match the seat.' },
    tplid:    { slot: 'tplid', name: 'Tour-Pak lid cover', title: 'Tour-Pak Lid Cover', options: ['', 'Finish', 'Thread'], hero: '29329.jpg',
                h: 'Cover the Tour-Pak lid', why: 'Finishes the box behind your passenger\'s backrest.' }
  },

  threads: { 'Black': '#6B625D', 'American Beauty': '#E0503A', 'Gun Metal Gray': '#A9ADB1', 'Sky Blue': '#6FB7E6',
             'Mandarin Orange': '#F39A35', 'Forest Green': '#4E9A68', 'Dark Cherry': '#A3364A', 'Toast': '#C79A68' },

  /* Live photos that show more than the part itself. */
  captions: { '24278.jpg': 'Shown with backrests and lid covers, each sold separately.' },

  /* Nearest pattern when a product has no exact match for the seat. */
  patternMatch: { sissy: { 'Deluxe Diamond': 'Double Diamond' } }
};
