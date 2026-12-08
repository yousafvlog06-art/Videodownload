const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// सर्वर चालू है या नहीं यह चेक करने के लिए
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Backend server is running' });
});

// डाउनलोड रिक्वेस्ट हैंडल करने के लिए एंडपॉइंट
app.post('/api/download', (req, res) => {
  const { url, format, quality } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'Video link is required' });
  }

  return res.json({
    success: true,
    received: { url, format, quality },
    note: 'Connect a media extraction tool or API here to generate download links.'
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
