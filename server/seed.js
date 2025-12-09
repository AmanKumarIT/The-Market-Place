import mongoose from 'mongoose';
import Item from './models/Item.js';
import User from './models/User.js';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/auction-app')
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error(err));

const seedData = async () => {
    try {
        await Item.deleteMany({});
        await User.deleteMany({});

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        const admin = new User({
            username: 'admin',
            email: 'admin@example.com',
            password: hashedPassword
        });
        await admin.save();

        const items = [
            {
                title: 'Wizard Cat',
                subtitle: 'A magical companion',
                description: 'A whimsical cat wearing a tiny wizard hat and cape, standing on its hind legs.',
                startingPrice: 100,
                currentPrice: 100,
                currency: 'USD',
                primaryImage: 'cat_wizard',
                createdBy: admin._id
            },
            {
                title: 'Relaxed Cat',
                subtitle: 'Chilling in a hammock',
                description: 'A playful cat lounging in a hammock, surrounded by lush green plants.',
                startingPrice: 50,
                currentPrice: 50,
                currency: 'USD',
                primaryImage: 'cat_hammock',
                createdBy: admin._id
            },
            {
                title: 'Space Cat',
                subtitle: 'Explorer of the cosmos',
                description: 'A curious cat peering out of a spaceship window with distant planets in the background.',
                startingPrice: 200,
                currentPrice: 200,
                currency: 'USD',
                primaryImage: 'cat_spaceship',
                createdBy: admin._id
            },
            {
                title: 'Detective Cat',
                subtitle: 'Solving mysteries',
                description: 'A cat dressed as a detective with a trench coat and magnifying glass.',
                startingPrice: 75,
                currentPrice: 75,
                currency: 'USD',
                primaryImage: 'cat_detective',
                createdBy: admin._id
            },
            {
                title: 'Artist Cat',
                subtitle: 'Creating masterpieces',
                description: 'A cat artist painting a masterpiece with a beret on its head.',
                startingPrice: 150,
                currentPrice: 150,
                currency: 'USD',
                primaryImage: 'cat_artist',
                createdBy: admin._id
            },
            {
                title: 'King Cat',
                subtitle: 'Ruler of the castle',
                description: 'A majestic cat wearing a crown and robe, sitting on a luxurious throne.',
                startingPrice: 500,
                currentPrice: 500,
                currency: 'USD',
                primaryImage: 'cat_king',
                createdBy: admin._id
            },
            {
                title: 'Astronaut Cat',
                subtitle: 'Floating in zero gravity',
                description: 'A cat astronaut floating in space with a tiny space helmet.',
                startingPrice: 250,
                currentPrice: 250,
                currency: 'USD',
                primaryImage: 'cat_astronaut',
                createdBy: admin._id
            },
            {
                title: 'Chef Cat',
                subtitle: 'Cooking up a storm',
                description: 'A cat chef cooking in a bustling kitchen with a chef\'s hat and apron.',
                startingPrice: 80,
                currentPrice: 80,
                currency: 'USD',
                primaryImage: 'cat_chef',
                createdBy: admin._id
            },
            {
                title: 'Ninja Cat',
                subtitle: 'Silent and deadly',
                description: 'A cat ninja stealthily moving through a moonlit garden.',
                startingPrice: 120,
                currentPrice: 120,
                currency: 'USD',
                primaryImage: 'cat_ninja',
                createdBy: admin._id
            },
            {
                title: 'Pirate Cat',
                subtitle: 'Searching for treasure',
                description: 'A cat pirate standing on the deck of a ship with a pirate hat and eye patch.',
                startingPrice: 90,
                currentPrice: 90,
                currency: 'USD',
                primaryImage: 'cat_pirate',
                createdBy: admin._id
            },
            {
                title: 'Superhero Cat',
                subtitle: 'Saving the day',
                description: 'A cat superhero flying through the city skyline wearing a cape and mask.',
                startingPrice: 180,
                currentPrice: 180,
                currency: 'USD',
                primaryImage: 'cat_superhero',
                createdBy: admin._id
            },
            {
                title: 'Beach Cat',
                subtitle: 'Soaking up the sun',
                description: 'A cat relaxing on a sunny beach with sunglasses and a sunhat.',
                startingPrice: 60,
                currentPrice: 60,
                currency: 'USD',
                primaryImage: 'cat_beach',
                createdBy: admin._id
            }
        ];

        await Item.insertMany(items);
        console.log('Data Seeded!');
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedData();
