# BAM Browser
A Bare-Ass Minimal Android web browser in a single React Native file.

## Prompt

```text
Build a minimal Android-only web browser in React Native (no Expo),
as a single App.js. Use only react-native-webview and
react-native-safe-area-context. If I attach an App.js, use it as is
unless it fails to build.

Features:
- Address bar with a Go button. Add https:// when missing, and search
  DuckDuckGo if the text doesn't look like an address. Ignore empty input.
- Back, Forward, History and Refresh buttons. Grey out Back and Forward
  when unavailable. Refresh becomes Stop while loading.
- The address bar follows the page I'm on.
- History: newest first, no duplicates, tap to open, kept only while
  the app is running.
- Android's back button goes back a page.
- No tabs, bookmarks or other extras.
```

## Build and install (Linux)

Requires JDK 17, Node.js 22.13 or later and the Android SDK in `~/Android/Sdk`.
Assumes `App.js` is in `~/Downloads` and USB debugging is turned on.

```bash
export ANDROID_HOME=$HOME/Android/Sdk
mkdir -p ~/Projects && cd ~/Projects
npx @react-native-community/cli@latest init BamBrowser
cd BamBrowser
npm install react-native-webview react-native-safe-area-context
rm App.tsx
cp ~/Downloads/App.js .
cd android
./gradlew assembleRelease
$ANDROID_HOME/platform-tools/adb install -r app/build/outputs/apk/release/app-release.apk
```
