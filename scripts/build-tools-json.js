// Rebuilds tools.json: keeps the hand-made pages below and adds every tool from tools-lib.js
const fs = require('fs'), L = require('../tools-lib.js');
const pages = [
  { name: 'Scholarship Finder', description: 'Pick your state, course and category, and see which scholarships you may qualify for, with official links.', link: 'scholarships.html', category: 'Study', glyph: '🎓', tag: 'Popular', featured: true },
  { name: 'Resume Match Checker', description: 'Upload your resume and a job description. Get a match score, the missing keywords and a recruiter-style report.', link: 'resume-matcher.html', category: 'Career', glyph: '📄', tag: 'Popular', featured: true },
  { name: 'CGPA & Percentage Calculator', description: 'Add semester SGPA and credits to get your CGPA and an approximate percentage.', link: 'cgpa.html', category: 'Study', glyph: '📊' },
  { name: 'Attendance Calculator', description: 'See how many classes you can miss, or must attend, to reach 75%.', link: 'attendance.html', category: 'Study', glyph: '✅' },
  { name: 'Study Timer', description: 'A Pomodoro timer with focus sessions and breaks that keeps running in the background.', link: 'study-timer.html', category: 'Study', glyph: '⏱️' },
  { name: 'Study Planner', description: 'Enter your exam date and subjects and get a daily time split with revision days.', link: 'study-planner.html', category: 'Study', glyph: '🗓️' },
  { name: 'Student Hacks', description: 'Study methods, free resources and shortcuts that save time and money.', link: 'hacks.html', category: 'Study', glyph: '💡' },
  { name: 'Form Photo Resizer', description: 'Make your photo or signature fit an exact KB size for exam and job forms.', link: 'photo-resizer.html', category: 'Exams & Forms', glyph: '🖼️' },
  { name: 'Exam Age Calculator', description: 'Your exact age in years, months and days on any exam cut-off date.', link: 'exam-age.html', category: 'Exams & Forms', glyph: '🎂' }
];
const fresh = L.ORDER.map(id => ({ name: L.TOOLS[id].title, description: L.TOOLS[id].desc, link: 'tool.html?t=' + id, category: L.TOOLS[id].category, glyph: L.TOOLS[id].glyph, tag: 'New' }));
const out = { _how_to_add: 'This file is rebuilt by: node scripts/build-tools-json.js. Hand-made pages are listed at the top of that script; every tool in tools-lib.js is added automatically.', tools: pages.concat(fresh).map(t => Object.assign({ status: 'live' }, t)) };
fs.writeFileSync(__dirname + '/../tools.json', JSON.stringify(out, null, 2));
console.log(out.tools.length + ' tools');
