const DEFAULT_PORT = 5000;
const DEFAULT_MAX_ATTEMPTS = 6;
const DEFAULT_WORD_LENGTH = 5;

const env = {
  port: Number(process.env.PORT) || DEFAULT_PORT,
  game: {
    maxAttempts: Number(process.env.MAX_ATTEMPTS) || DEFAULT_MAX_ATTEMPTS,
    wordLength: Number(process.env.WORD_LENGTH) || DEFAULT_WORD_LENGTH,
  },
};

export default env;
