'use strict';

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod;

async function connect() {
  // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  if (mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2) {
    return;
  }

  mongod = mongod || await MongoMemoryServer.create();
  const uri = mongod.getUri();

  await mongoose.connect(uri, {
    dbName: 'boo_coding_test',
    serverSelectionTimeoutMS: 5000,
  });

  console.log('[db] MongoDB in-memory connected:', uri);
}

async function disconnect() {
  try {
    await mongoose.disconnect();
  } finally {
    if (mongod) {
      await mongod.stop();
      mongod = null;
      console.log('[db] MongoDB in-memory stopped');
    }
  }
}

module.exports = { connect, disconnect };
