import { forwardBackend } from "../../../../lib/backend";

async function handle(request, context) {
  const { path } = await context.params;
  return forwardBackend(request, path);
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
