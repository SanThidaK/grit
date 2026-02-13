import { promises as fs } from 'fs';
import { NextApiRequest, NextApiResponse } from 'next';
import path from 'path';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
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
  } else if (req.method === 'PUT') {
    if (req.method !== "PUT") {
      return res.status(405).json({ message: "Method not allowed" });
    }

    try {
      const { id, updatedFields } = req.body;

      if (!id) {
        return res.status(400).json({ message: "ID is required" });
      }

      // Path to JSON file
      const filePath = path.join(process.cwd(), '/src/data', 'index.json');

      // Read existing JSON
      const file = await fs.readFile(process.cwd() + '/src/data/index.json', 'utf8');
      let jsonData = JSON.parse(file);

      // Find object index
      const index = jsonData.findIndex((item: any) => String(item.id) === String(id));

      if (index === -1) {
        return res.status(404).json({ message: "Record not found" });
      }

      // Update only the fields provided
      jsonData[index] = { ...jsonData[index], ...updatedFields };

      // Save back to the file
      await fs.writeFile(filePath, JSON.stringify(jsonData, null, 2), "utf8");

      return res.status(200).json({
        success: true,
        updated: jsonData[index],
      });
    } catch (error) {
      return res.status(500).json({ error });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}