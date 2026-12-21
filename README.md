<div align="center">
  <img src="www/assets/navbar/b2.png" width="120">
  <h1>GrooveLauncher2</h1>
  <p>A groovy personalized home screen experience</p>
  [Get it on F-Droid](https://f-droid.org/packages/org.groovelauncher2/)

</div>



**[NEW! Get Themes For Groove Tweaks](THEMES.MD)** <!-- omit in toc -->
---

**GrooveLauncher2** is a metro-styled launcher that brings a sleek, customizable, and personal touch to your home screen.

## Table of Contents <!-- omit in toc -->
- [Features](#features)
- [Screenshots](#screenshots)
- [Getting Started](#getting-started)
- [Download](#download)
- [Build Instructions](#build-instructions)
- [Groove Tweaks](#groove-tweaks)
  - [Installing Styles](#installing-styles)
  - [Writing Styles](#writing-styles)
    - [Quick Testing](#quick-testing)
    - [Metadata Requirements](#metadata-requirements)
    - [Example CSS Template](#example-css-template)
    - [Hosting Your Style](#hosting-your-style)
    - [Creating Quick Install Links](#creating-quick-install-links)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

## Features  
- **Metro-Style Design**: Inspired by Windows Phone 8 for a clean, modern look.  
- **Customizable Tiles**: Drag, drop, resize, and rearrange tiles to match your style.  
- **Theme Customization**: Change the launcher's colors to fit your vibe.  
- **Wallpaper Support**: Pick your favorite wallpaper to make your setup truly yours.  

## Screenshots

<table>
    <tr>
        <td><img src="fastlane/metadata/android/en-US/images/phoneScreenshots/1.png"></td>
        <td><img src="fastlane/metadata/android/en-US/images/phoneScreenshots/2.png"></td>
        <td><img src="fastlane/metadata/android/en-US/images/phoneScreenshots/3.png"></td>
    </tr>
    <tr>
        <td><img src="fastlane/metadata/android/en-US/images/phoneScreenshots/4.png"></td>
        <td><img src="fastlane/metadata/android/en-US/images/phoneScreenshots/5.png"></td>
        <td><img src="fastlane/metadata/android/en-US/images/phoneScreenshots/6.png"></td>
    </tr>
</table>

## Getting Started  

GrooveLauncher2 makes personalization easy!

1. **Arrange Tiles**: Drag and drop tiles to arrange them however you like. Long-press tiles to resize them.  
2. **Find Apps**: Swipe left to see your full app list.  
3. **Customize**: Head to Groove Settings to set wallpapers, tweak colors, and more.  

Want to go even further? Check out **Groove Tweaks** to apply custom CSS themes! Explore community-made themes or create your own.  

## Download

GrooveLauncher2 is prepared for the F-Droid app store. The package ID is `org.groovelauncher2`.

- [F-Droid package page](https://f-droid.org/packages/org.groovelauncher2/)

## Build Instructions

If you prefer to build the app yourself:

1. Clone the repository:

   ```bash
   git clone https://github.com/elffuhs/GrooveLauncher.git
   ```

2. Navigate to the project directory and install dependencies:

   ```bash
   npm ci
   ```

3. Choose your build option:

   **For Android:**
   ```bash
   npm run build:android:release # Builds unsigned APK and AAB artifacts
   # OR
   npm run debug:android         # Builds and installs a debug APK
   ```
   Then open `./android` in Android Studio to compile and run. The release artifacts are intentionally unsigned; sign them with the upload key used for F-Droid.

   **For Web Testing:**
   ```bash
   npm run debug:web
   ```
   Open `http://localhost:8080/www/` in your browser.


## Groove Tweaks
### Installing Styles

There are two ways to install themes in GrooveLauncher2:

1. **Via Groove Tweaks:**
    - Open Groove Tweaks
    - Tap the plus button on the app bar
    - Paste the style URL
    - Click Install

2. **Via URL:**
    - Launch a `groove:?installStyle` URL
    - Click Install in the prompt

### Writing Styles

#### Quick Testing
For rapid development and testing, visit:
[Groove Theme Editor](https://editor.groovelauncher.org)
<div align="center">
   <img src="www/assets/groove-theme-editor.png" width="800">
</div>

#### Metadata Requirements
Your CSS file must include the following metadata at the top:
```css
/* title: Your Style Name */
/* author: [Your Name](https://github.com/yourusername) (optional) */
/* icon: https://link-to-your-icon.png (optional) */
/* description: Brief description of your style (optional) */
```

Only the `title` field is mandatory in style definition. Other fields are optional and provide additional metadata:

- `author`: Can be plain text or a markdown link (e.g., `[Author Name](https://example.com)`)
- `description`: Additional details about the style
- `credits`: Attribution to original creators or contributors
- `version`: Style version number
- `date`: Creation or last update date

#### Example CSS Template
```css
/* title: Neon Groove Theme */
/* author: [Example User](https://github.com/example) */
/* icon: https://example.com/neon-icon.png */
/* description: Weird ahh theme for GrooveLauncher2 */

#app {
   background: #0a0a0a;
}
```

#### Hosting Your Style
1. Host your CSS file on any of these platforms:
   - GitHub Gist
   - Any CDN service
   - Your own server

#### Creating Quick Install Links
Use this tool to generate installation links:
[Groove Tweaks Link Generator](https://codepen.io/wellitsucks/full/ogvqZXZ)

To create an installation URL manually:
1. Encode your style URL using `encodeURIComponent()`
2. Add `groove:?installStyle=` before the encoded URL

Example:
```
groove:?installStyle=https%3A%2F%2Fexample.com%2Fstyle.css
```

Note: Groove links require a GrooveLauncher2 build with theme installation support.

## Contributing

Contributions are most welcome! Feel free to submit issues and pull requests to help improve **GrooveLauncher2**.

1. Fork the repository.
2. Create a new branch for your feature or bugfix.
3. Submit a pull request when your code is ready.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Contact

For any inquiries or feedback, feel free to reach out!

<a href="https://www.buymeacoffee.com/berkaytumal" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" style="height: 60px !important;width: 217px !important;" ></a>
