import { NextResponse } from "next/server";

type Handler<Context> = (
  request: Request,
  context: Context,
) => Promise<Response>;

/**
 * Wraps a Route Handler so an unexpected error (database down, a bug) becomes a generic JSON 500.
 * Expected cases (400, 403, 404, 409, 422) are still answered by the handler itself.
 * The details go to the server log, never to the client.
 */
export function withErrorHandling<Context>(
  handler: Handler<Context>,
): Handler<Context> {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      console.error(error);
      return NextResponse.json(
        { error: "Something went wrong. Please try again." },
        { status: 500 },
      );
    }
  };
}
