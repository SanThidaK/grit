// /pages/api/transcribe.ts

import { NextApiRequest, NextApiResponse } from 'next';
import Busboy from 'busboy';
import FormData from 'form-data'; // ⬅️ NEW IMPORT
import fetch from 'node-fetch'; // ⬅️ RECOMMENDED: Use explicit node-fetch for stream compatibility

// This is the URL of your Python/FastAPI server running WhisperX (app.py)
const PYTHON_API_URL = process.env.TRANSCRIPTION_SERVICE_URL || 'http://localhost:8000/transcribe';

// CRITICAL: Disable Next.js's default body parser
export const config = {
  api: {
    bodyParser: false,
    sizeLimit: '50mb', // Max request size is now high
  },
};

const handler = async (req: NextApiRequest, res: NextApiResponse) => {

  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  // --- 1. PROXY LOGIC: Use a promise to handle the Busboy stream ---
  const form = new FormData();
  const busboy = Busboy({ headers: req.headers });

  await new Promise<void>((resolve, reject) => {
    busboy.on('file', (fieldname, fileStream, fileInfo) => {
      // The file is found. We immediately append it to the outgoing FormData object.
      // The FastAPI endpoint expects the fieldname to be 'audio_file'
      // You must use the field name expected by your FastAPI function:
      // transcribe_audio(audio_file: UploadFile = File(...))

      form.append('audio_file', fileStream, {
        filename: fileInfo.filename,
        contentType: fileInfo.mimeType,
      });

      // Stop listening after the first file, as we only expect one audio file
      resolve();
    });

    busboy.on('error', (error) => {
      console.error('Busboy Error:', error);
      reject(error);
    });

    // Pipe the incoming request stream (req) into Busboy
    req.pipe(busboy);
  });

  // --- 2. FORWARD THE NEW REQUEST ---
  try {
    const apiResponse = await fetch(PYTHON_API_URL, {
      method: 'POST',
      // CRITICAL: The form.getHeaders() includes the necessary 
      // 'Content-Type: multipart/form-data; boundary=...' header
      headers: form.getHeaders(),
      body: form,
    });

    // 3. Handle errors from the Python service
    if (!apiResponse.ok) {
      const errorBody = await apiResponse.text();
      console.error(`Python API Error (${apiResponse.status}):`, errorBody);
      return res.status(apiResponse.status).send(errorBody);
    }

    // 4. Stream the successful JSON response back to the client
    const diarizedJson = await apiResponse.json();
    console.log('Diarization successful.');
    return res.status(200).json(diarizedJson);

  } catch (error) {
    console.error('Final Proxy/Fetch Error:', error);
    return res.status(500).json({
      message: 'Internal server error or could not connect to WhisperX service.',
      error: (error as Error).message
    });
  }
};
export default handler;