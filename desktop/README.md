# Cutroom Director 1.1.0 for Windows x64

Run Cutroom-Setup-1.1.0-x64.exe and accept the per-user install. Use the desktop or Start menu shortcut. This local build is unsigned. Windows may show an unknown publisher warning. Verify the origin before running.

## Requirements

Use Windows x64 with .NET Framework 4.8 and Microsoft Edge WebView2 Runtime. The runtime is available from https://developer.microsoft.com/microsoft-edge/webview2/ if missing. Reserve 2 GB plus space for source files, render scratch files and finished videos. The desktop app uses local port 14319.

## First reel

Choose Import footage. Select an MP4 containing speech. Manual Studio supports silent or spoken source footage; Generate captions or switch to Auto Studio for optional local transcription. Original + captions keeps the original colors. Choose a template to apply graphics. Save a finished MP4 by selecting its file name below the timeline. Imported footage, projects, and stock clips are stored under %LOCALAPPDATA%\Cutroom\studio. Back up the studio and UserProfile folders before moving devices. The desktop and development versions have separate libraries.

Local editing, speech recognition, sounds and rendering use the bundled tools. Network stock and OpenRouter actions require your own service credentials. No keys, personal footage or project history are distributed.

Uninstall from Windows Settings, Apps, Installed apps. Project and profile data stay on the device.

## Building updates

Build from the existing reel-lab source directory. desktop/build contains the extracted Microsoft.Web.WebView2 1.0.2903.40 NuGet package. The initial build needs node_modules with Remotion Headless Shell, studio/tools/Release with whisper-cli and its DLLs, and studio/tools/tiny.bin. From reel-lab run desktop/prepare-ffmpeg.ps1 and desktop/prepare-release-notices.ps1, then node desktop/icon.cjs and desktop/runtime.ps1 in PowerShell to create a fresh build/payload.zip. Run desktop/package.ps1 for each UI or server update. Regenerate the runtime archive from a clean build folder when dependencies change. Run desktop/test-install.ps1 with a fresh test target for each release.

Initial extraction can take several minutes. Wait for the setup completion prompt before starting a second installation.
