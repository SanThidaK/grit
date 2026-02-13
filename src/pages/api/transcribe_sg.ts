import { NextApiRequest, NextApiResponse } from 'next';
import FormData from 'form-data';
// Removed: Busboy, FormData, and node-fetch as they are not needed for JSON proxying.

// Assuming the external API URL is correct
const PYTHON_API_URL = process.env.TRANSCRIBE_SG_SERVICE_URL || 'http://localhost:8000/transcribe_sg_text';

// Set Next.js config to ensure the body is parsed correctly
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '1mb', // Limit body size
    },
  },
};

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  console.log('re---------------------q', req.method)

  if (req.method === 'POST') {
    console.log('re--------------hrer-------q', req.method)

    if (req.method !== 'POST') {
      return res.status(405).json({ message: 'Method Not Allowed' });
    }

    const { id, mime, base64 } = req.body;
    

    // if (!blobUrl || typeof blobUrl !== 'array') {
    //   return res.status(400).json({ message: 'Missing or invalid "sentence" parameter in request body.' });
    // }

    // --- PROXY LOGIC: Forwarding the JSON data to the Python API ---
    try {
      const response = await fetch(PYTHON_API_URL, {
        method: 'POST',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          filename: `audio-${id}.webm`, 
          mime: mime, 
          audio_base64: base64 
        }),
      });

      console.log(response)

      // if (!response.ok) {
      //   const errorBody = await response.text();
      //   console.error(`Python API Error (${response.status}):`, errorBody);
      //   return res.status(response.status).send(errorBody);
      // }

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