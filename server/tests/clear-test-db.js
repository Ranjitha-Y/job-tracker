const mongoose = require("mongoose");
const { databaseNameFromUri, assertTestDatabaseName } = require("./database-guard");

async function clearTestDatabase() {
  const uri = process.env.TEST_MONGO_URI;
  databaseNameFromUri(uri);
  await mongoose.connect(uri);
  assertTestDatabaseName(mongoose.connection.db.databaseName);

  const User = require("../models/User");
  const Application = require("../models/Application");
  await Promise.all([User.deleteMany({}), Application.deleteMany({})]);
}

clearTestDatabase()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
