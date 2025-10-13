#!/usr/bin/env node
require('dotenv').config({ path: './.env' });
const mongoose = require('mongoose');

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/skillbridge';

async function seed() {
  await mongoose.connect(uri, { dbName: 'skillbridge' });
  console.log('Connected to', uri);

  const usersColl = mongoose.connection.collection('users');
  const oppColl = mongoose.connection.collection('opportunities');
  const appsColl = mongoose.connection.collection('applications');

  // Remove demo users and related demo data if present
  await usersColl.deleteMany({ email: { $regex: /@example\.com$/i } });
  await oppColl.deleteMany({ title: { $regex: /Demo|Community Teaching/i } });
  await appsColl.deleteMany({ 'content': { $regex: /teach|community|experience/i } });

  const now = new Date();
  // Insert users
  const ngo = {
    _id: new mongoose.Types.ObjectId(),
    username: 'Demo NGO',
    email: 'ngo@example.com',
    role: 'ngo',
    skillScore: 0,
    createdAt: now,
    updatedAt: now
  };

  const vol1 = {
    _id: new mongoose.Types.ObjectId(),
    username: 'Alice Volunteer',
    email: 'alice@example.com',
    role: 'volunteer',
    skillScore: 20,
    createdAt: now,
    updatedAt: now
  };

  const vol2 = {
    _id: new mongoose.Types.ObjectId(),
    username: 'Bob Volunteer',
    email: 'bob@example.com',
    role: 'volunteer',
    skillScore: 15,
    createdAt: now,
    updatedAt: now
  };

  await usersColl.insertMany([ngo, vol1, vol2]);

  // Insert opportunity
  const opp = {
    _id: new mongoose.Types.ObjectId(),
    ngo_id: ngo._id,
    title: 'Community Teaching',
    description: 'Teach basic computer skills',
    required_skills: ['teaching', 'communication'],
    duration: '4 weeks',
    location: 'Local',
    status: 'open',
    createdAt: now,
    updatedAt: now
  };
  await oppColl.insertOne(opp);

  // Insert applications (include `ngo` field that dashboard expects)
  const apps = [
    {
      _id: new mongoose.Types.ObjectId(),
      user: vol1._id,
      content: 'I have 3 years teaching experience and would love to help.',
      skills: ['teaching', 'mentoring'],
      viewed: false,
      accepted: false,
      ngo: ngo._id,
      createdAt: now,
      updatedAt: now
    },
    {
      _id: new mongoose.Types.ObjectId(),
      user: vol2._id,
      content: 'Experienced in community outreach and eager to contribute.',
      skills: ['outreach', 'communication'],
      viewed: true,
      accepted: true,
      ngo: ngo._id,
      createdAt: now,
      updatedAt: now
    }
  ];

  const r = await appsColl.insertMany(apps);
  console.log('Inserted applications:', Object.keys(r.insertedCount ? r.insertedCount : r).length || apps.length);

  const usersCount = await usersColl.countDocuments();
  const appsCount = await appsColl.countDocuments();
  const oppCount = await oppColl.countDocuments();

  console.log('Counts after seeding:');
  console.log(' Users:', usersCount);
  console.log(' Applications:', appsCount);
  console.log(' Opportunities:', oppCount);

  const sample = await appsColl.find({}).limit(5).toArray();
  console.log('\nSample applications (up to 5):');
  console.dir(sample, { depth: null });

  await mongoose.disconnect();
  console.log('Disconnected');
}

seed().catch(err => {
  console.error('Seeder error:', err);
  process.exit(1);
});
