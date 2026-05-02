const express = require('express');
const mongoose = require('mongoose');
const URL = require('./schema/db');
const { v4: uuidv4 } = require('uuid');

const app = express();
const router = express.Router();

app.use(express.json());
app.use('/', router);

router.post('/shorten', async (req, res) => {
  const shortId = uuidv4().slice(0, 8);
  const data = await URL.create({
    originalUrl: req.body.originalUrl,
    shortId,
  });
  res.status(201).json(data);
});

router.get('/:id', async (req, res) => {
  const data = await URL.findOne({ shortId: req.params.id });

  if (!data) return res.status(404).send('Not found');

  data.clickCount++;
  await data.save();

  res.redirect(data.originalUrl);
});

router.patch('/:id', async (req, res) => {
  const updated = await URL.findOneAndUpdate(
    { shortId: req.params.id },
    { $set: req.body },
    { new: true }
  );

  res.json(updated);
});

if (require.main === module) {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/urlShortener';
  mongoose.connect(mongoUri)
    .then(() => {
      const port = process.env.PORT || 3000;
      app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
    })
    .catch(err => console.error('MongoDB connection error:', err));
}

module.exports = app;
 