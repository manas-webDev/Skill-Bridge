export function normalizeSkill(raw) {
  if (typeof raw !== 'string') {
    return '';
  }
  return raw.trim().toLowerCase().slice(0, 40).trim();
}

export function cleanSkillList(skills) {
  if (!Array.isArray(skills)) {
    return [];
  }
  const cleaned = [];
  for (const item of skills) {
    const skill = normalizeSkill(item);
    if (skill && !cleaned.includes(skill)) {
      cleaned.push(skill);
    }
    if (cleaned.length >= 15) {
      break;
    }
  }
  return cleaned;
}

export function getProfileCompletion(profile) {
  if (!profile) {
    return 0;
  }

  let score = 0;
  if (typeof profile.displayName === 'string' && profile.displayName.trim().length > 0) {
    score += 25;
  }
  if (typeof profile.city === 'string' && profile.city.trim().length > 0) {
    score += 20;
  }
  if (typeof profile.bio === 'string' && profile.bio.trim().length > 0) {
    score += 20;
  }
  if (Array.isArray(profile.teachSkills) && profile.teachSkills.length > 0) {
    score += 20;
  }
  if (Array.isArray(profile.learnSkills) && profile.learnSkills.length > 0) {
    score += 15;
  }
  return score;
}

export function formatDate(value) {
  if (!value) {
    return 'Just now';
  }

  let dateObj = null;
  if (value instanceof Date) {
    dateObj = value;
  } else if (typeof value === 'string' || typeof value === 'number') {
    dateObj = new Date(value);
  }

  if (!dateObj || Number.isNaN(dateObj.getTime())) {
    return 'Just now';
  }

  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function toLowerSkillList(skills) {
  if (!Array.isArray(skills)) {
    return [];
  }
  const result = [];
  for (const item of skills) {
    if (typeof item === 'string') {
      const clean = item.trim().toLowerCase();
      if (clean && !result.includes(clean)) {
        result.push(clean);
      }
    }
  }
  return result;
}

export function getSkillMatchInfo(myProfile, otherLearner) {
  const myTeach = toLowerSkillList(myProfile?.teachSkills);
  const myLearn = toLowerSkillList(myProfile?.learnSkills);
  const theirTeach = toLowerSkillList(otherLearner?.teachSkills);
  const theirLearn = toLowerSkillList(otherLearner?.learnSkills);

  const canLearnFromThem = [];
  for (const skill of theirTeach) {
    if (myLearn.includes(skill)) {
      canLearnFromThem.push(skill);
    }
  }

  const canTeachThem = [];
  for (const skill of myTeach) {
    if (theirLearn.includes(skill)) {
      canTeachThem.push(skill);
    }
  }

  const totalMatches = canLearnFromThem.length + canTeachThem.length;
  const isMutual = canLearnFromThem.length > 0 && canTeachThem.length > 0;

  return {
    canLearnFromThem,
    canTeachThem,
    totalMatches,
    isMutual,
  };
}
