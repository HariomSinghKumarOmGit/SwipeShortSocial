import { defineBackend } from "@aws-amplify/backend";
import { data } from "./data/resource";
import { fetchPosts } from "./functions/fetchPosts/resource";

const backend = defineBackend({
  data,
  fetchPosts,
});

backend.data.resources.cfnResources.amplifyDynamoDbTables.Post.timeToLiveAttribute =
  {
    enabled: true,
    attributeName: "ttl",
  };
