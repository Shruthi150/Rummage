require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
const User = require('../src/models/User');
const Listing = require('../src/models/Listing');

const MONGODB_URI = process.env.MONGODB_URI;

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala",
  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland",
  "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal", "Delhi"
];

const NAMES = [
  "Aarav Sharma", "Aditya Verma", "Arjun Patel", "Aryan Singh", "Dhruv Gupta",
  "Ishaan Reddy", "Kabir Das", "Krishna Rao", "Pranav Joshi", "Rishi Nair",
  "Rohan Kapoor", "Sai Kumar", "Shaurya Menon", "Vihaan Iyer", "Vivaan Pillai",
  "Aadya Desai", "Ananya Mehta", "Diya Choudhury", "Isha Bhat", "Kavya Pandey",
  "Meera Sen", "Navya Thakur", "Nisha Ahuja", "Priya Banerjee", "Riya Chakraborty",
  "Saanvi Bose", "Tara Varma", "Zara Khatri", "Sneha Agarwal", "Pooja Trivedi"
];

const CATEGORIES = [
  "Audio & Sound", "Video Games", "Cameras & Film", "Sporting Goods", "Home & Decor",
  "Retro Fashion", "Books & Comics", "Musical Instruments", "Toys & Hobbies", "Bicycles & Ride-ons"
];

const LISTING_TEMPLATES = {
  "Audio & Sound": ["Sony Walkman", "Vintage Record Player", "JBL Bluetooth Speaker", "Sennheiser Headphones", "Bose SoundLink", "Cassette Tape Deck", "Vinyl Collection", "Pioneer Amplifier", "Studio Monitors", "Retro Boombox", "AirPods Pro"],
  "Video Games": ["Nintendo 64", "PlayStation 2", "Xbox 360", "GameBoy Advance", "Super Mario Bros Cartridge", "Sega Genesis", "PS4 Console", "Nintendo Switch", "Zelda Breath of the Wild", "Gaming PC Case", "Retro Arcade Stick"],
  "Cameras & Film": ["Polaroid Sun 600", "Canon AE-1", "Nikon D3200", "Fujifilm Instax", "Kodak Disposable", "GoPro Hero", "Vintage Leather Camera Bag", "35mm Film Roll", "Tripod Stand", "Ring Light", "Sony Alpha A6000"],
  "Sporting Goods": ["Cricket Bat", "Tennis Racket", "Football", "Yoga Mat", "Dumbbells Set", "Boxing Gloves", "Badminton Set", "Skateboard", "Roller Skates", "Treadmill", "Jump Rope"],
  "Home & Decor": ["Vintage Lamp", "Boho Rug", "Wall Art", "Succulent Planter", "Macrame Hanging", "Bean Bag Chair", "Retro Wall Clock", "Scented Candles Set", "Throw Blankets", "Fairy Lights", "Wooden Bookshelf"],
  "Retro Fashion": ["Vintage Denim Jacket", "Band T-Shirt", "Leather Boots", "Overalls", "Windbreaker", "Flannel Shirt", "Retro Sunglasses", "Converse All Stars", "Corduroy Pants", "Bucket Hat", "Tote Bag"],
  "Books & Comics": ["Harry Potter Set", "Marvel Comics Collection", "Lord of the Rings", "Manga Box Set", "Vintage Cookbook", "Sci-Fi Novels", "Stephen King Book", "DC Graphic Novels", "Classic Literature", "Biographies", "Encyclopedia Set"],
  "Musical Instruments": ["Acoustic Guitar", "Casio Keyboard", "Ukulele", "Drum Set", "Electric Bass", "Violin", "Harmonica", "Bongo Drums", "Guitar Amp", "Microphone", "Tambourine"],
  "Toys & Hobbies": ["LEGO Set", "Hot Wheels Track", "Rubiks Cube", "Action Figures", "Board Game Bundle", "Puzzle 1000 pieces", "Barbie Dollhouse", "RC Car", "Nerf Blaster", "Trading Cards", "Magic Tricks Set"],
  "Bicycles & Ride-ons": ["Mountain Bike", "BMX Bike", "Electric Scooter", "Hoverboard", "Classic Cruiser", "Road Bike", "Bike Helmet", "Rollerblades", "Unicycle", "Kid's Tricycle", "Skateboard Ramp"]
};

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function seed() {
  if (!MONGODB_URI) {
    console.error('MONGODB_URI is not set in .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Wipe database
    await User.deleteMany({});
    await Listing.deleteMany({});
    console.log('Cleared existing users and listings');

    // Create 30 Users
    const users = [];
    const passwordHash = await bcrypt.hash('password123', 10);

    for (let i = 0; i < 30; i++) {
      const name = NAMES[i];
      const username = name.toLowerCase().replace(' ', '') + randomInt(10, 99);
      const email = `${username}@example.com`;
      const state = randomChoice(INDIAN_STATES);
      const city = state === 'Delhi' ? 'New Delhi' : randomChoice(['Mumbai', 'Pune', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Lucknow']);
      const pincode = String(randomInt(110000, 890000));
      const phone = `9${randomInt(100000000, 999999999)}`;

      const user = new User({
        name,
        username,
        email,
        phone,
        password: passwordHash,
        verified: true,
        address: {
          streetAddress: `${randomInt(1, 100)}, Main Street`,
          city,
          state,
          pincode
        },
        bio: `Hi, I am ${name} from ${city}! I love trading and buying pre-loved items.`
      });
      await user.save();
      users.push(user);
    }
    console.log(`Created 30 users`);

    // Create 110 Listings (11 per category)
    let listingCount = 0;
    for (const category of CATEGORIES) {
      const items = LISTING_TEMPLATES[category];
      for (let i = 0; i < 11; i++) {
        const seller = randomChoice(users);
        const itemName = items[i % items.length];

        const listing = new Listing({
          id: Date.now() + listingCount,
          name: `${itemName} ${randomInt(1, 99) > 50 ? 'Vintage' : 'Like New'}`,
          category,
          price: `₹${randomInt(500, 15000)}`,
          condition: randomChoice(['Excellent', 'Good', 'Like New', 'Fair']),
          desc: `Selling my ${itemName}. It's in great condition. Pick up from ${seller.address.city}, ${seller.address.state}. Contact me if interested!`,
          seller: seller.username,
          colorClass: randomChoice(['color-violet', 'color-cyan', 'color-yellow', 'color-pink']),
          svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><path d="M9 9h6v6H9z"/></svg>`
        });
        // Randomly attach rand.jpg image to about 50% of listings
        if (Math.random() < 0.5) {
          const randImagePath = path.join(__dirname, '..', 'rand.jpg');
          const imgBuffer = require('fs').readFileSync(randImagePath);
          listing.images = [{ data: imgBuffer, contentType: 'image/jpeg' }];
        }
        await listing.save();
        listingCount++;
      }
    }
    console.log(`Created ${listingCount} listings`);

    console.log('Seeding complete!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}

seed();
