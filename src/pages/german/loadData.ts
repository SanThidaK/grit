import { promises as fs } from 'fs';
import { NextApiRequest, NextApiResponse } from 'next';
import path from 'path';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    try {
      const filePath = path.join(process.cwd(), '/src/data', 'index.json');
      const file = await fs.readFile(process.cwd() + '/src/data/index.json', 'utf8'); // Adjust path as needed
      // const fileContents = await fs.readFile(filePath, 'utf8');
      let data = JSON.parse(file);

      // Assuming you send the update in the request body
      const { id, newValue } = req.body;

      // Append
      data.push(newValue);

      // Save updated JSON
      await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf8");

      return res.status(200).json({ success: true, data: data });
    } catch (error) {
      console.error('Error updating JSON file:', error);
      res.status(500).json({ message: 'Error updating data.' });
    }
  }
}