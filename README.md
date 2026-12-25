# Cutroom Director

A Windows x64 video editor for making vertical reels from spoken footage. Version 1.0.0 includes 11 styles, a scene timeline, local English speech recognition, captions, sound effects and MP4 export.

## Install on Windows

1. [Download Cutroom Setup 1.0.0](https://github.com/clawncore/cutroom/releases/download/v1.0.0/Cutroom-Setup-1.0.0-x64.exe) (448 MB).
2. Run the installer and confirm installation for your Windows account. This build is unsigned. Verify the source and checksum before launching. Allow several minutes and at least 2 GB of free space.
3. Open **Cutroom Director** from the desktop or Start menu. Select **Import footage**, choose a video with speech, then review the transcript and timeline.
4. Choose a template and select **Export MP4**. Click the finished filename below the timeline to save it.

Requires 64-bit Windows with .NET Framework 4.8 and [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/). Local editing does not require API keys. OpenRouter, Pixabay and Pexels are optional online integrations with separate service terms and credentials. Review the in-app data sharing notice before online planning.

Installer SHA-256

    8CE63555EAB9D5CB5DAD6A5BD45C9DA440BC133C0BB7DC46FA0A47A8435774EA

For data locations and removal see [desktop notes](desktop/README.md).

## Develop locally

Use Windows PowerShell or PowerShell 7, Git and Node.js x64. Version 1 was built with Node 26.13.1. The development server uses a separate project library and port from the installed desktop app.

~~~powershell
git clone https://github.com/clawncore/cutroom.git
cd cutroom
npm.cmd ci
.\node_modules\.bin\remotion.cmd browser ensure
.\desktop\prepare.ps1
node studio/server.cjs
~~~

Open [Director](http://127.0.0.1:4319/) or [Classic](http://127.0.0.1:4319/classic). The prepare script copies the speech engine and model from your installed copy and downloads the WebView2 SDK from NuGet. Install the release above first. For UI work with existing transcripts you can skip speech setup.

## Make changes

Create a branch with `git switch -c feature/my-change`. Edit the files below, refresh the browser after UI changes and restart the server after server-side edits.

| File | Responsibility |
| --- | --- |
| studio/director.html | Workspace, media preview, timing and scene controls |
| studio/director.js | Template definitions, visual rendering, scene selection and sound cues |
| studio/scene.jsx | Remotion video composition |
| studio/server.cjs | Local HTTP server, rendering and audio mixing |
| studio/planner.cjs | Local and OpenRouter planning |
| studio/library.cjs, studio/pixabay.cjs, studio/pexels.cjs | Stock search and library imports |
| desktop/Cutroom.cs, desktop/Setup.cs | Windows launcher and installer |

For another template, append a style in director.js so saved numeric IDs stay stable. Add its layout in styled(), adjust arrange() if needed, and update the template tests and first-run count. Preview and export a short scene before merging.

~~~powershell
cd studio
node pace-test.cjs
node timeline-test.cjs
node planner-test.cjs
node template-test.cjs
node template-ui-test.cjs
node pixabay-test.cjs
cd ..
git status
git add studio/director.js
git commit -m "Update template layout"
git push -u origin HEAD
~~~

Stage only the source files you changed. The repository uses an allowlist. Update .gitignore when adding new file types. Keep footage, project files, credentials, dependency caches and generated installers out of commits.

## Build a Windows installer

From the repository root after developer setup, run the following with the .NET Framework 4.x x64 C# compiler installed.

~~~powershell
node desktop/icon.cjs
.\desktop\runtime.ps1
.\desktop\package.ps1
.\desktop\test-install.ps1
~~~

The first runtime build creates desktop/build/payload.zip and can take several minutes. Reuse that archive for code changes by rerunning package.ps1. For dependency updates keep a backup of the old archive and use a clean build directory. Use a fresh test directory for each installer test. Update the version in Setup.cs, package.ps1 and test-install.ps1 before publishing a new release. Review third-party licenses before distribution.
