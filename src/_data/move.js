/* Where the clock has moved to (see src/_includes/move.js).
   CLOCK_ID is a GitHub Actions secret, so it isn't in this public repo. Without it the page stays put. */
const id = (process.env.CLOCK_ID || '').trim();
const site = process.env.CLOCK_SITE || 'https://paceclock.timersion.com';

/* Fail the build rather than publish a wrong address. The page already online stays up. */
if (id && !/^[A-Za-z0-9]{12}$/.test(id)) {
    throw new Error('CLOCK_ID must be the 12-character clock ID only, not a link');
}

module.exports = { url: id ? site + '/' + id : '' };
