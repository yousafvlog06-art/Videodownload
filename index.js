const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// मुख्य रूट ताकि चेक हो सके कि सर्वर चल रहा है
app.get('/', (req, res) => {
    res.json({ status: 'ok', message: 'Backend server is running' });
});

// डाउनलोड रूट (फ्रंटएंड से आने वाले { url, format, quality } को संभालता है)
app.post('/api/download', (req, res) => {
    const { url, format, quality } = req.body;

    if (!url) {
        return res.status(400).json({ error: 'Video link is required' });
    }

    // ऑडियो या वीडियो के हिसाब से yt-dlp कमांड तैयार करना
    let command = '';
    if (format === 'audio' || format === 'mp3') {
        command = `yt-dlp -x --audio-format mp3 --get-url "${url}"`;
    } else {
        command = `yt-dlp -f "bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best" --get-url "${url}"`;
    }

    exec(command, { timeout: 60000 }, (error, stdout, stderr) => {
        if (error) {
            console.error(`Execution error: ${error.message}`);
            return res.status(500).json({
                error: 'Could not prepare the file. Check the link or try again in a moment.'
            });
        }

        const urls = stdout.trim().split('\n').filter(Boolean);
        const directUrl = urls[0];

        if (!directUrl) {
            return res.status(500).json({
                error: 'No downloadable stream found for this link.'
            });
        }

        return res.json({
            success: true,
            download_url: directUrl,
            format: format || 'video',
            quality: quality || 'best'
        });
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
