import { a, defineData, type ClientSchema } from "@aws-amplify/backend";
import { fetchPosts } from "../functions/fetchPosts/resource";

const schema = a
  .schema({
    Platform: a.enum(["instagram", "twitter", "youtube"]),
    PostStatus: a.enum(["pending", "approved", "rejected"]),

    FetchPostsResult: a.customType({
      inserted: a.integer().required(),
      skipped: a.integer().required(),
      errors: a.string().array().required(),
    }),

    Post: a
      .model({
        id: a.id(),
        platform: a.ref("Platform").required(),
        author: a.string().required(),
        authorName: a.string().required(),
        content: a.string().required(),
        mediaUrl: a.url(),
        originalUrl: a.url().required(),
        status: a.ref("PostStatus").required(),
        likes: a.integer().default(0).required(),
        comments: a.integer().default(0).required(),
        shares: a.integer().default(0).required(),
        views: a.integer(),
        saves: a.integer(),
        engagementScore: a.float().required(),
        authorFollowers: a.integer().default(0),
        fetchedAt: a.datetime().required(),
        postedAt: a.datetime().required(),
        ttl: a.timestamp().required(),
      })
      .secondaryIndexes((index) => [
        index("status")
          .sortKeys(["postedAt"])
          .name("postsByStatusAndPostedAt")
          .queryField("listPostsByStatusAndPostedAt"),
        index("originalUrl").queryField("listPostsByOriginalUrl"),
      ])
      .authorization((allow) => [allow.publicApiKey()]),

    fetchNewPosts: a
      .mutation()
      .returns(a.ref("FetchPostsResult"))
      .authorization((allow) => [allow.publicApiKey()])
      .handler(a.handler.function(fetchPosts)),
  })
  .authorization((allow) => [
    allow.publicApiKey(),
    allow.resource(fetchPosts).to(["query", "mutate"]),
  ]);

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: "apiKey",
    apiKeyAuthorizationMode: {
      expiresInDays: 30,
    },
  },
});
