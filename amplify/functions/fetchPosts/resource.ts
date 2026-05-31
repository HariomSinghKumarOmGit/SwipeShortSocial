import { defineFunction, secret } from "@aws-amplify/backend";

export const fetchPosts = defineFunction({
  name: "fetchPosts",
  entry: "./handler.ts",
  timeoutSeconds: 300,
  memoryMB: 1024,
  runtime: 22,
  environment: {
    APIFY_API_TOKEN: secret("APIFY_API_TOKEN"),
    APIFY_TWITTER_ACTOR_ID: "apidojo/tweet-scraper",
    APIFY_INSTAGRAM_ACTOR_ID: "apify/instagram-api-scraper",
    APIFY_YOUTUBE_ACTOR_ID: "streamers/youtube-scraper",
    APIFY_MAX_ITEMS_PER_ACCOUNT: "10",
  },
});
