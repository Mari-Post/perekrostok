---
description: How to add a new event to the website
---

To add a new event, follow these steps:

1. **Create an Image**:
   - Save the image for the event in `/public/assets/images/events/`.
   - Recommended format: `.jpg` or `.png`.

2. **Create a JSON data file**:
   - Create a new `.json` file in `/public/data/events/`.
   - Use the filename format: `YYYY-MM-DD-slug.json`.
   - Copy and modify the following template:

```json
{
    "id": "unique-id-from-filename",
    "title": "Title of the Event",
    "date": "YYYY-MM-DDTHH:MM:SS",
    "brief": "Short description for the card",
    "image": "/assets/images/events/your-image-filename.jpg",
    "description": "<p>Long description for the detail page. Supports HTML tags.</p>"
}
```

3. **Update the Manifest**:
   - The manifest is updated automatically when you run `npm run dev`.
   - If you want to update it manually, run:
   ```bash
   npm run update-events
   ```

4. **Verify**:
   - Check the Home page (for the latest 3 events) and the Events page.
