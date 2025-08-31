# ChyzzyImageRecog - AI-Powered Organism Identifier

This is a web-based chatbot that uses AI to identify living organisms from user-uploaded images. Users can upload an image, get a detailed analysis of the plant, animal, or insect, and ask follow-up questions in a natural, conversational way.

## Core Features

-   **Image Upload & Analysis:** Simple drag-and-drop or click-to-upload interface for JPEG, PNG, and WEBP images.
-   **Detailed Identification:** Uses the Google Gemini API to identify organisms and provide information like common name, scientific name, key features, and interesting facts.
-   **Text-to-Speech:** Reads the analysis results aloud automatically.
-   **Conversational Chat:** Allows users to ask follow-up questions about the identified organism.
-   **Responsive Design:** Modern, clean interface that works on both desktop and mobile devices.

## Technical Stack

-   **Framework:** Next.js (App Router)
-   **Styling:** Tailwind CSS with shadcn/ui components
-   **AI:** Google Gemini Pro via Genkit
-   **Text-to-Speech:** Google Gemini TTS via Genkit

## Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

-   Node.js (v18 or later recommended)
-   npm or yarn

### Installation

1.  **Clone the repository:**
    ```bash
    git clone <your-repository-url>
    cd chyzzyimagerecog
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    -   Create a new file named `.env` in the root of your project.
    -   Add your Google Gemini API key to this file:
        ```
        GEMINI_API_KEY=YOUR_API_KEY_HERE
        ```
    -   You can get an API key from the [Google AI Studio](https://aistudio.google.com/).

4.  **Run the development server:**
    ```bash
    npm run dev
    ```

The application should now be running at [http://localhost:9002](http://localhost:9002).

## How It Works

The application sends the user-uploaded image to a Genkit flow, which prompts the Gemini model to analyze the image content. The structured data returned from the model is then displayed in a user-friendly card. Follow-up questions and conversation history are managed within the React client and sent back to a chat-specific Genkit flow to provide context-aware responses.
