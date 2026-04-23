import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
// Admin email/password: keep in sync with client/src/config/demoAccounts.js
import User from './models/User.js';
import Opportunity from './models/Opportunity.js';
import Event from './models/Event.js';
import Deadline from './models/Deadline.js';

async function seed() {
  console.log('Using MONGODB_URI:', process.env.MONGODB_URI || '(not set)');
  await connectDB();
  await Promise.all([
    User.deleteMany({}),
    Opportunity.deleteMany({}),
    Event.deleteMany({}),
    Deadline.deleteMany({}),
  ]);

  const admin = await User.create({
    name: 'Campus Admin',
    email: 'admin@campusconnect.local',
    password: 'Admin123456',
    role: 'admin',
    branch: 'Administration',
    year: 'N/A',
    bio: 'CampusConnect administrator',
  });

  const students = [];
  for (let i = 1; i <= 3; i += 1) {
    students.push(
      await User.create({
        name: `Student ${i}`,
        email: `student${i}@campus.com`,
        password: 'Student@123',
        role: 'student',
        branch: i === 1 ? 'CSE' : i === 2 ? 'ECE' : 'ME',
        year: String(i + 1),
        bio: `Demo student ${i}`,
      })
    );
  }

  const s1 = students[0];
  const now = new Date();
  const inDays = (n) => new Date(now.getTime() + n * 86400000);

  const opps = await Opportunity.insertMany([
    {
      title: 'Summer SDE Intern',
      company: 'TechNova',
      description: 'Build scalable APIs and work with React and Node.',
      domain: 'Software',
      stipend: '₹40,000/mo',
      location: 'Bangalore',
      applicationDeadline: inDays(21),
      applyLink: 'https://example.com/apply/technova',
      postedBy: admin._id,
      status: 'approved',
    },
    {
      title: 'Research Assistant — ML',
      company: 'Campus AI Lab',
      description: 'Assist with NLP research and dataset curation.',
      domain: 'Research',
      stipend: '₹15,000/mo',
      location: 'Remote',
      applicationDeadline: inDays(14),
      applyLink: 'https://example.com/apply/ailab',
      postedBy: admin._id,
      status: 'approved',
    },
    {
      title: 'Campus Ambassador',
      company: 'EduBrand',
      description: 'Promote learning programs on campus.',
      domain: 'Marketing',
      stipend: 'Performance bonus',
      location: 'On-campus',
      applicationDeadline: inDays(30),
      applyLink: 'https://example.com/apply/edubrand',
      postedBy: admin._id,
      status: 'approved',
    },
    {
      title: 'Hardware Intern',
      company: 'CircuitWorks',
      description: 'PCB design and embedded C.',
      domain: 'Hardware',
      stipend: '₹25,000/mo',
      location: 'Hyderabad',
      applicationDeadline: inDays(10),
      applyLink: 'https://example.com/apply/circuit',
      postedBy: admin._id,
      status: 'approved',
    },
    {
      title: 'Design Fellowship',
      company: 'Pixel Guild',
      description: 'UI/UX for education products.',
      domain: 'Design',
      stipend: '₹20,000/mo',
      location: 'Remote',
      applicationDeadline: inDays(7),
      applyLink: 'https://example.com/apply/pixel',
      postedBy: admin._id,
      status: 'approved',
    },
  ]);

  await Event.insertMany([
    {
      title: 'Career Workshop: Resumes',
      description: 'Hands-on resume review with industry mentors.',
      type: 'workshop',
      date: inDays(3),
      time: '14:00',
      venue: 'Auditorium A',
      capacity: 120,
      organizer: admin._id,
      postedBy: admin._id,
      registeredUsers: [s1._id],
      status: 'upcoming',
      approvalStatus: 'approved',
    },
    {
      title: 'Annual Tech Fest',
      description: 'Hackathons, talks, and exhibits.',
      type: 'fest',
      date: inDays(20),
      time: '09:00',
      venue: 'Main Grounds',
      capacity: 500,
      organizer: admin._id,
      postedBy: admin._id,
      registeredUsers: [],
      status: 'upcoming',
      approvalStatus: 'approved',
    },
    {
      title: 'Research Seminar: Quantum',
      description: 'Faculty seminar open to all branches.',
      type: 'seminar',
      date: inDays(8),
      time: '16:00',
      venue: 'Seminar Hall 2',
      capacity: 80,
      organizer: admin._id,
      postedBy: admin._id,
      registeredUsers: [s1._id],
      status: 'upcoming',
      approvalStatus: 'approved',
    },
  ]);

  await Deadline.insertMany([
    {
      user: s1._id,
      subject: 'Data Structures Assignment 2',
      type: 'assignment',
      dueDate: inDays(2),
      notes: 'Submit PDF on portal',
      isCompleted: false,
    },
    {
      user: s1._id,
      subject: 'Mid-term Mathematics',
      type: 'exam',
      dueDate: inDays(5),
      notes: 'Closed book',
      isCompleted: false,
    },
    {
      user: s1._id,
      subject: 'Capstone prototype demo',
      type: 'project',
      dueDate: inDays(12),
      notes: 'Prepare slides',
      isCompleted: false,
    },
  ]);

  console.log('Seed complete.');
  console.log('Admin: admin@campusconnect.local / Admin123456');
  console.log('Students: student1@campus.com … student3@campus.com / Student@123');
  console.log(`Created ${opps.length} opportunities, 3 events, 3 deadlines for student1.`);
  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
