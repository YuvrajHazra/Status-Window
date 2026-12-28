# Status Window — [ SYSTEM ]

An anime fitness & martial arts coach app styled after the Solo Leveling **[ SYSTEM ]** interface. Works offline on Android (APK) and Windows (portable EXE), with optional bring-your-own-key AI coaching (OpenAI, OpenRouter, Groq, Gemini, or custom OpenAI-compatible endpoints).

## Downloads (Latest Release)

Grab the pre-built installers from the **[Releases page](https://github.com/YuvrajHazra/Status-Window/releases/latest)**:

- **Android APK:** `StatusWindow.apk` (~482 KB)
- **Windows Portable EXE:** `StatusWindow-Portable.zip` (~118 MB — extract and run `Status Window.exe`)

## Features

- **Solo Leveling `[ SYSTEM ]` UI:** Holographic cyan grid & scanline backdrop, corner-bracketed System cards, animated level-up toasts, and a mobile bottom navigation bar for Android.
- **10 Anime Mentors with Portraits:** Sung Jin-Woo (*Solo Leveling*), Gun Park (*Lookism*), Daniel Park (*Lookism*), Vasco (*Lookism*), Goku & Vegeta (*Dragon Ball*), Escanor (*Seven Deadly Sins*), Rock Lee (*Naruto*), Thorfinn (*Vinland Saga*), and Lloyd Frontera (*The Greatest Estate Developer*).
- **Martial Arts Training Plans:**
  - **Gun Park:** Kyokushin Karate, Aikido, Capoeira & Yamazaki street combat drills.
  - **Daniel Park:** Copycat mirror shadowboxing, Systema breathing/flow, Taekwondo kicks & Boxing counters.
  - **Vasco:** Brekdak's Forbidden Muay Thai (low kicks, clinch knees, elbows) & iron body conditioning.
  - **Goku:** Turtle Hermit horse-stance strikes, Gravity Chamber plyo bursts, Ultra Instinct footwork & Ki breathing sparring.
- **Animated Onboarding & Equipment Selection:** Step-by-step animated awakening flow with custom SVG icons on every step and interactive equipment selection cards.
- **Status Window & Holographic Graphs:** Dynamic `STR / AGI / VIT / END / TEC` Attribute Radar, 7-Day Activity Bar Chart, XP Growth Curve, and circular Level Progress Ring.
- **Optional AI Coach:** Bring your own API key (stored locally on device) for OpenAI, OpenRouter, Groq, Google Gemini, or any OpenAI-compatible endpoint. Includes a native Java HTTP bridge for Android.

## Project Structure

```
app/            Shared web core (HTML, CSS, JS, portraits, icons)
electron/       Windows Electron desktop shell
android/        Lightweight native Android WebView wrapper & resources
tools/          Build scripts for EXE (build-exe.js) and APK (build-apk.ps1)
dist/android/   Built & signed StatusWindow.apk
```

## Building

### Windows Portable EXE
```bash
node tools/build-exe.js
```

### Android APK
```powershell
powershell -ExecutionPolicy Bypass -File tools/build-apk.ps1
```
