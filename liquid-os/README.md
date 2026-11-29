# Liquid OS

Android app (Expo + Kotlin native module) that draws translucent "Liquid Glass"
bars over your status bar and navigation area, with Light/Dark glass, a
transparency slider, a blur slider and a live preview. It can also create and set a
Liquid Glass wallpaper for your lock screen and home screen. No launcher, no root.

## Build the APK (cloud, no PC needed)
1. Upload ALL files in this folder to your GitHub repo (keep the folder structure,
   including `modules/`).
2. `app.json` already contains the Expo project ID.
3. Build with the `preview` profile for Android (I can trigger it for you).
4. Download the finished `.apk` from the build page.

## Install on the Galaxy A05
1. Open the APK link on the phone and download it.
2. Allow "Install unknown apps" for your browser when asked.
3. Open Liquid OS, flip the master switch, and allow "Display over other apps".

## Switching off
Flip the master switch (or "Remove all effects now"). The overlay service stops
and every view it added is removed. Uninstalling the app also removes everything.

## Limits
Notification shade, Quick Settings and app icons are Samsung-owned and cannot be
restyled by a normal app. Use Good Lock (Theme Park) or Galaxy Themes for them.
