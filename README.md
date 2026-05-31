# 💊 Formula Scraper - Pharmacompass Data Extraction Tool

A full-stack application that scrapes pharmaceutical formula data from Pharmacompass and displays it in an interactive table format.

## Features

- 🔍 **Advanced Web Scraping** using Puppeteer for JavaScript-rendered content
- 🔐 **JWT Authentication** for API security
- ⚡ **Rate Limiting** to prevent server overload
- 💾 **Response Caching** for faster subsequent requests
- 📱 **Responsive UI** with real-time search results
- 🛡️ **Error Handling** with user-friendly messages
- 📊 **Data Export** to CSV/JSON
- 🔄 **Auto-Retry** mechanism for failed requests

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Puppeteer** - Web scraping (handles JavaScript-rendered content)
- **JWT** - Authentication
- **Redis** - Caching (optional)
- **Cors** - Cross-origin requests
- **Dotenv** - Environment variables

### Frontend
- **HTML5** - Markup
- **CSS3** - Styling with gradients and animations
- **Vanilla JavaScript** - No framework dependencies
- **Fetch API** - HTTP requests

## Project Structure

```
formula-scraper/
├── backend/
│   ├── server.js                 # Express server setup
│   ├── package.json              # Dependencies
│   ├── .env                       # Environment variables
│   ├── .env.example               # Example env file
│   ├── routes/
│   │   ├── scraper.js            # API routes
│   │   └── auth.js               # Authentication routes
│   ├── controllers/
│   │   ├── scraperController.js  # Scraping logic
│   │   └── authController.js     # Auth logic
│   ├── middleware/
│   │   ├── auth.js               # JWT authentication
│   │   ├── rateLimiter.js        # Rate limiting
│   │   └── cache.js              # Response caching
│   └── utils/
│       └── selectors.js          # CSS selectors for pharmacompass.com
├── frontend/
│   ├── index.html                # Main HTML
│   ├── style.css                 # Styling
│   ├── script.js                 # Frontend logic
│   └── auth.js                   # Authentication UI
├── .gitignore
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Python (for frontend development server)

### Backend Setup

1. **Navigate to backend folder:**
```bash
cd backend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Create `.env` file:**
```bash
cp .env.example .env
```

4. **Configure environment variables:**
Edit `.env` and set:
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your-super-secret-key-change-this
API_TIMEOUT=30000
CACHE_ENABLED=true
CACHE_TTL=3600
RATE_LIMIT_WINDOW=900000
RATE_LIMIT_MAX_REQUESTS=30
```

5. **Start the backend:**
```bash
npm start
# or with auto-reload
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend folder:**
```bash
cd frontend
```

2. **Start a development server:**

**Using Python 3:**
```bash
python -m http.server 3000
```

**Using Node.js (http-server):**
```bash
npx http-server -p 3000
```

3. **Open in browser:**
```
http://localhost:3000
```

## Usage

### Getting an Authentication Token

1. **First, register/login via the frontend**
   - Click "Get Started" on the homepage
   - Provide username and password (demo: `user:password`)

2. **Or via curl:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"user","password":"password"}'
```

### Searching for Formulas

1. **Enter formula name** in the search form (e.g., "Aspirin", "Paracetamol")
2. **Click Search** button
3. **View results** in the formatted table
4. **Click View** link to visit the product page on pharmacompass.com

### API Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token

#### Scraping
- `POST /api/scrape` - Scrape formula data
  - Headers: `Authorization: Bearer <your-jwt-token>`
  - Body: `{ "formulaName": "Aspirin" }`

## Important Notes

⚠️ **Before production use:**

1. **Verify Legal Compliance:**
   - Check pharmacompass.com's `robots.txt` and Terms of Service
   - Ensure you have permission to scrape
   - Add proper User-Agent headers

2. **Rate Limiting:**
   - Default: 30 requests per 15 minutes per user
   - Adjust in `.env` if needed

3. **Caching:**
   - Responses are cached for 1 hour by default
   - Helps reduce load on pharmacompass.com
   - Adjust `CACHE_TTL` as needed

4. **Puppeteer Considerations:**
   - Uses headless browser for JavaScript-rendered content
   - More resource-intensive than Cheerio
   - Disable headless mode in development: set `headless: false` in controller
   - Consider using Puppeteer's built-in Chrome pool for production

5. **Security:**
   - Change `JWT_SECRET` in production
   - Use HTTPS in production
   - Implement CORS whitelist
   - Add input validation

## Troubleshooting

### "Connection refused" error
- Ensure backend is running on port 5000
- Check firewall settings
- Verify no other service is using port 5000

### No results found
- Check if pharmacompass.com changed its HTML structure
- Update CSS selectors in `selectors.js`
- Check browser console for CORS errors

### "429 Too Many Requests"
- You've hit the rate limit
- Wait 15 minutes or adjust `RATE_LIMIT_WINDOW` in `.env`

### Puppeteer crashes
- Increase `API_TIMEOUT` in `.env`
- Check available system memory
- Reduce concurrent requests

## Development Tips

1. **Update CSS Selectors:**
   - Edit `backend/utils/selectors.js` if pharmacompass.com changes
   - Use browser DevTools to inspect elements

2. **Enable/Disable Caching:**
   - Set `CACHE_ENABLED=false` for testing
   - Set `CACHE_TTL=0` to cache everything

3. **Debug Scraping:**
   - Set `headless: false` in controller for visual debugging
   - Add `console.log()` statements in scraperController.js

## API Examples

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "myuser",
    "password": "mypassword"
  }'
```

Response:
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "myuser",
    "password": "mypassword"
  }'
```

### Scrape Formula
```bash
curl -X POST http://localhost:5000/api/scrape \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"formulaName": "Aspirin"}'
```

Response:
```json
{
  "success": true,
  "message": "Found 15 results",
  "data": [
    {
      "name": "Aspirin 500mg",
      "manufacturer": "Bayer",
      "price": "$5.99",
      "quantity": "100 tablets",
      "url": "https://pharmacompass.com/...",
      "description": "Effective pain reliever..."
    },
    ...
  ]
}
```

## Performance Optimization

- **Caching:** Enabled by default, reduces scraping overhead
- **Rate Limiting:** Prevents abuse and server overload
- **Puppeteer:** Uses headless mode for fast, resource-efficient scraping
- **Connection Pooling:** Reuses browser instances

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## License

MIT License - see LICENSE file for details

## Support

For issues, questions, or suggestions:
1. Check the Troubleshooting section above
2. Open an issue on GitHub
3. Contact the maintainers

## Disclaimer

This tool is for educational purposes. Ensure compliance with pharmacompass.com's terms of service and robots.txt before using. The maintainers are not responsible for misuse or legal issues arising from improper use.