import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Application from '../src/api/modules/applications/applications.model';
import Opportunity from '../src/api/modules/opportunities/opportunities.model';
import User from '../src/api/modules/user/user.model';

dotenv.config();

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/skillbridge';

async function run() {
  try {
    await mongoose.connect(uri);
    console.log('Connected to', uri);

    const users = await User.countDocuments();
    const applications = await Application.countDocuments();
    const opportunities = await Opportunity.countDocuments();

    console.log('Counts:');
    console.log(' Users:', users);
    console.log(' Applications:', applications);
    console.log(' Opportunities:', opportunities);

    const sampleApps = await Application.find().limit(5).lean();
    console.log('\nSample applications (up to 5):');
    console.log(JSON.stringify(sampleApps, null, 2));

    await mongoose.disconnect();
  } catch (err) {
    console.error('DB inspect error:', err);
    process.exit(1);
  }
}

run();
