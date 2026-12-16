// In production the session secret must come from the environment (see .env.example).
if (!process.env.SESSION_SECRET) {
    throw new Error('Set SESSION_SECRET for production.');
}

module.exports = {
    sessionSecret: process.env.SESSION_SECRET,
};
