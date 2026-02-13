import { NextApiRequest, NextApiResponse } from 'next';
// Removed: Busboy, FormData, and node-fetch as they are not needed for JSON proxying.

// Assuming the external API URL is correct
const PYTHON_API_URL = process.env.TTS_EDGE_SERVICE_URL || 'http://localhost:8000/tts_edge';

// Set Next.js config to ensure the body is parsed correctly
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '1mb', // Limit body size
    },
  },
};

const handler = async (req: NextApiRequest, res: NextApiResponse) => {

  if (req.method === 'POST') {

    if (req.method !== 'POST') {
      return res.status(405).json({ message: 'Method Not Allowed' });
    }

    const { dialogue } = req.body;

    // if (!dialogue || typeof dialogue !== 'array') {
    //   return res.status(400).json({ message: 'Missing or invalid "sentence" parameter in request body.' });
    // }

    // --- PROXY LOGIC: Forwarding the JSON data to the Python API ---
    try {
      const response = await fetch(PYTHON_API_URL, {
        method: 'POST',

        // CRITICAL: Set headers for the OUTGOING request
        headers: {
          'Content-Type': 'application/json',
        },

        // CRITICAL: Send the sentence as a JSON body
        body: JSON.stringify({ dialogue: dialogue }),
      });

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
}

export default handler;