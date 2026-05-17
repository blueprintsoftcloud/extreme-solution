// Run: node seedLookups.js
require('dotenv').config();
const mongoose = require('mongoose');
const Lookup = require('./models/Lookup');

const data = [
  {
    type: 'complaint',
    values: [
      // ── Display ──
      'Display Broken',
      'Display Not Working',
      'LCD Broken',
      'Touch Not Working',
      'Touch Unresponsive',
      'Ghost Touch',
      'Display Lines / Stripes',
      'Dark Spot on Screen',
      'Backlight Issue',
      'Half Display Dark',
      'White Screen',
      'Black Screen',
      'AMOLED Burn',
      'Display Flickering',
      'Combo Replacement',
      'COMBO',

      // ── Charging & Battery ──
      'Charging Not Working',
      'Slow Charging',
      'Charging Port Damaged',
      'Charging Port Loose',
      'Battery Draining Fast',
      'Battery Backup Issue',
      'Battery Swollen',
      'Battery Not Holding Charge',
      'Phone Overheating',
      'Not Charging',
      'Wireless Charging Not Working',

      // ── Power & Boot ──
      'Phone Dead / Not Switching On',
      'Auto Restart',
      'Boot Loop',
      'Phone Hanging / Freezing',
      'Slow Performance',
      'Not Starting After Update',
      'Power Button Not Working',

      // ── Audio ──
      'Speaker Not Working',
      'Loud Speaker Damaged',
      'Earpiece Not Working',
      'Mic Not Working',
      'No Sound',
      'Low Volume',
      'Audio IC Problem',
      'Headphone Jack Not Working',
      'Bluetooth Audio Issue',

      // ── Camera ──
      'Back Camera Not Working',
      'Front Camera Not Working',
      'Camera Blurry / Foggy',
      'Camera Glass Broken',
      'Flash Not Working',
      'Camera App Crashing',
      'Camera Black Screen',

      // ── Network & Connectivity ──
      'No Network',
      'SIM Not Detected',
      'SIM 1 Not Working',
      'SIM 2 Not Working',
      'WiFi Not Working',
      'WiFi Weak Signal',
      'Bluetooth Not Working',
      'Mobile Data Not Working',
      'Network Dropping',
      'Hotspot Not Working',
      'GPS Not Working',
      'NFC Not Working',
      'USB Not Detected',

      // ── Software & Security ──
      'FRP Lock',
      'FRP Unlock',
      'Pattern / PIN Lock',
      'IMEI Missing / Invalid',
      'IMEI Repair',
      'Software Flashing',
      'Factory Reset Required',
      'Virus / Malware',
      'App Crashing',
      'System Update Issue',
      'Google Account Lock',
      'Mi Account Lock',
      'Samsung Account Lock',
      'iCloud Lock',

      // ── Hardware / Physical ──
      'Back Glass Broken',
      'Back Panel Damaged',
      'Frame / Body Damaged',
      'Volume Button Not Working',
      'Mute Button Not Working',
      'Home Button Not Working',
      'Fingerprint Not Working',
      'Face Unlock Not Working',
      'Vibrator Not Working',
      'SIM Tray Damaged',
      'SIM Tray Missing',
      'Water Damage',
      'Short Circuit',

      // ── Motherboard / IC ──
      'Audio IC',
      'Charging IC',
      'Display IC',
      'Network IC',
      'Power IC',
      'CPU / Processor Issue',
      'RAM Issue',
      'eMMC / Storage Issue',
      'Motherboard Damage',
      'I Connect Audio IC',

      // ── Other ──
      'Data Recovery',
      'Data Transfer',
      'Screen Guard Fitting',
      'Tempered Glass Fitting',
      'Back Cover Replacement',
      'General Service / Cleaning',
      'Board Level Repair',
    ],
  },
  {
    type: 'accessory',
    values: [
      'None',
      'Charger',
      'Original Charger',
      'Fast Charger',
      'USB Cable',
      'Type-C Cable',
      'Micro USB Cable',
      'Lightning Cable',
      'Earphones',
      'Wired Earphones',
      'Handsfree',
      'Back Cover',
      'Silicone Cover',
      'Hard Case',
      'Flip Cover',
      'Leather Case',
      'Screen Guard',
      'Tempered Glass',
      'Privacy Glass',
      'Memory Card',
      'SD Card (16GB)',
      'SD Card (32GB)',
      'SD Card (64GB)',
      'SD Card (128GB)',
      'SIM Card',
      'Battery',
      'Original Box',
      'Box & Manual',
      'Warranty Card',
      'Power Bank',
      'OTG Cable',
      'Wireless Charger',
      'Pop Socket',
      'Phone Ring Holder',
      'Car Mount',
    ],
  },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to Atlas\n');

  for (const { type, values } of data) {
    const existing = await Lookup.findOne({ type });

    if (existing) {
      const newVals = values.filter((v) => !existing.values.includes(v));
      if (newVals.length) {
        existing.values.push(...newVals);
        await existing.save();
        console.log(`  [UPDATE] ${type} — added ${newVals.length} new item(s)`);
      } else {
        console.log(`  [SKIP]   ${type} — already up to date (${existing.values.length} items)`);
      }
    } else {
      await Lookup.create({ type, values });
      console.log(`  [OK]     ${type} — ${values.length} items seeded`);
    }
  }

  console.log('\nDone!');
  process.exit(0);
})();
