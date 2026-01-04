'use strict';

const express = require('express');
const { connect: connectDb } = require('./db/db-memory');
const { seedProfiles } = require('./db/seed-profile');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// set the view engine to ejs
app.set('view engine', 'ejs');

// routes
app.use('/', require('./routes/profile')());
app.use('/api', require('./routes/user')());
app.use('/api', require('./routes/api/comment')());
app.use('/api', require('./routes/api/like-post')());

async function start() {
  await connectDb();
  await seedProfiles();

  const server = app.listen(port, () => {
    console.log('Express started. Listening on %s', port);
  });

  return server;
}

module.exports = { app, start };

if (require.main === module) {
  start().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
