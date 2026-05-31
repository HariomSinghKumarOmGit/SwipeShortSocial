import { Amplify } from "aws-amplify";

let configured = false;

export function hasAmplifyConfig() {
  return Boolean(
    process.env.NEXT_PUBLIC_AWS_REGION &&
      process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT &&
      process.env.NEXT_PUBLIC_API_KEY,
  );
}

export function configureAmplify() {
  if (configured || !hasAmplifyConfig()) {
    return hasAmplifyConfig();
  }

  Amplify.configure({
    API: {
      GraphQL: {
        endpoint: process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT!,
        region: process.env.NEXT_PUBLIC_AWS_REGION!,
        defaultAuthMode: "apiKey",
        apiKey: process.env.NEXT_PUBLIC_API_KEY!,
      },
    },
  });

  configured = true;
  return true;
}
