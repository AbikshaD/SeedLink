const Nursery = require('./models/Nursery');
const Seedling = require('./models/Seedling');
const User = require('./models/User');

const seedlings = [
  { type: 'tomato', displayName: 'Tomato', description: 'High-yield hybrid tomato seedlings suitable for all seasons.', growingSeason: 'June - Sept, Oct - Jan', avgDaysToHarvest: 70, tipForFarmers: 'Plant in well-drained soil with full sunlight.' },
  { type: 'brinjal', displayName: 'Brinjal', description: 'Disease-resistant brinjal seedlings with excellent shelf life.', growingSeason: 'July - Oct, Nov - Feb', avgDaysToHarvest: 75, tipForFarmers: 'Requires warm climate and regular watering.' },
  { type: 'cabbage', displayName: 'Cabbage', description: 'Cold-tolerant cabbage seedlings ideal for winter farming.', growingSeason: 'October - January', avgDaysToHarvest: 90, tipForFarmers: 'Best grown in cool, moist conditions.' },
  { type: 'chilli', displayName: 'Chilli', description: 'High-pungency chilli seedlings with good pest resistance.', growingSeason: 'June - Sept, Jan - Mar', avgDaysToHarvest: 80, tipForFarmers: 'Needs warm temperature and regular watering.' },
  { type: 'cauliflower', displayName: 'Cauliflower', description: 'Premium white-curd cauliflower seedlings for winter crops.', growingSeason: 'September - December', avgDaysToHarvest: 85, tipForFarmers: 'Needs cool temperatures and nutrient-rich soil.' },
];

const nurseries = [
  { name: 'Green Valley Nursery', ownerName: 'Ravi Kumar', phone: '+91 98765 43210', email: 'greenvalley@seedlink.com', address: '12, Farm Road, Hosur', district: 'Krishnagiri', state: 'Tamil Nadu', pincode: '635109', location: { latitude: 12.7409, longitude: 77.8253 }, distanceKm: 3.2, rating: 4.8, reviewCount: 124, isVerified: true, establishedYear: 2010, description: 'Family-run nursery with 14+ years of experience supplying premium quality seedlings.', inventory: [ { seedlingType: 'tomato', availableNow: true, preSeason: true, quantity: 5000, pricePerUnit: 4.5, minOrderQty: 100, maxOrderQty: 5000 }, { seedlingType: 'brinjal', availableNow: true, preSeason: true, quantity: 3000, pricePerUnit: 3.5, minOrderQty: 100, maxOrderQty: 3000 }, { seedlingType: 'chilli', availableNow: false, preSeason: true, quantity: 0, pricePerUnit: 5.0, minOrderQty: 100, maxOrderQty: 4000 }, { seedlingType: 'cauliflower', availableNow: true, preSeason: true, quantity: 2000, pricePerUnit: 6.0, minOrderQty: 100, maxOrderQty: 2000 } ] },
  { name: 'Surya Agro Seeds', ownerName: 'Meenakshi Sundaram', phone: '+91 97654 32109', email: 'suryaagro@seedlink.com', address: '45, NH-48 Bypass, Krishnagiri', district: 'Krishnagiri', state: 'Tamil Nadu', pincode: '635001', location: { latitude: 12.5218, longitude: 78.2139 }, distanceKm: 7.8, rating: 4.5, reviewCount: 89, isVerified: true, establishedYear: 2015, description: 'Specializes in hybrid varieties with modern greenhouse facilities.', inventory: [ { seedlingType: 'tomato', availableNow: true, preSeason: true, quantity: 8000, pricePerUnit: 4.0, minOrderQty: 200, maxOrderQty: 8000 }, { seedlingType: 'cabbage', availableNow: true, preSeason: true, quantity: 4000, pricePerUnit: 5.5, minOrderQty: 100, maxOrderQty: 4000 }, { seedlingType: 'cauliflower', availableNow: false, preSeason: true, quantity: 0, pricePerUnit: 5.5, minOrderQty: 100, maxOrderQty: 3000 }, { seedlingType: 'brinjal', availableNow: false, preSeason: true, quantity: 0, pricePerUnit: 3.8, minOrderQty: 100, maxOrderQty: 5000 } ] },
  { name: 'Farmers First Nursery', ownerName: 'Annamalai Gounder', phone: '+91 96543 21098', email: 'farmersfirst@seedlink.com', address: '8, Panchayat Road, Bargur', district: 'Krishnagiri', state: 'Tamil Nadu', pincode: '635104', location: { latitude: 12.6817, longitude: 78.0523 }, distanceKm: 12.4, rating: 4.2, reviewCount: 56, isVerified: false, establishedYear: 2018, description: 'Affordable seedlings with bulk discounts for cooperative farmers.', inventory: [ { seedlingType: 'tomato', availableNow: false, preSeason: true, quantity: 0, pricePerUnit: 3.8, minOrderQty: 500, maxOrderQty: 10000 }, { seedlingType: 'chilli', availableNow: true, preSeason: true, quantity: 6000, pricePerUnit: 4.5, minOrderQty: 200, maxOrderQty: 6000 }, { seedlingType: 'brinjal', availableNow: true, preSeason: true, quantity: 4500, pricePerUnit: 3.2, minOrderQty: 200, maxOrderQty: 4500 }, { seedlingType: 'cabbage', availableNow: false, preSeason: true, quantity: 0, pricePerUnit: 5.0, minOrderQty: 100, maxOrderQty: 3000 }, { seedlingType: 'cauliflower', availableNow: false, preSeason: true, quantity: 0, pricePerUnit: 5.0, minOrderQty: 100, maxOrderQty: 2500 } ] },
  { name: 'Nature Bloom Nursery', ownerName: 'Saraswathi Devi', phone: '+91 95432 10987', email: 'naturebloom@seedlink.com', address: '23, Thally Road, Denkanikottai', district: 'Krishnagiri', state: 'Tamil Nadu', pincode: '635107', location: { latitude: 12.4626, longitude: 77.9904 }, distanceKm: 18.6, rating: 4.6, reviewCount: 103, isVerified: true, establishedYear: 2012, description: 'Organic certified nursery specialising in chemical-free seedlings.', inventory: [ { seedlingType: 'cauliflower', availableNow: true, preSeason: true, quantity: 3500, pricePerUnit: 6.5, minOrderQty: 100, maxOrderQty: 3500 }, { seedlingType: 'cabbage', availableNow: true, preSeason: true, quantity: 5000, pricePerUnit: 5.8, minOrderQty: 100, maxOrderQty: 5000 }, { seedlingType: 'tomato', availableNow: true, preSeason: true, quantity: 4000, pricePerUnit: 4.8, minOrderQty: 100, maxOrderQty: 4000 }, { seedlingType: 'chilli', availableNow: true, preSeason: true, quantity: 3000, pricePerUnit: 5.5, minOrderQty: 100, maxOrderQty: 3000 } ] },
  { name: 'KrishiSeva Seedlings', ownerName: 'Balakrishnan Pillai', phone: '+91 94321 09876', email: 'krishiseva@seedlink.com', address: '67, Market Street, Uthangarai', district: 'Krishnagiri', state: 'Tamil Nadu', pincode: '636902', location: { latitude: 12.0312, longitude: 78.4523 }, distanceKm: 24.1, rating: 4.3, reviewCount: 72, isVerified: true, establishedYear: 2016, description: 'Government-recognized nursery with certified disease-free seedlings.', inventory: [ { seedlingType: 'brinjal', availableNow: true, preSeason: true, quantity: 7000, pricePerUnit: 3.0, minOrderQty: 300, maxOrderQty: 7000 }, { seedlingType: 'chilli', availableNow: true, preSeason: true, quantity: 5000, pricePerUnit: 4.2, minOrderQty: 300, maxOrderQty: 5000 }, { seedlingType: 'tomato', availableNow: false, preSeason: true, quantity: 0, pricePerUnit: 3.5, minOrderQty: 300, maxOrderQty: 8000 }, { seedlingType: 'cabbage', availableNow: true, preSeason: true, quantity: 2500, pricePerUnit: 4.8, minOrderQty: 200, maxOrderQty: 2500 } ] },
];

async function seedDatabase() {
  try {
    const seedlingCount = await Seedling.countDocuments();
    if (seedlingCount === 0) { await Seedling.insertMany(seedlings); console.log('Seedlings seeded'); }

    const nurseryCount = await Nursery.countDocuments();
    if (nurseryCount === 0) { await Nursery.insertMany(nurseries); console.log('Nurseries seeded'); }

    // Demo users
    const demoFarmer = await User.findOne({ email: 'farmer@demo.com' });
    if (!demoFarmer) {
      await User.create({ role: 'farmer', name: 'Demo Farmer', email: 'farmer@demo.com', phone: '+91 90000 00001', password: 'demo1234', address: 'Hosur', district: 'Krishnagiri', location: { latitude: 12.74, longitude: 77.83 } });
      console.log('Demo farmer created');
    }

    const demoNursery = await User.findOne({ email: 'nursery@demo.com' });
    if (!demoNursery) {
      const nursery = await Nursery.findOne({ name: 'Green Valley Nursery' });
      if (nursery) {
        await User.create({ role: 'nursery', name: 'Ravi Kumar', email: 'nursery@demo.com', phone: '+91 98765 43210', password: 'demo1234', address: '12, Farm Road, Hosur', district: 'Krishnagiri', nurseryId: nursery._id, location: { latitude: 12.7409, longitude: 77.8253 } });
        console.log('Demo nursery user created');
      }
    }
  } catch (err) {
    console.error('Seeding error:', err.message);
  }
}

module.exports = { seedDatabase };
