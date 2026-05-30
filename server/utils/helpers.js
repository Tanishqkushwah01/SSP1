/**
 * Extract topics from syllabus text using simple NLP
 * In production, this would use OpenAI or similar
 */
export const extractTopicsFromText = (text) => {
  if (!text) return [];

  // Split by common delimiters and filter
  const lines = text.split('\n').filter((line) => line.trim().length > 0);

  // Common indicators of topics
  const topicIndicators = ['chapter', 'unit', 'module', 'section', 'topic', 'part', 'lesson'];
  const topics = [];
  const weights = {};

  lines.forEach((line) => {
    const lowerLine = line.toLowerCase().trim();

    // Check if line starts with a topic indicator
    const startsWithIndicator = topicIndicators.some((indicator) =>
      lowerLine.startsWith(indicator)
    );

    // Check for numbered patterns like "1.", "Chapter 1", etc.
    const hasNumber = /^\d+[.):\s-]/i.test(line);

    if (startsWithIndicator || hasNumber) {
      const topicName = line
        .replace(/^(chapter|unit|module|section|topic|part|lesson)\s*/gi, '')
        .replace(/^\d+[.):\s-]/, '')
        .trim();

      if (topicName && topicName.length > 3) {
        topics.push({
          name: topicName,
          description: `Covered in syllabus`,
          weight: hasNumber ? 0.8 : 0.6,
        });
      }
    }
  });

  // Remove duplicates
  const uniqueTopics = [];
  const seen = new Set();

  topics.forEach((topic) => {
    const key = topic.name.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      uniqueTopics.push(topic);
    }
  });

  return uniqueTopics.slice(0, 20); // Return top 20 topics
};

/**
 * Calculate estimated study hours from text length and complexity
 */
export const estimateStudyHours = (text, topicCount) => {
  const wordCount = text.split(/\s+/).length;
  const baseHours = Math.ceil(wordCount / 500); // ~500 words per hour
  const topicMultiplier = 1 + topicCount * 0.1; // More topics = more complexity

  return Math.ceil(baseHours * topicMultiplier * 1.2); // 20% buffer
};

/**
 * Format API response with consistent structure
 */
export const apiResponse = (success, data = null, error = null, statusCode = 200) => {
  return {
    success,
    data,
    error,
    timestamp: new Date().toISOString(),
    statusCode,
  };
};

/**
 * Validate email format
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Generate unique ID
 */
export const generateId = () => {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Parse schedule preferences
 */
export const parseSchedulePreferences = (preferences) => {
  return {
    monday: preferences?.includes('monday') || preferences?.includes('1'),
    tuesday: preferences?.includes('tuesday') || preferences?.includes('2'),
    wednesday: preferences?.includes('wednesday') || preferences?.includes('3'),
    thursday: preferences?.includes('thursday') || preferences?.includes('4'),
    friday: preferences?.includes('friday') || preferences?.includes('5'),
    saturday: preferences?.includes('saturday') || preferences?.includes('6'),
    sunday: preferences?.includes('sunday') || preferences?.includes('0'),
  };
};
