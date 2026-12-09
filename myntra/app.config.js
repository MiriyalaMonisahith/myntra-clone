const appJson = require("./app.json");

module.exports = () => {
  const apiUrl = (
    process.env.EXPO_PUBLIC_API_URL ||
    process.env.EXPO_API_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");

  return {
    ...appJson,
    expo: {
      ...appJson.expo,
      extra: {
        ...(appJson.expo.extra || {}),
        apiUrl,
      },
    },
  };
};
