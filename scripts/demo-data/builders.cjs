const fixtures = require('./fixtures.cjs');

const DAY = 86_400_000;
const LEVEL_LABELS = {
  L1: "Bachelor's - Year 1",
  L2: "Bachelor's - Year 2",
  L3: "Bachelor's - Year 3",
  M1: "Master's - Year 1",
  M2: "Master's - Year 2",
  PhD: 'Doctoral programme',
};

function createDateContext(referenceDate) {
  const anchor = new Date(`${referenceDate}T12:00:00.000Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(referenceDate) ||
    !Number.isFinite(anchor.getTime()) ||
    anchor.toISOString().slice(0, 10) !== referenceDate
  )
    throw new Error('Use a valid YYYY-MM-DD reference date.');
  const timestamp = (offset, hour = 9) => {
    const date = new Date(anchor.getTime() + offset * DAY);
    date.setUTCHours(hour, 0, 0, 0);
    return date.toISOString();
  };
  const monthDate = ([monthsAgo, day]) => {
    const date = new Date(anchor);
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() - monthsAgo);
    date.setUTCDate(day);
    date.setUTCHours(9, 0, 0, 0);
    return date.toISOString();
  };
  const relativeDate = (value) => (Array.isArray(value) ? monthDate(value) : timestamp(value));
  const phone = (index) => `22${String(index + 1).padStart(6, '0')}`;
  return { anchor, timestamp, monthDate, relativeDate, phone };
}

function buildStudents({ anchor }) {
  const students = fixtures.students.map(
    ([firstName, lastName, studyLevel, specialization], index) => ({
      id: `s${index + 1}`,
      firstName,
      lastName,
      email: `${firstName}.${lastName.replaceAll(' ', '')}@etu.univ.tn`.toLowerCase(),
      studentId: `ETU-${anchor.getUTCFullYear() - (studyLevel.startsWith('L') ? Number(studyLevel[1]) - 1 : 3)}-${String(index + 45).padStart(3, '0')}`,
      academicLevel: LEVEL_LABELS[studyLevel],
      specialization,
      studyLevel,
      avatarUrl: index === 0 ? '/images/avatars/amine-belhassen.svg' : null,
    }),
  );
  return students;
}

function buildServices() {
  const services = fixtures.services.map(
    ([name, category, icon, location, contact, shortDescription, description], index) => ({
      id: index + 1,
      name,
      category,
      icon,
      location,
      shortDescription,
      description,
      contactEmail: `${contact}@univ.tn`,
      openingHours:
        index === 5
          ? [{ day: 'Monday - Sunday', hours: '00:00 - 23:59' }]
          : index === 1
            ? [
                { day: 'Monday - Friday', hours: '08:00 - 22:00' },
                { day: 'Saturday - Sunday', hours: '10:00 - 20:00' },
              ]
            : index === 7
              ? [{ day: 'Monday - Saturday', hours: '09:00 - 19:00' }]
              : [
                  { day: 'Monday - Friday', hours: '08:30 - 12:30' },
                  { day: 'Monday - Friday', hours: '13:30 - 16:30' },
                ],
    }),
  );
  return services;
}

function buildProcedures() {
  const procedures = fixtures.procedures.map(
    ([serviceId, title, description, estimatedDays], index) => ({
      id: index + 1,
      serviceId,
      title,
      description,
      estimatedDays,
    }),
  );
  return procedures;
}

function buildRequiredDocuments(procedures) {
  const requiredDocuments = fixtures.documents.map(
    ([procedureId, name, required, instructions, fileName], index) => ({
      id: index + 1,
      procedureId,
      name,
      required,
      instructions,
      description: `${name} for the ${procedures[procedureId - 1].title.toLowerCase()} procedure.`,
      ...(fileName
        ? {
            template: {
              fileName,
              content: `UNIDESK - ${name.toUpperCase()}\n\nFull name: ____________________\nStudent number: ____________________\nUniversity email: ____________________\n\n${instructions}\n\nAdditional details:\n________________________________________________\n\nDate: ____/____/________\nSignature: ____________________\n`,
            },
          }
        : {}),
    }),
  );
  return requiredDocuments;
}

function buildDocumentProgress() {
  const documentProgress = [
    ['s1', 1, []],
    ['s1', 2, [4]],
    ['s1', 3, [7, 8]],
    ['s1', 4, [9, 10]],
    ['s1', 5, [12, 13]],
    ['s1', 8, [17, 19]],
    ['s1', 9, []],
    ['s1', 10, [24, 25]],
    ['s1', 11, [26]],
    ['s2', 1, [1, 2, 3]],
    ['s3', 2, [4, 5]],
    ['s4', 6, [15]],
    ['s5', 8, [17, 18, 19, 20]],
  ].map(([studentId, procedureId, checkedDocumentIds]) => ({
    id: `${studentId}-${procedureId}`,
    studentId,
    procedureId,
    checkedDocumentIds,
  }));
  return documentProgress;
}

function buildEventData(students, { anchor, timestamp, relativeDate, phone }) {
  const registrations = [];
  const events = fixtures.events.map(
    ([title, category, date, capacity, attendees, isFavorite], index) => {
      const startDate = date === 0 ? timestamp(0, 0) : relativeDate(date);
      const start = Date.parse(startDate);
      const endDate = new Date(
        start + (date === 0 ? DAY : index === 0 ? DAY : 3 * 3_600_000),
      ).toISOString();
      const location = {
        Technology: 'Innovation Centre, collaborative lab',
        Workshop: 'Learning Centre, training room 2',
        Culture: 'Student Centre, exhibition hall',
        Sport: 'Sports Centre, indoor courts',
        Club: 'Student Centre, club lounge',
        Charity: 'Student Centre, community room',
        Conference: 'Building A, seminar room 101',
      }[category];
      for (const studentNumber of attendees) {
        const student = students[studentNumber - 1];
        registrations.push({
          id: registrations.length + 1,
          eventId: index + 1,
          userId: student.id,
          fullName: `${student.firstName} ${student.lastName}`,
          email: student.email,
          studentNumber: student.studentId,
          phone: phone(studentNumber - 1),
          level: student.studyLevel,
          motivation: `I would like to join ${title.toLowerCase()} and exchange ideas with students from other programmes.`,
          createdAt:
            index === 0 && studentNumber === 1
              ? timestamp(0, 10)
              : new Date(Math.min(start - 7 * DAY, anchor.getTime() - DAY)).toISOString(),
        });
      }
      return {
        id: index + 1,
        title,
        category,
        startDate,
        endDate,
        location,
        capacity,
        registeredCount: attendees.length,
        isFavorite,
        description: `${title} brings students together for a supervised ${category.toLowerCase()} activity at ${location}. ${
          index === 0
            ? 'Work in small teams on a practical campus problem, with mentors available throughout the session.'
            : index === 2
              ? 'Four places are available so that every participant can receive individual feedback.'
              : index === 3
                ? 'Drop in during the day to see student photography, illustration and design work.'
                : 'The session includes an introduction, a practical discussion and time for questions. Please arrive ten minutes before the start.'
        }`,
        organizer: {
          Technology: 'Computer Science Society',
          Workshop: 'Student Skills Programme',
          Culture: 'Culture and Design Society',
          Sport: 'Campus Sports Association',
          Club: 'Student Associations Council',
          Charity: 'Campus Community Volunteers',
          Conference: 'Research and Careers Office',
        }[category],
        tags: [
          category.toLowerCase(),
          index === 2 ? 'small-group' : 'campus',
          index % 2 ? 'practical' : 'student-led',
        ],
      };
    },
  );
  return { events, registrations };
}

function buildRequests(students, procedures, services, { monthDate, timestamp, phone }) {
  const deliveries = ['Pick up at the office', 'Email (PDF)', 'Postal mail'];
  const rejectionReasons = {
    4: 'The household income certificate covers an outdated assessment period. Please submit a current certificate with a new application.',
    10: 'The resource title and course reference were not specified clearly enough. Include both identifiers in a new request.',
    6: 'The photograph is too low resolution to print a readable student card. Please provide a new passport-size photo.',
  };
  const requests = Array.from({ length: 30 }, (_, index) => {
    const [procedureId, status, age, subject, description, delivery] =
      fixtures.requests[index % fixtures.requests.length];
    const student = students[index < 18 ? 0 : ((index - 18) % 11) + 1];
    const procedure = procedures[procedureId - 1];
    const service = services[procedure.serviceId - 1];
    const createdAt = Array.isArray(age) ? monthDate(age) : timestamp(-age);
    const stages =
      status === 'Rejected'
        ? ['Submitted', 'In review', 'Rejected']
        : ['Submitted', 'In review', 'Approved', 'Completed'].slice(
            0,
            ['Submitted', 'In review', 'Approved', 'Completed'].indexOf(status) + 1,
          );
    const rejectionReason = rejectionReasons[procedureId];
    const history = stages.map((stage, step) => ({
      status: stage,
      date: new Date(Date.parse(createdAt) + (step * DAY) / 2).toISOString(),
      note: {
        Submitted: 'Request submitted by the student.',
        'In review': `The ${service.name} team is reviewing the file.`,
        Approved: 'The supporting documents have been validated and the request is approved.',
        Rejected: rejectionReason,
        Completed:
          delivery === 1
            ? `The signed document has been sent to ${student.email}.`
            : delivery === 2
              ? 'The document has been dispatched to the postal address provided.'
              : `Your document is ready for collection at ${service.location}.`,
      }[stage],
    }));
    return {
      id: index + 1,
      studentId: student.id,
      reference: `REQ-${new Date(createdAt).getUTCFullYear()}-${String(index + 1).padStart(4, '0')}`,
      procedureId,
      procedureTitle: procedure.title,
      serviceName: service.name,
      subject,
      description:
        index < 18 ? description : `${description} My programme is ${student.specialization}.`,
      contactEmail: student.email,
      ...(index % 4 ? { contactPhone: `+216${phone(students.indexOf(student))}` } : {}),
      deliveryMethod: deliveries[delivery],
      ...(delivery === 2
        ? {
            deliveryAddress: `${12 + index} University Avenue, Apartment ${index + 1}, 1002 Tunis, Tunisia`,
          }
        : {}),
      status,
      ...(status === 'Rejected' ? { rejectionReason } : {}),
      createdAt,
      updatedAt: history.at(-1).date,
      history,
      comments: history.slice(1).map((entry, step) => ({
        id: step + 1,
        author: service.name,
        date: entry.date,
        message: entry.note,
      })),
    };
  });
  return requests;
}

function buildPublications(students, { timestamp, monthDate }) {
  const lostFoundItems = fixtures.publications.map(
    ([studentNumber, type, category, status, age, title, description, image, location], index) => {
      const date = Array.isArray(age) ? monthDate(age) : timestamp(-age, age === 0 ? 8 : 10);
      const createdAt = new Date(Date.parse(date) + 30 * 60_000).toISOString();
      return {
        id: `lf${index + 1}`,
        studentId: `s${studentNumber}`,
        type,
        category,
        status,
        title,
        description,
        location,
        date,
        createdAt,
        updatedAt:
          status === 'active' ? createdAt : new Date(Date.parse(createdAt) + 2 * DAY).toISOString(),
        ...(image ? { imageUrl: `/images/lost-found/${image}.svg` } : {}),
        ...(index % 4 !== 1 ? { contactInfo: students[studentNumber - 1].email } : {}),
      };
    },
  );
  return lostFoundItems;
}

function buildAnnouncements({ timestamp }) {
  const deadline = timestamp(14).slice(0, 10).split('-').reverse().join('/');
  const announcements = fixtures.announcements.map(
    ([title, category, priority, isPinned, isRead, age, summary, content], index) => ({
      id: index + 1,
      title,
      category,
      priority,
      isPinned,
      isRead,
      summary,
      content: content.replaceAll('{deadline}', deadline),
      publishedAt: timestamp(-age, 8),
      author: {
        Academic: 'Academic Affairs Office',
        Campus: 'Campus Facilities Team',
        'Student Life': 'Student Life Office',
        'Financial Aid': 'Scholarships Office',
        Careers: 'Careers and Internships',
        Library: 'Library Team',
        Culture: 'Culture and Design Society',
        Sport: 'Campus Sports Association',
      }[category],
    }),
  );
  return announcements;
}

function buildNotifications(
  students,
  events,
  registrations,
  requests,
  announcements,
  { anchor, timestamp },
) {
  const notifications = [];
  const notify = (notification) =>
    notifications.push({ id: notifications.length + 1, ...notification });
  for (const registration of registrations.filter((entry) => entry.userId === 's1')) {
    const event = events[registration.eventId - 1];
    notify({
      studentId: 's1',
      type: 'event',
      title: 'Registration confirmed',
      message: `Your registration for "${event.title}" is confirmed.`,
      createdAt: registration.createdAt,
      isRead: Date.parse(event.endDate) < anchor.getTime(),
      link: `/campus-life/events/${event.id}`,
    });
  }
  for (const request of requests.filter((entry) => entry.studentId === 's1'))
    notify({
      studentId: 's1',
      type: 'request',
      title: `${request.procedureTitle}: ${request.status.toLowerCase()}`,
      message: `${request.reference}: ${request.history.at(-1).note}`,
      createdAt: request.updatedAt,
      isRead: ['Completed', 'Rejected'].includes(request.status),
      link: `/requests/${request.id}`,
    });
  for (const announcement of announcements.slice(0, 3))
    notify({
      studentId: 's1',
      type: 'announcement',
      title: announcement.title,
      message: announcement.summary,
      createdAt: announcement.publishedAt,
      isRead: announcement.isRead,
      link: '/announcements',
    });
  notify({
    studentId: 's1',
    type: 'announcement',
    title: 'Your student support contacts',
    message: 'For general enquiries, visit the Student Services reception during office hours.',
    createdAt: timestamp(-2, 11),
    isRead: false,
    link: null,
  });
  for (const student of students.slice(1, 4))
    notify({
      studentId: student.id,
      type: 'announcement',
      title: 'Library membership reminder',
      message: 'Bring your current student card when borrowing course materials.',
      createdAt: timestamp(-1, 10),
      isRead: true,
      link: '/services/2',
    });
  return notifications;
}

module.exports = {
  createDateContext,
  buildStudents,
  buildServices,
  buildProcedures,
  buildRequiredDocuments,
  buildDocumentProgress,
  buildEventData,
  buildRequests,
  buildPublications,
  buildAnnouncements,
  buildNotifications,
};
