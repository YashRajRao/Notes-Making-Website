
import { format, formatDistanceToNow, isToday, isYesterday, isThisWeek, isValid, parseISO } from 'date-fns';

// Production logging for date errors
const logError = (operation, error, context = {}) => {
  console.error(`[dateUtils] ERROR in ${operation}:`, {
    error: error.message,
    timestamp: new Date().toISOString(),
    ...context
  });
};

// Safe date parser
const parseTimestamp = (timestamp) => {
  try {
    if (!timestamp) {
      return null;
    }

    // Firestore Timestamp
    if (timestamp.toDate && typeof timestamp.toDate === 'function') {
      const date = timestamp.toDate();
      if (!isValid(date)) {
        throw new Error('Invalid Firestore timestamp');
      }
      return date;
    }

    // JavaScript Date
    if (timestamp instanceof Date) {
      if (!isValid(timestamp)) {
        throw new Error('Invalid Date object');
      }
      return timestamp;
    }

    // ISO String
    if (typeof timestamp === 'string') {
      const date = parseISO(timestamp);
      if (!isValid(date)) {
        throw new Error('Invalid ISO string');
      }
      return date;
    }

    // Unix timestamp (milliseconds)
    if (typeof timestamp === 'number') {
      const date = new Date(timestamp);
      if (!isValid(date)) {
        throw new Error('Invalid timestamp number');
      }
      return date;
    }

    throw new Error('Unsupported timestamp format');
  } catch (error) {
    logError('parseTimestamp', error, { timestamp });
    return null;
  }
};

export const formatDate = (timestamp) => {
  try {
    if (!timestamp) {
      return '';
    }
    
    const date = parseTimestamp(timestamp);
    
    if (!date) {
      return 'Invalid date';
    }
    
    if (isToday(date)) {
      return `Today, ${format(date, 'HH:mm')}`;
    }
    
    if (isYesterday(date)) {
      return `Yesterday, ${format(date, 'HH:mm')}`;
    }
    
    if (isThisWeek(date)) {
      return format(date, 'EEEE, HH:mm');
    }
    
    return format(date, 'MMM dd, yyyy • HH:mm');
  } catch (error) {
    logError('formatDate', error, { timestamp });
    return 'Invalid date';
  }
};

export const formatRelativeDate = (timestamp) => {
  try {
    if (!timestamp) {
      return '';
    }
    
    const date = parseTimestamp(timestamp);
    
    if (!date) {
      return 'Invalid date';
    }
    
    return formatDistanceToNow(date, { addSuffix: true });
  } catch (error) {
    logError('formatRelativeDate', error, { timestamp });
    return 'Invalid date';
  }
};

export const formatReadableDate = (timestamp) => {
  try {
    if (!timestamp) {
      return '';
    }
    
    const date = parseTimestamp(timestamp);
    
    if (!date) {
      return 'Invalid date';
    }
    
    return format(date, 'MMMM dd, yyyy');
  } catch (error) {
    logError('formatReadableDate', error, { timestamp });
    return 'Invalid date';
  }
};

export const getTimeOfDay = () => {
  try {
    const hour = new Date().getHours();
    
    if (hour < 12) return 'morning';
    if (hour < 17) return 'afternoon';
    return 'evening';
  } catch (error) {
    logError('getTimeOfDay', error);
    return 'day';
  }
};

export const getGreeting = (userName = 'User') => {
  try {
    if (!userName || typeof userName !== 'string') {
      userName = 'User';
    }

    const sanitizedName = userName.trim().substring(0, 50);
    const timeOfDay = getTimeOfDay();
    
    return `Good ${timeOfDay}, ${sanitizedName}! 👋`;
  } catch (error) {
    logError('getGreeting', error, { userName });
    return 'Hello! 👋';
  }
};

// Additional utility: Check if timestamp is recent (within last 24 hours)
export const isRecent = (timestamp) => {
  try {
    const date = parseTimestamp(timestamp);
    if (!date) return false;

    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    return date > oneDayAgo;
  } catch (error) {
    logError('isRecent', error, { timestamp });
    return false;
  }
};

// Additional utility: Format timestamp for sorting
export const getTimestampValue = (timestamp) => {
  try {
    const date = parseTimestamp(timestamp);
    return date ? date.getTime() : 0;
  } catch (error) {
    logError('getTimestampValue', error, { timestamp });
    return 0;
  }
};