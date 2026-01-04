# Personal Music Archiver Youtube Plugin

A JavaScript plugin for [Personal Music Archiver](https://github.com/paaxel/Personal-Music-Archiver) that enables searching and downloading music files for tracks in your archive that don't have associated audio files.

## ⚠️ Important Legal Notice

**Please read carefully before using this plugin:**

- Only use this plugin to download music that is **free from copyright restrictions** or for which you have explicit permission
- Ensure your usage complies with [YouTube's Terms of Service](https://www.youtube.com/static?template=terms)
- The developers of this plugin are **not responsible** for any misuse or violations of copyright law or terms of service
- Users are solely responsible for ensuring their usage is legal and ethical in their jurisdiction

## Disclaimer

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED. THE AUTHORS OR COPYRIGHT HOLDERS SHALL NOT BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY ARISING FROM THE USE OF THE SOFTWARE.

**Users are solely responsible for:**
- Ensuring their usage complies with YouTube's Terms of Service
- Verifying they have the right to download any content
- Compliance with all applicable copyright laws in their jurisdiction

This plugin is intended for downloading content that is either in the public domain, licensed under Creative Commons, or for which you have explicit permission from the copyright holder.

## Prerequisites

Before installing the plugin, ensure you have the following installed on your system:

### Required Software

1. **FFmpeg** - Audio/video processing tool
   - Download from [ffmpeg.org](https://ffmpeg.org/download.html)
   - Add FFmpeg to your system's PATH environment variable

2. **yt-dlp** - YouTube download tool
   - Download from [github.com/yt-dlp/yt-dlp](https://github.com/yt-dlp/yt-dlp)
   - Add yt-dlp to your system's PATH environment variable

## Installation

Follow these steps to install and enable the plugin in Personal Music Archiver:

### Step 1: Download the Plugin

Download the `youtube-plugin.js` file from this repository.

![Download Plugin](images/image1.png)

### Step 2: Open Personal Music Archiver

### Step 3: Access Plugin Manager

In the application menu, navigate to **Help > Archive Plugin**.

![Help Menu](images/image2.png)

### Step 4: Upload the Plugin

Click on **Upload plugin** and select the `youtube-plugin.js` file you downloaded in Step 1.

![Upload Plugin](images/image3.png)

### Step 5: Activate Plugin

![Upload Plugin](images/image4.png)

### Step 6: Start Archiving Process

![Upload Plugin](images/image5.png)

## Troubleshooting

If you encounter errors during plugin installation or usage:

1. **Verify FFmpeg installation:**
   - Open a terminal/command prompt
   - Type `ffmpeg -version` and press Enter
   - If not recognized, ensure FFmpeg is properly installed and added to PATH

2. **Verify yt-dlp installation:**
   - Open a terminal/command prompt
   - Type `yt-dlp --version` and press Enter
   - If not recognized, ensure yt-dlp is properly installed and added to PATH

3. **Restart the application** after installing the required dependencies

## About Personal Music Archiver

For more information about Personal Music Archiver, visit the [main repository](https://github.com/paaxel/Personal-Music-Archiver).

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.