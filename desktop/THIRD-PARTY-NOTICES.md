# Third-party software and asset notices

Cutroom 1.1.0 for Windows x64 invokes FFmpeg as a separate executable. The application source and original assets are maintained in https://github.com/clawncore/cutroom.

## FFmpeg (application-level executable)

The distribution includes the unmodified x64 GPL static FFmpeg build from FFmpeg-Builds. It is not the older Zeranoe executable referenced by the legacy development npm dependency.

- Exact package: ffmpeg-n8.1.4-49-gaa9f7a5289-win64-gpl-8.1.zip
- Upstream binary release: https://github.com/FFmpeg-Builds/FFmpeg-Builds/releases/tag/autobuild-2026-12-26-12-40
- SHA-256 of the upstream zip: 710f1ec5edc9388689fd60746fac482191dd6e7aa1127d10e99689aa6ef5dcbf
- Corresponding FFmpeg revision: https://github.com/FFmpeg/FFmpeg/tree/aa9f7a5289e6f597d472ac07999080a699975ce7
- Exact build scripts, dependency revisions and patches: https://github.com/FFmpeg-Builds/FFmpeg-Builds/tree/a205323295fe2ab7b3b7c459c73cd5b025fdce48
- Build license text and source links are included under studio/tools. See also https://ffmpeg.org/legal.html and https://www.gnu.org/licenses/gpl-3.0.html.

The program is provided without warranty under the applicable licenses. Release source archives for FFmpeg and its build scripts are supplied alongside the installer.

## Remotion 4.0.551

This application uses Remotion to render video. Remotion and the compositor package are used unmodified under the license text included with their npm distributions (see node_modules/remotion/LICENSE.md). The applicable 4.x license permits video creation for eligible individuals and small organizations; larger organizations may require their own license. See https://www.remotion.dev/docs/license and https://www.remotion.dev/docs/license/5-0-changes. The installer does not grant an independent Remotion license.

Remotion also distributes FFmpeg and other third-party components; official acknowledgements and corresponding source/build instructions: https://www.remotion.dev/docs/acknowledgements and https://github.com/remotion-dev/remotion/tree/v4.0.551/packages/compositor/ffmpeg/build.

## Node.js, whisper.cpp, OpenAI Whisper, WebView2 and other dependencies

Node.js runtime: https://github.com/nodejs/node/tree/v26.13.1 (license included).
whisper.cpp: https://github.com/ggml-org/whisper.cpp (MIT license included).
Whisper model: https://github.com/openai/whisper (MIT license included); model weights distributed via https://huggingface.co/ggerganov/whisper.cpp.
Microsoft WebView2 redistribution terms and notices are included as WebView2-LICENSE.txt and WebView2-NOTICE.txt.
The JavaScript dependency versions are recorded in package-lock.json and their individual license files are retained.
Anton font and Lucide icons have license notices under studio/assets.

The Cutroom generated sound packs and three synthetic sample visuals are original assets produced for this application. No user footage, installed projects, credentials, or remotely downloaded stock footage is included in this release.
