import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const EVENTS_DIR = path.join(__dirname, '../public/data/events');
const MANIFEST_FILE = path.join(__dirname, '../public/data/events-manifest.json');

function updateManifest() {
    console.log('Updating events manifest...');

    if (!fs.existsSync(EVENTS_DIR)) {
        console.error(`Events directory not found: ${EVENTS_DIR}`);
        return;
    }

    const files = fs.readdirSync(EVENTS_DIR).filter(file => file.endsWith('.json'));
    const events = [];

    files.forEach(file => {
        try {
            const content = JSON.parse(fs.readFileSync(path.join(EVENTS_DIR, file), 'utf-8'));
            if (content.id && content.date) {
                events.push({
                    id: content.id,
                    date: new Date(content.date).getTime()
                });
            } else {
                console.warn(`Skipping ${file}: missing id or date`);
            }
        } catch (error) {
            console.error(`Error parsing ${file}:`, error);
        }
    });

    // Sort by date descending
    events.sort((a, b) => b.date - a.date);

    const sortedIds = events.map(e => e.id);

    try {
        fs.writeFileSync(MANIFEST_FILE, JSON.stringify(sortedIds, null, 2));
        console.log(`Successfully updated manifest with ${sortedIds.length} events.`);
    } catch (error) {
        console.error('Error writing manifest file:', error);
    }
}

updateManifest();
