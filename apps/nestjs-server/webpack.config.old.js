module.exports = composeLegacyPlugins((config) => {
  return config;
});
function composeLegacyPlugins(...plugins) {
  return async (config, ctx) => {
    for (const plugin of plugins) {
      config = await (await plugin)(config, ctx);
    }
    return config;
  };
}
