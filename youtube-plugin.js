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
      version: '0.1.0',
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

  async searchSong(artistName, songName, albumName){
    try {
      const searchQuery = `${artistName} ${songName} Lyrics`.replace(/['"]/g, '');
      const command = `yt-dlp --get-id "ytsearch1:${searchQuery}"`;
      
      console.debug('Searching YouTube for:', searchQuery);
      
      const { stdout, stderr } = await execPromise(command, {
        maxBuffer: 1024 * 1024 * 10,
        timeout: 30000 // 30 second timeout
      });

      console.debug('=== SEARCH RESULTS ===');
      console.debug('stdout:', stdout);
      console.debug('stderr:', stderr);
      console.debug('stdout length:', stdout.length);
      console.debug('======================');
      
      if (stderr && !stderr.includes('WARNING')) {
        console.debug('Search output:', stderr);
      }
      
      const videoId = stdout.trim();
      
      if (!videoId) {
        console.debug('No video found for query:', searchQuery);
        return null;
      }
      
      const videoUrl = "https://www.youtube.com/watch?v=" + videoId;
      console.debug('Found video:', videoUrl);
      return videoUrl;
      
    } catch (error) {
      console.error('Error searching YouTube:', error);
      return null;
    }
  }

  async downloadSong(url, artistName, albumName, trackNumber, songName, releaseYear, destinationPath) {
    return new Promise((resolve, reject) => {
      const tempOutput = path.join(path.dirname(destinationPath), `temp_${Date.now()}.mp3`);
      
      console.debug('Downloading from YouTube:', url);
      console.debug('Temp output:', tempOutput);

      let stdout = '';
      let stderr = '';

      const ytDlpArgs = [
        url,
        '-x',
        '--audio-format', 'mp3',
        '--audio-quality', '0',
        '--no-playlist',
        '--no-warnings',
        '--no-part',
        '--extractor-args', 'youtube:player_client=android,web',
        '-o', `"${tempOutput}"`,
      ];

      const ytDlp = spawn('yt-dlp', ytDlpArgs, {
          shell: true,
          windowsHide: true
      });

      
       ytDlp.stdout.on('data', (data) => {
          const output = data.toString();
          stdout += output;
          if (output.includes('[download]')) {
            console.debug(output.trim());
          }
        });

      ytDlp.stderr.on('data', (data) => {
          const error = data.toString();
          stderr += error;
          if (error.includes('ERROR')) {
            console.error('yt-dlp error:', error);
          }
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
