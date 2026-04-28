module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { timetable } = req.body;
    const conflicts = [];

    for (const [slot, sessions] of Object.entries(timetable)) {
      const teachersInSlot = {};
      const roomsInSlot = {};
      const groupsInSlot = {};

      for (const session of sessions) {
        const { teacher, room, student_group, course } = session;

        if (teachersInSlot[teacher]) {
          conflicts.push({ type: 'Teacher Conflict', slot, teacher, sessions: [teachersInSlot[teacher], course] });
        } else {
          teachersInSlot[teacher] = course;
        }

        if (room && room !== 'TBA' && roomsInSlot[room]) {
          conflicts.push({ type: 'Room Conflict', slot, room, sessions: [roomsInSlot[room], course] });
        } else if (room) {
          roomsInSlot[room] = course;
        }

        if (groupsInSlot[student_group]) {
          conflicts.push({ type: 'Student Group Conflict', slot, group: student_group, sessions: [groupsInSlot[student_group], course] });
        } else {
          groupsInSlot[student_group] = course;
        }
      }
    }

    return res.status(200).json({
      is_conflict_free: conflicts.length === 0,
      conflicts,
      total_conflicts: conflicts.length,
    });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
