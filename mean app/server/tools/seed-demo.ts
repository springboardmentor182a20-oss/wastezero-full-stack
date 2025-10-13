import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../src/api/modules/user/user.model';
import Opportunity from '../src/api/modules/opportunity/opportunity.model';
import Application from '../src/api/modules/applications/applications.model';

dotenv.config({ path: './.env' });

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/skillbridge';

async function seed() {
  await mongoose.connect(uri);
  console.log('Connected to', uri);

  // Clear existing demo data (only for demo collections) - be conservative
  // We'll not drop entire DB; just remove demo users by email match if present
  await User.deleteMany({ email: /@example\.com$/i });

  // Create an NGO user
  const ngo = new User({ username: 'Demo NGO', email: 'ngo@example.com', role: 'ngo', skillScore: 0 });
  await ngo.save();

  // Create two volunteers
  const vol1 = new User({ username: 'Alice Volunteer', email: 'alice@example.com', role: 'volunteer', skillScore: 20 });
  const vol2 = new User({ username: 'Bob Volunteer', email: 'bob@example.com', role: 'volunteer', skillScore: 15 });
  await vol1.save();
  await vol2.save();

  // Create an opportunity for the NGO
  const opp = new Opportunity({ ngo_id: ngo._id, title: 'Community Teaching', description: 'Teach basic computer skills', required_skills: ['teaching', 'communication'], duration: '4 weeks', location: 'Local', status: 'open' });
  await opp.save();

  // Insert applications directly into the underlying collection so we can include the `ngo` field
  const applicationsColl = mongoose.connection.collection('applications');

  const now = new Date();
  const toInsert = [
    {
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

  const res = await applicationsColl.insertMany(toInsert);
  console.log('Inserted applications:', res.insertedCount);

  // Report counts
  const usersCount = await User.countDocuments({});
  const appsCount = await Application.countDocuments();
  const oppCount = await Opportunity.countDocuments();

  console.log('Counts after seeding:');
  console.log(' Users:', usersCount);
  console.log(' Applications:', appsCount);
  console.log(' Opportunities:', oppCount);

  // Print a sample application
  const sample = await Application.find().limit(5).lean();
  console.log('\nSample applications (up to 5):');
  console.dir(sample, { depth: 4 });

  await mongoose.disconnect();
  console.log('Disconnected');
}

seed().catch(err => {
  console.error('Seeder error:', err);
  process.exit(1);
});
