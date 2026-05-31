import { generateClient } from "aws-amplify/api";
import { configureAmplify, hasAmplifyConfig } from "@/lib/amplify";
import { createFetchedMockPosts, MOCK_POSTS } from "@/lib/mockPosts";
import type { FetchPostsResult, Post } from "@/types/post";

const STORAGE_KEY = "social-self-posts";

const postSelection = `
  id
  platform
  author
  authorName
  content
  mediaUrl
  originalUrl
  status
  likes
  comments
  shares
  views
  saves
  engagementScore
  authorFollowers
  fetchedAt
  postedAt
  ttl
`;

const listPostsByStatusAndPostedAtQuery = /* GraphQL */ `
  query ListPostsByStatusAndPostedAt(
    $status: PostStatus!
    $sortDirection: ModelSortDirection
  ) {
    listPostsByStatusAndPostedAt(
      status: $status
      limit: 1000
      sortDirection: $sortDirection
    ) {
      items {
        ${postSelection}
      }
    }
  }
`;

const approvePostMutation = /* GraphQL */ `
  mutation ApprovePost($input: UpdatePostInput!) {
    updatePost(input: $input) {
      id
      status
    }
  }
`;

const deletePostMutation = /* GraphQL */ `
  mutation DeletePost($input: DeletePostInput!) {
    deletePost(input: $input) {
      id
    }
  }
`;

const fetchNewPostsMutation = /* GraphQL */ `
  mutation FetchNewPosts {
    fetchNewPosts {
      inserted
      skipped
      errors
    }
  }
`;

type GraphQLResult<T> = {
  data?: T;
  errors?: Array<{ message?: string }>;
};

const client = generateClient();

function assertNoGraphQLErrors<T>(result: GraphQLResult<T>) {
  if (result.errors?.length) {
    throw new Error(result.errors.map((error) => error.message).join(", "));
  }

  if (!result.data) {
    throw new Error("GraphQL returned no data.");
  }

  return result.data;
}

function shouldUseRemoteApi() {
  return hasAmplifyConfig() && configureAmplify();
}

function getMockPosts() {
  if (typeof window === "undefined") {
    return MOCK_POSTS;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_POSTS));
    return MOCK_POSTS;
  }

  try {
    return JSON.parse(raw) as Post[];
  } catch {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_POSTS));
    return MOCK_POSTS;
  }
}

function setMockPosts(posts: Post[]) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
  }
}

function pruneExpired(posts: Post[]) {
  const now = Math.floor(Date.now() / 1000);
  return posts.filter((post) => post.ttl > now);
}

async function delay(ms = 240) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getPendingPosts() {
  if (!shouldUseRemoteApi()) {
    await delay();
    const posts = pruneExpired(getMockPosts());
    setMockPosts(posts);
    return posts.filter((post) => post.status === "pending");
  }

  const result = (await client.graphql({
    query: listPostsByStatusAndPostedAtQuery,
    variables: { status: "pending", sortDirection: "DESC" },
  })) as GraphQLResult<{ listPostsByStatusAndPostedAt: { items: Post[] } }>;

  return assertNoGraphQLErrors(result).listPostsByStatusAndPostedAt.items.filter(Boolean);
}

export async function getApprovedPosts() {
  if (!shouldUseRemoteApi()) {
    await delay();
    const posts = pruneExpired(getMockPosts());
    setMockPosts(posts);
    return posts.filter((post) => post.status === "approved");
  }

  const result = (await client.graphql({
    query: listPostsByStatusAndPostedAtQuery,
    variables: { status: "approved", sortDirection: "DESC" },
  })) as GraphQLResult<{ listPostsByStatusAndPostedAt: { items: Post[] } }>;

  return assertNoGraphQLErrors(result).listPostsByStatusAndPostedAt.items.filter(Boolean);
}

export async function approvePost(id: string) {
  if (!shouldUseRemoteApi()) {
    await delay(120);
    setMockPosts(
      getMockPosts().map((post) =>
        post.id === id ? { ...post, status: "approved" } : post,
      ),
    );
    return;
  }

  const result = (await client.graphql({
    query: approvePostMutation,
    variables: { input: { id, status: "approved" } },
  })) as GraphQLResult<{ updatePost: Pick<Post, "id" | "status"> }>;

  assertNoGraphQLErrors(result);
}

export async function rejectPost(id: string) {
  if (!shouldUseRemoteApi()) {
    await delay(120);
    setMockPosts(getMockPosts().filter((post) => post.id !== id));
    return;
  }

  const result = (await client.graphql({
    query: deletePostMutation,
    variables: { input: { id } },
  })) as GraphQLResult<{ deletePost: Pick<Post, "id"> }>;

  assertNoGraphQLErrors(result);
}

export async function fetchNewPosts(): Promise<FetchPostsResult> {
  if (!shouldUseRemoteApi()) {
    await delay(500);
    const current = getMockPosts();
    const freshPosts = createFetchedMockPosts();
    setMockPosts([...freshPosts, ...current]);
    return { inserted: freshPosts.length, skipped: 0, errors: [] };
  }

  const result = (await client.graphql({
    query: fetchNewPostsMutation,
  })) as GraphQLResult<{ fetchNewPosts: FetchPostsResult }>;

  return assertNoGraphQLErrors(result).fetchNewPosts;
}
