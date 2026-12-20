'use strict';
const fs = require('node:fs');

function getYoutube() {
  const { YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, YOUTUBE_REFRESH_TOKEN } = process.env;
  if (!YOUTUBE_CLIENT_ID || !YOUTUBE_CLIENT_SECRET || !YOUTUBE_REFRESH_TOKEN) {
    throw new Error('YouTube OAuth env vars missing (see .env.example)');
  }
  const { google } = require('googleapis');
  const auth = new google.auth.OAuth2(YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET);
  auth.setCredentials({ refresh_token: YOUTUBE_REFRESH_TOKEN });
  return google.youtube({ version: 'v3', auth });
}

// Always uploads as PRIVATE with a future publishAt. Never uploads public directly.
async function uploadPrivateScheduled({ filePath, title, description, tags = [], publishAt }) {
  if (!fs.existsSync(filePath)) throw new Error(`Video not found: ${filePath}`);
  if (!publishAt || new Date(publishAt) <= new Date()) throw new Error('publishAt must be in the future');
  const yt = getYoutube();
  const res = await yt.videos.insert({
    part: ['snippet', 'status'],
    requestBody: {
      snippet: { title, description, tags, categoryId: '27' },
      status: {
        privacyStatus: 'private',
        publishAt,
        selfDeclaredMadeForKids: false,
        containsSyntheticMedia: process.env.YT_SYNTHETIC_DISCLOSURE !== 'false',
      },
    },
    media: { body: fs.createReadStream(filePath) },
  });
  const videoId = res.data && res.data.id;
  if (!videoId) throw new Error('YouTube did not return a video ID');
  return { videoId, privacyStatus: res.data.status && res.data.status.privacyStatus };
}

// Independent re-check straight from YouTube (do not trust the insert response alone).
async function verifyUpload(videoId) {
  const yt = getYoutube();
  const res = await yt.videos.list({ part: ['status'], id: [videoId] });
  const item = res.data.items && res.data.items[0];
  if (!item) return { ok: false, reason: 'video not found on YouTube' };
  return { ok: item.status.privacyStatus === 'private', privacyStatus: item.status.privacyStatus, publishAt: item.status.publishAt };
}

async function getStats(videoIds) {
  if (!videoIds.length) return [];
  const yt = getYoutube();
  const res = await yt.videos.list({ part: ['statistics'], id: videoIds });
  return (res.data.items || []).map((i) => ({ videoId: i.id, ...i.statistics }));
}

module.exports = { uploadPrivateScheduled, verifyUpload, getStats };
