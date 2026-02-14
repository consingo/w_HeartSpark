
# HeartSpark - Small Steps, Big Character

A character-building platform for children and teens.

## Getting Started in VS Code

1.  **Install Node.js**: Make sure you have Node.js installed on your machine.
2.  **Install Dependencies**: Open the VS Code terminal and run:
    ```bash
    npm install
    ```
3.  **Set Environment Variable**: For the Gemini API to work, you need an API key. Create a `.env` file in the root directory:
    ```env
    VITE_API_KEY=your_gemini_api_key_here
    ```
    *Note: The current code uses `process.env.API_KEY`. You may need to update `services/geminiService.ts` to use `import.meta.env.VITE_API_KEY` for standard Vite usage.*
4.  **Run Development Server**:
    ```bash
    npm run dev
    ```
5.  **View the App**: Open your browser to `http://localhost:3000`.

## Key Features
- **Virtue Tracker**: Gamified character stats (Kindness, Honesty, Courage, Faith).
- **Interactive Stories**: AI-generated moral tales with illustrations.
- **Repository**: Simulated offline sync for movies and sermons.
- **Prayer Mirror**: Immersive prayer room with camera/microphone integration.
