import axios from 'axios';

// Get API key from environment variables
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

/**
 * Send a message to Gemini API and get response
 * @param {string} message - User's input message
 * @returns {Promise<string>} - AI response text
 */
export const sendMessageToGemini = async (message) => {
  try {
    // Validate API key
    if (!API_KEY) {
      throw new Error('Gemini API key is not configured. Please add your API key to the .env file.');
    }

    // Prepare the request payload with proper formatting
    const payload = {
      contents: [{
        parts: [{
          text: message
        }]
      }],
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 2048,
      },
      safetySettings: [
        {
          category: "HARM_CATEGORY_HARASSMENT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE"
        },
        {
          category: "HARM_CATEGORY_HATE_SPEECH",
          threshold: "BLOCK_MEDIUM_AND_ABOVE"
        },
        {
          category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE"
        },
        {
          category: "HARM_CATEGORY_DANGEROUS_CONTENT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE"
        }
      ]
    };

    // Make API call
    const response = await axios.post(
      `${API_URL}?key=${API_KEY}`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000 // 30 second timeout
      }
    );

    // Extract and return the response text
    if (response.data && 
        response.data.candidates && 
        response.data.candidates[0] && 
        response.data.candidates[0].content && 
        response.data.candidates[0].content.parts &&
        response.data.candidates[0].content.parts[0]) {
      
      return response.data.candidates[0].content.parts[0].text;
    } else {
      throw new Error('Unexpected API response format');
    }

  } catch (error) {
    // Handle specific error cases
    if (error.code === 'ECONNABORTED') {
      throw new Error('Request timeout. Please try again.');
    }
    
    if (error.response) {
      // API returned an error response
      switch (error.response.status) {
        case 400:
          throw new Error('Bad request. Please check your message and try again.');
        case 403:
          throw new Error('Invalid API key. Please check your Gemini API key in the .env file.');
        case 429:
          throw new Error('Rate limit exceeded. Please wait a moment and try again.');
        case 500:
        case 502:
        case 503:
        case 504:
          throw new Error('Gemini API service is temporarily unavailable. Please try again later.');
        default:
          throw new Error(`API Error (${error.response.status}): ${error.response.data.error?.message || 'Unknown error'}`);
      }
    } else if (error.request) {
      // Request was made but no response received
      throw new Error('Network error. Please check your internet connection.');
    } else {
      // Something else happened
      throw new Error(error.message || 'Failed to communicate with Gemini API');
    }
  }
};