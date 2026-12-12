import { handleApiRequest } from "../server/router.js";

export async function GET(request) {
  return handleApiRequest(request);
}

export async function POST(request) {
  return handleApiRequest(request);
}

export async function OPTIONS(request) {
  return handleApiRequest(request);
}
