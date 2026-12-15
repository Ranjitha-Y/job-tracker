const TEST_DATABASE_NAME = "jobtracker_test";

function assertTestDatabaseName(databaseName) {
  if (databaseName !== TEST_DATABASE_NAME) {
    throw new Error(`Refusing to use database "${databaseName}"; tests require "${TEST_DATABASE_NAME}"`);
  }
}

function databaseNameFromUri(uri) {
  let databaseName;
  try {
    databaseName = decodeURIComponent(new URL(uri).pathname.slice(1));
  } catch {
    throw new Error("Refusing to use an invalid test database URI");
  }
  assertTestDatabaseName(databaseName);
  return databaseName;
}

module.exports = { assertTestDatabaseName, databaseNameFromUri };
