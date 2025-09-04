import axios from 'axios';


const API_CREDENTIALS = {
  clientID: "08da50c6-2e65-4a62-ae4f-6a7523210c5d",      // ← CHANGE THIS
  clientSecret: "GUaUTwJkBmcZsHnD", // ← CHANGE THIS
  rollNo: "22891A05A9",         // ← CHANGE THIS
  name: "divya",             // ← CHANGE THIS
  email: "mupparapudivya12@gmail.com",                // ← CHANGE THIS
  accessCode: "YzuJeU"                       // ← KEEP THIS
};

const BASE_URL = 'http://20.244.56.144/evaluation-service';
let authToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJtdXBwYXJhcHVkaXZ5YTEyQGdtYWlsLmNvbSIsImV4cCI6MTc1Njk3MDI5OSwiaWF0IjoxNzU2OTY5Mzk5LCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiNDg0MDNiOGYtM2E3My00OWZlLWI3MjUtNmQyZTVkOGMxZjcwIiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoiZGl2eWEiLCJzdWIiOiIwOGRhNTBjNi0yZTY1LTRhNjItYWU0Zi02YTc1MjMyMTBjNWQifSwiZW1haWwiOiJtdXBwYXJhcHVkaXZ5YTEyQGdtYWlsLmNvbSIsIm5hbWUiOiJkaXZ5YSIsInJvbGxObyI6IjIyODkxYTA1YTkiLCJhY2Nlc3NDb2RlIjoiWXp1SmVVIiwiY2xpZW50SUQiOiIwOGRhNTBjNi0yZTY1LTRhNjItYWU0Zi02YTc1MjMyMTBjNWQiLCJjbGllbnRTZWNyZXQiOiJHVWFVVHdKa0JtY1pzSG5EIn0.o2CHr2ntYiwzIU36sndPGRTt2SGAOS0SXyS38PzrdTE";
// Authentication function
export const getAuthToken = async () => {
  try {
    const response = await axios.post(`${BASE_URL}/auth`, API_CREDENTIALS, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    authToken = response.data.access_token || response.data.token;
    await Log('api.js', 'INFO', 'authentication', 'Token retrieved successfully');
    return authToken;
  } catch (error) {
    // Fallback error logging only when Log service fails
    if (error.response?.status !== 401) {
      try {
        await Log('api.js', 'ERROR', 'authentication', `Auth failed: ${error.message}`);
      } catch (logError) {
        // Silent fallback - no console.log as per requirements
      }
    }
    throw error;
  }
};

// Mandatory logging function
export const Log = async (stack, level, pkg, message) => {
  try {
    if (!authToken) {
      await getAuthToken();
    }

    const logData = {
      stack: stack,
      level: level,
      pkg: pkg,
      message: message,
      timestamp: new Date().toISOString()
    };

    await axios.post(`${BASE_URL}/logs`, logData, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });
  } catch (error) {
    // Silent failure for logging service - no console.log as per requirements
  }
};

// API service functions
const apiService = {
  // Create shortened URL
  createShortUrl: async (urlData) => {
    try {
      if (!authToken) {
        await getAuthToken();
      }

      const payload = {
        url: urlData.originalUrl,
        validityPeriod: urlData.validityPeriod,
        ...(urlData.preferredShortcode && { customCode: urlData.preferredShortcode })
      };

      const response = await axios.post(`${BASE_URL}/url-shortener/create`, payload, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });

      await Log('api.js', 'INFO', 'createShortUrl', `URL shortened: ${urlData.originalUrl}`);
      return response.data;
    } catch (error) {
      await Log('api.js', 'ERROR', 'createShortUrl', `Shortening failed: ${error.message}`);
      throw error;
    }
  },

  // Get original URL from shortcode
  getOriginalUrl: async (shortcode) => {
    try {
      if (!authToken) {
        await getAuthToken();
      }

      const response = await axios.get(`${BASE_URL}/url-shortener/retrieve/${shortcode}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });

      await Log('api.js', 'INFO', 'getOriginalUrl', `Retrieved URL for: ${shortcode}`);
      return response.data;
    } catch (error) {
      await Log('api.js', 'ERROR', 'getOriginalUrl', `Retrieval failed for ${shortcode}: ${error.message}`);
      throw error;
    }
  }
};

export default apiService;