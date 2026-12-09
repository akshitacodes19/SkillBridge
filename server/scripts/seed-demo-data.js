const crypto = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');
const readline = require('node:readline/promises');
const dns = require('node:dns');
const mongoose = require('mongoose');

const User = require('../models/User');
const Swap = require('../models/Swap');
const ChatMessage = require('../models/ChatMessage');
const PlatformMessage = require('../models/PlatformMessage');
const { formatReviewDate } = require('../utils/reviewDate');

const SEED_VERSION = 'skillbridge-demo-v1';
const USER_MARKER = `[DEMO] [${SEED_VERSION}]`;
const RECORD_MARKER = `[${SEED_VERSION}]`;
const DAY_MS = 24 * 60 * 60 * 1000;
const EMAILS = Array.from({ length: 30 }, (_, index) =>
  `demo.user${String(index + 1).padStart(2, '0')}@skillbridge.test`
);
const CREDENTIALS_PATH = path.resolve(
  __dirname,
  '../../.local/skillbridge-demo-credentials.txt'
);

const PEOPLE = [
  ['Amara Chen', 'Seattle, WA', 'Enjoys making technical concepts approachable.'],
  ['Mateo Alvarez', 'Austin, TX', 'Likes collaborative projects and practical learning.'],
  ['Priya Nair', 'Toronto, ON', 'Interested in thoughtful design and clear communication.'],
  ['Oliver Brooks', 'Portland, OR', 'Enjoys building useful tools and sharing what works.'],
  ['Hana Kim', 'Vancouver, BC', 'Likes creative problem solving and peer learning.'],
  ['Noah Patel', 'Chicago, IL', 'Interested in data, community projects, and mentoring.'],
  ['Sofia Martinez', 'San Diego, CA', 'Enjoys visual storytelling and learning by doing.'],
  ['Elias Turner', 'Denver, CO', 'Likes helping people turn ideas into manageable plans.'],
  ['Maya Singh', 'Boston, MA', 'Interested in accessible products and inclusive design.'],
  ['Theo Martin', 'New York, NY', 'Enjoys creative projects and exchanging practical skills.'],
  ['Leila Hassan', 'Atlanta, GA', 'Likes language learning and community events.'],
  ['Ben Carter', 'Minneapolis, MN', 'Interested in sustainable projects and digital tools.'],
  ['Aisha Rahman', 'Philadelphia, PA', 'Enjoys helping people communicate with confidence.'],
  ['Lucas Silva', 'Miami, FL', 'Likes combining technology with creative work.'],
  ['Zoe Bennett', 'San Francisco, CA', 'Interested in product thinking and visual design.'],
  ['Arjun Mehta', 'Raleigh, NC', 'Enjoys data projects and sharing useful workflows.'],
  ['Grace Liu', 'Newark, NJ', 'Likes photography, storytelling, and collaborative learning.'],
  ['Daniel Kim', 'Madison, WI', 'Interested in reliable software and clear documentation.'],
  ['Nia Johnson', 'Detroit, MI', 'Enjoys coaching, planning, and neighborhood initiatives.'],
  ['Gabriel Costa', 'Phoenix, AZ', 'Likes music, media, and hands-on projects.'],
  ['Ella Murphy', 'Dublin, OH', 'Interested in writing, accessibility, and design systems.'],
  ['Samira Khan', 'Columbus, OH', 'Enjoys helping people organize goals and build confidence.'],
  ['Henry Adams', 'Nashville, TN', 'Likes practical technology and creative collaboration.'],
  ['Ruby Thompson', 'Baltimore, MD', 'Interested in community learning and digital media.'],
  ['Omar Farouk', 'Houston, TX', 'Enjoys mentoring and making complex topics simpler.'],
  ['Clara Evans', 'Sacramento, CA', 'Likes sustainable living and creative problem solving.'],
  ['Jai Kapoor', 'Charlotte, NC', 'Interested in product strategy and useful data insights.'],
  ['Isabel Flores', 'San Antonio, TX', 'Enjoys visual arts, languages, and peer learning.'],
  ["Finn O'Connor", 'Cleveland, OH', 'Likes music, clear writing, and practical projects.'],
  ['Talia Green', 'Tampa, FL', 'Interested in coaching, accessibility, and community work.']
].map(([name, location, bio]) => ({ name, location, bio }));

const SKILLS = [
  ['Python', 'Writing small scripts and automating routine tasks.'],
  ['JavaScript', 'Building interactive web experiences.'],
  ['React', 'Creating component-based user interfaces.'],
  ['SQL', 'Querying and organizing relational data.'],
  ['Data Visualization', 'Turning datasets into clear visual summaries.'],
  ['Cloud Computing', 'Understanding cloud services and deployments.'],
  ['Cybersecurity Basics', 'Applying practical security hygiene.'],
  ['UX Research', 'Learning from interviews and usability feedback.'],
  ['UI Design', 'Designing clear and consistent interfaces.'],
  ['Excel Modeling', 'Organizing data and building useful spreadsheets.'],
  ['Technical Writing', 'Explaining technical ideas in plain language.'],
  ['Project Management', 'Planning work and coordinating milestones.'],
  ['Digital Marketing', 'Planning practical online campaigns.'],
  ['Graphic Design', 'Creating visual assets for digital projects.'],
  ['Photography', 'Composing and editing everyday photographs.'],
  ['Video Editing', 'Assembling concise video stories.'],
  ['Public Speaking', 'Presenting ideas to a group with confidence.'],
  ['Creative Writing', 'Developing engaging short-form writing.'],
  ['Spanish Conversation', 'Practicing everyday conversational Spanish.'],
  ['Guitar', 'Learning chords and simple song arrangements.'],
  ['Baking', 'Following recipes and improving kitchen techniques.'],
  ['Gardening', 'Growing herbs and maintaining small gardens.'],
  ['Budgeting', 'Creating realistic personal and project budgets.'],
  ['Career Coaching', 'Setting professional goals and action plans.'],
  ['Resume Writing', 'Presenting experience clearly and concisely.'],
  ['Accessibility Auditing', 'Finding practical accessibility improvements.'],
  ['Product Strategy', 'Connecting user needs to product priorities.'],
  ['Tableau', 'Building dashboards for exploratory analysis.'],
  ['Figma Prototyping', 'Making interactive product prototypes.'],
  ['Podcast Editing', 'Editing conversational audio for publication.']
].map(([name, description]) => ({ name, description }));

const REVIEW_COMMENTS = [
  'Clear explanations and a patient step-by-step session.',
  'The exchange was organized and easy to follow.',
  'Useful feedback that I could apply right away.',
  'A friendly session with practical examples.',
  'We agreed on a goal and made steady progress.',
  'Thoughtful guidance and helpful follow-up notes.',
  'Good preparation and a relaxed learning pace.',
  'The session covered exactly what I wanted to learn.',
  'Helpful ideas, though we ran short on time.',
  'A positive exchange with clear next steps.',
  'Great collaboration and a useful result.',
  'The examples made a tricky topic much easier.',
  'A welcoming session with room for questions.',
  'We made progress and shared useful resources.',
  'Well structured and considerate throughout.',
  'A valuable exchange with practical takeaways.',
  'The topic was explained in a clear, approachable way.',
  'Good communication before and during the session.',
  'A useful first session with ideas for next time.',
  'Friendly and knowledgeable; I would exchange skills again.'
];

const REVIEW_RESPONSES = [
  'Thank you for the thoughtful feedback. I enjoyed the exchange too.',
  'Glad the examples were useful. Happy to continue practicing.',
  'Thanks for sharing your time and making the session collaborative.',
  'I appreciate the feedback and will plan a little more time next time.',
  'Thank you. It was great learning from your experience as well.',
  'Glad we could make progress together. Thanks for the kind words.',
  'Thanks for the helpful note. I enjoyed working through it with you.'
];

const STATUS_COUNTS = {
  completed: 12,
  accepted: 4,
  pending: 6,
  rejected: 5,
  cancelled: 3
};

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function addDays(date, days) {
  return new Date(date.getTime() + days * DAY_MS);
}

function addMonths(date, months) {
  const firstOfTargetMonth = new Date(Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth() + months,
    1,
    12
  ));
  const daysInMonth = new Date(Date.UTC(
    firstOfTargetMonth.getUTCFullYear(),
    firstOfTargetMonth.getUTCMonth() + 1,
    0
  )).getUTCDate();
  firstOfTargetMonth.setUTCDate(Math.min(date.getUTCDate(), daysInMonth));
  return firstOfTargetMonth;
}

function dateInPastMonth(anchorDate, monthsAgo, day) {
  const monthStart = new Date(Date.UTC(
    anchorDate.getUTCFullYear(),
    anchorDate.getUTCMonth() - monthsAgo,
    1,
    12
  ));
  const daysInMonth = new Date(Date.UTC(
    monthStart.getUTCFullYear(),
    monthStart.getUTCMonth() + 1,
    0
  )).getUTCDate();
  const candidate = new Date(monthStart);
  candidate.setUTCDate(Math.min(day, daysInMonth));
  if (candidate > anchorDate) {
    return addDays(anchorDate, -6);
  }
  return candidate;
}

function skillAt(index) {
  return SKILLS[(index + SKILLS.length) % SKILLS.length];
}

function seedObjectId(key) {
  const hexId = crypto.createHash('sha256')
    .update(`${SEED_VERSION}:${key}`)
    .digest('hex')
    .slice(0, 24);
  return new mongoose.Types.ObjectId(hexId);
}

function profileSkills(index) {
  const offeredIndexes = [index, index + 7, index + 14];
  const wantedIndexes = [index + 3, index + (index % 2 === 1 ? 11 : 5)];
  return {
    skillsOffered: offeredIndexes.map((skillIndex, position) => ({
      ...skillAt(skillIndex),
      proficiency: ['Intermediate', 'Advanced', 'Expert', 'Beginner'][
        (index + position) % 4
      ]
    })),
    skillsWanted: wantedIndexes.map((skillIndex, position) => ({
      ...skillAt(skillIndex),
      priority: ['High', 'Medium', 'Low'][(index + position) % 3]
    }))
  };
}

function completedSwapCount(index) {
  let count = 0;
  for (let swapIndex = 0; swapIndex < STATUS_COUNTS.completed; swapIndex++) {
    if (swapIndex === index || (swapIndex + 3) % PEOPLE.length === index) {
      count++;
    }
  }
  return count;
}

function countSkillMatchPairs(usersByIndex) {
  let reciprocal = 0;
  let oneWay = 0;
  for (let left = 0; left < usersByIndex.length; left++) {
    const leftUser = usersByIndex[left];
    const leftOffers = new Set(leftUser.skillsOffered.map(skill => skill.name.toLowerCase()));
    const leftWants = new Set(leftUser.skillsWanted.map(skill => skill.name.toLowerCase()));
    for (let right = left + 1; right < usersByIndex.length; right++) {
      const rightUser = usersByIndex[right];
      const rightOffers = new Set(rightUser.skillsOffered.map(skill => skill.name.toLowerCase()));
      const rightWants = new Set(rightUser.skillsWanted.map(skill => skill.name.toLowerCase()));
      const leftCanLearn = [...leftWants].some(skill => rightOffers.has(skill));
      const rightCanLearn = [...rightWants].some(skill => leftOffers.has(skill));
      if (leftCanLearn && rightCanLearn) {
        reciprocal++;
      } else if (leftCanLearn || rightCanLearn) {
        oneWay++;
      }
    }
  }
  return { reciprocal, oneWay };
}

function makeUserDocument(index, id, password, anchorDate) {
  const person = PEOPLE[index];
  const skills = profileSkills(index);
  const createdAt = addDays(addMonths(anchorDate, -15), index);
  return new User({
    _id: id,
    name: person.name,
    email: EMAILS[index],
    password,
    location: person.location,
    ...skills,
    availability: {
      weekdays: index % 2 === 0,
      weekends: index % 3 === 0,
      evenings: index % 4 !== 0,
      mornings: index % 5 === 0,
      customSchedule: index % 3 === 0 ? 'Flexible after work hours' : ''
    },
    isPublic: true,
    isBanned: false,
    swapsCompleted: completedSwapCount(index),
    bio: `${USER_MARKER} ${person.bio}`,
    createdAt,
    updatedAt: anchorDate
  });
}

function makeSwapSpecs(anchorDate) {
  const statuses = [
    ...Array(STATUS_COUNTS.completed).fill('completed'),
    ...Array(STATUS_COUNTS.accepted).fill('accepted'),
    ...Array(STATUS_COUNTS.pending).fill('pending'),
    ...Array(STATUS_COUNTS.rejected).fill('rejected'),
    ...Array(STATUS_COUNTS.cancelled).fill('cancelled')
  ];

  return statuses.map((status, index) => {
    const requesterIndex = index;
    const recipientIndex = (index + 3) % PEOPLE.length;
    let createdAt;
    let updatedAt;
    let scheduledDate;
    let completedDate;

    if (status === 'completed') {
      completedDate = dateInPastMonth(anchorDate, index, 14);
      createdAt = addDays(completedDate, -21);
      scheduledDate = addDays(completedDate, -2);
      updatedAt = completedDate;
    } else if (status === 'accepted') {
      createdAt = addDays(anchorDate, -25 + (index - 12) * 4);
      updatedAt = addDays(createdAt, 2);
      scheduledDate = addDays(anchorDate, 7 + (index - 12) * 7);
    } else if (status === 'pending') {
      createdAt = addDays(anchorDate, -1 - ((index - 16) % 5));
      updatedAt = createdAt;
      scheduledDate = addDays(anchorDate, 14 + ((index - 16) % 4) * 7);
    } else {
      const ageInMonths = status === 'rejected'
        ? 2 + (index - 22)
        : 1 + (index - 27) * 2;
      createdAt = dateInPastMonth(anchorDate, ageInMonths, 8);
      updatedAt = addDays(createdAt, 4);
      scheduledDate = addDays(createdAt, 7);
    }

    return {
      index,
      marker: `${RECORD_MARKER} swap-${String(index + 1).padStart(2, '0')}`,
      requesterIndex,
      recipientIndex,
      status,
      createdAt,
      updatedAt,
      scheduledDate,
      completedDate
    };
  });
}

function makeSwapDocument(spec, usersByIndex) {
  const requester = usersByIndex[spec.requesterIndex];
  const recipient = usersByIndex[spec.recipientIndex];
  const recipientWantsRequesterOffer = spec.recipientIndex % 2 === 1;
  const requestedSkill = recipient.skillsOffered.find(skill =>
    skill.name === requester.skillsWanted[0].name
  );
  const offeredSkill = requester.skillsOffered.find(skill =>
    skill.name === (
      recipientWantsRequesterOffer
        ? recipient.skillsWanted[1].name
        : requester.skillsOffered[0].name
    )
  );

  assert(requestedSkill, `Missing requested skill for swap ${spec.index + 1}`);
  assert(offeredSkill, `Missing offered skill for swap ${spec.index + 1}`);

  return new Swap({
    _id: seedObjectId(spec.marker),
    requester: requester._id,
    recipient: recipient._id,
    requestedSkill: {
      name: requestedSkill.name,
      description: requestedSkill.description
    },
    offeredSkill: {
      name: offeredSkill.name,
      description: offeredSkill.description
    },
    status: spec.status,
    message: `${spec.marker} I would like to exchange ${offeredSkill.name} for ${requestedSkill.name}.`,
    scheduledDate: spec.scheduledDate,
    completedDate: spec.completedDate,
    createdAt: spec.createdAt,
    updatedAt: spec.updatedAt
  });
}

function buildReviewSpecs(swapEntries, usersByIndex) {
  const completedEntries = swapEntries.filter(entry => entry.spec.status === 'completed');
  const ratings = [5, 4, 5, 4, 3, 5, 4, 5, 2, 4, 5, 3, 5, 4, 1, 5, 3, 4, 5, 2];
  const specs = [];

  completedEntries.forEach((entry, completedIndex) => {
    const swapSpec = entry.spec;
    const reviewDirections = completedIndex < 8
      ? [
          {
            reviewerIndex: swapSpec.requesterIndex,
            targetIndex: swapSpec.recipientIndex,
            swapRatingField: 'requesterRating'
          },
          {
            reviewerIndex: swapSpec.recipientIndex,
            targetIndex: swapSpec.requesterIndex,
            swapRatingField: 'recipientRating'
          }
        ]
      : [completedIndex % 2 === 0
          ? {
              reviewerIndex: swapSpec.requesterIndex,
              targetIndex: swapSpec.recipientIndex,
              swapRatingField: 'requesterRating'
            }
          : {
              reviewerIndex: swapSpec.recipientIndex,
              targetIndex: swapSpec.requesterIndex,
              swapRatingField: 'recipientRating'
            }];

    reviewDirections.forEach(direction => {
      const index = specs.length;
      const date = addDays(entry.document.completedDate, 2 + (index % 2));
      const isFlagged = index === 4 || index === 15;
      const helpfulVotes = [];
      const voteCount = index % 4 === 0 ? 2 : index % 2 === 0 ? 1 : 0;

      for (let voteIndex = 0; voteIndex < voteCount; voteIndex++) {
        const voterIndex = (direction.targetIndex + 10 + voteIndex * 3) % PEOPLE.length;
        helpfulVotes.push({
          voter: usersByIndex[voterIndex]._id,
          isHelpful: (index + voteIndex) % 3 !== 0,
          date: addDays(date, 1 + voteIndex)
        });
      }

      specs.push({
        index,
        swapEntry: entry,
        reviewer: usersByIndex[direction.reviewerIndex],
        target: usersByIndex[direction.targetIndex],
        swapRatingField: direction.swapRatingField,
        rating: ratings[index],
        comment: REVIEW_COMMENTS[index],
        date,
        helpfulVotes,
        flagged: isFlagged,
        flaggedBy: isFlagged
          ? usersByIndex[(direction.targetIndex + 10) % PEOPLE.length]._id
          : undefined,
        flaggedReason: isFlagged
          ? 'Demo moderation scenario: review is outside the agreed skill exchange.'
          : undefined,
        flaggedDate: isFlagged ? addDays(date, 1) : undefined,
        response: index % 3 === 0
          ? {
              text: REVIEW_RESPONSES[index % REVIEW_RESPONSES.length],
              date: addDays(date, 3)
            }
          : undefined
      });
    });
  });

  return specs;
}

function makeReviewDocument(spec) {
  const helpfulCount = spec.helpfulVotes.filter(vote => vote.isHelpful).length;
  const notHelpfulCount = spec.helpfulVotes.length - helpfulCount;
  return {
    reviewer: spec.reviewer._id,
    swap: spec.swapEntry.document._id,
    rating: spec.rating,
    comment: spec.comment,
    date: spec.date,
    flagged: spec.flagged,
    flaggedBy: spec.flaggedBy,
    flaggedReason: spec.flaggedReason,
    flaggedDate: spec.flaggedDate,
    helpfulVotes: spec.helpfulVotes,
    helpfulCount,
    notHelpfulCount,
    response: spec.response,
    verified: false
  };
}

function ratingMatches(actual, expected) {
  return Boolean(
    actual &&
    actual.rating === expected.rating &&
    actual.comment === expected.comment &&
    new Date(actual.date).getTime() === expected.date.getTime()
  );
}

function reviewsMatch(actual, expected) {
  const voteMatches = actual.helpfulVotes.length === expected.helpfulVotes.length &&
    actual.helpfulVotes.every((vote, index) => (
      String(vote.voter) === String(expected.helpfulVotes[index].voter) &&
      vote.isHelpful === expected.helpfulVotes[index].isHelpful &&
      new Date(vote.date).getTime() === expected.helpfulVotes[index].date.getTime()
    ));

  return (
    String(actual.reviewer) === String(expected.reviewer) &&
    String(actual.swap) === String(expected.swap) &&
    actual.rating === expected.rating &&
    actual.comment === expected.comment &&
    new Date(actual.date).getTime() === expected.date.getTime() &&
    Boolean(actual.flagged) === expected.flagged &&
    String(actual.flaggedBy || '') === String(expected.flaggedBy || '') &&
    String(actual.flaggedReason || '') === String(expected.flaggedReason || '') &&
    new Date(actual.flaggedDate || 0).getTime() === new Date(expected.flaggedDate || 0).getTime() &&
    (actual.helpfulCount || 0) === expected.helpfulCount &&
    (actual.notHelpfulCount || 0) === expected.notHelpfulCount &&
    Boolean(actual.verified) === false &&
    String(actual.response?.text || '') === String(expected.response?.text || '') &&
    new Date(actual.response?.date || 0).getTime() === new Date(expected.response?.date || 0).getTime() &&
    voteMatches
  );
}

function makeChatSpecs(swapEntries, usersByIndex) {
  const specs = [];
  swapEntries
    .filter(entry => entry.spec.status === 'accepted')
    .forEach((entry, acceptedIndex) => {
      const requester = usersByIndex[entry.spec.requesterIndex];
      const recipient = usersByIndex[entry.spec.recipientIndex];
      const messages = [
        {
          sender: requester,
          text: 'I can bring a short outline for our exchange.'
        },
        {
          sender: recipient,
          text: 'That works well. I will prepare a few practice examples.'
        }
      ];
      messages.forEach((message, messageIndex) => {
        const index = specs.length;
        specs.push({
          marker: `${RECORD_MARKER} chat-${String(index + 1).padStart(2, '0')}`,
          swap: entry.document,
          sender: message.sender,
          text: `${RECORD_MARKER} chat-${String(index + 1).padStart(2, '0')} ${message.text}`,
          createdAt: addDays(entry.spec.createdAt, 2 + acceptedIndex + messageIndex)
        });
      });
    });
  return specs;
}

function makePlatformMessageSpecs(anchorDate, usersByIndex) {
  const announcements = [
    {
      title: '[DEMO] Community skills showcase',
      text: 'Meet peers, share a short project, and discover new skills to learn.'
    },
    {
      title: '[DEMO] Peer learning office hours',
      text: 'Join a friendly practice session and bring one question for the group.'
    },
    {
      title: '[DEMO] Accessibility design workshop',
      text: 'Explore practical ways to make everyday digital experiences more accessible.'
    }
  ];

  return announcements.map((announcement, index) => ({
    title: announcement.title,
    message: `${RECORD_MARKER} announcement-${index + 1} ${announcement.text}`,
    readBy: usersByIndex
      .filter((_, userIndex) => (userIndex + index) % 3 === 0)
      .map(user => user._id),
    createdAt: addDays(anchorDate, [-90, -35, -3][index]),
    updatedAt: addDays(anchorDate, [-90, -35, -3][index])
  }));
}

function assertAccountMatchesProfile(user, index) {
  const expected = profileSkills(index);
  const offered = (user.skillsOffered || []).map(skill => skill.name);
  const wanted = (user.skillsWanted || []).map(skill => skill.name);
  assert(
    user.bio && user.bio.startsWith(USER_MARKER),
    `Reserved demo email ${EMAILS[index]} already exists without the seed marker.`
  );
  assert(
    JSON.stringify(offered) === JSON.stringify(expected.skillsOffered.map(skill => skill.name)) &&
      JSON.stringify(wanted) === JSON.stringify(expected.skillsWanted.map(skill => skill.name)),
    `Demo account ${EMAILS[index]} has changed skills; refusing to alter its activity.`
  );
  assert(user.isPublic && !user.isBanned, `Demo account ${EMAILS[index]} is not public and active.`);
  assert(
    user.swapsCompleted === completedSwapCount(index),
    `Demo account ${EMAILS[index]} has an unexpected completed-swap count.`
  );
}

function assertSwapMatchesSpec(swap, spec, usersByIndex) {
  const requester = usersByIndex[spec.requesterIndex];
  const recipient = usersByIndex[spec.recipientIndex];
  const recipientWantsRequesterOffer = spec.recipientIndex % 2 === 1;
  const requesterSkill = requester.skillsOffered.find(skill =>
    skill.name === (
      recipientWantsRequesterOffer
        ? recipient.skillsWanted[1].name
        : requester.skillsOffered[0].name
    )
  );
  const recipientSkill = recipient.skillsOffered.find(skill =>
    skill.name === requester.skillsWanted[0].name
  );
  assert(String(swap.requester) === String(requester._id), `Swap marker ${spec.marker} has another requester.`);
  assert(String(swap.recipient) === String(recipient._id), `Swap marker ${spec.marker} has another recipient.`);
  assert(swap.status === spec.status, `Swap marker ${spec.marker} has an unexpected status.`);
  assert(swap.message === `${spec.marker} I would like to exchange ${requesterSkill.name} for ${recipientSkill.name}.`,
    `Swap marker ${spec.marker} has unexpected content.`);
  assert(swap.requestedSkill.name === recipientSkill.name, `Swap marker ${spec.marker} has an invalid requested skill.`);
  assert(swap.offeredSkill.name === requesterSkill.name, `Swap marker ${spec.marker} has an invalid offered skill.`);
  assert(
    new Date(swap.createdAt).getTime() === spec.createdAt.getTime() &&
      new Date(swap.scheduledDate).getTime() === spec.scheduledDate.getTime() &&
      new Date(swap.completedDate || 0).getTime() === new Date(spec.completedDate || 0).getTime(),
    `Swap marker ${spec.marker} has unexpected dates.`
  );
}

function createPlan({
  anchorDate,
  credentials,
  plannedUserIds,
  existingUsers = new Map(),
  existingSwaps = new Map(),
  existingChats = new Map(),
  existingPlatformMessages = new Map(),
  unmarkedSwaps = []
}) {
  const usersByIndex = PEOPLE.map((person, index) => {
    const existing = existingUsers.get(EMAILS[index]);
    if (existing) {
      assertAccountMatchesProfile(existing, index);
      return existing;
    }
    return makeUserDocument(
      index,
      plannedUserIds[index],
      credentials.get(EMAILS[index]),
      anchorDate
    );
  });

  const swapSpecs = makeSwapSpecs(anchorDate);
  const pairKeys = new Set();
  const swapEntries = swapSpecs.map(spec => {
    const requesterId = String(usersByIndex[spec.requesterIndex]._id);
    const recipientId = String(usersByIndex[spec.recipientIndex]._id);
    const pairKey = [requesterId, recipientId].sort().join(':');
    assert(!pairKeys.has(pairKey), 'Seed plan contains duplicate user pairs.');
    pairKeys.add(pairKey);

    const existing = existingSwaps.get(spec.marker);
    let document;
    if (existing) {
      assertSwapMatchesSpec(existing, spec, usersByIndex);
      document = existing;
    } else {
      assert(
        !unmarkedSwaps.some(swap =>
          [String(swap.requester), String(swap.recipient)].sort().join(':') === pairKey
        ),
        `A swap already exists for the planned pair ${spec.requesterIndex + 1}/${spec.recipientIndex + 1}; refusing to duplicate it.`
      );
      document = makeSwapDocument(spec, usersByIndex);
    }
    return { spec, document };
  });

  const reviewSpecs = buildReviewSpecs(swapEntries, usersByIndex);
  const reviewWritePlan = reviewSpecs.map(spec => {
    const expected = makeReviewDocument(spec);
    const swap = spec.swapEntry.document;
    const existingReviews = spec.target.ratings.filter(review =>
      String(review.reviewer) === String(spec.reviewer._id) &&
      String(review.swap) === String(swap._id)
    );
    assert(existingReviews.length <= 1, 'Duplicate reviewer/swap reviews exist; refusing to modify them.');
    const existingReview = existingReviews[0];
    if (existingReview) {
      assert(reviewsMatch(existingReview, expected), 'A seeded review has changed; refusing to overwrite it.');
    }

    const existingSwapRating = swap[spec.swapRatingField];
    if (existingSwapRating && existingSwapRating.rating !== undefined) {
      assert(ratingMatches(existingSwapRating, expected), 'A swap rating has changed; refusing to overwrite it.');
    }

    if (!existingReview) {
      spec.target.ratings.push(expected);
    }
    if (!existingSwapRating || existingSwapRating.rating === undefined) {
      swap[spec.swapRatingField] = {
        rating: expected.rating,
        comment: expected.comment,
        date: expected.date
      };
    }

    return {
      ...spec,
      expected,
      existingReview: Boolean(existingReview)
    };
  });

  const chatSpecs = makeChatSpecs(swapEntries, usersByIndex);
  const chatEntries = chatSpecs.map(spec => {
    const existing = existingChats.get(spec.text);
    if (existing) {
      assert(
        String(existing.swap) === String(spec.swap._id) &&
          String(existing.sender) === String(spec.sender._id) &&
          existing.message === spec.text,
        `Chat marker ${spec.marker} conflicts with an existing record.`
      );
      return { spec, document: existing };
    }
    return {
      spec,
      document: new ChatMessage({
        _id: seedObjectId(spec.marker),
        swap: spec.swap._id,
        sender: spec.sender._id,
        message: spec.text,
        createdAt: spec.createdAt,
        updatedAt: spec.createdAt
      })
    };
  });

  const platformMessageSpecs = makePlatformMessageSpecs(anchorDate, usersByIndex);
  const platformMessageEntries = platformMessageSpecs.map(spec => {
    const existing = existingPlatformMessages.get(spec.message);
    if (existing) {
      assert(existing.title === spec.title, 'A seeded platform announcement has changed title.');
      return { spec, document: existing };
    }
    return {
      spec,
      document: new PlatformMessage({
        _id: seedObjectId(spec.message),
        ...spec
      })
    };
  });

  const newUsers = usersByIndex.filter(user => user.isNew);
  const changedUsers = usersByIndex.filter(user => !user.isNew && user.isModified('ratings'));
  const newSwaps = swapEntries.filter(entry => entry.document.isNew);
  const changedSwaps = swapEntries.filter(entry => !entry.document.isNew && (
    entry.document.isModified('requesterRating') ||
    entry.document.isModified('recipientRating')
  ));
  const newChats = chatEntries.filter(entry => entry.document.isNew);
  const newPlatformMessages = platformMessageEntries.filter(entry => entry.document.isNew);

  return {
    anchorDate,
    usersByIndex,
    swapEntries,
    reviewWritePlan,
    chatEntries,
    platformMessageEntries,
    writeUsers: [...new Set([...newUsers, ...changedUsers])],
    writeSwaps: [...newSwaps, ...changedSwaps].map(entry => entry.document),
    writeChats: newChats.map(entry => entry.document),
    writePlatformMessages: newPlatformMessages.map(entry => entry.document),
    counts: {
      users: newUsers.length,
      swaps: newSwaps.length,
      reviews: reviewWritePlan.filter(review => !review.existingReview).length,
      chatMessages: newChats.length,
      platformMessages: newPlatformMessages.length
    }
  };
}

async function validatePlan(plan) {
  for (const user of plan.writeUsers) {
    await user.validate();
  }
  for (const swap of plan.writeSwaps) {
    await swap.validate();
  }
  for (const message of plan.writeChats) {
    await message.validate();
  }
  for (const message of plan.writePlatformMessages) {
    await message.validate();
  }

  const profileCombos = new Set();
  for (const user of plan.usersByIndex) {
    const combo = JSON.stringify({
      offered: user.skillsOffered.map(skill => skill.name),
      wanted: user.skillsWanted.map(skill => skill.name)
    });
    assert(!profileCombos.has(combo), 'Demo users must have distinct skill combinations.');
    profileCombos.add(combo);
    assert(user.skillsOffered.length === 3 && user.skillsWanted.length === 2,
      'Each demo user must have three offered and two wanted skills.');
  }
  const skillMatchPairs = countSkillMatchPairs(plan.usersByIndex);
  assert(skillMatchPairs.reciprocal >= 15 && skillMatchPairs.oneWay > 0,
    'Demo skill profiles must include reciprocal and one-way recommendations.');

  const actualStatusCounts = Object.fromEntries(
    Object.keys(STATUS_COUNTS).map(status => [status, 0])
  );
  let reciprocalSwapPairs = 0;
  let oneWaySwapPairs = 0;
  for (const entry of plan.swapEntries) {
    const swap = entry.document;
    actualStatusCounts[swap.status]++;
    const requester = plan.usersByIndex[entry.spec.requesterIndex];
    const recipient = plan.usersByIndex[entry.spec.recipientIndex];
    assert(
      recipient.skillsOffered.some(skill => skill.name === swap.requestedSkill.name) &&
        requester.skillsOffered.some(skill => skill.name === swap.offeredSkill.name),
      `Swap ${entry.spec.index + 1} references a skill not offered by its participant.`
    );
    assert(
      requester.skillsWanted.some(skill => skill.name === swap.requestedSkill.name),
      `Swap ${entry.spec.index + 1} is not a match for the requester's wanted skill.`
    );
    const recipientWantsOffer = recipient.skillsWanted.some(skill =>
      skill.name === swap.offeredSkill.name
    );
    if (recipientWantsOffer) {
      reciprocalSwapPairs++;
    } else {
      oneWaySwapPairs++;
    }
    assert(
      recipientWantsOffer === (entry.spec.recipientIndex % 2 === 1),
      `Swap ${entry.spec.index + 1} has an unexpected reciprocal-match direction.`
    );
    if (swap.status === 'completed') {
      assert(swap.completedDate && swap.completedDate >= swap.createdAt,
        'Completed swaps must have a completion date after creation.');
    }
  }
  assert(
    JSON.stringify(actualStatusCounts) === JSON.stringify(STATUS_COUNTS),
    'Seed swap status distribution does not match the proposal.'
  );
  assert(reciprocalSwapPairs === 15 && oneWaySwapPairs === 15,
    'Expected 15 reciprocal and 15 one-way compatible swap pairs.');

  for (const review of plan.reviewWritePlan) {
    const swap = review.swapEntry.document;
    const targetIsRecipient = String(swap.recipient) === String(review.target._id);
    const reviewerIsRequester = String(swap.requester) === String(review.reviewer._id);
    assert(swap.status === 'completed', 'Reviews must reference completed swaps.');
    assert(
      (targetIsRecipient && reviewerIsRequester && review.swapRatingField === 'requesterRating') ||
        (!targetIsRecipient && !reviewerIsRequester && review.swapRatingField === 'recipientRating'),
      'Review participants do not match the corresponding swap rating direction.'
    );
    assert(review.date >= swap.completedDate, 'Review dates must follow swap completion.');
    assert(
      ratingMatches(swap[review.swapRatingField], {
        rating: review.rating,
        comment: review.comment,
        date: review.date
      }),
      'Review export and swap rating values must agree.'
    );
    assert(
      review.expected.helpfulCount === review.expected.helpfulVotes.filter(vote => vote.isHelpful).length &&
        review.expected.notHelpfulCount === review.expected.helpfulVotes.filter(vote => !vote.isHelpful).length,
      'Helpful vote totals must match the vote records.'
    );
    assert(
      review.expected.helpfulVotes.every(vote =>
        plan.usersByIndex.some(user => String(user._id) === String(vote.voter))
      ),
      'Helpful votes must reference demo users.'
    );
    assert(
      new Set(review.expected.helpfulVotes.map(vote => String(vote.voter))).size ===
        review.expected.helpfulVotes.length &&
        review.expected.helpfulVotes.every(vote =>
          String(vote.voter) !== String(review.target._id) &&
          String(vote.voter) !== String(review.reviewer._id) &&
          vote.date >= review.date
        ),
      'Helpful votes must be unique, valid, and dated after the review.'
    );
    if (review.expected.flagged) {
      assert(
        review.expected.flaggedBy &&
          plan.usersByIndex.some(user => String(user._id) === String(review.expected.flaggedBy)) &&
          String(review.expected.flaggedBy) !== String(review.target._id) &&
          String(review.expected.flaggedBy) !== String(review.reviewer._id) &&
          review.expected.flaggedReason &&
          review.expected.flaggedDate >= review.date,
        'Flag metadata must have a valid reporter, reason, and date.'
      );
    }
    if (review.expected.response) {
      assert(review.expected.response.text && review.expected.response.date >= review.date,
        'Review responses must contain text and follow the review date.');
    }
    assert(review.expected.verified === false, 'Demo reviews must not invent admin verification references.');

    const exportRow = [
      review.reviewer.name,
      review.reviewer.email,
      review.rating,
      review.comment,
      formatReviewDate(review.date),
      review.expected.helpfulCount,
      review.expected.notHelpfulCount,
      review.expected.verified ? 'Yes' : 'No',
      review.expected.response ? review.expected.response.text : '',
      review.expected.response ? formatReviewDate(review.expected.response.date) : ''
    ];
    assert(
      exportRow.length === 10 &&
        exportRow[0] &&
        exportRow[1] &&
        exportRow[4] &&
        exportRow.every(value => !String(value).includes('"') && !String(value).includes('\n')) &&
        exportRow[5] + exportRow[6] === review.expected.helpfulVotes.length,
      'A demo review is missing a value used by the CSV export.'
    );
  }

  assert(plan.reviewWritePlan.length === 20, 'Expected exactly 20 demo reviews.');
  assert(plan.reviewWritePlan.filter(review => review.expected.flagged).length === 2,
    'Expected two moderation flag examples.');
  assert(plan.reviewWritePlan.filter(review => review.expected.response).length === 7,
    'Expected seven review responses.');
  assert(plan.reviewWritePlan.reduce(
    (total, review) => total + review.expected.helpfulVotes.length,
    0
  ) === 15, 'Expected 15 helpfulness vote records.');
  assert(plan.chatEntries.length === 8, 'Expected exactly eight accepted-swap chat messages.');
  assert(plan.platformMessageEntries.length === 3, 'Expected exactly three platform announcements.');
  assert(plan.platformMessageEntries.every(entry => entry.spec.title.startsWith('[DEMO]')),
    'Every seeded platform announcement must be labeled [DEMO].');
}

function getCredentialsFromText(text) {
  const lines = text.split(/\r?\n/);
  const anchorLine = lines.find(line => line.startsWith('Anchor: '));
  const anchorDate = anchorLine ? new Date(anchorLine.slice('Anchor: '.length)) : null;
  assert(anchorDate && !Number.isNaN(anchorDate.getTime()), 'Credentials report has no valid seed anchor.');

  const credentials = new Map();
  lines.forEach(line => {
    const match = line.match(/^([^\t]+)\t([a-f0-9]{48})$/);
    if (match) {
      credentials.set(match[1], match[2]);
    }
  });
  assert(EMAILS.every(email => credentials.has(email)), 'Credentials report is incomplete.');
  assert(credentials.size === EMAILS.length, 'Credentials report contains unexpected accounts.');
  return { anchorDate, credentials };
}

function makeCredentialText(anchorDate, credentials) {
  return [
    'SkillBridge demo account credentials. Local-only; do not share or commit.',
    `Seed version: ${SEED_VERSION}`,
    `Anchor: ${anchorDate.toISOString()}`,
    'Email\tPassword',
    ...EMAILS.map(email => `${email}\t${credentials.get(email)}`),
    ''
  ].join('\n');
}

async function readCredentialFile() {
  try {
    return await fs.readFile(CREDENTIALS_PATH, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') {
      return null;
    }
    throw error;
  }
}

async function createCredentials(existingDemoUserCount) {
  const report = await readCredentialFile();
  if (report) {
    return {
      ...getCredentialsFromText(report),
      needsWrite: false
    };
  }

  assert(
    existingDemoUserCount === 0,
    'Seeded users already exist but the ignored credential report is missing; refusing to reset passwords.'
  );
  const anchorDate = new Date();
  const credentials = new Map(EMAILS.map(email => [
    email,
    crypto.randomBytes(24).toString('hex')
  ]));
  return { anchorDate, credentials, needsWrite: true };
}

async function writeCredentials(anchorDate, credentials) {
  await fs.mkdir(path.dirname(CREDENTIALS_PATH), { recursive: true });
  const handle = await fs.open(CREDENTIALS_PATH, 'wx', 0o600);
  try {
    await handle.writeFile(makeCredentialText(anchorDate, credentials), 'utf8');
  } finally {
    await handle.close();
  }
}

function profileHasMarker(user) {
  return typeof user.bio === 'string' && user.bio.startsWith(USER_MARKER);
}

function assertUniqueMarkerRecords(records, description) {
  const map = new Map();
  for (const record of records) {
    const key = record.message;
    assert(!map.has(key), `Duplicate ${description} marker found.`);
    map.set(key, record);
  }
  return map;
}

async function confirmDatabase(dbName, userCount, planCounts) {
  const confirmation = `SEED DEMO DATA TO ${dbName}`;
  console.log(`Target database: ${dbName}`);
  console.log(`Existing User count: ${userCount}`);
  console.log(
    `Planned inserts: ${planCounts.users} users, ${planCounts.swaps} swaps, ` +
    `${planCounts.reviews} reviews, ${planCounts.chatMessages} chat messages, ` +
    `${planCounts.platformMessages} platform announcements.`
  );
  console.log(`To continue, type exactly: ${confirmation}`);

  assert(
    process.stdin.isTTY && process.stdout.isTTY,
    'Database writes require an interactive terminal for explicit confirmation.'
  );
  const prompt = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  let answer;
  try {
    answer = await prompt.question('Confirmation: ');
  } finally {
    prompt.close();
  }
  assert(answer === confirmation, 'Confirmation did not match; no database records were written.');
}

async function saveNewOrAppendedDocuments(plan) {
  for (const user of plan.writeUsers) {
    await user.save({ timestamps: false });
  }
  for (const swap of plan.writeSwaps) {
    await swap.save({ timestamps: false });
  }
  for (const message of plan.writeChats) {
    await message.save({ timestamps: false });
  }
  for (const message of plan.writePlatformMessages) {
    await message.save({ timestamps: false });
  }
}

async function runDryRun() {
  const anchorDate = new Date();
  const credentials = new Map(EMAILS.map(email => [
    email,
    crypto.randomBytes(24).toString('hex')
  ]));
  const usersByIndex = PEOPLE.map((_, index) =>
    makeUserDocument(index, seedObjectId(`user:${EMAILS[index]}`), credentials.get(EMAILS[index]), anchorDate)
  );
  const swapEntries = makeSwapSpecs(anchorDate).map(spec => ({
    spec,
    document: makeSwapDocument(spec, usersByIndex)
  }));
  const reviewSpecs = buildReviewSpecs(swapEntries, usersByIndex);

  reviewSpecs.forEach(spec => {
    const review = makeReviewDocument(spec);
    spec.target.ratings.push(review);
    spec.swapEntry.document[spec.swapRatingField] = {
      rating: review.rating,
      comment: review.comment,
      date: review.date
    };
  });

  const chatEntries = makeChatSpecs(swapEntries, usersByIndex).map(spec => ({
    spec,
    document: new ChatMessage({
      _id: seedObjectId(spec.marker),
      swap: spec.swap._id,
      sender: spec.sender._id,
      message: spec.text,
      createdAt: spec.createdAt,
      updatedAt: spec.createdAt
    })
  }));
  const platformMessageEntries = makePlatformMessageSpecs(anchorDate, usersByIndex).map(spec => ({
    spec,
    document: new PlatformMessage({
      _id: seedObjectId(spec.message),
      ...spec
    })
  }));
  const plan = {
    anchorDate,
    usersByIndex,
    swapEntries,
    reviewWritePlan: reviewSpecs.map(spec => ({
      ...spec,
      expected: makeReviewDocument(spec)
    })),
    chatEntries,
    platformMessageEntries,
    writeUsers: usersByIndex,
    writeSwaps: swapEntries.map(entry => entry.document),
    writeChats: chatEntries.map(entry => entry.document),
    writePlatformMessages: platformMessageEntries.map(entry => entry.document),
    counts: {
      users: usersByIndex.length,
      swaps: swapEntries.length,
      reviews: reviewSpecs.length,
      chatMessages: chatEntries.length,
      platformMessages: platformMessageEntries.length
    }
  };

  await validatePlan(plan);
  console.log('Offline demo seed validation passed. No database connection was made.');
  console.log(`Planned users: ${plan.counts.users}`);
  console.log(`Planned skill entries: ${plan.usersByIndex.reduce(
    (total, user) => total + user.skillsOffered.length + user.skillsWanted.length,
    0
  )}`);
  console.log(`Planned skill match pairs: ${countSkillMatchPairs(plan.usersByIndex).reciprocal} reciprocal, ` +
    `${countSkillMatchPairs(plan.usersByIndex).oneWay} one-way`);
  console.log('Planned compatible swap pairs: 15 reciprocal and 15 one-way');
  console.log(`Planned swaps: ${plan.counts.swaps} ${JSON.stringify(STATUS_COUNTS)}`);
  console.log(`Planned reviews: ${plan.counts.reviews}`);
  console.log('Planned review metadata: 7 responses, 15 helpfulness votes, 2 moderation flags');
  console.log(`Planned chat messages: ${plan.counts.chatMessages}`);
  console.log(`Planned [DEMO] platform announcements: ${plan.counts.platformMessages}`);
}

async function runSeed() {
  const serverEnvPath = path.resolve(__dirname, '../.env');
  require('dotenv').config({ path: serverEnvPath });
  require('dotenv').config();
  assert(process.env.MONGODB_URI, 'MONGODB_URI must be explicitly configured; no default database is used.');
    dns.setServers(['8.8.8.8', '8.8.4.4']);

  await mongoose.connect(process.env.MONGODB_URI, {
    autoCreate: false,
    autoIndex: false
  });
  try {
    const dbName = mongoose.connection.db.databaseName;
    const existingUserCount = await User.countDocuments();

    const existingUserDocs = await User.find({ email: { $in: EMAILS } });
    const existingUsers = new Map();
    for (const user of existingUserDocs) {
      const index = EMAILS.indexOf(user.email);
      assert(index !== -1 && profileHasMarker(user),
        `Reserved demo email ${user.email} belongs to an unmarked account; no records will be changed.`);
      assert(!existingUsers.has(user.email), `Duplicate reserved email found: ${user.email}`);
      existingUsers.set(user.email, user);
    }

    const credentialData = await createCredentials(existingUsers.size);
    const credentials = credentialData.credentials;
    const userIds = EMAILS.map(email =>
      existingUsers.get(email)?._id || seedObjectId(`user:${email}`)
    );
    const userIdSet = userIds;
    const swapSpecs = makeSwapSpecs(credentialData.anchorDate);
    const swapMarkers = swapSpecs.map(spec => spec.marker);
    const existingSwapDocs = await Swap.find({
      requester: { $in: userIdSet },
      recipient: { $in: userIdSet }
    });
    const existingSwapsByMarker = assertUniqueMarkerRecords(
      existingSwapDocs.filter(swap => swapMarkers.includes(swap.message)),
      'swap'
    );
    const plannedPairs = new Set(swapSpecs.map(spec => {
      const requesterId = String(userIds[spec.requesterIndex]);
      const recipientId = String(userIds[spec.recipientIndex]);
      return [requesterId, recipientId].sort().join(':');
    }));
    const unmarkedSwaps = existingSwapDocs.filter(swap =>
      !swapMarkers.includes(swap.message) &&
      plannedPairs.has([String(swap.requester), String(swap.recipient)].sort().join(':'))
    );

    const profileDocuments = PEOPLE.map((_, index) =>
      existingUsers.get(EMAILS[index]) ||
      makeUserDocument(index, userIds[index], credentials.get(EMAILS[index]), credentialData.anchorDate)
    );
    const preliminarySwapEntries = swapSpecs.map(spec => {
      const existing = existingSwapsByMarker.get(spec.marker);
      return {
        spec,
        document: existing || makeSwapDocument(spec, profileDocuments)
      };
    });
    const expectedChatSpecs = makeChatSpecs(preliminarySwapEntries, profileDocuments);
    const existingChatDocs = await ChatMessage.find({
      message: { $in: expectedChatSpecs.map(spec => spec.text) }
    });
    const existingChats = assertUniqueMarkerRecords(existingChatDocs, 'chat');

    const expectedPlatformSpecs = makePlatformMessageSpecs(credentialData.anchorDate, profileDocuments);
    const existingPlatformDocs = await PlatformMessage.find({
      $or: [
        { message: { $in: expectedPlatformSpecs.map(spec => spec.message) } },
        { title: { $in: expectedPlatformSpecs.map(spec => spec.title) } }
      ]
    });
    const existingPlatformMessages = new Map();
    for (const message of existingPlatformDocs) {
      const expected = expectedPlatformSpecs.find(spec =>
        spec.message === message.message || spec.title === message.title
      );
      assert(expected && expected.message === message.message && expected.title === message.title,
        `Platform message title collision found for "${message.title}".`);
      assert(!existingPlatformMessages.has(message.message), 'Duplicate demo platform announcement found.');
      existingPlatformMessages.set(message.message, message);
    }

    const plan = createPlan({
      anchorDate: credentialData.anchorDate,
      credentials,
      plannedUserIds: userIds,
      existingUsers,
      existingSwaps: existingSwapsByMarker,
      existingChats,
      existingPlatformMessages,
      unmarkedSwaps
    });
    await validatePlan(plan);
    await confirmDatabase(dbName, existingUserCount, plan.counts);

    if (credentialData.needsWrite) {
      await writeCredentials(credentialData.anchorDate, credentials);
    }

    await saveNewOrAppendedDocuments(plan);
    console.log('Demo seed completed.');
    console.log(`Created users: ${plan.counts.users}`);
    console.log(`Created swaps: ${plan.counts.swaps}`);
    console.log(`Added embedded reviews: ${plan.counts.reviews}`);
    console.log(`Created chat messages: ${plan.counts.chatMessages}`);
    console.log(`Created platform announcements: ${plan.counts.platformMessages}`);
    console.log(`Local credentials report: ${path.relative(process.cwd(), CREDENTIALS_PATH)}`);
  } finally {
    await mongoose.disconnect();
  }
}

async function main() {
  if (process.argv.includes('--dry-run')) {
    await runDryRun();
    return;
  }
  await runSeed();
}

main().catch(error => {
  console.error(`Demo seed failed: ${error.message}`);
  process.exitCode = 1;
});
