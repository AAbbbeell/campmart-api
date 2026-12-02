This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
# campmart-api

## Media uploads

`POST /api/media` uploads a file to the Supabase Storage bucket named `media`.
The request must be authenticated and use `multipart/form-data` with a `file`
field. Files are limited to 10 MB and supported image, video, and audio types.
Objects are stored under the authenticated user's ID.

Create the `media` bucket in Supabase Storage and configure its Storage policies
to allow authenticated users to upload only to an object path beginning with
their own user ID.

Example:

```bash
curl -X POST http://localhost:3000/api/media \
  -H "Cookie: <your-auth-cookie>" \
  -F "file=@./photo.jpg"
```

Successful responses return the bucket, object path, content type, and file
size. Use the returned path with Supabase Storage to retrieve the object.

## Paystack integration tester

Open `/paystack-test` in the app to send a JSON request to a same-origin payment
API route and inspect its status, duration, and response. Enter your route path,
choose an HTTP method, and adjust the sample payload to match your integration.
The tester does not call Paystack directly; keep the Paystack secret key on the
server and use test credentials while developing.