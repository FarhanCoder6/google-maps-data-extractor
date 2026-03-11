# 🗺️ Google Maps Restaurant Data Extractor

> A fully automated Chrome Extension that extracts restaurant data from Google Maps and stores it in Firebase Firestore in real-time — zero external API dependency.

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=flat&logo=firebase&logoColor=black)
![Chrome](https://img.shields.io/badge/Chrome_Extension-4285F4?style=flat&logo=google-chrome&logoColor=white)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-green?style=flat)

---

## ✨ Features

- ✅ Auto opens Google Maps website in Chrome browser
- ✅ Auto scrolls through restaurant listings
- ✅ One by one clicks every restaurant automatically
- ✅ Extracts data from all 4 tabs:
  - 📋 **Overview** — name, address, rating
  - 🍽️ **Menu** — food items & prices
  - ⭐ **Reviews** — user reviews & ratings
  - ℹ️ **About** — contact, hours, website
- ✅ Real-time storage in Firebase Firestore
- ✅ No external API required
- ✅ Built with TypeScript & Manifest V3
- ✅ DOM selector based data extraction
- ✅ Fully automated — zero manual work

---

## 🛠️ Tech Stack

| Technology | Usage |
|------------|-------|
| TypeScript | Main language |
| JavaScript | Supporting scripts |
| Firebase Firestore | Real-time database |
| Chrome Extension API | Browser integration |
| DOM Selectors | Data extraction |
| Manifest V3 | Extension architecture |

---

## ⚙️ Installation

```bash
# Clone repository
git clone https://github.com/FarhanCoder6/google-maps-data-extractor.git

# Navigate to project
cd google-maps-data-extractor

# Install dependencies
npm install

# Build project
npm run build
```

---

## 🔒 Environment Variables

Create `.env` file in root folder:

```
REACT_APP_FIREBASE_API_KEY=your_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_auth_domain
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_bucket
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_id
REACT_APP_FIREBASE_APP_ID=your_app_id
```

> ⚠️ Never commit `.env` file — use `.env.example` as template!

---

## 🚀 Load Extension in Chrome

```
1. Open Chrome → chrome://extensions
2. Enable "Developer Mode" (top right)
3. Click "Load Unpacked"
4. Select "build" folder ✅
5. Extension is ready to use!
```

---

## 📁 Project Structure

```
google-maps-data-extractor/
│
├── build/                         # Build output folder
├── node_modules/                  # Dependencies
│
├── src/
│   ├── assets/                    # Static assets
│   │
│   ├── containers/
│   │   └── Greetings/
│   │       └── Greetings.jsx      # Greetings component
│   │
│   └── pages/
│       ├── Background/
│       │   └── index.ts           # Background script
│       │
│       ├── Content/
│       │   ├── content.styles.css # Content styles
│       │   └── index.ts           # DOM extraction logic
│       │
│       └── Popup/
│           ├── About.tsx          # About page
│           ├── addData.ts         # Add data logic
│           ├── CardDetail.tsx     # Restaurant card detail
│           ├── firebase.ts        # Firebase configuration
│           ├── index.css          # Popup styles
│           ├── index.html         # Popup HTML
│           ├── index.jsx          # Popup entry point
│           ├── Menu.tsx           # Menu page
│           ├── Popup.css          # Popup styles
│           ├── Popup.tsx          # Main popup component
│           ├── RestaurentDetail.tsx # Restaurant details
│           ├── Reviews.tsx        # Reviews page
│           └── SavedList.tsx      # Saved restaurants list
│
├── manifest.json                  # Chrome Extension Manifest V3
├── .env                           # Environment variables (ignored)
├── .env.example                   # Environment variables template
├── .gitignore                     # Git ignore file
├── package.json                   # Project dependencies
├── tsconfig.json                  # TypeScript configuration
└── README.md                      # Project documentation
```

---

## 🔄 Development Workflow

```bash
# Step 1: Clone repository
git clone https://github.com/FarhanCoder6/google-maps-data-extractor.git

# Step 2: Install dependencies
cd google-maps-data-extractor
npm install

# Step 3: Start development
npm run dev

# Step 4: Build extension
npm run build

# Step 5: Load in Chrome
# chrome://extensions → Developer Mode → Load Unpacked → select "build" folder

# Step 6: Push changes
git add .
git commit -m "your message"
git push ✅
```

---

## 🤝 Contributing

Contributions are welcome! Here's how:

1. Fork the repository
2. Create your feature branch:
```bash
git checkout -b feature/AmazingFeature
```
3. Commit your changes:
```bash
git commit -m "Add AmazingFeature"
```
4. Push to the branch:
```bash
git push origin feature/AmazingFeature
```
5. Open a Pull Request ✅

---

## 🌍 Internationalization

- 🇵🇰 English (Default)
- 🗺️ Works on Google Maps worldwide

> Support for multiple languages coming in future updates.

---

## 🙏 Acknowledgments

- Inspired by the need to automate restaurant data collection
- Built with ❤️ by Muhammad Farhan
- Thanks to Firebase & Chrome Extension API documentation
- Google Maps for providing rich restaurant data

