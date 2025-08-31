# **App Name**: ChyzzyKnows

## Core Features:

- Image Upload: Upload images in JPEG, PNG, and WEBP formats for identification.
- AI Analysis via Gemini: Send the uploaded image to the Gemini API. The AI tool will identify the primary subject and retrieve the scientific name, family, species, key features, uses/significance, and an interesting fact.
- Structured Information Display: Display the analyzed information in a readable card format within the chat interface, emphasizing key details.
- Text-to-Speech: Provide a 'Read Aloud' button that uses the Web Speech API to read the information card's content.
- Loading State: Indicate when Gemini is analyzing the image. Prevent user uploads until a previous analysis has completed.

## Style Guidelines:

- Primary color: Dark Purple (#483D8B) to give the app a sophisticated and natural feel.
- Background color: Near Black (#121212) for contrast.
- Accent color: White (#FFFFFF) for text and accents to ensure readability and contrast.
- Font: 'Inter' (sans-serif) for maximum readability in both headlines and body text. Note: currently only Google Fonts are supported.
- Maintain a clean, responsive chat interface suitable for desktop and mobile devices.
- Use subtle animations and transitions for a smooth user experience.
- Use simple, clear icons to represent actions like 'Read Aloud'.