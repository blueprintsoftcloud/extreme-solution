// Run: node seedBrands.js
require('dotenv').config();
const mongoose = require('mongoose');
const Brand = require('./models/Brand');

const brands = [
  {
    name: 'Samsung',
    models: [
      // Galaxy A series
      'Galaxy A05', 'Galaxy A05s', 'Galaxy A06', 'Galaxy A14', 'Galaxy A15',
      'Galaxy A15 5G', 'Galaxy A24', 'Galaxy A25', 'Galaxy A25 5G', 'Galaxy A34',
      'Galaxy A35', 'Galaxy A54', 'Galaxy A55', 'Galaxy A73',
      // Galaxy M series
      'Galaxy M05', 'Galaxy M14', 'Galaxy M14 5G', 'Galaxy M15', 'Galaxy M15 5G',
      'Galaxy M34', 'Galaxy M35', 'Galaxy M35 5G', 'Galaxy M54', 'Galaxy M55',
      // Galaxy F series
      'Galaxy F14', 'Galaxy F15', 'Galaxy F34', 'Galaxy F55',
      // Galaxy S series
      'Galaxy S22', 'Galaxy S22+', 'Galaxy S22 Ultra',
      'Galaxy S23', 'Galaxy S23+', 'Galaxy S23 Ultra',
      'Galaxy S24', 'Galaxy S24+', 'Galaxy S24 Ultra',
      'Galaxy S24 FE',
      // Galaxy Z series
      'Galaxy Z Fold 5', 'Galaxy Z Fold 6', 'Galaxy Z Flip 5', 'Galaxy Z Flip 6',
      // Older popular models
      'Galaxy A12', 'Galaxy A13', 'Galaxy A22', 'Galaxy A23', 'Galaxy A31',
      'Galaxy A32', 'Galaxy A33', 'Galaxy A50', 'Galaxy A50s', 'Galaxy A51',
      'Galaxy A52', 'Galaxy A52s', 'Galaxy A71', 'Galaxy A72',
      'Galaxy M21', 'Galaxy M31', 'Galaxy M32', 'Galaxy M51',
      'Galaxy J2', 'Galaxy J4', 'Galaxy J6', 'Galaxy J7', 'Galaxy J8',
      'Galaxy Note 10', 'Galaxy Note 20', 'Galaxy Note 20 Ultra',
    ],
  },
  {
    name: 'Apple',
    models: [
      'iPhone 6', 'iPhone 6s', 'iPhone 6s Plus',
      'iPhone 7', 'iPhone 7 Plus',
      'iPhone 8', 'iPhone 8 Plus',
      'iPhone X', 'iPhone XR', 'iPhone XS', 'iPhone XS Max',
      'iPhone 11', 'iPhone 11 Pro', 'iPhone 11 Pro Max',
      'iPhone 12', 'iPhone 12 Mini', 'iPhone 12 Pro', 'iPhone 12 Pro Max',
      'iPhone 13', 'iPhone 13 Mini', 'iPhone 13 Pro', 'iPhone 13 Pro Max',
      'iPhone 14', 'iPhone 14 Plus', 'iPhone 14 Pro', 'iPhone 14 Pro Max',
      'iPhone 15', 'iPhone 15 Plus', 'iPhone 15 Pro', 'iPhone 15 Pro Max',
      'iPhone 16', 'iPhone 16 Plus', 'iPhone 16 Pro', 'iPhone 16 Pro Max',
      'iPhone SE (2nd Gen)', 'iPhone SE (3rd Gen)',
    ],
  },
  {
    name: 'Oppo',
    models: [
      // A series
      'A1k', 'A3', 'A3 Pro', 'A3x', 'A5', 'A5s',
      'A9', 'A11k', 'A12', 'A15', 'A15s', 'A16', 'A16s', 'A16k',
      'A17', 'A17k', 'A18', 'A31', 'A33', 'A37', 'A38', 'A53', 'A54',
      'A55', 'A57', 'A57s', 'A58', 'A74', 'A76', 'A77', 'A77s',
      'A78', 'A79', 'A91', 'A92', 'A93', 'A95', 'A96', 'A97', 'A98',
      // Reno series
      'Reno 5', 'Reno 5 Pro', 'Reno 6', 'Reno 6 Pro', 'Reno 7',
      'Reno 7 Pro', 'Reno 8', 'Reno 8 Pro', 'Reno 8T',
      'Reno 10', 'Reno 10 Pro', 'Reno 10 Pro+',
      'Reno 11', 'Reno 11 Pro', 'Reno 11F', 'Reno 12', 'Reno 12 Pro',
      // Find series
      'Find X3 Pro', 'Find X5', 'Find X5 Pro', 'Find X6 Pro', 'Find X7',
      // F series
      'F11', 'F11 Pro', 'F17', 'F17 Pro', 'F19', 'F19 Pro', 'F21 Pro',
      'F23', 'F25 Pro', 'F27 Pro',
    ],
  },
  {
    name: 'Vivo',
    models: [
      // Y series
      'Y01', 'Y01A', 'Y02', 'Y02s', 'Y02t', 'Y02A',
      'Y11', 'Y12', 'Y12s', 'Y12G', 'Y15', 'Y15A', 'Y15s',
      'Y16', 'Y17s', 'Y18', 'Y18e', 'Y19', 'Y20', 'Y20A', 'Y20G',
      'Y21', 'Y21A', 'Y21e', 'Y21G', 'Y21s', 'Y21T',
      'Y22', 'Y22s', 'Y27', 'Y27s', 'Y28', 'Y29', 'Y29s',
      'Y33', 'Y33s', 'Y33e', 'Y35', 'Y36', 'Y36 5G',
      'Y50', 'Y51', 'Y51A', 'Y52', 'Y52s', 'Y53s',
      'Y55', 'Y55s', 'Y56', 'Y72', 'Y73', 'Y75', 'Y75s', 'Y76', 'Y77',
      // V series
      'V20', 'V20 Pro', 'V20 SE', 'V21', 'V21e', 'V23', 'V23e',
      'V25', 'V25 Pro', 'V25e', 'V27', 'V27 Pro', 'V27e',
      'V29', 'V29 Pro', 'V29e', 'V30', 'V30 Pro', 'V30e',
      'V40', 'V40 Pro', 'V40 Lite',
      // X series
      'X50 Pro', 'X60 Pro', 'X70 Pro', 'X80 Pro', 'X90 Pro', 'X100 Pro',
      // T series
      'T1', 'T1 Pro', 'T1x', 'T2', 'T2 Pro', 'T2x', 'T3',
    ],
  },
  {
    name: 'Realme',
    models: [
      // C series
      'C1', 'C2', 'C3', 'C11', 'C12', 'C15', 'C17', 'C20', 'C21', 'C21Y',
      'C25', 'C25s', 'C25Y', 'C30', 'C30s', 'C31', 'C33', 'C33s', 'C35',
      'C51', 'C53', 'C55', 'C65', 'C67', 'C67 5G',
      // Number series
      '3', '5', '5i', '5 Pro', '6', '6 Pro', '6i', '6s',
      '7', '7 Pro', '7i', '8', '8 Pro', '8i', '8s',
      '9', '9 Pro', '9 Pro+', '9i', '9 SE', '9 Speed',
      '10', '10 Pro', '10 Pro+', '10s', '10T',
      '11', '11 Pro', '11 Pro+', '11x', '11s',
      '12', '12 Pro', '12 Pro+', '12x', '12+',
      // GT series
      'GT Neo 3', 'GT Neo 5', 'GT 6', 'GT 6T',
      // Narzo series
      'Narzo 20', 'Narzo 20A', 'Narzo 20 Pro', 'Narzo 30', 'Narzo 30A',
      'Narzo 30 Pro', 'Narzo 50', 'Narzo 50A', 'Narzo 50A Prime',
      'Narzo 50i', 'Narzo 50i Prime', 'Narzo 60', 'Narzo 60x',
      'Narzo N53', 'Narzo N55', 'Narzo N65',
    ],
  },
  {
    name: 'Xiaomi',
    models: [
      'Xiaomi 11 Lite NE', 'Xiaomi 11T', 'Xiaomi 12', 'Xiaomi 12 Pro',
      'Xiaomi 13', 'Xiaomi 13 Pro', 'Xiaomi 13C', 'Xiaomi 13T', 'Xiaomi 13T Pro',
      'Xiaomi 14', 'Xiaomi 14 Pro', 'Xiaomi 14 Ultra',
    ],
  },
  {
    name: 'Redmi',
    models: [
      // Redmi A series
      'Redmi A1', 'Redmi A1+', 'Redmi A2', 'Redmi A2+', 'Redmi A3', 'Redmi A3x',
      // Redmi number series
      'Redmi 9', 'Redmi 9A', 'Redmi 9B', 'Redmi 9C', 'Redmi 9i', 'Redmi 9 Power',
      'Redmi 10', 'Redmi 10A', 'Redmi 10C', 'Redmi 10 Power',
      'Redmi 11 Prime', 'Redmi 11 Prime 5G',
      'Redmi 12', 'Redmi 12C', 'Redmi 12 5G',
      'Redmi 13', 'Redmi 13C', 'Redmi 13C 5G', 'Redmi 13 5G',
      'Redmi 14C', 'Redmi 14C 5G',
      // Redmi Note series
      'Redmi Note 9', 'Redmi Note 9 Pro', 'Redmi Note 9 Pro Max', 'Redmi Note 9s',
      'Redmi Note 10', 'Redmi Note 10 Pro', 'Redmi Note 10 Pro Max', 'Redmi Note 10s', 'Redmi Note 10T',
      'Redmi Note 11', 'Redmi Note 11 Pro', 'Redmi Note 11 Pro+', 'Redmi Note 11s', 'Redmi Note 11T',
      'Redmi Note 12', 'Redmi Note 12 Pro', 'Redmi Note 12 Pro+', 'Redmi Note 12 Turbo', 'Redmi Note 12 5G',
      'Redmi Note 13', 'Redmi Note 13 Pro', 'Redmi Note 13 Pro+', 'Redmi Note 13 5G',
      'Redmi Note 14', 'Redmi Note 14 Pro', 'Redmi Note 14 Pro+',
    ],
  },
  {
    name: 'POCO',
    models: [
      'POCO C31', 'POCO C40', 'POCO C50', 'POCO C51', 'POCO C55', 'POCO C65',
      'POCO M2', 'POCO M2 Pro', 'POCO M2 Reloaded',
      'POCO M3', 'POCO M3 Pro', 'POCO M4', 'POCO M4 Pro', 'POCO M4 Pro 5G',
      'POCO M5', 'POCO M5s', 'POCO M6', 'POCO M6 Pro', 'POCO M6 Pro 5G',
      'POCO X2', 'POCO X3', 'POCO X3 Pro', 'POCO X3 GT', 'POCO X3 NFC',
      'POCO X4 Pro', 'POCO X4 GT', 'POCO X5', 'POCO X5 Pro',
      'POCO X6', 'POCO X6 Pro', 'POCO X6 Neo',
      'POCO F1', 'POCO F2 Pro', 'POCO F3', 'POCO F3 GT',
      'POCO F4', 'POCO F4 GT', 'POCO F5', 'POCO F5 Pro', 'POCO F6', 'POCO F6 Pro',
    ],
  },
  {
    name: 'OnePlus',
    models: [
      'OnePlus 6', 'OnePlus 6T',
      'OnePlus 7', 'OnePlus 7 Pro', 'OnePlus 7T', 'OnePlus 7T Pro',
      'OnePlus 8', 'OnePlus 8 Pro', 'OnePlus 8T',
      'OnePlus 9', 'OnePlus 9 Pro', 'OnePlus 9R', 'OnePlus 9RT',
      'OnePlus 10 Pro', 'OnePlus 10R', 'OnePlus 10T',
      'OnePlus 11', 'OnePlus 11R', 'OnePlus 12', 'OnePlus 12R',
      'OnePlus Nord', 'OnePlus Nord CE', 'OnePlus Nord CE 2', 'OnePlus Nord CE 2 Lite',
      'OnePlus Nord CE 3', 'OnePlus Nord CE 3 Lite', 'OnePlus Nord CE 4',
      'OnePlus Nord 2', 'OnePlus Nord 2T', 'OnePlus Nord 3', 'OnePlus Nord 4',
      'OnePlus Nord N10', 'OnePlus Nord N20 SE', 'OnePlus Nord N30 SE',
    ],
  },
  {
    name: 'Motorola',
    models: [
      // Moto E series
      'Moto E6s', 'Moto E7', 'Moto E7 Power', 'Moto E7i Power',
      'Moto E13', 'Moto E14', 'Moto E22', 'Moto E22s', 'Moto E32', 'Moto E32s',
      'Moto E40', 'Moto E50',
      // Moto G series
      'Moto G04', 'Moto G04s', 'Moto G14', 'Moto G24', 'Moto G24 Power',
      'Moto G34', 'Moto G34 5G', 'Moto G54', 'Moto G54 5G', 'Moto G64',
      'Moto G64 5G', 'Moto G84', 'Moto G85',
      'Moto G Power (2021)', 'Moto G Power (2022)', 'Moto G Stylus',
      // Moto Edge series
      'Moto Edge 20', 'Moto Edge 20 Pro', 'Moto Edge 20 Fusion',
      'Moto Edge 30', 'Moto Edge 30 Pro', 'Moto Edge 30 Fusion', 'Moto Edge 30 Neo',
      'Moto Edge 40', 'Moto Edge 40 Pro', 'Moto Edge 40 Neo', 'Moto Edge 50 Fusion',
      // Razr
      'Motorola Razr 40', 'Motorola Razr 40 Ultra',
    ],
  },
  {
    name: 'Nokia',
    models: [
      'Nokia C01 Plus', 'Nokia C02', 'Nokia C12', 'Nokia C21', 'Nokia C21 Plus',
      'Nokia C31', 'Nokia C32', 'Nokia C300', 'Nokia C110',
      'Nokia G10', 'Nokia G11', 'Nokia G20', 'Nokia G21', 'Nokia G22',
      'Nokia G42', 'Nokia G42 5G', 'Nokia G60', 'Nokia G310',
      'Nokia X10', 'Nokia X20', 'Nokia X30',
      'Nokia 1.4', 'Nokia 2.4', 'Nokia 3.4', 'Nokia 5.4',
      'Nokia 2660 Flip', 'Nokia 3310',
    ],
  },
  {
    name: 'Tecno',
    models: [
      // Spark series
      'Spark 4', 'Spark 5', 'Spark 5 Pro', 'Spark 6', 'Spark 6 Air', 'Spark 6 Go',
      'Spark 7', 'Spark 7 Pro', 'Spark 7T', 'Spark 8', 'Spark 8C', 'Spark 8P',
      'Spark 8 Pro', 'Spark 8T', 'Spark 9', 'Spark 9 Pro', 'Spark 9T',
      'Spark 10', 'Spark 10 Pro', 'Spark 10C', 'Spark 10 NFC',
      'Spark 20', 'Spark 20 Pro', 'Spark 20C', 'Spark 20 Pro+',
      // Pop series
      'Pop 5', 'Pop 5 LTE', 'Pop 5 Pro', 'Pop 6', 'Pop 6 Pro',
      'Pop 7', 'Pop 7 Pro', 'Pop 8',
      // Camon series
      'Camon 16', 'Camon 17', 'Camon 17 Pro', 'Camon 18', 'Camon 18 Premier',
      'Camon 19', 'Camon 19 Pro', 'Camon 20', 'Camon 20 Pro', 'Camon 20 Premier',
      'Camon 30', 'Camon 30 Pro', 'Camon 30 Premier',
      // Pova series
      'Pova 3', 'Pova 4', 'Pova 4 Pro', 'Pova 5', 'Pova 5 Pro', 'Pova 6',
    ],
  },
  {
    name: 'Infinix',
    models: [
      // Hot series
      'Hot 9', 'Hot 9 Play', 'Hot 10', 'Hot 10 Play', 'Hot 10i',
      'Hot 10s', 'Hot 10T', 'Hot 11', 'Hot 11s', 'Hot 11 Play',
      'Hot 12', 'Hot 12i', 'Hot 12 Play', 'Hot 12 Pro',
      'Hot 20', 'Hot 20i', 'Hot 20 Play', 'Hot 20 Pro', 'Hot 20s',
      'Hot 30', 'Hot 30i', 'Hot 30 Play', 'Hot 30 NFC', 'Hot 30 5G',
      'Hot 40', 'Hot 40i', 'Hot 40 Pro',
      // Note series
      'Note 10', 'Note 10 Pro', 'Note 11', 'Note 11 Pro', 'Note 11s',
      'Note 12', 'Note 12 Pro', 'Note 12 Turbo', 'Note 12 VIP',
      'Note 30', 'Note 30 Pro', 'Note 30 VIP', 'Note 30 5G',
      'Note 40', 'Note 40 Pro', 'Note 40 Pro+',
      // Smart series
      'Smart 5', 'Smart 5 HD', 'Smart 6', 'Smart 6 HD', 'Smart 6 Plus',
      'Smart 7', 'Smart 7 HD', 'Smart 7 Plus', 'Smart 8', 'Smart 8 Plus',
      // Zero series
      'Zero 20', 'Zero 30', 'Zero 30 5G', 'Zero 40 5G',
      // GT series
      'GT 10 Pro', 'GT 20 Pro',
    ],
  },
  {
    name: 'Itel',
    models: [
      'Itel A05s', 'Itel A06', 'Itel A07', 'Itel A07 Pro',
      'Itel A23 Pro', 'Itel A25', 'Itel A26', 'Itel A27',
      'Itel A48', 'Itel A49', 'Itel A58', 'Itel A58 Pro',
      'Itel A60', 'Itel A60s', 'Itel A70', 'Itel A70s',
      'Itel P17 Pro', 'Itel P36', 'Itel P36 Pro', 'Itel P37',
      'Itel P55', 'Itel P55+', 'Itel P55 NFC', 'Itel P65',
      'Itel S15', 'Itel S15 Pro', 'Itel S16', 'Itel S17', 'Itel S17 Pro',
      'Itel S23', 'Itel S23+', 'Itel S24',
    ],
  },
  {
    name: 'iQOO',
    models: [
      'iQOO 7', 'iQOO 7 Legend', 'iQOO 9', 'iQOO 9 Pro', 'iQOO 9 SE',
      'iQOO 9T', 'iQOO 10', 'iQOO 10 Pro', 'iQOO 11', 'iQOO 11 Pro',
      'iQOO 11s', 'iQOO 12', 'iQOO 12 Pro',
      'iQOO Neo 6', 'iQOO Neo 6 SE', 'iQOO Neo 7', 'iQOO Neo 7 Pro',
      'iQOO Neo 7 SE', 'iQOO Neo 8', 'iQOO Neo 8 Pro', 'iQOO Neo 9 Pro',
      'iQOO Z3', 'iQOO Z5', 'iQOO Z6', 'iQOO Z6 Lite', 'iQOO Z6 Pro',
      'iQOO Z6 44W', 'iQOO Z7', 'iQOO Z7 Pro', 'iQOO Z7s', 'iQOO Z7x',
      'iQOO Z9', 'iQOO Z9 Turbo', 'iQOO Z9s', 'iQOO Z9x',
    ],
  },
  {
    name: 'Nothing',
    models: [
      'Nothing Phone (1)', 'Nothing Phone (2)', 'Nothing Phone (2a)',
      'Nothing Phone (2a) Plus', 'Nothing CMF Phone 1',
    ],
  },
  {
    name: 'Google',
    models: [
      'Pixel 5', 'Pixel 5a',
      'Pixel 6', 'Pixel 6 Pro', 'Pixel 6a',
      'Pixel 7', 'Pixel 7 Pro', 'Pixel 7a',
      'Pixel 8', 'Pixel 8 Pro', 'Pixel 8a',
      'Pixel 9', 'Pixel 9 Pro', 'Pixel 9 Pro XL', 'Pixel 9 Pro Fold',
      'Pixel Fold',
    ],
  },
  {
    name: 'Honor',
    models: [
      'Honor 90 Lite', 'Honor 90', 'Honor 90 Pro',
      'Honor X5', 'Honor X5 Plus', 'Honor X6', 'Honor X6a', 'Honor X6b',
      'Honor X7', 'Honor X7a', 'Honor X7b', 'Honor X8', 'Honor X8a', 'Honor X8b',
      'Honor X9', 'Honor X9a', 'Honor X9b', 'Honor Magic 5 Lite',
      'Honor Magic 6 Lite', 'Honor Magic 6 Pro',
    ],
  },
  {
    name: 'Lava',
    models: [
      'Lava Blaze', 'Lava Blaze 2', 'Lava Blaze 5G', 'Lava Blaze Pro',
      'Lava Blaze Curve', 'Lava Blaze X', 'Lava Blaze Duo',
      'Lava Agni', 'Lava Agni 2', 'Lava Storm 5G',
      'Lava Be U', 'Lava Yuva 2', 'Lava Yuva 3',
    ],
  },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to Atlas\n');

  let created = 0;
  let skipped = 0;

  for (const b of brands) {
    const exists = await Brand.findOne({ name: b.name });
    if (exists) {
      // merge any new models
      const newModels = b.models.filter((m) => !exists.models.includes(m));
      if (newModels.length > 0) {
        exists.models.push(...newModels);
        await exists.save();
        console.log(`  [UPDATE] ${b.name} — added ${newModels.length} new model(s)`);
        created++;
      } else {
        console.log(`  [SKIP]   ${b.name} — already up to date`);
        skipped++;
      }
    } else {
      await Brand.create(b);
      console.log(`  [OK]     ${b.name} — ${b.models.length} models seeded`);
      created++;
    }
  }

  console.log(`\nDone! ${created} brand(s) created/updated, ${skipped} skipped.`);
  process.exit(0);
})();
