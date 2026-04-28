const { generateTimetable } = require('./lib/graphColoring');

module.exports = async (req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { courses, teachers, rooms, time_slots, student_groups } = req.body;

    if (!courses || courses.length === 0)
      return res.status(400).json({ error: 'No courses provided' });
    if (!time_slots || time_slots.length === 0)
      return res.status(400).json({ error: 'No time slots provided' });
    if (!rooms || rooms.length === 0)
      return res.status(400).json({ error: 'No rooms provided' });

    const result = generateTimetable(courses, teachers, rooms, time_slots, student_groups);
    return res.status(200).json(result);

  } catch (err) {
    console.error('Generate error:', err);
    return res.status(500).json({ error: err.message });
  }
};
