module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const hours = ['08:00', '09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00'];
  const time_slots = [];
  days.forEach(d => hours.forEach(h => time_slots.push(`${d}-${h}`)));

  return res.status(200).json({
    courses: [
      { name: 'Data Structures', teacher: 'Dr. Ahmed', student_group: 'SE-15A', lectures_per_week: 3, has_lab: true },
      { name: 'Operating Systems', teacher: 'Dr. Khan', student_group: 'SE-15A', lectures_per_week: 3, has_lab: false },
      { name: 'Database Systems', teacher: 'Dr. Fatima', student_group: 'SE-15A', lectures_per_week: 2, has_lab: true },
      { name: 'Software Engineering', teacher: 'Dr. Ali', student_group: 'SE-15A', lectures_per_week: 2, has_lab: false },
      { name: 'Computer Networks', teacher: 'Dr. Hassan', student_group: 'SE-15A', lectures_per_week: 2, has_lab: false },
      { name: 'Data Structures', teacher: 'Dr. Ahmed', student_group: 'SE-15B', lectures_per_week: 3, has_lab: true },
      { name: 'Operating Systems', teacher: 'Dr. Khan', student_group: 'SE-15B', lectures_per_week: 3, has_lab: false },
      { name: 'Database Systems', teacher: 'Dr. Fatima', student_group: 'SE-15B', lectures_per_week: 2, has_lab: true },
    ],
    teachers: [
      { name: 'Dr. Ahmed' },
      { name: 'Dr. Khan' },
      { name: 'Dr. Fatima' },
      { name: 'Dr. Ali' },
      { name: 'Dr. Hassan' },
    ],
    rooms: [
      { name: 'Room-101', capacity: 40, type: 'Lecture' },
      { name: 'Room-102', capacity: 40, type: 'Lecture' },
      { name: 'Room-103', capacity: 35, type: 'Lecture' },
      { name: 'Lab-201', capacity: 30, type: 'Lab' },
      { name: 'Lab-202', capacity: 30, type: 'Lab' },
    ],
    time_slots,
    student_groups: ['SE-15A', 'SE-15B'],
  });
};
