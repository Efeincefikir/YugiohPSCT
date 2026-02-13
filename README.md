# Yu-Gi-Oh! Card Creator with PSCT

A comprehensive, AI-powered Yu-Gi-Oh! card creator with PSCT conversion, archetype management, and print-ready outputs.

## 🎴 Features

### Complete Card Type Support
- **Monsters**: Normal/Effect + Ritual/Pendulum + Fusion/Synchro/Xyz/Link + Tuner/Gemini/Spirit/Union/Toon/Flip
- **Spells**: Normal, Continuous, Quick-Play, Field, Equip, Ritual
- **Traps**: Normal, Continuous, Counter

### AI-Powered PSCT Conversion
- Converts natural language to proper Problem-Solving Card Text
- Separate conversion for Pendulum effects
- Built-in PSCT reference guide

### Archetype Management
- Create and organize custom archetypes
- Browse all saved cards
- Print entire archetypes as A4 sheets (9 cards/page)
- Persistent storage

### Professional Output
- Download cards as high-quality PNG
- Print-ready A4 layouts with cut lines
- Authentic card frames and effects

## 🚀 Quick Start

### Use in Claude.ai
1. Upload `YuGiOhCardCreator.jsx` to Claude
2. Ask Claude to run it as an artifact
3. Start creating!

### Standalone
Open `index.html` in any modern browser

## 📖 How to Use

### 1. Card Construction
- **Choose Category**: Monster/Spell/Trap
- **For Monsters**:
  - Select Base Type: Normal or Effect (required)
  - Optional: Main Deck Type (Ritual/Pendulum)
  - Optional: Extra Deck Type (Fusion/Synchro/Xyz/Link)
  - Optional: Subtypes (Tuner/Gemini/Spirit/Union/Toon/Flip - multi-select)
  - Fill stats and upload artwork
- **For Spells/Traps**: Select type and upload artwork

### 2. Card Effect/Text
- **Normal Monsters**: Enter flavor text
- **Pendulum**: Enter both Pendulum Effect and Monster Effect (separate boxes)
- **Others**: Enter effect → Convert to PSCT

### 3. Preview & Save
- Generate preview
- Download as PNG or Save to archetype
- Browse archetypes and print sheets

## 🎯 Monster Type Examples

```
Fusion/Tuner/Effect       → Base: Effect + Extra: Fusion + Subtype: Tuner
Ritual/Gemini/Normal      → Base: Normal + Main: Ritual + Subtype: Gemini
Pendulum/Spirit/Effect    → Base: Effect + Main: Pendulum + Subtype: Spirit
Link/Effect               → Base: Effect + Extra: Link
```

## 📝 PSCT Quick Reference

- **`;`** = Cost separator → `You can discard 1 card; destroy 1 card.`
- **`:`** = Condition/targeting → `When this card is Normal Summoned: You can...`
- **"then"** = Sequential (if first fails, second doesn't happen)
- **"and"** = Simultaneous actions
- **"and if you do"** = Requires previous action

## 🛠️ Technical Details

- React 18 + Tailwind CSS
- html2canvas for image generation
- Anthropic Claude API for PSCT
- localStorage for persistence
- Fully client-side (except API calls)

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Download fails | Check internet (needs html2canvas CDN) |
| PSCT conversion fails | Check internet (needs Claude API) |
| Cards don't save | Enable localStorage (disable private mode) |
| Print sheet won't open | Allow pop-ups in browser |

## 📦 Files

- `YuGiOhCardCreator.jsx` - Main React component
- `index.html` - Standalone version
- `README.md` - This file

## 📄 License

MIT License - Free to use, modify, and distribute

---

**Made with ❤️ for the Yu-Gi-Oh! community**
*Fan-made tool, not affiliated with Konami*
