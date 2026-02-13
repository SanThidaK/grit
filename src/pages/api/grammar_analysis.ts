import { NextApiRequest, NextApiResponse } from 'next';
// Removed: Busboy, FormData, and node-fetch as they are not needed for JSON proxying.

// Assuming the external API URL is correct
const PYTHON_API_URL = process.env.ANALYZE_SERVICE_URL || 'http://localhost:8000/grammar_analysis';

// Set Next.js config to ensure the body is parsed correctly
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '1mb', // Limit body size
    },
  },
};

const handler = async (req: NextApiRequest, res: NextApiResponse) => {

  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const { sentence } = req.body;

  if (!sentence || typeof sentence !== 'string') {
    return res.status(400).json({ message: 'Missing or invalid "sentence" parameter in request body.' });
  }

  // --- PROXY LOGIC: Forwarding the JSON data to the Python API ---
  try {
    const response = await fetch(PYTHON_API_URL, {
      method: 'POST',

      // CRITICAL: Set headers for the OUTGOING request
      headers: {
        'Content-Type': 'application/json',
      },

      // CRITICAL: Send the sentence as a JSON body
      body: JSON.stringify({ sentence: sentence }),
    });

    // Check if the Python API call was successful
    if (!response.ok) {
      // Attempt to read the Python API error message if available
      let pythonErrorText = `Python API returned status ${response.status}`;
      try {
        const errorBody = await response.text();
        pythonErrorText = `Python API Error: ${response.status} - ${errorBody.substring(0, 100)}...`;
      } catch (e) {
        // Ignore if reading the error body fails
      }
      return res.status(502).json({
        message: 'Bad Gateway: Failed to get analysis from external service.',
        error: pythonErrorText
      });
    }

    const data = await response.json();

    // Return the data received from the Python API back to the client
    return res.status(200).json(data);

  } catch (error) {
    console.error('API Proxy Error:', error);
    return res.status(500).json({
      message: 'Internal server error while communicating with the analysis service.',
      error: (error as Error).message
    });
  }
}

export default handler;