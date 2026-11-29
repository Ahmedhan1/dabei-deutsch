// easydeutsch.pages.dev: everything not served as a static file goes to the main Worker (licence, books, admin).
export default { fetch: (req, env) => env.APP.fetch(req) };
