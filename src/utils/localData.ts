import { promises as fs } from 'fs';

export const getLocalData = async () => {
  const file = await fs.readFile(process.cwd() + '/src/data/index.json', 'utf8');
  const response = JSON.parse(file);
  return response;
}

export const setLocalData = async ({ updateData }: { updateData: any }) => {
  const response = await (await fetch('/api/update_json', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ 
      id: updateData.id, 
      updatedFields: updateData 
    }),
  })).json();

  return response;
}