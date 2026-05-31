# Social Self

Mobile-first swipe review app for social media posts. Pending posts appear as a stacked card deck, right swipe approves, left swipe deletes, and approved posts collect in a sortable feed.

## Local Development

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without deployed Amplify environment variables, the app uses a local mock queue in `localStorage` so the mobile UI works immediately.

## Amplify Backend

The backend is Amplify Gen 2:

- AppSync GraphQL API
- DynamoDB `Post` model with TTL enabled on `ttl`
- `fetchPosts` Lambda behind the `fetchNewPosts` mutation
- Apify API token injected only into Lambda

Set the Apify token as an Amplify secret:

```bash
npx ampx sandbox secret set APIFY_API_TOKEN
```

For a hosted branch:

```bash
npx ampx secret set APIFY_API_TOKEN --branch <branch-name>
```

Deploy the backend with your Amplify pipeline:

```bash
npx ampx pipeline-deploy --branch <branch-name> --app-id <amplify-app-id>
```

## Vercel Variables

Set these in Vercel after the Amplify backend is deployed:

```bash
NEXT_PUBLIC_AWS_REGION=ap-south-1
NEXT_PUBLIC_GRAPHQL_ENDPOINT=<from Amplify outputs>
NEXT_PUBLIC_API_KEY=<from Amplify outputs>
```

## Apify Actors

The Lambda defaults to these actors:

- `apidojo/tweet-scraper`
- `apify/instagram-api-scraper`
- `streamers/youtube-scraper`

You can change the actor IDs or watch list in `amplify/functions/fetchPosts/resource.ts` and `amplify/functions/fetchPosts/handler.ts`.
