const { exec, spawn } = require('child_process');
const { promisify } = require('util');
const path = require('path');
const fs = require('fs');

const execPromise = promisify(exec);

/**
 * YouTube downloader plugin using yt-dlp
 * This is a standalone JavaScript plugin that can be uploaded to the app
 */
class YouTubePlugin {
  
  getMetadata() {
    return {
      id: 'youtube-plugin',
      name: 'YouTube Downloader',
      version: '0.0.1',
      author: 'Paaxel',
      description: 'Downloads music from YouTube using yt-dlp and ffmpeg',
      supportedPlatforms: ['youtube.com', 'youtu.be']
    };
  }

  async initialize() {
    console.debug('YouTube Plugin initialized');
  }

  async checkDependencies() {
    const missing = [];

    // Check yt-dlp
    try {
      await execPromise('yt-dlp --version');
      console.debug('yt-dlp is available');
    } catch (error) {
      console.debug('yt-dlp is NOT available');
      missing.push('yt-dlp (https://github.com/yt-dlp/yt-dlp/releases)');
    }

    // Check ffmpeg
    try {
      await execPromise('ffmpeg -version');
      console.debug('ffmpeg is available');
    } catch (error) {
      console.debug('ffmpeg is NOT available');
      missing.push('ffmpeg (https://ffmpeg.org/download.html)');
    }

    const installed = missing.length === 0;
    const message = installed 
      ? 'All dependencies are installed' 
      : `Missing dependencies: ${missing.join(', ')}`;

    const results = {
      installed,
      missing,
      message
    };

    console.debug('Dependency check results:', results);

    return results;
  }

  async searchSong(artist, track, album = '') {
    const query = `${artist} ${track} ${album} audio`.trim();
    console.debug('Searching YouTube for:', query);

    try {
      const { stdout } = await execPromise(
        `yt-dlp "ytsearch1:${query}" --get-id --no-warnings`,
        { maxBuffer: 1024 * 1024 * 10 }
      );

      const videoId = stdout.trim();
      if (videoId) {
        const url = `https://www.youtube.com/watch?v=${videoId}`;
        console.debug('Found video:', url);
        return url;
      }

      console.debug('No video found');
      return null;
    } catch (error) {
      // Log error but always return null (never throw)
      // This ensures songs are marked as VIDEO_NOT_FOUND instead of ARCHIVING_FAILURE
      console.error('YouTube search error:', error.message || error);
      return null;
    }
  }

  async downloadSong(url, artistName, albumName, trackNumber, songName, releaseYear, destinationPath) {
    return new Promise((resolve, reject) => {
      const tempOutput = path.join(path.dirname(destinationPath), `temp_${Date.now()}.mp3`);
      
      console.debug('Downloading from YouTube:', url);
      console.debug('Temp output:', tempOutput);

      const ytDlpArgs = [
        url,
        '-x',
        '--audio-format', 'mp3',
        '--audio-quality', '0',
        '-o', tempOutput,
        '--no-playlist',
        '--no-warnings',
        '--progress'
      ];

      const ytDlp = spawn('yt-dlp', ytDlpArgs);
      let lastProgress = 0;

      ytDlp.stdout.on('data', (data) => {
        const output = data.toString();
        console.debug('yt-dlp output:', output);

        const match = output.match(/(\d+\.?\d*)%/);
        if (match) {
          const progress = parseFloat(match[1]);
          if (progress > lastProgress) {
            lastProgress = progress;
          }
        }
      });

      ytDlp.stderr.on('data', (data) => {
        console.debug('yt-dlp stderr:', data.toString());
      });

      ytDlp.on('close', async (code) => {
        if (code !== 0) {
          reject(new Error(`yt-dlp exited with code ${code}`));
          return;
        }

        try {
          // Move to final location
          if (fs.existsSync(destinationPath)) {
            fs.unlinkSync(destinationPath);
          }
          fs.renameSync(tempOutput, destinationPath);
          
          console.debug('Download complete:', destinationPath);
          resolve({
            path: destinationPath,
            duration: null // Duration will be read by the app if needed
          });
        } catch (error) {
          console.error('Post-download processing error:', error);
          if (fs.existsSync(tempOutput)) {
            fs.unlinkSync(tempOutput);
          }
          reject(error);
        }
      });

      ytDlp.on('error', (error) => {
        console.error('yt-dlp spawn error:', error);
        reject(error);
      });
    });
  }

  validateUrl(url) {
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[\w-]+/;
    return youtubeRegex.test(url);
  }

  async dispose() {
    console.debug('YouTube Plugin disposed');
  }
}

module.exports = YouTubePlugin;
module.exports.default = YouTubePlugin;
