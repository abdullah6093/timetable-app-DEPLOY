/**
 * Graph Coloring based Timetable Generator
 * DSatur (Degree of Saturation) heuristic - ported to JavaScript
 *
 * Complexity:
 *   Graph construction : O(n²)
 *   DSatur ordering    : O(V log V)
 *   Greedy Coloring    : O(V + E)
 *   Overall            : O(n²)
 */

class Session {
  constructor(sessionId, course, teacher, studentGroup, sessionType = 'Lecture', duration = 1) {
    this.sessionId = sessionId;
    this.course = course;
    this.teacher = teacher;
    this.studentGroup = studentGroup;
    this.sessionType = sessionType; // 'Lecture' | 'Lab'
    this.duration = duration;       // 1 = normal, 2 = double period
    this.color = null;              // assigned time slot
    this.room = null;               // assigned room
  }
}

class ConflictGraph {
  constructor() {
    this.sessions = {};      // sessionId -> Session
    this.adjacency = {};     // sessionId -> Set of sessionIds
  }

  addSession(session) {
    this.sessions[session.sessionId] = session;
    this.adjacency[session.sessionId] = new Set();
  }

  addEdge(s1Id, s2Id) {
    this.adjacency[s1Id].add(s2Id);
    this.adjacency[s2Id].add(s1Id);
  }

  /** STEP 2: Build all conflict edges — O(n²) */
  buildConflictEdges() {
    const sessionList = Object.values(this.sessions);
    const n = sessionList.length;
    let edgesAdded = 0;

    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const s1 = sessionList[i];
        const s2 = sessionList[j];

        const conflict =
          s1.teacher === s2.teacher ||
          s1.studentGroup === s2.studentGroup;

        if (conflict) {
          this.addEdge(s1.sessionId, s2.sessionId);
          edgesAdded++;
        }
      }
    }
    return edgesAdded;
  }

  degree(sessionId) {
    return this.adjacency[sessionId].size;
  }
}

class DSaturEngine {
  constructor(graph, timeSlots, rooms) {
    this.graph = graph;
    this.timeSlots = timeSlots;
    this.rooms = rooms;
  }

  _neighborColors(sessionId) {
    const colors = new Set();
    for (const neighborId of this.graph.adjacency[sessionId]) {
      const neighbor = this.graph.sessions[neighborId];
      if (neighbor.color !== null) colors.add(neighbor.color);
    }
    return colors;
  }

  _saturationDegree(sessionId) {
    return this._neighborColors(sessionId).size;
  }

  _assignRoom(sessionId, timeSlot) {
    // Collect all rooms already used at this time slot
    const usedRooms = new Set();
    for (const sess of Object.values(this.graph.sessions)) {
      if (sess.color === timeSlot && sess.room) usedRooms.add(sess.room);
    }
    for (const room of this.rooms) {
      if (!usedRooms.has(room.name)) return room.name;
    }
    return 'TBA';
  }

  _pickNext(uncolored) {
    let best = null;
    let bestSat = -1;
    let bestDeg = -1;

    for (const sid of uncolored) {
      const sat = this._saturationDegree(sid);
      const deg = this.graph.degree(sid);
      if (
        sat > bestSat ||
        (sat === bestSat && deg > bestDeg) ||
        (sat === bestSat && deg === bestDeg && best === null)
      ) {
        best = sid;
        bestSat = sat;
        bestDeg = deg;
      }
    }
    return best;
  }

  run() {
    const uncolored = new Set(Object.keys(this.graph.sessions));
    const steps = [];
    let colorsUsed = 0;
    let iteration = 0;

    while (uncolored.size > 0) {
      const sessionId = this._pickNext(uncolored);
      const session = this.graph.sessions[sessionId];

      const neighborColors = this._neighborColors(sessionId);

      // Assign smallest available time slot
      let assignedColor = null;
      for (const slot of this.timeSlots) {
        if (!neighborColors.has(slot)) {
          assignedColor = slot;
          break;
        }
      }

      if (!assignedColor) {
        assignedColor = `Overflow-${iteration}`; // safety fallback
      }

      session.color = assignedColor;
      session.room = this._assignRoom(sessionId, assignedColor);

      const slotIdx = this.timeSlots.indexOf(assignedColor);
      if (slotIdx + 1 > colorsUsed) colorsUsed = slotIdx + 1;

      steps.push({
        iteration: iteration + 1,
        session_id: sessionId,
        course: session.course,
        assigned_slot: assignedColor,
        saturation_degree: neighborColors.size,
        conflicts_avoided: [...neighborColors],
      });

      uncolored.delete(sessionId);
      iteration++;
    }

    return {
      colors_used: colorsUsed,
      total_sessions: Object.keys(this.graph.sessions).length,
      total_edges: Object.values(this.graph.adjacency).reduce((a, s) => a + s.size, 0) / 2,
      steps,
    };
  }
}

/**
 * Main entry — builds sessions, constructs graph, runs DSatur,
 * returns structured timetable output.
 */
function generateTimetable(courses, teachers, rooms, timeSlots, studentGroups) {
  const graph = new ConflictGraph();
  let sessionCounter = 0;

  // STEP 1: Create session nodes
  for (const course of courses) {
    const lecturesPerWeek = course.lectures_per_week || 2;
    const hasLab = course.has_lab || false;

    for (let i = 0; i < lecturesPerWeek; i++) {
      const sid = `S${String(sessionCounter).padStart(3, '0')}`;
      sessionCounter++;
      graph.addSession(new Session(
        sid,
        course.name,
        course.teacher,
        course.student_group,
        'Lecture',
        1
      ));
    }

    if (hasLab) {
      const sid = `S${String(sessionCounter).padStart(3, '0')}`;
      sessionCounter++;
      graph.addSession(new Session(
        sid,
        `${course.name} Lab`,
        course.teacher,
        course.student_group,
        'Lab',
        2
      ));
    }
  }

  // STEP 2: Build conflict edges — O(n²)
  const totalEdges = graph.buildConflictEdges();

  // STEP 3 & 4: DSatur coloring
  const engine = new DSaturEngine(graph, timeSlots, rooms);
  const stats = engine.run();

  // STEP 5: Format output
  const timetable = {};
  for (const slot of timeSlots) timetable[slot] = [];

  for (const [sid, session] of Object.entries(graph.sessions)) {
    if (timetable[session.color] !== undefined) {
      timetable[session.color].push({
        session_id: sid,
        course: session.course,
        teacher: session.teacher,
        student_group: session.studentGroup,
        type: session.sessionType,
        room: session.room,
        duration: session.duration,
      });
    }
  }

  return {
    timetable,
    stats: {
      total_sessions: stats.total_sessions,
      total_conflict_edges: Math.round(stats.total_edges),
      time_slots_used: stats.colors_used,
      algorithm: 'DSatur Greedy Graph Coloring',
      complexity: {
        graph_construction: 'O(n²)',
        dsatur_coloring: 'O(V log V + V·E)',
        overall: 'O(n²)',
      },
    },
    algorithm_steps: stats.steps,
  };
}

module.exports = { generateTimetable };
