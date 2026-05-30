/**
 * AI Service - Handles AI tutor responses
 * In production, this would integrate with Claude API, GPT, or similar
 */

export const generateAIResponse = async (question, context) => {
  // Simulate AI response generation
  // In production, this would call an actual AI API

  const responses = {
    photosynthesis: "Photosynthesis is the process by which plants convert light energy into chemical energy stored in glucose. It occurs in two main stages: the light-dependent reactions in the thylakoid membranes and the light-independent reactions (Calvin cycle) in the stroma. The overall equation is: 6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ + 6O₂.",
    mitochondria: "Mitochondria are the powerhouse of the cell, responsible for ATP production through cellular respiration. They contain inner and outer membranes, cristae, and the matrix. The process involves glycolysis, the citric acid cycle, and oxidative phosphorylation, generating up to 36 ATP molecules per glucose molecule.",
    calculus: "Calculus is the mathematical study of continuous change. It consists of two main branches: differential calculus (studying rates of change and slopes) and integral calculus (studying accumulation and areas). The fundamental theorem of calculus links these two concepts together.",
  };

  // Check if question contains keywords
  const lowerQuestion = question.toLowerCase();
  for (const [key, response] of Object.entries(responses)) {
    if (lowerQuestion.includes(key)) {
      return response;
    }
  }

  // Default response
  return `That's a great question about ${context?.topic || 'this topic'}! This covers important concepts that are central to understanding the material. I recommend reviewing the related study materials and practice problems to solidify your understanding. Would you like me to explain any specific part in more detail?`;
};

export const extractTopicMentions = (text) => {
  const commonTopics = [
    'photosynthesis',
    'mitochondria',
    'calculus',
    'algebra',
    'chemistry',
    'physics',
    'biology',
    'history',
    'literature',
  ];

  const mentioned = commonTopics.filter((topic) =>
    text.toLowerCase().includes(topic)
  );

  return mentioned;
};

export const generateStudyTip = (topic, difficulty) => {
  const tips = {
    easy: `Great job with ${topic}! Try to teach this concept to someone else to deepen your understanding.`,
    medium: `Keep working on ${topic}. Break it down into smaller parts and practice regularly.`,
    hard: `${topic} can be challenging! Try different learning resources and discuss with peers.`,
  };

  return tips[difficulty] || tips.medium;
};
