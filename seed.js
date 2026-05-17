// Run once: node seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to Atlas');

  const seeds = [
    {
      name: 'Extreme Solutions Owner',
      username: 'owner',
      password: 'owner123',
      role: 'Owner',
      phone: '9562665444',
    },
    {
      name: 'Sreeraj',
      username: 'sreeraj',
      password: 'tech123',
      role: 'Staff',
      phone: '9400240251',
    },
    {
      name: 'Junce',
      username: 'junce',
      password: 'tech123',
      role: 'Staff',
      phone: '',
    },
  ];

  for (const seed of seeds) {
    const exists = await User.findOne({ username: seed.username });
    if (exists) {
      console.log(`  [SKIP] ${seed.username} already exists`);
      continue;
    }
    await User.create(seed);
    console.log(`  [OK]   ${seed.username} (${seed.role}) created — password: ${seed.password}`);
  }

  console.log('\nDone! Change passwords after first login.');
  process.exit(0);
})();
