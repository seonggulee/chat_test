# Claude Chat Application

A minimal, single-page chat application for communicating with Claude Code API. Built with vanilla TypeScript, Vite, and modern web standards.

## Features

- Real-time conversation with Claude Code API
- Clean, responsive UI (desktop, tablet, mobile)
- In-session message history
- Input validation and error handling
- No external runtime dependencies

## Prerequisites

- Node.js >= 16.0.0
- npm (comes with Node.js)
- Claude API key from [Anthropic Console](https://console.anthropic.com/)

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` and set your Claude API key:

```
VITE_CLAUDE_API_KEY=sk-ant-api03-your-actual-api-key-here
```

**IMPORTANT**: The `VITE_CLAUDE_API_KEY` environment variable is **required** for the application to function. Without it, the app will display an error message on startup.

> **Security Note**: Never commit your `.env` file to version control. The `.gitignore` file is configured to exclude it.

## Development

Start the development server with hot reload:

```bash
npm run dev
```

The application will open automatically at **http://localhost:5173**

### Available Commands

- `npm run dev` - Start development server on port 5173
- `npm run build` - Create production build in `dist/`
- `npm run preview` - Preview production build locally
- `npm run type-check` - Run TypeScript type checking

## Production Build

Create an optimized production build:

```bash
npm run build
```

This command:
- Compiles TypeScript to JavaScript
- Minifies CSS and JavaScript
- Bundles assets with cache-busting hashes
- Outputs everything to the `dist/` directory

The production build is typically **< 50KB** total (minified, no source maps).

### Build Output

```
dist/
├── index.html          # Entry point
└── assets/
    ├── index-[hash].js  # Minified JavaScript bundle
    └── index-[hash].css # Minified CSS bundle
```

## Deployment

The application is a static site and can be deployed to any static hosting service.

### Deployment Steps

1. Build the production bundle:
   ```bash
   npm run build
   ```

2. Serve the `dist/` directory as static files using any web server:

   **Using Python:**
   ```bash
   python3 -m http.server 3000 --directory dist
   ```

   **Using Node.js (serve):**
   ```bash
   npx serve dist -l 3000
   ```

   **Using Nginx:**
   ```nginx
   server {
       listen 80;
       root /path/to/dist;
       index index.html;
       location / {
           try_files $uri $uri/ /index.html;
       }
   }
   ```

3. Ensure the `VITE_CLAUDE_API_KEY` environment variable is set during build time:
   ```bash
   VITE_CLAUDE_API_KEY=sk-ant-... npm run build
   ```

### Deployment Platforms

The `dist/` folder can be deployed to:

- **Netlify**: Drag and drop `dist/` folder or connect Git repository
- **Vercel**: Import project and configure build command: `npm run build`
- **GitHub Pages**: Push `dist/` contents to `gh-pages` branch
- **AWS S3 + CloudFront**: Upload `dist/` to S3 bucket configured for static hosting
- **Docker**: Serve `dist/` with nginx (see Dockerfile example below)

### Docker Deployment Example

Create a `Dockerfile`:

```dockerfile
FROM nginx:alpine
COPY dist/ /usr/share/nginx/html/
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Build and run:

```bash
npm run build
docker build -t claude-chat-app .
docker run -p 8080:80 claude-chat-app
```

## Usage

1. Open the application in your browser
2. Type a message in the text input field
3. Press **Enter** or click **Send** to submit
4. Claude's response will appear in the chat area
5. Use **Shift+Enter** to add newlines without sending
6. Click **Clear** to reset the conversation

### Input Constraints

- Messages must be between 1 and 8,192 characters
- Empty messages cannot be sent
- Conversation history persists within the browser session

## Project Structure

```
.
├── src/
│   ├── api/
│   │   └── client.ts         # Claude API client
│   ├── state/
│   │   └── messageStore.ts   # In-memory message state
│   ├── ui/
│   │   └── handlers.ts       # DOM event handlers
│   ├── styles/
│   │   └── main.css          # Responsive CSS
│   ├── types/
│   │   └── index.ts          # TypeScript types
│   ├── config.ts             # Environment configuration
│   └── main.ts               # Application entry point
├── index.html                # HTML structure
├── vite.config.ts            # Vite build configuration
├── tsconfig.json             # TypeScript configuration
├── package.json              # Dependencies and scripts
├── .env.example              # Environment variable template
└── README.md                 # This file
```

## Architecture

- **Frontend**: Vanilla TypeScript with DOM APIs
- **Build Tool**: Vite (fast, modern build tooling)
- **API**: Direct browser-to-API communication with Claude API
- **State Management**: In-memory JavaScript arrays (no persistence)
- **Styling**: Responsive CSS with flexbox (no framework)

## Browser Support

Modern browsers with ES2020 support:

- Chrome 90+
- Safari 14+
- Firefox 88+
- Edge 90+

## Troubleshooting

### Application won't start

**Error**: "API key not found. Ensure VITE_CLAUDE_API_KEY environment variable is set."

**Solution**: Create a `.env` file with `VITE_CLAUDE_API_KEY=sk-ant-...` and restart the dev server.

### API requests fail with 401/403

**Error**: "Authentication failed. Please check your API key."

**Solution**: Verify your API key is correct and active in the [Anthropic Console](https://console.anthropic.com/).

### Build fails with TypeScript errors

**Solution**: Run `npm run type-check` to see detailed errors. Ensure all dependencies are installed with `npm install`.

### Dev server won't start

**Error**: "Port 5173 is already in use"

**Solution**: Stop the existing process or change the port in `vite.config.ts`.

## Security Considerations

- API keys are loaded from environment variables (never hardcoded)
- `.gitignore` prevents accidental commits of `.env` files
- HTTPS is assumed for API communication (handled by Claude API endpoint)
- User input is sanitized using DOM `.textContent` (no XSS risk)

## License

MIT

## Contributing

This is a minimal implementation. For feature requests or bug reports, please open an issue.

## Additional Resources

- [Claude API Documentation](https://docs.anthropic.com/)
- [Vite Documentation](https://vitejs.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
