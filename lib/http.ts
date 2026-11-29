export function json(data: unknown, status = 200) {
  return Response.json({ success: status < 400, data }, { status });
}

export function errorJson(message: string, status = 400, details?: unknown) {
  return Response.json(
    { success: false, error: { message, ...(details ? { details } : {}) } },
    { status },
  );
}

export function handleApiError(error: unknown) {
  console.error("API request failed:", error);
  if (error instanceof Error && error.message === "Request body must be valid JSON.") {
    return errorJson(error.message, 400);
  }
  if (error instanceof Error && error.message.includes("MONGODB_URI")) {
    return errorJson("The database is not configured. Set MONGODB_URI in .env.local.", 503);
  }
  if (error instanceof Error && error.message.includes("CLOUDINARY_")) {
    return errorJson("Photo storage is not configured. Set the Cloudinary keys in .env.local.", 503);
  }
  return errorJson("Something went wrong while processing the request.", 500);
}

export async function readJson(request: Request) {
  try {
    return await request.json();
  } catch {
    throw new Error("Request body must be valid JSON.");
  }
}
