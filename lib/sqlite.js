class SqliteUnavailableError extends Error {
  constructor(message, cause) {
    super(message);
    this.name = 'SqliteUnavailableError';
    this.code = 'SQLITE_UNAVAILABLE';
    this.cause = cause;
  }
}

function isNativeSqliteLoadError(error) {
  const message = String(error?.message || '');

  return (
    error?.code === 'ERR_DLOPEN_FAILED' ||
    message.includes('better_sqlite3.node') ||
    message.includes('did not self-register') ||
    message.includes('was compiled against a different Node.js version')
  );
}

function loadBetterSqlite3() {
  try {
    return require('better-sqlite3');
  } catch (error) {
    throw new SqliteUnavailableError(
      'Не удалось загрузить better-sqlite3. Проверьте зависимости на сервере.',
      error,
    );
  }
}

function openSqliteDatabase(dbPath, options = {}) {
  if (!dbPath) {
    throw new SqliteUnavailableError('Не задан путь до SQLite-базы в конфиге.');
  }

  try {
    const Database = loadBetterSqlite3();
    return new Database(dbPath, options);
  } catch (error) {
    if (error instanceof SqliteUnavailableError) {
      throw error;
    }

    if (isNativeSqliteLoadError(error)) {
      throw new SqliteUnavailableError(
        'Модуль better-sqlite3 на сервере собран не под текущую версию Node.js.',
        error,
      );
    }

    throw error;
  }
}

function getSqliteRecoveryHint() {
  return 'На сервере пересоберите зависимость: npm rebuild better-sqlite3 --build-from-source';
}

function getSqliteUserMessage(scope = 'SQLite') {
  return `${scope} временно недоступен. Скорее всего, better-sqlite3 нужно пересобрать под текущую версию Node.js.`;
}

module.exports = {
  SqliteUnavailableError,
  getSqliteRecoveryHint,
  getSqliteUserMessage,
  openSqliteDatabase,
};
