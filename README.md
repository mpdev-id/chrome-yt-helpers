# CreatorAI Studio - Project README

![CreatorAI Studio](assets/icon128.png)

## 🚀 About

**CreatorAI Studio** is an AI-powered Chrome extension designed to help YouTube creators optimize their content and engage with their audience more effectively. Built by MPDEV Studio.

### Key Features

- 🤖 **AI Smart Reply** - Respond to comments with AI assistance
- 📝 **Content Generator** - Generate SEO-optimized titles, descriptions, and tags
- 🛡️ **Spam Detector** - Automatically detect suspicious comments
- 🌐 **Auto Translate** - Translate content with AI
- ✨ **Video Summary** - Quickly summarize videos
- 💬 **AI Chat Assistant** - Ask questions about videos

---

## 📦 Installation

### For Development

1. **Clone or download** this repository
2. **Copy icons** to `assets/` folder (see SETUP_GUIDE.md)
3. Open Chrome and go to `chrome://extensions/`
4. Enable **Developer mode**
5. Click **Load unpacked**
6. Select the `1.0` folder
7. Done! Extension is now installed

### For Users

*Coming soon to Chrome Web Store*

---

## 🔧 Setup

### Required: Gemini API Key

1. Get your free API key from [Google AI Studio](https://aistudio.google.com/app/api-keys)
2. Click the extension icon in Chrome toolbar
3. Paste your API key
4. Click "Save"

### Optional Settings

- **Language Style**: Choose reply tone (Standard, Casual, Informal, Formal)
- **Auto Love**: Automatically love comments when replying
- **Spam Detector**: Enable automatic spam detection

---

## 🎨 Design System

CreatorAI Studio uses a modern design system with:

- **Colors**: Indigo/Purple gradient theme
- **Typography**: Inter font family
- **Spacing**: Consistent 4px-based scale
- **Animations**: Smooth transitions and micro-interactions
- **Dark Mode**: Automatic support

See `styles/variables.css` for full design tokens.

---

## 📁 Project Structure

```
1.0/
├── assets/           # Icons and images
├── scripts/          # JavaScript files
│   ├── background.js
│   ├── content.js
│   ├── popup.js
│   └── welcome.js
├── styles/           # CSS files
│   ├── variables.css # Design system
│   ├── popup.css
│   ├── content.css
│   └── welcome.css
├── manifest.json     # Extension manifest
├── popup.html        # Extension popup
└── welcome.html      # Welcome page
```

---

## 🛠️ Development

### Tech Stack

- **Manifest Version**: 3
- **AI Provider**: Google Gemini 2.5 Flash
- **Design**: Custom CSS with design system
- **Icons**: Tabler Icons

### Building

No build process required. This is a vanilla JavaScript extension.

### Testing

1. Make changes to files
2. Go to `chrome://extensions/`
3. Click reload button on CreatorAI Studio
4. Test your changes

---

## 🚀 Roadmap

### Version 2.0 (Current)
- ✅ Complete rebranding
- ✅ Modern UI/UX redesign
- ✅ Design system implementation

### Version 2.1 (Planned)
- [ ] Code refactoring (modular architecture)
- [ ] Performance dashboard
- [ ] Script generator
- [ ] SEO score system

### Version 3.0 (Future)
- [ ] Shorts generator
- [ ] Thumbnail analyzer
- [ ] Competitor analysis
- [ ] Premium features with licensing

---

## 📝 License

Copyright © 2024 MPDEV Studio. All rights reserved.

---

## 🤝 Contributing

This is a private project. For inquiries, contact MPDEV Studio.

---

## 📞 Support

- **Email**: support@mpdev.my.id
- **Website**: https://mpdev.my.id
- **Issues**: Report bugs via GitHub Issues (if public)

---

## 🙏 Acknowledgments

- Google Gemini AI for powering the AI features
- Tabler Icons for the beautiful icon set
- YouTube for the platform

---

**Built with ❤️ by MPDEV Studio**
